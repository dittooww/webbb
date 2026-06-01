const crypto = require('crypto')
const { argon2id } = require('@noble/hashes/argon2')

const ARGON_PARAMS = {
  memory: 19456,
  iterations: 2,
  parallelism: 1,
  keyLength: 32,
}

const toBase64Url = (value) => Buffer.from(value).toString('base64url')
const fromBase64Url = (value) => Buffer.from(value, 'base64url')

const hashPassword = (password) => {
  const salt = crypto.randomBytes(16)
  const hash = argon2id(password, salt, {
    m: ARGON_PARAMS.memory,
    t: ARGON_PARAMS.iterations,
    p: ARGON_PARAMS.parallelism,
    dkLen: ARGON_PARAMS.keyLength,
  })

  return [
    '$argon2id',
    'v=19',
    `m=${ARGON_PARAMS.memory},t=${ARGON_PARAMS.iterations},p=${ARGON_PARAMS.parallelism}`,
    toBase64Url(salt),
    toBase64Url(hash),
  ].join('$')
}

const verifyPassword = (password, storedHash) => {
  if (!storedHash || typeof storedHash !== 'string') return false

  const parts = storedHash.split('$')
  if (parts.length !== 6 || parts[1] !== 'argon2id') return false

  const params = Object.fromEntries(
    parts[3].split(',').map((part) => {
      const [key, value] = part.split('=')
      return [key, Number(value)]
    })
  )

  const salt = fromBase64Url(parts[4])
  const expectedHash = fromBase64Url(parts[5])
  const actualHash = Buffer.from(argon2id(password, salt, {
    m: params.m,
    t: params.t,
    p: params.p,
    dkLen: expectedHash.length,
  }))

  if (actualHash.length !== expectedHash.length) return false
  return crypto.timingSafeEqual(actualHash, expectedHash)
}

module.exports = {
  hashPassword,
  verifyPassword,
}
