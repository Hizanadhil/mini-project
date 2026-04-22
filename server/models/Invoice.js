import mongoose from 'mongoose'

const invoiceSchema = new mongoose.Schema(
  {
    invoiceId: { type: String, required: true, unique: true },
    quoteId: { type: String }, // Optional reference to quotation
    customerName: { type: String, required: true },
    customerEmail: { type: String },
    customerPhone: { type: String },
    projectName: { type: String, required: true },
    date: { type: Date, required: true },
    dueDate: { type: Date, required: true },
    items: [
      {
        itemName: { type: String, required: true },
        quantity: { type: Number, required: true },
        unitPrice: { type: Number, required: true },
        taxPercent: { type: Number, default: 0 },
        discountPercent: { type: Number, default: 0 },
      },
    ],
    status: {
      type: String,
      enum: ['Unpaid', 'Partially Paid', 'Paid', 'Overdue', 'Cancelled'],
      default: 'Unpaid',
    },
    subtotal: { type: Number, required: true },
    taxAmount: { type: Number, required: true },
    discountAmount: { type: Number, required: true },
    finalTotal: { type: Number, required: true },
    notes: String,
  },
  { timestamps: true },
)

export default mongoose.model('Invoice', invoiceSchema)
