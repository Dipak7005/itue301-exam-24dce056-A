const mongoose = require('mongoose');

// Schema for parcel dispatch/collection hubs
const hubSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Hub name is required'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    pincode: {
      type: String,
      required: [true, 'Pincode is required'],
      match: [/^\d{6}$/, 'Pincode must be a 6-digit number'],
    },
    isOperational: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Explicit third argument ensures the MongoDB collection is named "Hub"
module.exports = mongoose.model('Hub', hubSchema, 'Hub');
