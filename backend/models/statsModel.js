const mongoose = require('mongoose');

// Daily statistics schema
const dailyStatsSchema = new mongoose.Schema({
  siteId: {
    type: String,
    required: [true, 'Stats must belong to a site'],
    index: true
  },
  date: {
    type: Date,
    required: [true, 'Stats must have a date'],
    index: true
  },
  pageViews: {
    type: Number,
    default: 0
  },
  uniqueVisitors: {
    type: Number,
    default: 0
  },
  uniqueSessions: {
    type: Number,
    default: 0
  },
  newVisitors: {
    type: Number,
    default: 0
  },
  returningVisitors: {
    type: Number,
    default: 0
  },
  bounceRate: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  avgSessionDuration: {
    type: Number,
    default: 0
  },
  avgTimeOnPage: {
    type: Number,
    default: 0
  },
  topPages: [{
    path: {
      type: String
    },
    views: {
      type: Number
    },
    avgTimeOnPage: {
      type: Number
    },
    bounceRate: {
      type: Number
    }
  }],
  topReferrers: [{
    domain: {
      type: String
    },
    count: {
      type: Number
    }
  }],
  devices: {
    desktop: {
      type: Number,
      default: 0
    },
    mobile: {
      type: Number,
      default: 0
    },
    tablet: {
      type: Number,
      default: 0
    }
  },
  browsers: [{
    name: {
      type: String
    },
    count: {
      type: Number
    }
  }],
  countries: [{
    name: {
      type: String
    },
    count: {
      type: Number
    }
  }],
  trafficSources: {
    direct: {
      type: Number,
      default: 0
    },
    organic: {
      type: Number,
      default: 0
    },
    referral: {
      type: Number,
      default: 0
    },
    social: {
      type: Number,
      default: 0
    },
    email: {
      type: Number,
      default: 0
    },
    paid: {
      type: Number,
      default: 0
    },
    other: {
      type: Number,
      default: 0
    }
  }
});

// Ensure unique compound index on site+date
dailyStatsSchema.index({ siteId: 1, date: 1 }, { unique: true });

// Create a new daily stats record or update existing one
dailyStatsSchema.statics.updateDailyStats = async function(siteId, date, statsData) {
  const formattedDate = new Date(date);
  formattedDate.setHours(0, 0, 0, 0); // Normalize to start of day
  
  const options = { upsert: true, new: true, setDefaultsOnInsert: true };
  
  try {
    return await this.findOneAndUpdate(
      { 
        siteId, 
        date: formattedDate 
      },
      { 
        $set: statsData 
      },
      options
    );
  } catch (error) {
    console.error('Error updating daily stats:', error);
    throw error;
  }
};

// Real-time stats schema (kept in MongoDB as a backup to Redis)
const realtimeStatsSchema = new mongoose.Schema({
  siteId: {
    type: String,
    required: [true, 'Stats must belong to a site'],
    unique: true
  },
  activeVisitors: {
    type: Number,
    default: 0
  },
  activeSessions: {
    type: Number,
    default: 0
  },
  pageViewsToday: {
    type: Number,
    default: 0
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  topPages: [{
    path: {
      type: String
    },
    views: {
      type: Number
    }
  }]
});

const DailyStats = mongoose.model('DailyStats', dailyStatsSchema);
const RealtimeStats = mongoose.model('RealtimeStats', realtimeStatsSchema);

module.exports = {
  DailyStats,
  RealtimeStats
};