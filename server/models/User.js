import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    sex: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
    },
    notifications: {
      showDashboardActivity: { type: Boolean, default: true },
      showNotificationIcon: { type: Boolean, default: true },
      emailAlerts: { type: Boolean, default: true },
    },
    region: String,
    currency: {
      type: String,
      default: 'USD',
    },
    company: {
      name: String,
      address: String,
      gstNumber: String,
      email: String,
      region: String,
      logo: String,
    },
    taxes: [
      {
        name: { type: String, required: true },
        percentage: { type: Number, required: true },
      },
    ],
    role: {
      type: String,
      enum: ['Admin', 'Employee'],
      default: 'Employee',
    },
    resetToken: String,
    resetTokenExpiresAt: Date,
  },
  { timestamps: true },
)

export default mongoose.model('User', userSchema)
