const Student = require('../models/Student');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');
const asyncHandler = require('../utils/asyncHandler');

const PLACEMENT_TARGET = 75;

// GET /api/admin/stats
exports.getDashboardStats = asyncHandler(async (req, res) => {
  const now = new Date();

  const [totalStudents, placedStudents, activeJobs, totalCompanies, pendingCompanies] =
    await Promise.all([
      Student.countDocuments(),
      Student.countDocuments({ placed: true }),
      Job.countDocuments({ isActive: true, deadline: { $gte: now } }),
      Company.countDocuments({ approved: true }),
      Company.countDocuments({ approved: false }),
    ]);

  const placementRate = totalStudents
    ? Number(((placedStudents / totalStudents) * 100).toFixed(1))
    : 0;

  // department wise placement numbers
  const departments = await Student.aggregate([
    {
      $group: {
        _id: '$department',
        total: { $sum: 1 },
        placed: { $sum: { $cond: ['$placed', 1, 0] } },
      },
    },
    {
      $project: {
        _id: 0,
        department: '$_id',
        total: 1,
        placed: 1,
        rate: { $round: [{ $multiply: [{ $divide: ['$placed', '$total'] }, 100] }, 1] },
      },
    },
    { $sort: { department: 1 } },
  ]);

  const needsAttention = departments
    .filter((d) => d.rate < PLACEMENT_TARGET)
    .sort((a, b) => a.rate - b.rate);

  // companies with most selections
  const topRecruiters = await Application.aggregate([
    { $match: { status: 'selected' } },
    { $lookup: { from: 'jobs', localField: 'job', foreignField: '_id', as: 'job' } },
    { $unwind: '$job' },
    {
      $group: {
        _id: '$job.company',
        placements: { $sum: 1 },
        avgCTC: { $avg: '$job.ctc' },
      },
    },
    { $lookup: { from: 'companies', localField: '_id', foreignField: '_id', as: 'company' } },
    { $unwind: '$company' },
    {
      $project: {
        _id: 0,
        name: '$company.name',
        placements: 1,
        avgCTC: { $round: ['$avgCTC', 2] },
      },
    },
    { $sort: { placements: -1 } },
    { $limit: 5 },
  ]);

  // closest deadlines
  const upcoming = await Job.find({ isActive: true, deadline: { $gte: now } })
    .populate('company', 'name')
    .sort({ deadline: 1 })
    .limit(5)
    .lean();
  const upcomingDeadlines = await Promise.all(
    upcoming.map(async (job) => ({
      _id: job._id,
      title: job.title,
      company: job.company.name,
      deadline: job.deadline,
      applicants: await Application.countDocuments({ job: job._id }),
    }))
  );

  res.json({
    totalStudents,
    placedStudents,
    placementRate,
    activeJobs,
    totalCompanies,
    pendingCompanies,
    target: PLACEMENT_TARGET,
    departments,
    needsAttention,
    topRecruiters,
    upcomingDeadlines,
  });
});

// GET /api/admin/analytics
exports.getAnalytics = asyncHandler(async (req, res) => {
  const statusBreakdown = await Application.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } },
    { $project: { _id: 0, status: '$_id', count: 1 } },
  ]);

  const monthly = await Application.aggregate([
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
        applications: { $sum: 1 },
        selected: { $sum: { $cond: [{ $eq: ['$status', 'selected'] }, 1, 0] } },
      },
    },
    { $project: { _id: 0, month: '$_id', applications: 1, selected: 1 } },
    { $sort: { month: 1 } },
  ]);

  // package distribution of selected students
  const packages = await Application.aggregate([
    { $match: { status: 'selected' } },
    { $lookup: { from: 'jobs', localField: 'job', foreignField: '_id', as: 'job' } },
    { $unwind: '$job' },
    {
      $bucket: {
        groupBy: '$job.ctc',
        boundaries: [0, 4, 6, 8, 12, 100],
        default: 'other',
        output: { count: { $sum: 1 } },
      },
    },
  ]);
  const labels = { 0: 'Below 4 LPA', 4: '4 - 6 LPA', 6: '6 - 8 LPA', 8: '8 - 12 LPA', 12: '12+ LPA' };
  const packageRanges = packages.map((p) => ({ range: labels[p._id] || 'Other', count: p.count }));

  res.json({ statusBreakdown, monthly, packageRanges });
});
