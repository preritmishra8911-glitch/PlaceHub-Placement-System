// Fills the database with demo data:  npm run seed
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const User = require('./models/User');
const Student = require('./models/Student');
const Company = require('./models/Company');
const Job = require('./models/Job');
const Application = require('./models/Application');

const DAY = 24 * 60 * 60 * 1000;
const daysFromNow = (n) => new Date(Date.now() + n * DAY);

const firstNames = ['Aarav', 'Vivaan', 'Aditya', 'Ishaan', 'Rohan', 'Karthik', 'Arjun', 'Nikhil',
  'Priya', 'Ananya', 'Sneha', 'Divya', 'Meera', 'Kavya', 'Neha', 'Pooja', 'Rahul', 'Suresh',
  'Harsha', 'Lakshmi'];
const lastNames = ['Sharma', 'Reddy', 'Nair', 'Patel', 'Iyer', 'Gupta', 'Kumar', 'Singh', 'Menon', 'Das'];

const departments = [
  { code: 'CSE', count: 12, placedRate: 0.9 },
  { code: 'ECE', count: 10, placedRate: 0.8 },
  { code: 'EEE', count: 8, placedRate: 0.6 },
  { code: 'MECH', count: 9, placedRate: 0.55 },
  { code: 'CIVIL', count: 6, placedRate: 0.5 },
];

const companies = [
  { name: 'TCS', location: 'Chennai', website: 'https://www.tcs.com', approved: true },
  { name: 'Infosys', location: 'Bengaluru', website: 'https://www.infosys.com', approved: true },
  { name: 'Wipro', location: 'Hyderabad', website: 'https://www.wipro.com', approved: true },
  { name: 'Zoho', location: 'Chennai', website: 'https://www.zoho.com', approved: true },
  { name: 'L&T Construction', location: 'Mumbai', website: 'https://www.larsentoubro.com', approved: true },
  { name: 'Bosch', location: 'Bengaluru', website: 'https://www.bosch.in', approved: true },
  { name: 'Nimbus Labs', location: 'Pune', website: 'https://nimbuslabs.example', approved: false },
];

const jobTemplates = [
  { c: 'TCS', title: 'Systems Engineer', ctc: 7.5, cgpa: 6.5, backlogs: 0, depts: ['CSE', 'ECE', 'EEE'], days: 12 },
  { c: 'TCS', title: 'Digital Associate', ctc: 7, cgpa: 6, backlogs: 1, depts: [], days: 3 },
  { c: 'Infosys', title: 'Software Engineer', ctc: 8.2, cgpa: 7, backlogs: 0, depts: ['CSE', 'ECE'], days: 8 },
  { c: 'Infosys', title: 'Power Programmer', ctc: 9.5, cgpa: 8, backlogs: 0, depts: ['CSE'], days: 20 },
  { c: 'Wipro', title: 'Project Engineer', ctc: 6.5, cgpa: 6, backlogs: 1, depts: ['CSE', 'ECE', 'EEE', 'MECH'], days: 5 },
  { c: 'Zoho', title: 'Member Technical Staff', ctc: 10, cgpa: 7.5, backlogs: 0, depts: ['CSE'], days: 15 },
  { c: 'Zoho', title: 'Hardware Support Engineer', ctc: 5.5, cgpa: 6.5, backlogs: 0, depts: ['ECE', 'EEE'], days: -4 },
  { c: 'L&T Construction', title: 'Graduate Engineer Trainee', ctc: 5.8, cgpa: 6.5, backlogs: 0, depts: ['CIVIL', 'MECH'], days: 10 },
  { c: 'L&T Construction', title: 'Site Engineer', ctc: 4.8, cgpa: 6, backlogs: 1, depts: ['CIVIL'], days: 2 },
  { c: 'Bosch', title: 'Design Engineer', ctc: 8, cgpa: 7.5, backlogs: 0, depts: ['MECH', 'EEE'], days: 18 },
  { c: 'Bosch', title: 'Embedded Software Trainee', ctc: 9, cgpa: 7.5, backlogs: 0, depts: ['ECE', 'CSE'], days: 25 },
];

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const writeSampleResume = () => {
  const file = path.join(__dirname, 'uploads', 'sample-resume.pdf');
  const pdf = `%PDF-1.1
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 100]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj
4 0 obj<</Length 44>>stream
BT /F1 14 Tf 20 50 Td (Sample resume) Tj ET
endstream
endobj
5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj
trailer<</Root 1 0 R>>
%%EOF`;
  fs.writeFileSync(file, pdf);
};

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected, clearing old data...');
  await Promise.all([
    User.deleteMany(), Student.deleteMany(), Company.deleteMany(),
    Job.deleteMany(), Application.deleteMany(),
  ]);

  writeSampleResume();

  await User.create({ name: 'Placement Officer', email: 'admin@placement.com', password: 'admin123', role: 'admin' });

  // companies
  const companyDocs = {};
  for (const c of companies) {
    const slug = c.name.toLowerCase().replace(/[^a-z]/g, '');
    const user = await User.create({
      name: c.name, email: `hr@${slug}.com`, password: 'password123', role: 'company',
    });
    companyDocs[c.name] = await Company.create({
      user: user._id,
      name: c.name,
      location: c.location,
      website: c.website,
      approved: c.approved,
      description: `${c.name} campus hiring programme.`,
    });
  }

  // jobs
  const jobs = [];
  for (const t of jobTemplates) {
    jobs.push(
      await Job.create({
        company: companyDocs[t.c]._id,
        title: t.title,
        description: `${t.title} role at ${t.c}. Training is provided for the first three months. Selected candidates will be placed based on business requirements.`,
        location: companyDocs[t.c].location,
        ctc: t.ctc,
        vacancies: 5 + Math.floor(Math.random() * 20),
        minCGPA: t.cgpa,
        maxBacklogs: t.backlogs,
        departments: t.depts,
        deadline: daysFromNow(t.days),
      })
    );
  }

  // students
  const students = [];
  let n = 0;
  for (const dept of departments) {
    for (let i = 1; i <= dept.count; i++) {
      const first = firstNames[n % firstNames.length];
      const last = lastNames[(n * 3) % lastNames.length];
      const user = await User.create({
        name: `${first} ${last}`,
        email: `${first}.${last}${n}@college.edu`.toLowerCase(),
        password: 'password123',
        role: 'student',
      });
      students.push(
        await Student.create({
          user: user._id,
          rollNo: `21${dept.code}${String(i).padStart(3, '0')}`,
          department: dept.code,
          cgpa: Number((6 + Math.random() * 3.4).toFixed(2)),
          backlogs: Math.random() < 0.2 ? 1 : 0,
          phone: `98${Math.floor(10000000 + Math.random() * 89999999)}`,
          skills: ['Communication', 'Problem solving'],
          resume: '/uploads/sample-resume.pdf',
        })
      );
      n++;
    }
  }

  // placements: pick a fraction per department
  const used = new Set();
  const activeJobs = jobs.filter((j) => j.deadline > new Date());
  for (const dept of departments) {
    const group = students.filter((s) => s.department === dept.code);
    const placedCount = Math.round(group.length * dept.placedRate);
    const deptJobs = activeJobs.filter((j) => !j.departments.length || j.departments.includes(dept.code));
    const pool = deptJobs.length ? deptJobs : activeJobs;

    for (let i = 0; i < group.length; i++) {
      const s = group[i];
      if (i < placedCount) {
        const job = pick(pool);
        await Application.create({ student: s._id, job: job._id, status: 'selected' });
        used.add(`${s._id}-${job._id}`);
        s.placed = true;
        s.placedAt = job.company;
        await s.save();
      }
    }
  }

  // some extra applications in other states
  const statuses = ['applied', 'applied', 'shortlisted', 'rejected'];
  for (const s of students) {
    const tries = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < tries; i++) {
      const job = pick(jobs);
      const key = `${s._id}-${job._id}`;
      if (used.has(key)) continue;
      used.add(key);
      await Application.create({ student: s._id, job: job._id, status: pick(statuses) });
    }
  }

  console.log(`Seeded ${students.length} students, ${companies.length} companies, ${jobs.length} jobs`);
  console.log('\nLogin details');
  console.log('  Admin    admin@placement.com / admin123');
  console.log('  Company  hr@tcs.com / password123');
  console.log(`  Student  ${(await User.findById(students[0].user)).email} / password123`);
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
