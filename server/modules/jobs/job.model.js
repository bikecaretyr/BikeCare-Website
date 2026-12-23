const mongoose = require('mongoose');
const { JOB_PAYMENT_MODES } = require('../../shared/payments');
const { nextJobNumber } = require('../../shared/numbering');
const { roundMoney } = require('../../shared/money');

const spareItemSchema = new mongoose.Schema(
  {
    partId: { type: mongoose.Schema.Types.ObjectId, ref: 'Part' },
    partNumber: { type: String, trim: true }, // snapshot — primary identifier
    partName: { type: String, trim: true }, // snapshot — human label
    vendorBatchId: { type: mongoose.Schema.Types.ObjectId },
    vendorName: { type: String, trim: true },
    sellingPrice: { type: Number, min: 0 },
    qty: { type: Number, default: 1, min: 1 },
  },
  { _id: false }
);

// Billed items that are not inventory spares (outside parts, extra labour)
const extraItemSchema = new mongoose.Schema(
  {
    kind: { type: String, enum: ['part', 'labour'], required: true },
    description: { type: String, required: true, trim: true },
    qty: { type: Number, required: true, min: 0, default: 1 },
    rate: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const jobCardSchema = new mongoose.Schema(
  {
    jobNo: { type: String, unique: true },
    branch: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch', required: true },
    vehicleNumber: {
      type: String,
      required: [true, 'Vehicle number is required'],
      uppercase: true,
      trim: true,
    },
    brand: { type: String, required: [true, 'Brand is required'], trim: true },
    model: { type: String, trim: true },
    kmReading: { type: Number, min: 0 },
    customerName: { type: String, trim: true },
    customerPhone: { type: String, trim: true },
    serviceInDate: { type: Date, required: true, default: Date.now },
    expectedDelivery: Date,
    actualDelivery: Date,
    serviceMode: {
      type: String,
      enum: [
        'General Service',
        'Engine Repair',
        'Tyre Change',
        'Electrical Work',
        'Body Work',
        'Full Service',
        'Other',
      ],
      default: 'General Service',
    },

    complaint: { type: String, trim: true },
    mechanic: { type: String, required: [true, 'Mechanic is required'], trim: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    engineOil: { type: String, trim: true },
    sparesUsed: [spareItemSchema],
    // true once a cancelled job's spares have gone back into stock
    stockReturned: { type: Boolean, default: false },
    workDone: { type: String, trim: true },
    extraItems: [extraItemSchema],
    // Frozen when the tax invoice is first issued
    invoice: {
      number: String,
      issuedAt: Date,
      gstin: String,
      partsHsn: String,
      labourSac: String,
      partsRate: Number,
      labourRate: Number,
    },
    status: {
      type: String,
      enum: ['Received', 'In Progress', 'Ready', 'Delivered', 'Cancelled'],
      default: 'Received',
    },

    labourCharge: { type: Number, default: 0, min: 0 },
    waterWash: { type: Number, default: 0, min: 0 },
    sparesCost: { type: Number, default: 0, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    totalAmount: { type: Number, default: 0, min: 0 },
    paymentMode: {
      type: String,
      enum: JOB_PAYMENT_MODES,
      default: 'Cash',
    },
    paymentStatus: {
      type: String,
      enum: ['Paid', 'Pending', 'Partial'],
      default: 'Paid',
    },
    paidAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    balanceAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    paymentHistory: [
      {
        amount: { type: Number, required: true, min: 0 },
        mode: {
          type: String,
          enum: JOB_PAYMENT_MODES,
          required: true,
        },
        paidAt: {
          type: Date,
          default: Date.now,
        },
        note: String,
        receivedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
      },
    ],
    creditCollected: { type: Boolean, default: false },
    creditCollectedAt: Date,
    creditCollectedMode: String,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // null for superadmin
    lastModifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, toJSON: { virtuals: true } }
);

jobCardSchema.pre('save', async function () {
  if (!this.isNew) return;
  // The count is per branch and jobNo is unique across branches, so it includes the branch code
  const branch = await mongoose.model('Branch').findById(this.branch).select('code');
  if (!branch) throw new Error('Branch not found.');
  this.jobNo = await nextJobNumber(branch.code, this.branch);
});

// Auto-calculate sparesCost from structured sparesUsed, then total
jobCardSchema.pre('save', function () {
  this.sparesCost = (this.sparesUsed || []).reduce((sum, item) => sum + (item.sellingPrice || 0) * (item.qty || 1), 0);
  const extras = (this.extraItems || []).reduce((sum, item) => sum + item.qty * item.rate, 0);
  // Rounded to paise, or float noise would leave a paid job with a balance
  this.totalAmount = Math.max(
    0,
    roundMoney((this.labourCharge || 0) + (this.waterWash || 0) + this.sparesCost + extras - (this.discount || 0))
  );
  const totalPaid = (this.paymentHistory || []).reduce((sum, p) => sum + (p.amount || 0), 0);

  this.paidAmount = roundMoney(totalPaid);

  this.balanceAmount = Math.max(0, roundMoney(this.totalAmount - this.paidAmount));

  if (this.balanceAmount <= 0) {
    this.paymentStatus = 'Paid';
  } else if (this.paidAmount > 0) {
    this.paymentStatus = 'Partial';
  } else {
    this.paymentStatus = 'Pending';
  }
});

jobCardSchema.index({ branch: 1, createdAt: -1 });
jobCardSchema.index({ branch: 1, status: 1 });
jobCardSchema.index({ vehicleNumber: 1 });
jobCardSchema.index({ customerPhone: 1 });
jobCardSchema.index({ branch: 1, serviceInDate: -1 });
jobCardSchema.index({ paymentMode: 1, creditCollected: 1 });
jobCardSchema.index({ balanceAmount: 1 }, { partialFilterExpression: { balanceAmount: { $gt: 0 } } });

module.exports = mongoose.model('JobCard', jobCardSchema);
