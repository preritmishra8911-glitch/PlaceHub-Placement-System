// Returns { eligible, reasons } for a student against a job
const checkEligibility = (student, job) => {
  const reasons = [];

  if (!job.isActive) reasons.push('This drive is closed');
  if (new Date(job.deadline) < new Date()) reasons.push('Application deadline has passed');
  if (student.placed) reasons.push('You are already placed');
  if (student.cgpa < job.minCGPA) reasons.push(`Minimum CGPA required is ${job.minCGPA}`);
  if (student.backlogs > job.maxBacklogs) {
    reasons.push(`Maximum ${job.maxBacklogs} backlog(s) allowed`);
  }
  if (job.departments.length && !job.departments.includes(student.department)) {
    reasons.push(`Open only for ${job.departments.join(', ')}`);
  }

  return { eligible: reasons.length === 0, reasons };
};

module.exports = checkEligibility;
