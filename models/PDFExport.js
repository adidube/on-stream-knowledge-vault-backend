const mongoose = require('mongoose');

const PDFExportSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    exportType: {
      type: String,
      enum: ['Single', 'Multiple', 'DateRange', 'Monthly', 'Yearly', 'FormulaDiary', 'CompleteVault'],
      required: true,
    },
    fileUrl: {
      type: String, // Cloudinary path or simulated path
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('PDFExport', PDFExportSchema);
