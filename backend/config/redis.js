const Redis = require('ioredis');

// Initialize Redis clients
const initRedis = () => {
  try {
    const redisOptions = {
      host: process.env.REDIS_HOST || 'localhost',
      port: process.env.REDIS_PORT || 6379
    };
    
    // Add password if provided
    if (process.env.REDIS_PASSWORD) {
      redisOptions.password = process.env.REDIS_PASSWORD;
    }
    
    // Create main Redis client
    const redis = new Redis(redisOptions);
    
    // Create separate Redis client for subscription (will be used for pub/sub)
    const redisSub = new Redis(redisOptions);
    
    // Event listeners for main Redis client
    redis.on('connect', () => {
      console.log('Redis client connected');
    });
    
    redis.on('error', (err) => {
      console.error('Redis client error:', err);
    });
    
    // Event listeners for subscription Redis client
    redisSub.on('connect', () => {
      console.log('Redis subscription client connected');
    });
    
    redisSub.on('error', (err) => {
      console.error('Redis subscription client error:', err);
    });
    
    return { redis, redisSub };
  } catch (error) {
    console.error('Error initializing Redis:', error);
    throw error;
  }
};

// Helper functions for working with Redis

// Store active visitor (expires after 15 minutes)
const setActiveVisitor = async (redis, siteId, visitorId) => {
  return redis.setex(`site:${siteId}:visitor:${visitorId}`, 900, 1);
};

// Store active session (expires after 30 minutes)
const setActiveSession = async (redis, siteId, sessionId) => {
  return redis.setex(`site:${siteId}:active_session:${sessionId}`, 1800, 1);
};

// Increment page view counter
const incrementPageView = async (redis, siteId, path) => {
  await redis.incr(`site:${siteId}:pageviews:total`);
  
  if (path) {
    await redis.incr(`site:${siteId}:pageviews:path:${path}`);
    await redis.zincrby(`site:${siteId}:top_pages`, 1, path);
  }
};

// Get real-time statistics for a site
const getRealtimeStats = async (redis, siteId) => {
  try {
    // Get active visitors and sessions
    const activeVisitors = await redis.keys(`site:${siteId}:visitor:*`);
    const activeSessions = await redis.keys(`site:${siteId}:active_session:*`);
    
    // Get page view count
    const pageViews = await redis.get(`site:${siteId}:pageviews:total`) || 0;
    
    // Get top pages
    const topPages = await redis.zrevrange(`site:${siteId}:top_pages`, 0, 9, 'WITHSCORES');
    const formattedTopPages = [];
    
    for (let i = 0; i < topPages.length; i += 2) {
      formattedTopPages.push({
        path: topPages[i],
        views: parseInt(topPages[i + 1])
      });
    }
    
    // Update real-time dashboard data in Redis hash
    await redis.hset(`site:${siteId}:realtime`, {
      'active_visitors': activeVisitors.length,
      'active_sessions': activeSessions.length,
      'pageViews': pageViews,
      'last_updated': new Date().toISOString()
    });
    
    // Return the stats
    return {
      activeVisitors: activeVisitors.length,
      activeSessions: activeSessions.length,
      pageViews: parseInt(pageViews),
      topPages: formattedTopPages,
      lastUpdated: new Date().toISOString()
    };
  } catch (error) {
    console.error('Error getting realtime stats:', error);
    throw error;
  }
};

module.exports = {
  initRedis,
  setActiveVisitor,
  setActiveSession,
  incrementPageView,
  getRealtimeStats
};