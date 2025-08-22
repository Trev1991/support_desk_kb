import mongoose from 'mongoose'
const articleSchema = new mongoose.Schema({
  title: String,
  slug: { type: String, unique: true },
  body: String,
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  tags: [String],
  published: { type: Boolean, default: true }
}, { timestamps: true })
articleSchema.index({ title: 'text', body: 'text' })
export const Article = mongoose.model('Article', articleSchema)
