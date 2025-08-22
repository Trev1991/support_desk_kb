import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'
import { connectDB } from './lib/db.js'
import { errorHandler } from './middleware/error.js'

import authRoutes from './routes/authRoutes.js'
import ticketRoutes from './routes/ticketRoutes.js'
import articleRoutes from './routes/articleRoutes.js'
import reportRoutes from './routes/reportRoutes.js'

const app = express()
const PORT = process.env.PORT || 4000

await connectDB()

app.use(helmet())
app.use(express.json({ limit: '1mb' }))
app.use(cors({ origin: process.env.CORS_ORIGIN || true, credentials: true }))
app.use(morgan('dev'))
app.use(rateLimit({ windowMs: 60_000, max: 200 }))

app.get('/', (req, res) => res.json({ ok: true, service: 'support-desk-kb' }))

app.use('/auth', authRoutes)
app.use('/tickets', ticketRoutes)
app.use('/articles', articleRoutes)
app.use('/reports', reportRoutes)

app.use((req, res) => res.status(404).json({ error: 'Not Found' }))
app.use(errorHandler)

app.listen(PORT, () => console.log(`API http://localhost:${PORT}`))
