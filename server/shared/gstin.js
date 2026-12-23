const GSTIN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

const gstinField = {
  type: String,
  trim: true,
  uppercase: true,
  validate: {
    validator: (value) => !value || GSTIN.test(value),
    message: 'Invalid GST number. It has 15 characters, e.g. 33ABCDE1234F1Z5.',
  },
};

module.exports = { GSTIN, gstinField };
