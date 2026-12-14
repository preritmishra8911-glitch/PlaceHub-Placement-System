const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    location: { type: String, default: 'On-site' },
    ctc: { type: Number, required: true }, // in LPA
    vacancies: { type: Number, default: 1 },
    minCGPA: { type: Number, default: 0 },
    maxBacklogs: { type: Number, default: 0 },
    departments: [String],
    deadline: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

jobSchema.index({ company: 1, deadline: 1 });

module.exports = mongoose.model('Job', jobSchema);
