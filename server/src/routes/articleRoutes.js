import { Router } from 'express'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { searchArticles, getBySlug, createArticle, updateArticle } from '../controllers/articleController.js'
const r=Router(); r.get('/',searchArticles); r.get('/:slug',getBySlug); r.post('/',requireAuth,requireRole('admin'),createArticle); r.patch('/:id',requireAuth,requireRole('admin'),updateArticle); export default r
