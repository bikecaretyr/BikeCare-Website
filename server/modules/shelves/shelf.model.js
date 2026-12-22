const mongoose = require('mongoose');

// ' rack  a1 ' and 'RACK A1' are the same shelf
const shelfName = (value) =>
  String(value ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .toUpperCase();

// Also the type of the shelf on a part, so both are always written alike
const shelfField = { type: String, set: shelfName, maxlength: [40, 'Shelf name can have at most 40 characters'] };

// The shelves a branch has used. Parts hold the name; this list keeps shelves that are empty for now.
const shelfSchema = new mongoose.Schema(
  {
    branch: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch', required: true },
    name: { ...shelfField, required: [true, 'Shelf name is required'] },
  },
  { timestamps: true }
);

shelfSchema.index({ branch: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Shelf', shelfSchema);
module.exports.shelfName = shelfName;
module.exports.shelfField = shelfField;
