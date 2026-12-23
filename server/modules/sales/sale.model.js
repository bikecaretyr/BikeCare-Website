const mongoose = require('mongoose');
const { PAYMENT_MODES } = require('../../shared/payments');
const { gstinField } = require('../../shared/gstin');
const { nextSaleNumber } = require('../../shared/numbering');
const { toPaise } = require('../../shared/money');

const ref = (model) => ({ type: mongoose.Schema.Types.ObjectId, ref: model });
const money = { type: Number, default: 0, min: 0 };

const saleItemSchema = new mongoose.Schema(
  {
    partId: { ...ref('Part'), required: true },
    partNumber: { type: String, trim: true },
    partName: { type: String, trim: true },
    vendorBatchId: { type: mongoose.Schema.Types.ObjectId, required: true },
    vendorName: { type: String, trim: true },
    sellingPrice: { type: Number, required: true, min: 0 },
    qty: { type: Number, required: true, min: 1 },
    returnedQty: money,
  },
  { _id: false }
);

const paymentSchema = new mongoose.Schema({
  amount: { type: Number, required: true, min: 0 },
  mode: { type: String, enum: PAYMENT_MODES, required: true },
  paidAt: { type: Date, default: Date.now },
  note: String,
  receivedBy: ref('User'),
});

const subtotalPaise = (items) => items.reduce((sum, item) => sum + toPaise(item.sellingPrice) * item.qty, 0);

const saleSchema = new mongoose.Schema(
  {
    saleNo: { type: String, unique: true },
    branch: { ...ref('Branch'), required: true },
    customerName: { type: String, trim: true },
    customerPhone: { type: String, trim: true },
    customerGstin: gstinField,
    items: [saleItemSchema],
    subtotal: money,
    discount: {
      ...money,
      validate: {
        validator: function (value) {
          return toPaise(value) <= subtotalPaise(this.items);
        },
        message: 'Discount cannot exceed the subtotal.',
      },
    },
    totalAmount: money,
    // Total value of all credit notes, and the part of it paid back to the customer
    creditedAmount: money,
    refundedAmount: money,
    paidAmount: money,
    balanceAmount: money,
    paymentStatus: { type: String, enum: ['Paid', 'Partial', 'Pending'], default: 'Paid' },
    paymentHistory: [paymentSchema],
    status: { type: String, enum: ['Completed', 'Partially Returned', 'Returned'], default: 'Completed' },
    note: { type: String, trim: true },
    // Frozen when the tax invoice is issued
    invoice: {
      number: String,
      issuedAt: Date,
      gstin: String,
      partsHsn: String,
      partsRate: Number,
    },
    createdBy: ref('User'), // null for superadmin
  },
  { timestamps: true }
);

saleSchema.pre('save', async function () {
  if (!this.isNew) return;
  const branch = await mongoose.model('Branch').findById(this.branch).select('code');
  if (!branch) throw new Error('Branch not found.');
  this.saleNo = await nextSaleNumber(branch.code, this.branch);
});

const paymentStatusOf = (balance, received) => {
  if (balance <= 0) return 'Paid';
  return received > 0 ? 'Partial' : 'Pending';
};

const statusOf = (items) => {
  if (!items.some((item) => item.returnedQty > 0)) return 'Completed';
  return items.every((item) => item.returnedQty >= item.qty) ? 'Returned' : 'Partially Returned';
};

saleSchema.pre('save', function () {
  const subtotal = subtotalPaise(this.items);
  const total = subtotal - toPaise(this.discount);
  const paid = this.paymentHistory.reduce((sum, payment) => sum + toPaise(payment.amount), 0);
  const received = paid - toPaise(this.refundedAmount);
  const balance = Math.max(0, total - toPaise(this.creditedAmount) - received);

  this.subtotal = subtotal / 100;
  this.totalAmount = total / 100;
  this.paidAmount = paid / 100;
  this.balanceAmount = balance / 100;
  this.paymentStatus = paymentStatusOf(balance, received);
  this.status = statusOf(this.items);
});

saleSchema.index({ branch: 1, createdAt: -1 });
saleSchema.index({ balanceAmount: 1 });
saleSchema.index({ customerPhone: 1 });
saleSchema.index(
  { 'invoice.number': 1 },
  { unique: true, partialFilterExpression: { 'invoice.number': { $type: 'string' } } }
);

module.exports = mongoose.model('Sale', saleSchema);
