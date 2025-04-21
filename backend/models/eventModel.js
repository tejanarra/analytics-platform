const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  siteId: {
    type: String,
    required: [true, 'An event must belong to a site'],
    index: true
  },
  visitorId: {
    type: String,
    required: [true, 'An event must have a visitor ID'],
    index: true
  },
  sessionId: {
    type: String,
    required: [true, 'An event must have a session ID'],
    index: true
  },
  timestamp: {
    type: Date,
    required: [true, 'An event must have a timestamp'],
    index: true
  },
  eventType: {
    type: String,
    required: [true, 'An event must have a type'],
    enum: ['page_view', 'click', 'scroll_depth', 'form_submit', 'time_on_page', 'custom'],
    index: true
  },
  url: {
    type: String
  },
  path: {
    type: String,
    index: true
  },
  referrer: {
    type: String
  },
  userAgent: {
    type: String
  },
  deviceType: {
    type: String,
    enum: ['desktop', 'mobile', 'tablet', 'unknown'],
    default: 'unknown'
  },
  browser: {
    type: String
  },
  os: {
    type: String
  },
  country: {
    type: String
  },
  region: {
    type: String
  },
  city: {
    type: String
  },
  ip: {
    type: String,
    select: false // Don't expose IP addresses in normal queries
  },
  screenWidth: {
    type: Number
  },
  screenHeight: {
    type: Number
  },
  language: {
    type: String
  },
  properties: {
    type: Object
  }
}, {
  // Enable strict schema for properties to prevent unwanted data
  strict: true,
  // Add timestamps but with custom names
  timestamps: {
    createdAt: 'created',
    updatedAt: false // We don't need updatedAt for events
  }
});

// Compound indices for common queries
eventSchema.index({ siteId: 1, timestamp: 1 });
eventSchema.index({ siteId: 1, eventType: 1, timestamp: 1 });
eventSchema.index({ siteId: 1, visitorId: 1, timestamp: 1 });
eventSchema.index({ siteId: 1, sessionId: 1, timestamp: 1 });

// Automatically expire documents after X days (TTL index)
// This helps manage database size for free tiers
eventSchema.index({ timestamp: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 }); // 30 days

// Static method to bulk insert events (more efficient)
eventSchema.statics.bulkInsertEvents = async function(events) {
  if (!events || events.length === 0) return [];
  
  try {
    return await this.insertMany(events, { ordered: false });
  } catch (error) {
    console.error('Error bulk inserting events:', error);
    throw error;
  }
};

const Event = mongoose.model('Event', eventSchema);

module.exports = Event;