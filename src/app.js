import express from 'express'
import authRoutes from './routes/authRoutes.js'
import userRoutes from './routes/userRoutes.js'
import connectDB from './db/connect.js'
import dotenv from 'dotenv'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

dotenv.config()

const app = express()
const port = Number(process.env.PORT) || 3000
const __dirname = path.dirname(fileURLToPath(import.meta.url))

app.use(express.json({ limit: '10kb' }))
app.use(express.static(path.join(__dirname, '../public')))
app.get('/api/health', (req, res) => res.send('health is good!'))
app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err)
  const statusCode = err.statusCode || (err.type === 'entity.parse.failed' ? 400 : 500)
  res.status(statusCode).json({ status: false, message: err.message || 'Internal server error' })
})

if (process.env.NODE_ENV !== 'test') {
  connectDB()
    .then(() => app.listen(port, () => console.log(`App listening on port ${port}`)))
    .catch((error) => {
      console.error(`Database connection failed: ${error.message}`)
      process.exitCode = 1
    })
}

export default app
