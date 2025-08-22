import mongoose from 'mongoose'
const ticketSchema = new mongoose.Schema({
  subject: String,
  body: String,
  requesterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  assigneeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['new','open','pending','solved','closed'], default: 'new', index: true },
  priority: { type: String, enum: ['low','normal','high','urgent'], default: 'normal' },
  tags: [String],
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  attachments: [String],
  slaDueAt: Date
}, { timestamps: true })
ticketSchema.index({ status: 1, assigneeId: 1 })
export const Ticket = mongoose.model('Ticket', ticketSchema)
