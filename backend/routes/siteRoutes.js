const express = require('express');
const siteController = require('../controllers/siteController');
const statsController = require('../controllers/statsController');
const eventController = require('../controllers/eventController');
const authController = require('../controllers/authController');

const router = express.Router();

// All routes require authentication
router.use(authController.protect);

// Site routes
router.route('/')
  .get(siteController.getMySites)
  .post(siteController.createSite);

router.route('/:id')
  .get(siteController.getSite)
  .patch(siteController.updateSite)
  .delete(siteController.deleteSite);

// Tracking code
router.get('/:id/tracking-code', siteController.getTrackingCode);

// Events
router.get('/:siteId/events', eventController.getSiteEvents);

// Real-time statistics
router.get('/:siteId/realtime', eventController.getRealTimeStats);

// Daily statistics
router.get('/:siteId/stats/daily', statsController.getDailyStats);

// Generate stats for a specific day
router.post('/:siteId/stats/generate', statsController.generateDailyStats);

// Overview statistics
router.get('/:siteId/stats/overview', statsController.getOverviewStats);

module.exports = router;