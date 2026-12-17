import { successResponse } from '../handler/successResponse.js'
import User from '../models/user.js'
import jwt from 'jsonwebtoken'
import { hashPassword, verifyPassword } from '../utils/password.js'

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body
    if (!email) return res.status(400).json({ status: false, message: 'email is required' })
    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ status: false, message: 'password at least 8 characters' })
    }
    if (!process.env.JWT_SECRET_KEY || process.env.JWT_SECRET_KEY.startsWith('<')) {
      return res.status(500).json({ status: false, message: 'JWT_SECRET_KEY is not configured' })
    }
    const user = await User.findOne({ email })
    if (!user) return res.status(401).json({ status: false, message: 'user not found' })
    const passwordMatches = await verifyPassword(password, user.password)
    if (!passwordMatches) return res.status(401).json({ status: false, message: 'invalid password' })
    // Upgrade legacy plain-text passwords on successful login.
    if (!user.password.startsWith('scrypt$') && typeof user.save === 'function') {
      user.password = await hashPassword(password)
      await user.save()
    }

    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET_KEY,
      { expiresIn: process.env.EXPIRES_IN || '1h' }
    )
    const safeUser = user.toObject ? user.toObject() : { ...user }
    delete safeUser.password
    return successResponse(200, true, 'user login successfully', safeUser, token, res)
  } catch (error) {
    return next(error)
  }
}

const forgotPassword = (req, res) => res.status(501).json({ status: false, message: 'Password reset is not configured' })
const resetPassword = (req, res) => res.status(501).json({ status: false, message: 'Password reset is not configured' })

const signup = async (req, res, next) => {
  try {
    const { username, email, password } = req.body
    if (typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({ status: false, message: 'email is required' })
    }
    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ status: false, message: 'password at least 8 characters' })
    }
    const hashedPassword = await hashPassword(password)
    const user = new User({ username, email: email.trim(), password: hashedPassword })
    await user.save()
    return res.status(201).json({ status: true, message: 'user signup successfully!' })
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ status: false, message: 'email already registered' })
    if (error.name === 'ValidationError') return res.status(400).json({ status: false, message: error.message })
    return next(error)
  }
}

export { login, forgotPassword, resetPassword, signup }
