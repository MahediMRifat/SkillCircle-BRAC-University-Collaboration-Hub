// routes/api/userroutes.js
const express = require('express');
const router = express.Router();
const protect = require('../../middlewares/authMiddleware');
const {
  getMe,
  getUserById,
  getMyProjects,
  updateMe,
  updateMyPicture,
  getAll,
} = require('../../controllers/usercontroller');

const multer = require('multer');
const path = require('path');
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

/**
 * ⚠️ ROUTE ORDER: static routes BEFORE param routes
 */

// current user info
router.get('/me', protect, getMe);

// current user's projects
router.get('/me/projects', protect, getMyProjects);

// update my profile
router.patch('/me', protect, updateMe);

// update my profile picture
router.post('/me/picture', protect, upload.single('photo'), updateMyPicture);

// discover: all other users
router.get('/all', protect, getAll);

// public profile by id (MUST BE LAST)
router.get('/:userId', protect, getUserById);

module.exports = router;
