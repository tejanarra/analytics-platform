const express = require('express');
const eventController = require('../controllers/eventController');

const router = express.Router();

// Receive events from tracking script (public)
router.post('/', eventController.receiveEvents);

module.exports = router;