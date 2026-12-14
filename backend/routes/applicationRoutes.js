const router = require('express').Router();
const ctrl = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/me', authorize('student'), ctrl.getMyApplications);
router.get('/job/:jobId', authorize('admin', 'company'), ctrl.getJobApplications);
router.get('/', authorize('admin'), ctrl.getAllApplications);
router.patch('/:id/status', authorize('admin', 'company'), ctrl.updateStatus);

module.exports = router;
