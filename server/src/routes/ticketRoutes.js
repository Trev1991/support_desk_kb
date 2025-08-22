import { Router } from 'express'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { listTickets, createTicket, getTicket, updateTicket, addComment } from '../controllers/ticketController.js'
const r=Router(); r.use(requireAuth); r.get('/',listTickets); r.post('/',createTicket); r.get('/:id',getTicket); r.patch('/:id',requireRole('agent','admin'),updateTicket); r.post('/:id/comments',addComment); export default r
