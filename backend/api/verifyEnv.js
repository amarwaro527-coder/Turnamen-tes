export function requireEnv(keys) {
  const missing = keys.filter((k) => !process.env[k] || process.env[k] === '')
  if (missing.length) {
    throw new Error(`Missing environment variables: ${missing.join(', ')}`)
  }
}
