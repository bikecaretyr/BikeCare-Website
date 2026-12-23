const mongoose = require('mongoose');
const { PAYMENT_MODES } = require('../../shared/payments');
const { nextCreditNoteNumber } = require('../../shared/numbering');

const ref = (model) => ({ type: mongoose.Schema.Types.ObjectId, ref: model });
const money = { type: Number, default: 0, min: 0 };

const returnedItemSchema = new mongoose.Schema(
  {
    partId: { ...ref('Part'), required: true },
    partNumber: { type: String, trim: true },
    partName: { type: String, trim: true },
    vendorBatchId: { type: mongoose.Schema.Types.ObjectId, required: true },
    qty: { type: Number, required: true, min: 1 },
    sellingPrice: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const creditNoteSchema = new mongoose.Schema(
  {
    number: { type: String, unique: true },
    sale: { ...ref('Sale'), required: true },
    branch: { ...ref('Branch'), required: true },
    items: [returnedItemSchema],
    grossAmount: money,
    discountShare: money,
    totalAmount: money,
    balanceReduced: money,
    refundAmount: money,
    refundMode: { type: String, enum: PAYMENT_MODES },
    reason: { type: String, trim: true },
    gstin: String,
    partsHsn: String,
    partsRate: Number,
    originalNumber: String,
    originalDate: Date,
    issuedAt: { type: Date, default: Date.now },
    createdBy: ref('User'), // null for superadmin
  },
  { timestamps: true }
);

creditNoteSchema.pre('save', async function () {
  if (!this.isNew) return;
  const branch = await mongoose.model('Branch').findById(this.branch).select('code');
  if (!branch) throw new Error('Branch not found.');
  this.number = await nextCreditNoteNumber(branch.code, this.issuedAt);
});

creditNoteSchema.index({ sale: 1 });

module.exports = mongoose.model('CreditNote', creditNoteSchema);
