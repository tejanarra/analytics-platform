const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const siteSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'A site must have a name'],
    trim: true,
    maxlength: [100, 'A site name must have less or equal than 100 characters']
  },
  siteId: {
    type: String,
    unique: true,
    default: () => uuidv4()
  },
  url: {
    type: String,
    required: [true, 'A site must have a URL'],
    trim: true
  },
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: [true, 'A site must belong to a user']
  },
  description: {
    type: String,
    trim: true
  },
  active: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastSeen: {
    type: Date
  },
  settings: {
    trackBots: {
      type: Boolean,
      default: false
    },
    excludeIPs: {
      type: [String],
      default: []
    },
    excludePaths: {
      type: [String],
      default: []
    }
  }
});

// Index for faster queries
siteSchema.index({ user: 1, siteId: 1 });
siteSchema.index({ siteId: 1 });

// Automatically update lastSeen when events come in
siteSchema.methods.updateLastSeen = function() {
  this.lastSeen = Date.now();
  return this.save({ validateBeforeSave: false });
};

// Pre-find hook to populate user if needed
siteSchema.pre(/^find/, function(next) {
  this.populate({
    path: 'user',
    select: 'name email'
  });
  
  next();
});

const Site = mongoose.model('Site', siteSchema);

module.exports = Site;