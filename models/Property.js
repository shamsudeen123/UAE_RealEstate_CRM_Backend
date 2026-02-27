const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    propertyType: {
      type: String,
      enum: ['apartment', 'villa', 'townhouse', 'office', 'retail', 'land', 'warehouse'],
      required: true,
    },
    purpose: { type: String, enum: ['sale', 'rent', 'both'], required: true },
    status: {
      type: String,
      enum: ['available', 'reserved', 'sold', 'rented', 'off-market'],
      default: 'available',
    },
    emirate: {
      type: String,
      enum: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain'],
      required: true,
    },
    community: { type: String, trim: true },
    address: { type: String, trim: true },
    price: { type: Number, min: 0 },
    rentPrice: { type: Number, min: 0 },
    bedrooms: { type: Number, min: 0, default: 0 },
    bathrooms: { type: Number, min: 0, default: 0 },
    areaSqft: { type: Number, min: 0 },
    floor: { type: Number },
    furnishing: { type: String, enum: ['unfurnished', 'semi-furnished', 'furnished'], default: 'unfurnished' },
    amenities: [{ type: String }],
    developer: { type: String, trim: true },
    reraNo: { type: String, trim: true },
    permitNo: { type: String, trim: true },
    listingAgent: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    owner: {
      name: { type: String, trim: true },
      phone: { type: String, trim: true },
      email: { type: String, trim: true, lowercase: true },
    },
    images: [{ type: String }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date },
  },
  { timestamps: true }
);

propertySchema.index({ emirate: 1, status: 1 });
propertySchema.index({ propertyType: 1 });
propertySchema.index({ purpose: 1 });
propertySchema.index({ listingAgent: 1 });
propertySchema.index({ isDeleted: 1 });

module.exports = mongoose.model('Property', propertySchema);
