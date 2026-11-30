import mongoose from 'mongoose';

const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no confusing chars

function generateCode() {
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += CHARS[Math.floor(Math.random() * CHARS.length)];
  }
  return code;
}

const RoomSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      index: true,
    },
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    teacherName: { type: String, required: true },
    active: { type: Boolean, default: true },
    studentCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

RoomSchema.statics.generateUniqueCode = async function () {
  let code;
  let exists = true;
  while (exists) {
    code = generateCode();
    exists = await this.exists({ code });
  }
  return code;
};

export default mongoose.models.Room || mongoose.model('Room', RoomSchema);
