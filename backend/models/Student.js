const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    rollNo: { type: String, required: true, unique: true, uppercase: true, trim: true },
    department: { type: String, required: true },
    cgpa: { type: Number, required: true, min: 0, max: 10 },
    backlogs: { type: Number, default: 0, min: 0 },
    phone: String,
    skills: [String],
    resume: { type: String, default: '' },
    placed: { type: Boolean, default: false },
    placedAt: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Student', studentSchema);
