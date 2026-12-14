const router = require('express').Router();
const ctrl = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);

router.get('/me', authorize('student'), ctrl.getMyProfile);
router.put('/me', authorize('student'), ctrl.updateMyProfile);
router.post('/resume', authorize('student'), upload.single('resume'), ctrl.uploadResume);

router.get('/', authorize('admin'), ctrl.getStudents);
router.delete('/:id', authorize('admin'), ctrl.deleteStudent);

module.exports = router;
