const Job = require('../models/Job');
const Company = require('../models/Company');
const Student = require('../models/Student');
const Application = require('../models/Application');
const checkEligibility = require('../utils/eligibility');
const asyncHandler = require('../utils/asyncHandler');

// make sure a company user only touches its own jobs
const getOwnedJob = async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    res.status(404);
    throw new Error('Job not found');
  }
  if (req.user.role === 'company') {
    const company = await Company.findOne({ user: req.user._id });
    if (!company || String(company._id) !== String(job.company)) {
      res.status(403);
      throw new Error('You can only modify your own job postings');
    }
  }
  return job;
};

// GET /api/jobs
exports.getJobs = asyncHandler(async (req, res) => {
  const { role } = req.user;

  if (role === 'company') {
    const company = await Company.findOne({ user: req.user._id });
    const jobs = await Job.find({ company: company._id }).sort({ createdAt: -1 }).lean();
    const counts = await Application.aggregate([
      { $match: { job: { $in: jobs.map((j) => j._id) } } },
      { $group: { _id: '$job', count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
    return res.json(jobs.map((j) => ({ ...j, applicants: countMap[String(j._id)] || 0 })));
  }

  if (role === 'admin') {
    const jobs = await Job.find().populate('company', 'name').sort({ createdAt: -1 }).lean();
    const counts = await Application.aggregate([{ $group: { _id: '$job', count: { $sum: 1 } } }]);
    const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
    return res.json(jobs.map((j) => ({ ...j, applicants: countMap[String(j._id)] || 0 })));
  }

  // student: attach eligibility + whether they already applied
  const student = await Student.findOne({ user: req.user._id });
  const approved = await Company.find({ approved: true }).select('_id');
  const jobs = await Job.find({ isActive: true, company: { $in: approved.map((c) => c._id) } })
    .populate('company', 'name location website')
    .sort({ deadline: 1 })
    .lean();
  const myApps = await Application.find({ student: student._id }).select('job');
  const appliedSet = new Set(myApps.map((a) => String(a.job)));

  res.json(
    jobs.map((job) => ({
      ...job,
      applied: appliedSet.has(String(job._id)),
      eligibility: checkEligibility(student, job),
    }))
  );
});

// GET /api/jobs/:id
exports.getJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id).populate('company', 'name location website');
  if (!job) {
    res.status(404);
    throw new Error('Job not found');
  }
  res.json(job);
});

// POST /api/jobs
exports.createJob = asyncHandler(async (req, res) => {
  let companyId = req.body.company;

  if (req.user.role === 'company') {
    const company = await Company.findOne({ user: req.user._id });
    if (!company.approved) {
      res.status(403);
      throw new Error('Your company is waiting for admin approval');
    }
    companyId = company._id;
  } else if (!companyId) {
    res.status(400);
    throw new Error('Company is required');
  }

  const { title, description, location, ctc, vacancies, minCGPA, maxBacklogs, departments, deadline } =
    req.body;

  const job = await Job.create({
    company: companyId,
    title,
    description,
    location,
    ctc,
    vacancies,
    minCGPA,
    maxBacklogs,
    departments: departments || [],
    deadline,
  });
  res.status(201).json(job);
});

// PUT /api/jobs/:id
exports.updateJob = asyncHandler(async (req, res) => {
  const job = await getOwnedJob(req, res);
  const fields = ['title', 'description', 'location', 'ctc', 'vacancies', 'minCGPA',
    'maxBacklogs', 'departments', 'deadline', 'isActive'];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) job[f] = req.body[f];
  });
  await job.save();
  res.json(job);
});

// DELETE /api/jobs/:id
exports.deleteJob = asyncHandler(async (req, res) => {
  const job = await getOwnedJob(req, res);
  await Application.deleteMany({ job: job._id });
  await job.deleteOne();
  res.json({ message: 'Job deleted' });
});
