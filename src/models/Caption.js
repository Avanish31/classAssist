import mongoose from 'mongoose';

// Stores finalized speech captions from the teacher, broadcast to students.
const CaptionSchema = new mongoose.Schema(
  {
    roomCode: { type: String, required: true, uppercase: true, index: true },
    text: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.models.Caption || mongoose.model('Caption', CaptionSchema);
