const Site = require('../models/siteModel');
const Event = require('../models/eventModel');
const { DailyStats } = require('../models/statsModel');

// Get daily statistics for a site
exports.getDailyStats = async (req, res) => {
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
    
    // Parse date range (default to last 30 days)
    const endDate = req.query.endDate ? new Date(req.query.endDate) : new Date();
    const startDate = req.query.startDate 
      ? new Date(req.query.startDate) 
      : new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    // Normalize dates to start and end of days
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(23, 59, 59, 999);
    
    // Get daily stats
    const stats = await DailyStats.find({
      siteId: site.siteId,
      date: { $gte: startDate, $lte: endDate }
    }).sort({ date: 1 });
    
    res.status(200).json({
      status: 'success',
      results: stats.length,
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

// Generate aggregated stats for a specific day
exports.generateDailyStats = async (req, res) => {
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
    
    // Parse date (default to yesterday)
    const date = req.query.date
      ? new Date(req.query.date)
      : new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    // Normalize to start of day
    date.setHours(0, 0, 0, 0);
    
    // End of day
    const nextDay = new Date(date);
    nextDay.setDate(nextDay.getDate() + 1);
    
    // Aggregate page views
    const pageViewsQuery = [
      {
        $match: {
          siteId: site.siteId,
          timestamp: { $gte: date, $lt: nextDay },
          eventType: 'page_view'
        }
      },
      {
        $group: {
          _id: null,
          count: { $sum: 1 },
          uniqueVisitors: { $addToSet: '$visitorId' },
          uniqueSessions: { $addToSet: '$sessionId' }
        }
      }
    ];
    
    // Aggregate page views by path
    const pagesByPathQuery = [
      {
        $match: {
          siteId: site.siteId,
          timestamp: { $gte: date, $lt: nextDay },
          eventType: 'page_view'
        }
      },
      {
        $group: {
          _id: '$path',
          views: { $sum: 1 }
        }
      },
      {
        $sort: { views: -1 }
      },
      {
        $limit: 10
      }
    ];
    
    // Aggregate devices
    const deviceQuery = [
      {
        $match: {
          siteId: site.siteId,
          timestamp: { $gte: date, $lt: nextDay },
          eventType: 'page_view'
        }
      },
      {
        $group: {
          _id: '$deviceType',
          count: { $sum: 1 }
        }
      }
    ];
    
    // Aggregate browsers
    const browserQuery = [
      {
        $match: {
          siteId: site.siteId,
          timestamp: { $gte: date, $lt: nextDay },
          eventType: 'page_view'
        }
      },
      {
        $group: {
          _id: '$browser',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      },
      {
        $limit: 10
      }
    ];
    
    // Aggregate referrers
    const referrerQuery = [
      {
        $match: {
          siteId: site.siteId,
          timestamp: { $gte: date, $lt: nextDay },
          eventType: 'page_view',
          'properties.referrer': { $exists: true, $ne: '' }
        }
      },
      {
        $addFields: {
          referrerDomain: {
            $cond: {
              if: { $ne: ['$properties.referrer', null] },
              then: {
                $arrayElemAt: [
                  { $split: [{ $arrayElemAt: [{ $split: ['$properties.referrer', '//'] }, 1] }, '/'] },
                  0
                ]
              },
              else: 'direct'
            }
          }
        }
      },
      {
        $group: {
          _id: '$referrerDomain',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      },
      {
        $limit: 10
      }
    ];
    
    // Execute all aggregations in parallel
    const [
      pageViewsResult,
      pagesResult,
      deviceResult,
      browserResult,
      referrerResult
    ] = await Promise.all([
      Event.aggregate(pageViewsQuery),
      Event.aggregate(pagesByPathQuery),
      Event.aggregate(deviceQuery),
      Event.aggregate(browserQuery),
      Event.aggregate(referrerQuery)
    ]);
    
    // Format the results
    const pageViews = pageViewsResult[0]?.count || 0;
    const uniqueVisitors = pageViewsResult[0]?.uniqueVisitors?.length || 0;
    const uniqueSessions = pageViewsResult[0]?.uniqueSessions?.length || 0;
    
    const topPages = pagesResult.map(page => ({
      path: page._id || '/',
      views: page.views
    }));
    
    const devices = {
      desktop: 0,
      mobile: 0,
      tablet: 0
    };
    
    deviceResult.forEach(device => {
      if (device._id && devices.hasOwnProperty(device._id)) {
        devices[device._id] = device.count;
      }
    });
    
    const browsers = browserResult.map(browser => ({
      name: browser._id || 'Unknown',
      count: browser.count
    }));
    
    const topReferrers = referrerResult.map(referrer => ({
      domain: referrer._id || 'direct',
      count: referrer.count
    }));
    
    // Create or update daily stats
    const dailyStats = await DailyStats.updateDailyStats(site.siteId, date, {
      pageViews,
      uniqueVisitors,
      uniqueSessions,
      topPages,
      topReferrers,
      devices,
      browsers
    });
    
    res.status(200).json({
      status: 'success',
      data: {
        stats: dailyStats
      }
    });
  } catch (err) {
    res.status(400).json({
      status: 'fail',
      message: err.message
    });
  }
};

// Get overview statistics
exports.getOverviewStats = async (req, res) => {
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
    
    // Parse date range (default to last 30 days)
    const endDate = new Date();
    const startDate = req.query.days 
      ? new Date(endDate.getTime() - parseInt(req.query.days) * 24 * 60 * 60 * 1000)
      : new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    // Normalize dates
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(23, 59, 59, 999);
    
    // Get daily stats for the period
    const dailyStats = await DailyStats.find({
      siteId: site.siteId,
      date: { $gte: startDate, $lte: endDate }
    }).sort({ date: 1 });
    
    // Calculate totals
    const totalPageViews = dailyStats.reduce((sum, stat) => sum + stat.pageViews, 0);
    const totalVisitors = dailyStats.reduce((sum, stat) => sum + stat.uniqueVisitors, 0);
    
    // Get average daily visitors
    const avgDailyVisitors = dailyStats.length > 0 
      ? Math.round(totalVisitors / dailyStats.length) 
      : 0;
    
    // Get most popular pages
    const popularPages = {};
    dailyStats.forEach(stat => {
      stat.topPages.forEach(page => {
        if (!popularPages[page.path]) {
          popularPages[page.path] = 0;
        }
        popularPages[page.path] += page.views;
      });
    });
    
    const topPages = Object.entries(popularPages)
      .map(([path, views]) => ({ path, views }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 10);
    
    // Get device breakdown
    const devices = {
      desktop: dailyStats.reduce((sum, stat) => sum + stat.devices.desktop, 0),
      mobile: dailyStats.reduce((sum, stat) => sum + stat.devices.mobile, 0),
      tablet: dailyStats.reduce((sum, stat) => sum + stat.devices.tablet, 0)
    };
    
    const deviceTotal = devices.desktop + devices.mobile + devices.tablet;
    
    // Calculate percentages
    const deviceBreakdown = {
      desktop: deviceTotal > 0 ? Math.round((devices.desktop / deviceTotal) * 100) : 0,
      mobile: deviceTotal > 0 ? Math.round((devices.mobile / deviceTotal) * 100) : 0,
      tablet: deviceTotal > 0 ? Math.round((devices.tablet / deviceTotal) * 100) : 0
    };
    
    // Get browser breakdown
    const browsers = {};
    dailyStats.forEach(stat => {
      stat.browsers.forEach(browser => {
        if (!browsers[browser.name]) {
          browsers[browser.name] = 0;
        }
        browsers[browser.name] += browser.count;
      });
    });
    
    const topBrowsers = Object.entries(browsers)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    
    res.status(200).json({
      status: 'success',
      data: {
        totalPageViews,
        totalVisitors,
        avgDailyVisitors,
        topPages,
        deviceBreakdown,
        topBrowsers,
        dailyStats
      }
    });
  } catch (err) {
    res.status(400).json({
      status: 'fail',
      message: err.message
    });
  }
};