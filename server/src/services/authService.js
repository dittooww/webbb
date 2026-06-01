const { Op } = require('sequelize')
const { User } = require('../models')
const { hashPassword, verifyPassword } = require('./passwordService')
const { createToken } = require('./tokenService')

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const USERNAME_PATTERN = /^[A-Za-z0-9_-]{3,20}$/

const normalizeEmail = (email) => String(email || '').trim().toLowerCase()
const normalizeUsername = (username) => String(username || '').trim()
const normalizeIdentifier = (identifier) => String(identifier || '').trim()

const publicUser = (user) => ({
  id: user.id,
  email: user.email,
  username: user.username,
  bio: user.bio || null,
  avatar_data: user.avatar_data || null,
  avatar_mime: user.avatar_mime || null,
  is_public_profile: !!user.is_public_profile,
  is_seed: !!user.is_seed,
  created_at: user.created_at || user.createdAt,
  updated_at: user.updated_at || user.updatedAt,
})

const validateCredentials = ({ username, email, password }) => {
  const errors = []
  const normalizedUsername = normalizeUsername(username)
  const normalizedEmail = normalizeEmail(email)

  if (!USERNAME_PATTERN.test(normalizedUsername)) {
    errors.push({
      field: 'username',
      message: 'Username must be 3-20 characters and can use letters, numbers, underscores, or hyphens.',
    })
  }

  if (!EMAIL_PATTERN.test(normalizedEmail)) {
    errors.push({ field: 'email', message: 'Enter a valid email address.' })
  }

  if (!password || String(password).length < 8) {
    errors.push({ field: 'password', message: 'Password must be at least 8 characters.' })
  }

  return { errors, normalizedEmail, normalizedUsername }
}

const register = async ({ username, email, password }) => {
  const { errors, normalizedEmail, normalizedUsername } = validateCredentials({ username, email, password })
  if (errors.length) {
    const error = new Error('Validation failed')
    error.status = 400
    error.code = 'VALIDATION_ERROR'
    error.details = errors
    throw error
  }

  const existingEmail = await User.scope('withPassword').findOne({ where: { email: normalizedEmail } })
  if (existingEmail) {
    const error = new Error('This email is already registered.')
    error.status = 409
    error.code = 'EMAIL_EXISTS'
    throw error
  }

  const existingUsername = await User.scope('withPassword').findOne({ where: { username: normalizedUsername } })
  if (existingUsername) {
    const error = new Error('This username is already taken.')
    error.status = 409
    error.code = 'USERNAME_EXISTS'
    throw error
  }

  const user = await User.create({
    email: normalizedEmail,
    username: normalizedUsername,
    password_hash: hashPassword(String(password)),
  })

  return {
    user: publicUser(user),
    token: createToken(user),
  }
}

const login = async ({ identifier, email, password }) => {
  const normalizedIdentifier = normalizeIdentifier(identifier || email)
  const normalizedEmail = normalizeEmail(normalizedIdentifier)
  const where = EMAIL_PATTERN.test(normalizedEmail)
    ? { email: normalizedEmail }
    : { username: normalizedIdentifier }

  const user = await User.scope('withPassword').findOne({
    where: {
      [Op.or]: [where],
    },
  })

  if (!user || !verifyPassword(String(password || ''), user.password_hash)) {
    const error = new Error('Authentication failed. Check your email and password.')
    error.status = 401
    error.code = 'AUTH_FAILED'
    throw error
  }

  return {
    user: publicUser(user),
    token: createToken(user),
  }
}

module.exports = {
  publicUser,
  register,
  login,
}
