const { nextInvoiceNumber } = require('./numbering');

// The next tax invoice of a branch with a GSTIN. Its GST details are frozen together with the number
const gstInvoice = async ({ code, gst }) => {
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

module.exports = { gstInvoice };
