const Site = require('../models/siteModel');
const Event = require('../models/eventModel');
const { TOPICS } = require('../config/kafka');
const { getRealtimeStats, setActiveVisitor, setActiveSession, incrementPageView } = require('../config/redis');

// Handle incoming events from tracking script
exports.receiveEvents = async (req, res) => {
  try {
    const events = Array.isArray(req.body) ? req.body : [req.body];
    
    if (events.length === 0) {
      return res.status(400).json({
        status: 'fail',
        message: 'No events provided'
      });
    }
    
    // Group messages by type for Kafka
    const messages = {
      [TOPICS.EVENTS]: [],
      [TOPICS.PAGE_VIEWS]: [],
      [TOPICS.CLICKS]: []
    };
    
    // Process each event
    for (const event of events) {
      // Validate required fields
      if (!event.siteId || !event.timestamp || !event.eventType) {
        console.warn('Invalid event:', event);
        continue;
      }
      
      // Check if site exists and is active
      const site = await Site.findOne({ siteId: event.siteId, active: true });
      if (!site) {
        console.warn(`Site not found or inactive: ${event.siteId}`);
        continue;
      }
      
      // Detect device type if not provided
      if (!event.deviceType && event.userAgent) {
        if (/mobile/i.test(event.userAgent)) {
          event.deviceType = 'mobile';
        } else if (/tablet/i.test(event.userAgent)) {
          event.deviceType = 'tablet';
        } else {
          event.deviceType = 'desktop';
        }
      }
      
      // Detect browser if not provided
      if (!event.browser && event.userAgent) {
        if (/chrome/i.test(event.userAgent)) event.browser = 'Chrome';
        else if (/firefox/i.test(event.userAgent)) event.browser = 'Firefox';
        else if (/safari/i.test(event.userAgent)) event.browser = 'Safari';
        else if (/edge/i.test(event.userAgent)) event.browser = 'Edge';
        else if (/opera/i.test(event.userAgent)) event.browser = 'Opera';
        else if (/msie|trident/i.test(event.userAgent)) event.browser = 'Internet Explorer';
        else event.browser = 'Other';
      }
      
      // Add to main events topic
      messages[TOPICS.EVENTS].push({
        key: event.siteId,
        value: JSON.stringify(event),
        headers: {
          eventType: event.eventType
        }
      });
      
      // Add to specific topic based on event type
      if (event.eventType === 'page_view') {
        messages[TOPICS.PAGE_VIEWS].push({
          key: event.siteId,
          value: JSON.stringify(event)
        });
        
        // Update Redis for real-time stats
        try {
          const redis = req.app.get('redis');
          
          await setActiveVisitor(redis, event.siteId, event.visitorId);
          await setActiveSession(redis, event.siteId, event.sessionId);
          await incrementPageView(redis, event.siteId, event.path);
          
          // Update site's lastSeen
          site.lastSeen = new Date();
          await site.save({ validateBeforeSave: false });
        } catch (redisErr) {
          console.error('Redis error:', redisErr);
        }
      } else if (event.eventType === 'click') {
        messages[TOPICS.CLICKS].push({
          key: event.siteId,
          value: JSON.stringify(event)
        });
      }
    }
    
    // Send to Kafka
    const producer = req.app.get('kafkaProducer');
    const topicPromises = Object.entries(messages)
      .filter(([_, msgs]) => msgs.length > 0)
      .map(([topic, msgs]) => {
        return producer.send({
          topic,
          messages: msgs,
          acks: 1
        });
      });
    
    await Promise.all(topicPromises);
    
    // Also store in MongoDB directly for quick access
    try {
      await Event.bulkInsertEvents(events);
    } catch (dbError) {
      console.error('MongoDB error:', dbError);
      // We don't return an error to the client if this fails
      // as the data is already in Kafka
    }
    
    res.status(200).json({
      status: 'success',
      message: `Processed ${events.length} events`
    });
  } catch (err) {
    console.error('Error processing events:', err);
    res.status(500).json({
      status: 'error',
      message: 'Failed to process events'
    });
  }
};

// Get events for a specific site
exports.getSiteEvents = async (req, res) => {
  try {
    // First check if site belongs to user
    const site = await Site.findOne({
      _id: req.params.siteId,
      user: req.user.id
    });
    
    if (!site) {
      return res.status(404).json({
        status: 'fail',
        message: 'No site found with that ID'
      });
    }
    
    // Build query
    const query = { siteId: site.siteId };
    
    // Date range filter
    if (req.query.startDate && req.query.endDate) {
      query.timestamp = {
        $gte: new Date(req.query.startDate),
        $lte: new Date(req.query.endDate)
      };
    } else if (req.query.startDate) {
      query.timestamp = { $gte: new Date(req.query.startDate) };
    } else if (req.query.endDate) {
      query.timestamp = { $lte: new Date(req.query.endDate) };
    }
    
    // Event type filter
    if (req.query.eventType) {
      query.eventType = req.query.eventType;
    }
    
    // Page filter
    if (req.query.path) {
      query.path = req.query.path;
    }
    
    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 100;
    const skip = (page - 1) * limit;
    
    // Get events
    const events = await Event.find(query)
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(limit);
    
    // Get total count
    const total = await Event.countDocuments(query);
    
    res.status(200).json({
      status: 'success',
      results: events.length,
      total,
      pagination: {
        page,
        limit,
        pages: Math.ceil(total / limit)
      },
      data: {
        events
      }
    });
  } catch (err) {
    res.status(400).json({
      status: 'fail',
      message: err.message
    });
  }
};

// Get real-time statistics for a site
exports.getRealTimeStats = async (req, res) => {
  try {
    // First check if site belongs to user
    const site = await Site.findOne({
      _id: req.params.siteId,
      user: req.user.id
    });
    
    if (!site) {
      return res.status(404).json({
        status: 'fail',
        message: 'No site found with that ID'
      });
    }
    
    // Get real-time stats from Redis
    const redis = req.app.get('redis');
    const stats = await getRealtimeStats(redis, site.siteId);
    
    res.status(200).json({
      status: 'success',
      data: {
        stats
      }
    });
  } catch (err) {
    res.status(400).json({
      status: 'fail',
      message: err.message
    });
  }
};