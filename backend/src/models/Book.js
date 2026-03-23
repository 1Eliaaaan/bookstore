const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      index: true,
    },
    author: {
      type: String,
      required: [true, 'Author is required'],
      trim: true,
      index: true,
    },
    year: {
      type: Number,
      required: [true, 'Publication year is required'],
      min: [1000, 'Year must be a valid year'],
      max: [new Date().getFullYear() + 1, 'Year cannot be in the future'],
    },
    status: {
      type: String,
      enum: {
        values: ['available', 'reserved'],
        message: 'Status must be either available or reserved',
      },
      default: 'available',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);


bookSchema.index({ title: 'text', author: 'text' });

module.exports = mongoose.model('Book', bookSchema);
