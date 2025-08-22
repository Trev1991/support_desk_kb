import { Ticket } from '../models/Ticket.js'

export const summary = async (req, res) => {
  const statuses = ['new','open','pending','solved','closed']
  const counts = {}
  for (const s of statuses) counts[s] = await Ticket.countDocuments({ status: s })
  const unassigned = await Ticket.countDocuments({ assigneeId: null })
  res.json({ counts, unassigned })
}
