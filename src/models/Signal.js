import mongoose from 'mongoose';

// Stores student-to-teacher signals (gesture alerts + manual signals).
const SignalSchema = new mongoose.Schema(
  {
    roomCode: { type: String, required: true, uppercase: true, index: true },
    studentName: { type: String, required: true },
    gesture: { type: String, required: true }, // e.g. 'Question', 'Slow down'
    seen: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.models.Signal || mongoose.model('Signal', SignalSchema);
