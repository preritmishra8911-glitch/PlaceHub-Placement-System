const Student = require('../models/Student');
const User = require('../models/User');
const Application = require('../models/Application');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/students/me
exports.getMyProfile = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ user: req.user._id }).populate('placedAt', 'name');
  if (!student) {
    res.status(404);
    throw new Error('Student profile not found');
  }
  res.json({ ...student.toObject(), name: req.user.name, email: req.user.email });
});

// PUT /api/students/me
exports.updateMyProfile = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ user: req.user._id });
  if (!student) {
    res.status(404);
    throw new Error('Student profile not found');
  }

  const { name, phone, department, cgpa, backlogs, skills } = req.body;
  if (name) {
    req.user.name = name;
    await req.user.save();
  }
  if (phone !== undefined) student.phone = phone;
  if (department) student.department = department;
  if (cgpa !== undefined && cgpa !== '') student.cgpa = cgpa;
  if (backlogs !== undefined && backlogs !== '') student.backlogs = backlogs;
  if (skills !== undefined) {
    student.skills = Array.isArray(skills)
      ? skills
      : skills.split(',').map((s) => s.trim()).filter(Boolean);
  }

  await student.save();
  res.json(student);
});

// POST /api/students/resume
exports.uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('Please choose a file to upload');
  }
  const student = await Student.findOneAndUpdate(
    { user: req.user._id },
    { resume: `/uploads/${req.file.filename}` },
    { new: true }
  );
  res.json({ resume: student.resume });
});

// GET /api/students  (admin)  ?department=CSE&search=ravi&placed=true
exports.getStudents = asyncHandler(async (req, res) => {
  const { department, placed, search } = req.query;
  const filter = {};
  if (department) filter.department = department;
  if (placed) filter.placed = placed === 'true';

  let students = await Student.find(filter)
    .populate('user', 'name email')
    .populate('placedAt', 'name')
    .sort({ rollNo: 1 });

  if (search) {
    const q = search.toLowerCase();
    students = students.filter(
      (s) => s.user.name.toLowerCase().includes(q) || s.rollNo.toLowerCase().includes(q)
    );
  }
  res.json(students);
});

// DELETE /api/students/:id  (admin)
exports.deleteStudent = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) {
    res.status(404);
    throw new Error('Student not found');
  }
  await Application.deleteMany({ student: student._id });
  await User.findByIdAndDelete(student.user);
  await student.deleteOne();
  res.json({ message: 'Student removed' });
});
