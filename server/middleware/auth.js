import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'quotation-project-dev-secret'

export function authMiddleware(req, res, next) {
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

export function requireRole(roles) {
  return function roleGuard(req, res, next) {
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ message: 'Insufficient permissions' })
      return
    }
    next()
  }
}

export function createToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      email: user.email,
      name: user.fullName,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: '8h' },
  )
}
