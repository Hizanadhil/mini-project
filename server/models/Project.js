import mongoose from 'mongoose'

const projectSchema = new mongoose.Schema(
  {
    projectName: { type: String, required: true, trim: true },
    client: { type: String, required: true, trim: true },
    startDate: { type: Date, required: true },
    deadline: { type: Date, required: true },
    budget: { type: Number, required: true, min: 0 },
    expenses: { type: Number, default: 0, min: 0 },
    completionPercent: { type: Number, default: 0, min: 0, max: 100 },
    status: {
      type: String,
      enum: ['Pending', 'Ongoing', 'Completed'],
      default: 'Pending',
    },
  },
  { timestamps: true },
)

export default mongoose.model('Project', projectSchema)
