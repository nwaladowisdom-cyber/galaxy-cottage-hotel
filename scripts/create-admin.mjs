import fs from 'node:fs'
import path from 'node:path'
import readline from 'node:readline'
import { createClient } from '@supabase/supabase-js'
import {
  findAuthUserByEmail,
  normalizeAdminEmail,
  provisionAdminAccount,
  validateAdminPassword,
} from '../server/adminProvision.ts'

function loadLocalEnvFiles() {
  for (const filename of ['.env', '.env.local']) {
    const filePath = path.resolve(process.cwd(), filename)
    if (!fs.existsSync(filePath)) continue

    const raw = fs.readFileSync(filePath, 'utf8')
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const eqIdx = trimmed.indexOf('=')
      if (eqIdx <= 0) continue
      const key = trimmed.slice(0, eqIdx).trim()
      let val = trimmed.slice(eqIdx + 1).trim()
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1)
      }
      if (!(key in process.env)) {
        process.env[key] = val
      }
    }
  }
}

function parseArgs(argv) {
  const flags = {
    email: '',
    name: '',
    dryRun: false,
    updatePassword: false,
  }

  for (const arg of argv) {
    if (arg === '--dry-run') flags.dryRun = true
    else if (arg === '--update-password') flags.updatePassword = true
    else if (arg.startsWith('--email=')) flags.email = arg.slice(8).trim()
    else if (arg.startsWith('--name=')) flags.name = arg.slice(7).trim()
    else if (arg.startsWith('--password=')) {
      throw new Error(
        'Do not pass --password on the command line (it exposes secrets in shell history). Run interactively to enter a masked password.'
      )
    }
  }
  return flags
}

function promptText(rl, question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => resolve(answer.trim()))
  })
}

function promptHiddenPassword(question) {
  return new Promise((resolve, reject) => {
    if (!process.stdin.isTTY) {
      const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
      rl.question(question, (answer) => {
        rl.close()
        resolve(answer)
      })
      return
    }

    process.stdout.write(question)
    const stdin = process.stdin
    const wasRaw = Boolean(stdin.isRaw)
    stdin.setRawMode(true)
    stdin.resume()

    let value = ''
    const cleanup = () => {
      stdin.setRawMode(wasRaw)
      stdin.pause()
      stdin.removeListener('data', onData)
    }

    const onData = (buf) => {
      const str = buf.toString('utf8')
      for (const ch of str) {
        if (ch === '\r' || ch === '\n') {
          cleanup()
          process.stdout.write('\n')
          resolve(value)
          return
        }
        if (ch === '\u0003') {
          cleanup()
          process.stdout.write('\n')
          reject(new Error('Prompt cancelled by user.'))
          return
        }
        if (ch === '\u007f' || ch === '\b') {
          if (value.length > 0) {
            value = value.slice(0, -1)
            process.stdout.write('\b \b')
          }
          continue
        }
        value += ch
        process.stdout.write('*')
      }
    }

    stdin.on('data', onData)
  })
}

async function main() {
  loadLocalEnvFiles()
  const flags = parseArgs(process.argv.slice(2))

  const supabaseUrl = (process.env.SUPABASE_URL || '').trim()
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim()

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      'Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in server environment (.env.local).'
    )
  }

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
  let email = flags.email
  let fullName = flags.name

  try {
    if (!email) {
      email = await promptText(rl, 'Administrator Email: ')
    }
    if (!fullName && !flags.dryRun) {
      fullName = (await promptText(rl, 'Administrator Full Name [Hotel Administrator]: ')) || 'Hotel Administrator'
    } else if (!fullName) {
      fullName = 'Hotel Administrator'
    }
  } finally {
    rl.close()
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  const normalized = normalizeAdminEmail(email)
  const existingAuthUser = await findAuthUserByEmail(supabase, normalized)
  const authExists = Boolean(existingAuthUser)

  let password = ''
  if (!flags.dryRun && (!authExists || flags.updatePassword)) {
    password = await promptHiddenPassword(
      'Administrator Password (min 10 chars, letters + numbers): '
    )
    validateAdminPassword(password)
    const confirm = await promptHiddenPassword('Confirm Password: ')
    if (password !== confirm) {
      throw new Error('Passwords do not match.')
    }
  }

  const result = await provisionAdminAccount(supabase, {
    email,
    fullName,
    password: password || undefined,
    updatePasswordIfExists: flags.updatePassword,
    dryRun: flags.dryRun,
  })

  console.log('\nAdministrator Provisioning Summary')
  console.log('----------------------------------')
  console.log(`Mode:          ${flags.dryRun ? 'DRY RUN (no changes written)' : result.action}`)
  console.log(`Email:         ${result.email}`)
  console.log(`Full Name:     ${result.fullName}`)
  console.log(`Auth User ID:  ${result.authUserId || '(would be created)'}`)
  console.log(`Admin Row ID:  ${result.adminRecordId || '(would be inserted)'}`)
  console.log(`Auth Existed:  ${result.authUserExisted}`)
  console.log(`Password Set:  ${flags.dryRun ? false : !result.authUserExisted || result.passwordUpdated}`)
}

main().catch((err) => {
  console.error(`\n[Error] ${err instanceof Error ? err.message : String(err)}`)
  process.exit(1)
})
