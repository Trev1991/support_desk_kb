import { Article } from '../models/Article.js'

function slugify(s){ return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g,'') }

export const searchArticles = async (req, res) => {
  const { query = '', categoryId } = req.query
  const q = { published: true }
  if (query) {
    q.$or = [
      { title: new RegExp(query, 'i') },
      { body: new RegExp(query, 'i') },
      { tags: new RegExp(query, 'i') }
    ]
  }
  if (categoryId) q.categoryId = categoryId
  const items = await Article.find(q).sort({ updatedAt: -1 }).lean()
  res.json(items)
}

export const getBySlug = async (req, res) => {
  const a = await Article.findOne({ slug: req.params.slug, published: true }).lean()
  if (!a) return res.status(404).json({ error: 'Not found' })
  res.json(a)
}

export const createArticle = async (req, res) => {
  const { title, body, categoryId, tags = [] } = req.body
  const a = await Article.create({ title, body, categoryId, tags, slug: slugify(title), published: true })
  res.status(201).json(a)
}

export const updateArticle = async (req, res) => {
  const updates = {}
  for (const f of ['title','body','categoryId','tags','published']) if (f in req.body) updates[f] = req.body[f]
  if (updates.title) updates.slug = updates.title ? updates.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'') : undefined
  const a = await Article.findByIdAndUpdate(req.params.id, updates, { new: true })
  res.json(a)
}
