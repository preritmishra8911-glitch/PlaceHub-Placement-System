const User = require('../models/User');
const Student = require('../models/Student');
const Company = require('../models/Company');
const generateToken = require('../utils/generateToken');
const asyncHandler = require('../utils/asyncHandler');

const userResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

// POST /api/auth/register
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Name, email and password are required');
  }
  if (!['student', 'company'].includes(role)) {
    res.status(400);
    throw new Error('Role must be student or company');
  }

  if (role === 'student') {
    const { rollNo, department, cgpa } = req.body;
    if (!rollNo || !department || cgpa === undefined || cgpa === '') {
      res.status(400);
      throw new Error('Roll number, department and CGPA are required for students');
    }
  } else if (!req.body.companyName) {
    res.status(400);
    throw new Error('Company name is required');
  }

  const user = await User.create({ name, email, password, role });

  try {
    if (role === 'student') {
      await Student.create({
        user: user._id,
        rollNo: req.body.rollNo,
        department: req.body.department,
        cgpa: req.body.cgpa,
        backlogs: req.body.backlogs || 0,
        phone: req.body.phone,
      });
    } else {
      await Company.create({
        user: user._id,
        name: req.body.companyName,
        website: req.body.website,
        location: req.body.location,
      });
    }
  } catch (err) {
    // don't leave a half-created account behind
    await User.findByIdAndDelete(user._id);
    throw err;
  }

  res.status(201).json({ token: generateToken(user), user: userResponse(user) });
});

// POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  res.json({ token: generateToken(user), user: userResponse(user) });
});

// GET /api/auth/me
exports.getMe = asyncHandler(async (req, res) => {
  res.json({ user: userResponse(req.user) });
});
