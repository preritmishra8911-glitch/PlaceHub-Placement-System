const Company = require('../models/Company');
const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/companies  (admin)
exports.getCompanies = asyncHandler(async (req, res) => {
  const companies = await Company.find().populate('user', 'email name').sort({ createdAt: -1 });
  const jobCounts = await Job.aggregate([{ $group: { _id: '$company', count: { $sum: 1 } } }]);
  const countMap = Object.fromEntries(jobCounts.map((j) => [String(j._id), j.count]));

  res.json(companies.map((c) => ({ ...c.toObject(), jobCount: countMap[String(c._id)] || 0 })));
});

// POST /api/companies  (admin registers a company directly)
exports.createCompany = asyncHandler(async (req, res) => {
  const { companyName, email, password, website, location, description } = req.body;
  if (!companyName || !email || !password) {
    res.status(400);
    throw new Error('Company name, email and password are required');
  }

  const user = await User.create({ name: companyName, email, password, role: 'company' });
  try {
    const company = await Company.create({
      user: user._id,
      name: companyName,
      website,
      location,
      description,
      approved: true,
    });
    res.status(201).json(company);
  } catch (err) {
    await User.findByIdAndDelete(user._id);
    throw err;
  }
});

// GET /api/companies/me
exports.getMyCompany = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ user: req.user._id });
  if (!company) {
    res.status(404);
    throw new Error('Company profile not found');
  }
  res.json(company);
});

// PUT /api/companies/me
exports.updateMyCompany = asyncHandler(async (req, res) => {
  const { name, website, location, description } = req.body;
  const company = await Company.findOneAndUpdate(
    { user: req.user._id },
    { name, website, location, description },
    { new: true, runValidators: true }
  );
  res.json(company);
});

// PATCH /api/companies/:id/approve  (admin)
exports.toggleApproval = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) {
    res.status(404);
    throw new Error('Company not found');
  }
  company.approved = !company.approved;
  await company.save();
  res.json(company);
});

// DELETE /api/companies/:id  (admin)
exports.deleteCompany = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) {
    res.status(404);
    throw new Error('Company not found');
  }
  const jobs = await Job.find({ company: company._id }).select('_id');
  await Application.deleteMany({ job: { $in: jobs.map((j) => j._id) } });
  await Job.deleteMany({ company: company._id });
  await User.findByIdAndDelete(company.user);
  await company.deleteOne();
  res.json({ message: 'Company removed' });
});
