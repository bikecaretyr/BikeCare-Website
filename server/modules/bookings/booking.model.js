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
    customerName: { type: String, required: true, trim: true, maxlength: [80, 'Name is too long'] },
    customerPhone: {
      type: String,
      required: true,
      trim: true,
      match: [/^[6-9]\d{9}$/, 'Provide a valid Indian phone number'],
    },
    customerEmail: { type: String, trim: true, lowercase: true, maxlength: [120, 'Email is too long'] },
    vehicleNumber: { type: String, trim: true, uppercase: true, maxlength: [20, 'Vehicle number is too long'] },
    vehicleBrand: { type: String, trim: true, maxlength: [40, 'Brand is too long'] },
    vehicleModel: { type: String, trim: true, maxlength: [40, 'Model is too long'] },
    serviceRequested: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Service',
      },
    ],
    serviceNote: { type: String, trim: true, maxlength: [500, 'Note is too long (500 characters)'] },
    preferredDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Rejected', 'Completed', 'Cancelled'],
      default: 'Pending',
    },
    adminNote: { type: String, trim: true, maxlength: [500, 'Note is too long (500 characters)'] },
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
