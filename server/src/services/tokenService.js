const crypto = require('crypto')

const TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60

const getSecret = () => process.env.JWT_SECRET || 'lyrically-development-secret-change-me'

const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url')

const sign = (input) => crypto
  .createHmac('sha256', getSecret())
  .update(input)
  .digest('base64url')

const createToken = (user) => {
  const now = Math.floor(Date.now() / 1000)
  const header = { alg: 'HS256', typ: 'JWT' }
  const payload = {
    sub: String(user.id),
    email: user.email,
    username: user.username,
    iat: now,
    exp: now + TOKEN_TTL_SECONDS,
  }
  const body = `${encode(header)}.${encode(payload)}`
  return `${body}.${sign(body)}`
}

const verifyToken = (token) => {
  if (!token || typeof token !== 'string') {
    const error = new Error('Authentication token is required')
    error.status = 401
    error.code = 'TOKEN_REQUIRED'
    throw error
  }

  const parts = token.split('.')
  if (parts.length !== 3) {
    const error = new Error('Invalid authentication token')
    error.status = 401
    error.code = 'TOKEN_INVALID'
    throw error
  }

  const body = `${parts[0]}.${parts[1]}`
  const expected = Buffer.from(sign(body))
  const actual = Buffer.from(parts[2])

  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) {
    const error = new Error('Invalid authentication token')
    error.status = 401
    error.code = 'TOKEN_INVALID'
    throw error
  }

  const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'))
  if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
    const error = new Error('Authentication token has expired')
    error.status = 401
    error.code = 'TOKEN_EXPIRED'
    throw error
  }

  return payload
}

module.exports = {
  createToken,
  verifyToken,
}
