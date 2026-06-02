const express = require('express');
const { updateProfile, changePassword, getAllUsers, updateUser, deleteUser } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.route('/profile').put(protect, updateProfile);
router.route('/changepassword').put(protect, changePassword);
router.route('/').get(protect, authorize('admin'), getAllUsers);
router.route('/:id').put(protect, authorize('admin'), updateUser).delete(protect, authorize('admin'), deleteUser);

module.exports = router;
