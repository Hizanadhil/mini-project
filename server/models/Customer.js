import mongoose from 'mongoose'

const customerSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: true, trim: true },
    companyName: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    address: { type: String, trim: true },
    gstNumber: { type: String, trim: true },
    notes: { type: String, trim: true },
  },
  { timestamps: true },
)

export default mongoose.model('Customer', customerSchema)
