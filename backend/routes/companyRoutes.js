const router = require('express').Router();
const ctrl = require('../controllers/companyController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/me', authorize('company'), ctrl.getMyCompany);
router.put('/me', authorize('company'), ctrl.updateMyCompany);

router.route('/').get(authorize('admin'), ctrl.getCompanies).post(authorize('admin'), ctrl.createCompany);
router.patch('/:id/approve', authorize('admin'), ctrl.toggleApproval);
router.delete('/:id', authorize('admin'), ctrl.deleteCompany);

module.exports = router;
