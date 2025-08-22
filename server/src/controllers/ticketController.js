import { Ticket } from '../models/Ticket.js'
import { Comment } from '../models/Comment.js'

export const listTickets = async (req, res) => {
  const { status, my } = req.query
  const q = {}
  if (status) q.status = status

  if (req.user.role === 'customer') {
    q.requesterId = req.user._id
  } else if (my === 'assigned') {
    q.assigneeId = req.user._id
  }
  const items = await Ticket.find(q).sort({ createdAt: -1 }).lean()
  res.json(items)
}

export const createTicket = async (req, res) => {
  try {
    const { subject, body, categoryId, tags = [], priority = 'normal', attachments = [] } = req.body
    if (!subject || !body) return res.status(400).json({ error: 'Subject and body are required' })

    const payload = {
      subject,
      body,
      requesterId: req.user._id,
      status: 'new',
      priority,
      tags: Array.isArray(tags) ? tags.filter(Boolean) : [],
      attachments: Array.isArray(attachments) ? attachments.filter(Boolean) : []
    }
    if (categoryId && String(categoryId).match(/^[0-9a-fA-F]{24}$/)) payload.categoryId = categoryId

    const t = await Ticket.create(payload)
    res.status(201).json(t)
  } catch (e) {
    console.error('createTicket error', e)
    res.status(500).json({ error: 'Failed to create ticket' })
  }
}

export const getTicket = async (req, res) => {
  const t = await Ticket.findById(req.params.id).lean()
  if (!t) return res.status(404).json({ error: 'Not found' })
  if (req.user.role === 'customer' && String(t.requesterId) !== String(req.user._id)) {
    return res.status(403).json({ error: 'Forbidden' })
  }
  const comments = await Comment.find({ ticketId: t._id }).sort({ createdAt: 1 }).lean()
  const isStaff = req.user.role !== 'customer'
  const visible = isStaff ? comments : comments.filter(c => !c.isInternal)
  res.json({ ticket: t, comments: visible })
}

export const updateTicket = async (req, res) => {
  const updates = {}
  const fields = ['status','priority','assigneeId','tags','categoryId']
  for (const f of fields) if (f in req.body) updates[f] = req.body[f]
  const t = await Ticket.findById(req.params.id)
  if (!t) return res.status(404).json({ error: 'Not found' })
  if (req.user.role === 'customer') return res.status(403).json({ error: 'Forbidden' })
  Object.assign(t, updates)
  await t.save()
  res.json(t)
}

export const addComment = async (req, res) => {
  const { id } = req.params
  const { body, isInternal = false } = req.body
  const t = await Ticket.findById(id)
  if (!t) return res.status(404).json({ error: 'Not found' })
  if (req.user.role === 'customer' && isInternal) return res.status(403).json({ error: 'Forbidden' })
  if (req.user.role === 'customer' && String(t.requesterId) !== String(req.user._id)) return res.status(403).json({ error: 'Forbidden' })

  const c = await Comment.create({ ticketId: id, authorId: req.user._id, body, isInternal: !!isInternal })
  res.status(201).json(c)
}
