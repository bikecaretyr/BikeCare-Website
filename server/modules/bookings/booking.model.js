const mongoose = require('mongoose');
const { nextBookingRef } = require('../../shared/numbering');

const bookingSchema = new mongoose.Schema(
  {
    bookingRef: { type: String, unique: true },
    branch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Branch',
      required: true,
    },
    customerName: { type: String, required: true, trim: true },
    customerPhone: {
      type: String,
      required: true,
      trim: true,
      match: [/^[6-9]\d{9}$/, 'Provide a valid Indian phone number'],
    },
    customerEmail: { type: String, trim: true, lowercase: true },
    vehicleNumber: { type: String, trim: true, uppercase: true },
    vehicleBrand: { type: String, trim: true },
    vehicleModel: { type: String, trim: true },
    serviceRequested: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Service',
      },
    ],
    serviceNote: { type: String, trim: true },
    preferredDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Rejected', 'Completed', 'Cancelled'],
      default: 'Pending',
    },
    adminNote: { type: String, trim: true },
    confirmedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    confirmedAt: Date,
    convertedToJobCard: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JobCard',
      default: null,
    },
    ipAddress: String,
  },
  { timestamps: true }
);

bookingSchema.pre('save', async function () {
  if (this.isNew) this.bookingRef = await nextBookingRef();
});

bookingSchema.index({ branch: 1, createdAt: -1 });

module.exports = mongoose.model('Booking', bookingSchema);
