import 'dotenv/config'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import { User } from '../models/User.js'
import { Category } from '../models/Category.js'
import { Ticket } from '../models/Ticket.js'
import { Comment } from '../models/Comment.js'
import { Article } from '../models/Article.js'

const run = async () => {
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('MONGODB_URI missing')
  await mongoose.connect(uri)
  console.log('Connected')

  await Promise.all([User.deleteMany({}), Category.deleteMany({}), Ticket.deleteMany({}), Comment.deleteMany({}), Article.deleteMany({})])

  const [adminHash, agentHash, customerHash] = await Promise.all([
    bcrypt.hash('password123', 10),
    bcrypt.hash('password123', 10),
    bcrypt.hash('password123', 10),
  ])

  const admin = await User.create({ name: 'Admin', email: 'admin@example.com', role: 'admin', passwordHash: adminHash })
  const agent = await User.create({ name: 'Agent', email: 'agent@example.com', role: 'agent', passwordHash: agentHash })
  const customer = await User.create({ name: 'Customer', email: 'customer@example.com', role: 'customer', passwordHash: customerHash })

  const [general, billing, technical] = await Category.create([
    { name: 'General' }, { name: 'Billing' }, { name: 'Technical' }
  ])

  const t1 = await Ticket.create({
    subject: 'Cannot log in',
    body: 'I am locked out after password reset.',
    requesterId: customer._id, assigneeId: agent._id,
    status: 'open', priority: 'high', tags: ['auth','login'], categoryId: technical._id
  })
  const t2 = await Ticket.create({
    subject: 'Refund request for last month',
    body: 'We were charged incorrectly.',
    requesterId: customer._id, assigneeId: null,
    status: 'new', priority: 'normal', tags: ['billing'], categoryId: billing._id
  })

  await Comment.create([
    { ticketId: t1._id, authorId: customer._id, body: 'Happens after I click reset link', isInternal: false },
    { ticketId: t1._id, authorId: agent._id, body: 'Investigating; looks like token expired.', isInternal: true },
    { ticketId: t1._id, authorId: agent._id, body: 'Please try again; I extended the reset window.', isInternal: false },
  ])

  await Article.create([
    { title: 'Reset your password', slug: 'reset-your-password', body: 'Click **Forgot Password** on the sign-in page and follow the steps.', categoryId: general._id, tags: ['password','account'], published: true },
    { title: 'How billing cycles work', slug: 'how-billing-cycles-work', body: 'Billing occurs on the same day each month as your sign-up date.', categoryId: billing._id, tags: ['billing','invoice'], published: true },
    { title: 'Two-factor authentication', slug: 'two-factor-authentication', body: 'Enable 2FA in **Settings → Security**.', categoryId: technical._id, tags: ['security','2fa'], published: true },
  ])

  console.log('Seed complete.')
  await mongoose.disconnect()
}
run().catch(e => { console.error(e); process.exit(1) })
