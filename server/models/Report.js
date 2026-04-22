import mongoose from 'mongoose'

const reportSchema = new mongoose.Schema(
  {
    reportType: {
      type: String,
      enum: ['Financial', 'Revenue', 'Expense', 'ProfitLoss'],
      required: true,
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    generatedBy: { type: String, required: true },
    summary: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
)

export default mongoose.model('Report', reportSchema)
