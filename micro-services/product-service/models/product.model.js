const mongoose = require('mongoose');

const attributeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  value: { type: String, required: true }
}, { _id: false });

const imageSchema = new mongoose.Schema({
  url: { type: String, required: true },
  altText: { type: String }
}, { _id: false });

const variantSchema = new mongoose.Schema({
  sku: { type: String, required: true },
  attributes: { type: Map, of: String }, // e.g., { size: 'M', color: 'Red' }
  stock: { type: Number, required: true },
  price: { type: Number } // Optional override of base price
}, { _id: false });

const referenceSchema = new mongoose.Schema({
  id: { type: mongoose.Schema.Types.ObjectId, required: true },
  name: { type: String, required: true }
}, { _id: false });

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true }, // URL-friendly name
  description: { type: String },
  shortDescription: { type: String },
  price: { type: Number, required: true },
  discountPrice: { type: Number },
  currency: { type: String, default: 'USD' },
  stock: { type: Number, default: 0, required: true },

  category: referenceSchema,
  subCategory: referenceSchema,
  brand: referenceSchema,

  images: [imageSchema],
  variants: [variantSchema],
  attributes: [attributeSchema],

  averageRating: { type: Number, default: 0 },
  numOfReviews: { type: Number, default: 0 },

  isFeatured: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  status: { type: String, enum: ['AVAILABLE', 'UNAVAILABLE'], default: 'AVAILABLE' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Update `updatedAt` on save
productSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});
productSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('Products', productSchema);
