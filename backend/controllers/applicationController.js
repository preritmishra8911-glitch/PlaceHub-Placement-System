const Application = require('../models/Application');
const Job = require('../models/Job');
const Student = require('../models/Student');
const Company = require('../models/Company');
const checkEligibility = require('../utils/eligibility');
const asyncHandler = require('../utils/asyncHandler');

// POST /api/jobs/:id/apply
exports.applyToJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    res.status(404);
    throw new Error('Job not found');
  }

  const student = await Student.findOne({ user: req.user._id });
  const { eligible, reasons } = checkEligibility(student, job);
  if (!eligible) {
    res.status(400);
    throw new Error(reasons[0]);
  }
  if (!student.resume) {
    res.status(400);
    throw new Error('Upload your resume before applying');
  }

  const exists = await Application.findOne({ student: student._id, job: job._id });
  if (exists) {
    res.status(400);
    throw new Error('You have already applied for this job');
  }

  const application = await Application.create({ student: student._id, job: job._id });
  res.status(201).json(application);
});

// GET /api/applications/me
exports.getMyApplications = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ user: req.user._id });
  const applications = await Application.find({ student: student._id })
    .populate({ path: 'job', populate: { path: 'company', select: 'name' } })
    .sort({ createdAt: -1 });
  res.json(applications);
});

// GET /api/applications  (admin)
exports.getAllApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find()
    .populate({ path: 'student', populate: { path: 'user', select: 'name email' } })
    .populate({ path: 'job', select: 'title company', populate: { path: 'company', select: 'name' } })
    .sort({ createdAt: -1 });
  res.json(applications);
});

// GET /api/applications/job/:jobId  (company owner / admin)
exports.getJobApplications = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  if (!job) {
    res.status(404);
    throw new Error('Job not found');
  }
  if (req.user.role === 'company') {
    const company = await Company.findOne({ user: req.user._id });
    if (String(company._id) !== String(job.company)) {
      res.status(403);
      throw new Error('Not your job posting');
    }
  }

  const applications = await Application.find({ job: job._id })
    .populate({ path: 'student', populate: { path: 'user', select: 'name email' } })
    .sort({ createdAt: -1 });
  res.json({ job, applications });
});

// PATCH /api/applications/:id/status
exports.updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['applied', 'shortlisted', 'rejected', 'selected'].includes(status)) {
    res.status(400);
    throw new Error('Invalid status');
  }

  const application = await Application.findById(req.params.id).populate('job');
  if (!application) {
    res.status(404);
    throw new Error('Application not found');
  }

  if (req.user.role === 'company') {
    const company = await Company.findOne({ user: req.user._id });
    if (String(company._id) !== String(application.job.company)) {
      res.status(403);
      throw new Error('Not your job posting');
    }
  }

  application.status = status;
  await application.save();

  // keep the student's placed flag in sync
  const student = await Student.findById(application.student);
  if (status === 'selected') {
    student.placed = true;
    student.placedAt = application.job.company;
  } else {
    const stillSelected = await Application.findOne({
      student: student._id,
      status: 'selected',
    });
    if (!stillSelected) {
      student.placed = false;
      student.placedAt = undefined;
    }
  }
  await student.save();

  res.json(application);
});
