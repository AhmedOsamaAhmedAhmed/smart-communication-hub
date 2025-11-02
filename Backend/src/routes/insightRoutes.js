const express = require('express');
const { getInsights, refreshInsights } = require('../controllers/insightController');
const { authenticate } = require('../middlewares/auth');

const router = express.Router();

router.use(authenticate);

router.get('/:conversationId', getInsights);
router.post('/refresh', refreshInsights);

module.exports = router;