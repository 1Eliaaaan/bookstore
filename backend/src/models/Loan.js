const mongoose = require('mongoose');

const loanSchema = new mongoose.Schema(
  {
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: [true, 'Book reference is required'],
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
    },
    type: {
      type: String,
      enum: {
        values: ['loan', 'reservation'],
        message: 'Type must be either loan or reservation',
      },
      required: true,
    },
    status: {
      type: String,
      enum: {
        values: ['active', 'returned', 'cancelled'],
        message: 'Status must be active, returned, or cancelled',
      },
      default: 'active',
    },
    loanDate: {
      type: Date,
      default: Date.now,
    },
    returnDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

loanSchema.index({ user: 1, status: 1 });
loanSchema.index({ book: 1, status: 1 });

module.exports = mongoose.model('Loan', loanSchema);
