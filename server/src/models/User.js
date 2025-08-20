import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
    lastSeenAt: { type: Date, default: null }
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
