const express = require('express');
const { getUsers, getUserById } = require('../controllers/userController');
const { authenticate } = require('../middlewares/auth');

const router = express.Router();

// Protect all user routes with authentication
router.use(authenticate);

// Get all users (for chat sidebar)
router.get('/', getUsers);

// Get specific user (optional)
router.get('/:id', getUserById);

module.exports = router;