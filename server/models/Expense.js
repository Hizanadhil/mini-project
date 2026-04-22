import mongoose from 'mongoose'

const expenseSchema = new mongoose.Schema(
  {
    expenseId: { type: String, required: true, unique: true },
    expenseTitle: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Materials', 'Labor', 'Transport', 'Maintenance', 'Miscellaneous'],
      required: true,
    },
    amount: { type: Number, required: true, min: 0 },
    date: { type: Date, required: true },
    project: { type: String, trim: true },
    paymentMethod: { type: String, trim: true },
    description: { type: String, trim: true },
    receiptName: { type: String, trim: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
)

export default mongoose.model('Expense', expenseSchema)
