import crypto from 'crypto'
import bcrypt from 'bcryptjs'
import express from 'express'
import User from '../models/User.js'
import { authMiddleware, createToken } from '../middleware/auth.js'

const router = express.Router()

const formatUserPayload = (user) => ({
  id: user._id,
  name: user.fullName,
  email: user.email,
  role: user.role,
  sex: user.sex,
  notifications: user.notifications,
  region: user.region,
  currency: user.currency,
  company: user.company,
  taxes: user.taxes || [],
})

router.post('/register', async (req, res) => {
  const fullName = String(req.body?.fullName || '').trim()
  const email = String(req.body?.email || '').trim().toLowerCase()
  const password = String(req.body?.password || '')
  const role = String(req.body?.role || 'Employee').trim()

  if (!fullName || !email || password.length < 6) {
    res.status(400).json({ message: 'Full name, valid email, and password are required.' })
    return
  }

  const existing = await User.findOne({ email })
  if (existing) {
    res.status(409).json({ message: 'An account with this email already exists.' })
    return
  }

  const user = await User.create({
    fullName,
    email,
    role: role === 'Admin' ? 'Admin' : 'Employee',
    passwordHash: await bcrypt.hash(password, 10),
  })

  const token = createToken(user)
  res.status(201).json({
    token,
    user: formatUserPayload(user),
  })
})

router.post('/login', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase()
  const password = String(req.body?.password || '')

  if (!email || !password) {
    res.status(400).json({ message: 'Email and password are required.' })
    return
  }

  const user = await User.findOne({ email })
  if (!user) {
    res.status(401).json({ message: 'Invalid email or password.' })
    return
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash)
  if (!passwordMatches) {
    res.status(401).json({ message: 'Invalid email or password.' })
    return
  }

  const token = createToken(user)
  res.json({
    token,
    user: formatUserPayload(user),
  })
})

router.post('/forgot-password', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase()
  if (!email) {
    res.status(400).json({ message: 'Email is required.' })
    return
  }

  const user = await User.findOne({ email })
  if (user) {
    user.resetToken = crypto.randomBytes(24).toString('hex')
    user.resetTokenExpiresAt = new Date(Date.now() + 1000 * 60 * 30)
    await user.save()
  }

  res.json({
    message: 'If this email exists, a password reset link has been prepared.',
  })
})

router.get('/verify', authMiddleware, async (req, res) => {
  const user = await User.findById(req.user.sub)
  if (!user) {
    res.status(401).json({ message: 'Session is no longer valid.' })
    return
  }

  res.json({
    valid: true,
    user: formatUserPayload(user),
  })
})

router.put('/profile', authMiddleware, async (req, res) => {
  const fullName = String(req.body?.fullName || '').trim()
  const sex = String(req.body?.sex || '').trim()

  if (!fullName) {
    res.status(400).json({ message: 'Full name is required.' })
    return
  }

  const user = await User.findById(req.user.sub)
  if (!user) {
    res.status(404).json({ message: 'User not found.' })
    return
  }

  user.fullName = fullName
  if (['Male', 'Female', 'Other'].includes(sex)) {
    user.sex = sex
  }

  if (req.body.region) {
    user.region = String(req.body.region).trim()
  }

  if (req.body.currency) {
    user.currency = String(req.body.currency).trim()
  }

  if (req.body.notifications) {
    user.notifications = {
      ...user.notifications,
      ...req.body.notifications,
    }
  }

  if (req.body.company) {
    user.company = {
      ...user.company,
      ...req.body.company,
    }
  }

  if (req.body.taxes) {
    user.taxes = req.body.taxes
  }

  await user.save()

  res.json({
    message: 'Profile updated successfully.',
    user: formatUserPayload(user),
  })
})

export default router
