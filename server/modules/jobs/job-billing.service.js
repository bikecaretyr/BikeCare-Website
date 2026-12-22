const JobCard = require('./job.model');
const Branch = require('../branches/branch.model');
const { findJob } = require('./jobs.service');
const { audit } = require('../../shared/audit');
const { AppError } = require('../../shared/errors');
const { BILL_FIELDS } = require('../../shared/branch');
const { actorId } = require('../../shared/actor');
const { roundMoney } = require('../../shared/money');
const { nextInvoiceNumber } = require('../../shared/numbering');
const { PAYMENT_MODES } = require('../../shared/payments');
const { withTransaction } = require('../../shared/transaction');

// The GST details are frozen on the job together with the number
const newInvoice = async ({ code, gst }) => {
  const issuedAt = new Date();
  return {
    number: await nextInvoiceNumber(code, issuedAt),
    issuedAt,
    gstin: gst.number,
    partsHsn: gst.partsHsn,
    labourSac: gst.labourSac,
    partsRate: gst.partsRate,
    labourRate: gst.labourRate,
  };
};

// Does nothing for jobs that are not billable yet or whose branch has no GST number
const issueInvoice = async (ctx, { id }) => {
  await withTransaction(async () => {
    const job = await findJob(ctx, id);
    if (job.invoice?.number || !['Ready', 'Delivered'].includes(job.status)) return;
    const branch = await Branch.findById(job.branch);
    if (!branch.gst?.number) return;

    const invoice = await newInvoice(branch);
    // Not job.save(): printing must not recalculate the job's totals
    await JobCard.updateOne({ _id: job._id }, { $set: { invoice } });
    await audit(ctx, {
      action: 'ISSUE_INVOICE',
      targetModel: 'JobCard',
      targetId: job._id,
      meta: { number: invoice.number },
    });
  });
  return JobCard.findById(id).populate('branch', BILL_FIELDS);
};

const assertPayable = (job, amount) => {
  if (job.status === 'Cancelled') throw new AppError('A cancelled job cannot take a payment.', 400);
  if (job.balanceAmount <= 0) throw new AppError('This job is already fully paid.', 400);
  if (amount > job.balanceAmount) throw new AppError(`Amount exceeds balance due (${job.balanceAmount}).`, 400);
};

const addPayment = async (ctx, { id, amount: received, mode, note }) => {
  const amount = roundMoney(Number(received));
  if (!(amount > 0)) throw new AppError('Valid payment amount required.', 400);
  if (!PAYMENT_MODES.includes(mode)) throw new AppError('Valid collection mode required.', 400);

  return withTransaction(async () => {
    const job = await findJob(ctx, id);
    assertPayable(job, amount);

    job.paymentHistory.push({ amount, mode, note: note || 'Payment collected', receivedBy: actorId(ctx.user) });
    // A credit job stays one until nothing is owed, or it would drop out of Credits
    if (job.paymentMode !== 'Credit' || amount >= job.balanceAmount) job.paymentMode = mode;
    job.lastModifiedBy = actorId(ctx.user);
    await job.save();
    await audit(ctx, { action: 'ADD_PAYMENT', targetModel: 'JobCard', targetId: job._id, meta: { amount, mode } });
    return job;
  });
};

module.exports = { issueInvoice, addPayment };
