const router = require('express').Router();
const ctrl = require('../controllers/jobController');
const { applyToJob } = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(ctrl.getJobs)
  .post(authorize('admin', 'company'), ctrl.createJob);

router.route('/:id')
  .get(ctrl.getJob)
  .put(authorize('admin', 'company'), ctrl.updateJob)
  .delete(authorize('admin', 'company'), ctrl.deleteJob);

router.post('/:id/apply', authorize('student'), applyToJob);

module.exports = router;
