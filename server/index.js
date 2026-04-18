import bcrypt from 'bcryptjs'
import cors from 'cors'
import express from 'express'
import jwt from 'jsonwebtoken'

const app = express()
const PORT = process.env.PORT || 4000
const JWT_SECRET = process.env.JWT_SECRET || 'quotation-project-dev-secret'

app.use(cors())
app.use(express.json())

const users = [
  {
    id: 'u1',
    email: 'admin@quotationhub.com',
    name: 'Cheng Zou',
    passwordHash: bcrypt.hashSync('Quote@12345', 10),
  },
]

function createToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
    },
    JWT_SECRET,
    { expiresIn: '8h' },
  )
}

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || ''
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null

  if (!token) {
    res.status(401).json({ message: 'Missing token' })
    return
  }

  try {
    req.user = jwt.verify(token, JWT_SECRET)
    next()
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' })
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.post('/api/auth/login', async (req, res) => {
  const email = String(req.body?.email || '')
    .trim()
    .toLowerCase()
  const password = String(req.body?.password || '')

  if (!email || !password) {
    res.status(400).json({ message: 'Email and password are required' })
    return
  }

  const user = users.find((entry) => entry.email === email)
  if (!user) {
    res.status(401).json({ message: 'Invalid email or password' })
    return
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash)
  if (!passwordMatches) {
    res.status(401).json({ message: 'Invalid email or password' })
    return
  }

  const token = createToken(user)
  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
    },
  })
})

app.get('/api/auth/verify', authMiddleware, (req, res) => {
  res.json({
    valid: true,
    user: {
      id: req.user.sub,
      email: req.user.email,
      name: req.user.name,
    },
  })
})

app.listen(PORT, () => {
  console.log(`Auth API running on http://localhost:${PORT}`)
})
