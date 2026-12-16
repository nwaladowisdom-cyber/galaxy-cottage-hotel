import type { SupabaseClient } from '@supabase/supabase-js'

export interface ProvisionAdminInput {
  email: string
  password?: string
  fullName?: string
  updatePasswordIfExists?: boolean
  dryRun?: boolean
}

export interface ProvisionAdminResult {
  action: 'created' | 'linked_existing' | 'dry_run'
  authUserId: string | null
  adminRecordId: string | null
  email: string
  fullName: string
  authUserExisted: boolean
  passwordUpdated: boolean
}

export interface ExistingAdminRow {
  id: string
  user_id: string | null
  email: string
  full_name: string | null
  is_active: boolean
}

export function normalizeAdminEmail(email: string): string {
  return email.trim().toLowerCase()
}

export function validateAdminEmail(email: string): string {
  const normalized = normalizeAdminEmail(email)
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    throw new Error('Please provide a valid administrator email address.')
  }
  return normalized
}

export function validateAdminPassword(password: string): string {
  if (!password || password.length < 10) {
    throw new Error('Administrator password must be at least 10 characters long.')
  }
  if (!/[a-z]/i.test(password) || !/\d/.test(password)) {
    throw new Error('Administrator password must include both letters and numbers.')
  }
  return password
}

export async function findAuthUserByEmail(
  supabase: SupabaseClient,
  normalizedEmail: string
): Promise<{ id: string; email?: string } | null> {
  const perPage = 200
  for (let page = 1; page <= 25; page += 1) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage })
    if (error) {
      throw new Error(`Unable to query Supabase Auth users: ${error.message}`)
    }

    const users = data?.users || []
    const matched = users.find((u) => (u.email || '').trim().toLowerCase() === normalizedEmail)
    if (matched) {
      return { id: matched.id, email: matched.email }
    }
    if (users.length < perPage) break
  }

  return null
}

/**
 * Provision or repair a single authorized administrator across Supabase Auth and
 * `public.admin_users` without creating duplicate records or modifying schema.
 */
export async function provisionAdminAccount(
  supabase: SupabaseClient,
  input: ProvisionAdminInput
): Promise<ProvisionAdminResult> {
  const email = validateAdminEmail(input.email)
  const fullName = (input.fullName || 'Hotel Administrator').trim() || 'Hotel Administrator'
  const dryRun = Boolean(input.dryRun)
  const updatePasswordIfExists = Boolean(input.updatePasswordIfExists)

  const existingAuthUser = await findAuthUserByEmail(supabase, email)
  let authUserId: string | null = existingAuthUser?.id || null
  let passwordUpdated = false

  if (!existingAuthUser) {
    if (!dryRun) {
      if (!input.password) {
        throw new Error(
          'A password is required when creating a new Supabase Auth administrator account.'
        )
      }
      const validPassword = validateAdminPassword(input.password)

      const { data: createdAuth, error: createAuthError } = await supabase.auth.admin.createUser({
        email,
        password: validPassword,
        email_confirm: true,
        user_metadata: {
          full_name: fullName,
          role: 'hotel_admin',
        },
      })

      if (createAuthError || !createdAuth?.user) {
        throw new Error(
          `Failed to create Supabase Auth user: ${createAuthError?.message || 'Unknown error'}`
        )
      }
      authUserId = createdAuth.user.id
    }
  } else if (updatePasswordIfExists) {
    if (!input.password) {
      throw new Error('Provide a new password when using password update mode.')
    }
    const validPassword = validateAdminPassword(input.password)

    if (!dryRun) {
      const { error: updateAuthError } = await supabase.auth.admin.updateUserById(
        existingAuthUser.id,
        {
          password: validPassword,
          email_confirm: true,
          user_metadata: {
            full_name: fullName,
            role: 'hotel_admin',
          },
        }
      )
      if (updateAuthError) {
        throw new Error(`Failed to update Auth user password: ${updateAuthError.message}`)
      }
      passwordUpdated = true
    }
  }

  // Query public.admin_users cleanly without allowing duplicate records
  const { data: emailMatches, error: emailLookupError } = await supabase
    .from('admin_users')
    .select('id, user_id, email, full_name, is_active')
    .ilike('email', email)

  if (emailLookupError) {
    throw new Error(`Failed to inspect admin_users by email: ${emailLookupError.message}`)
  }

  const emailRows = (emailMatches || []) as ExistingAdminRow[]
  if (emailRows.length > 1) {
    throw new Error(
      `Multiple admin_users rows match "${email}". Clean up duplicate rows before proceeding.`
    )
  }

  let existingByUserId: ExistingAdminRow | null = null
  if (authUserId) {
    const { data: uidMatch, error: uidLookupError } = await supabase
      .from('admin_users')
      .select('id, user_id, email, full_name, is_active')
      .eq('user_id', authUserId)
      .maybeSingle()

    if (uidLookupError) {
      throw new Error(`Failed to inspect admin_users by user_id: ${uidLookupError.message}`)
    }
    existingByUserId = (uidMatch as ExistingAdminRow | null) || null
  }

  const existingByEmail = emailRows[0] || null

  if (existingByEmail && existingByUserId && existingByEmail.id !== existingByUserId.id) {
    throw new Error(
      `Conflicting admin_users records found for email "${email}" and user_id "${authUserId}".`
    )
  }

  const targetRow = existingByUserId || existingByEmail

  if (
    targetRow &&
    targetRow.user_id &&
    authUserId &&
    targetRow.user_id !== authUserId
  ) {
    throw new Error(
      `admin_users record for "${email}" is already linked to a different Auth user ID (${targetRow.user_id}).`
    )
  }

  if (dryRun) {
    return {
      action: 'dry_run',
      authUserId,
      adminRecordId: targetRow?.id || null,
      email,
      fullName,
      authUserExisted: Boolean(existingAuthUser),
      passwordUpdated: false,
    }
  }

  if (targetRow) {
    const { data: updatedRow, error: updateError } = await supabase
      .from('admin_users')
      .update({
        user_id: authUserId,
        email,
        full_name: fullName,
        is_active: true,
      })
      .eq('id', targetRow.id)
      .select('id')
      .single()

    if (updateError) {
      throw new Error(`Failed to link admin_users row: ${updateError.message}`)
    }

    return {
      action: 'linked_existing',
      authUserId,
      adminRecordId: String(updatedRow.id),
      email,
      fullName,
      authUserExisted: Boolean(existingAuthUser),
      passwordUpdated,
    }
  }

  const { data: insertedRow, error: insertError } = await supabase
    .from('admin_users')
    .insert({
      user_id: authUserId,
      email,
      full_name: fullName,
      is_active: true,
    })
    .select('id')
    .single()

  if (insertError) {
    throw new Error(`Failed to create admin_users record: ${insertError.message}`)
  }

  return {
    action: 'created',
    authUserId,
    adminRecordId: String(insertedRow.id),
    email,
    fullName,
    authUserExisted: Boolean(existingAuthUser),
    passwordUpdated,
  }
}
