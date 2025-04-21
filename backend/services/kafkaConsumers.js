const { Kafka } = require('kafkajs');
const { TOPICS } = require('../config/kafka');
const Event = require('../models/eventModel');
const { DailyStats } = require('../models/statsModel');
const WebSocket = require('ws');

// Consumer group IDs
const CONSUMER_GROUPS = {
  STORAGE: 'event-storage-group',
  REAL_TIME: 'real-time-metrics-group',
  DAILY_AGGREGATION: 'daily-aggregation-group'
};

// Start all Kafka consumers
exports.startConsumers = async ({ redis, producer, wss }) => {
  try {
    // Create Kafka client
    const kafka = new Kafka({
      clientId: process.env.KAFKA_CLIENT_ID || 'analytics-service',
      brokers: process.env.KAFKA_BROKERS.split(','),
      retry: {
        initialRetryTime: 100,
        retries: 8
      }
    });

    // Start all consumers
    await Promise.all([
      startStorageConsumer(kafka, redis),
      startRealTimeConsumer(kafka, redis, wss),
      startDailyAggregationConsumer(kafka)
    ]);

    console.log('All Kafka consumers started successfully');
    return true;
  } catch (error) {
    console.error('Error starting Kafka consumers:', error);
    throw error;
  }
};

// Storage consumer - persists events to MongoDB
async function startStorageConsumer(kafka, redis) {
  try {
    const consumer = kafka.consumer({
      groupId: CONSUMER_GROUPS.STORAGE
    });

    await consumer.connect();
    console.log('Storage consumer connected');

    // Subscribe to main events topic
    await consumer.subscribe({
      topic: TOPICS.EVENTS,
      fromBeginning: false
    });

    // Process messages in batches
    await consumer.run({
      eachBatchAutoResolve: false,
      eachBatch: async ({ batch, resolveOffset, heartbeat, isRunning, isStale }) => {
        if (!isRunning() || isStale()) return;

        const events = [];

        for (const message of batch.messages) {
          try {
            const event = JSON.parse(message.value.toString());

            // Convert timestamp string to Date
            if (typeof event.timestamp === 'string') {
              event.timestamp = new Date(event.timestamp);
            }

            events.push(event);
            resolveOffset(message.offset);
            await heartbeat();
          } catch (error) {
            console.error('Error processing storage message:', error);
            resolveOffset(message.offset);
          }
        }

        if (events.length > 0) {
          try {
            // Batch insert events
            await Event.bulkInsertEvents(events);
            console.log(`Stored ${events.length} events in MongoDB`);
          } catch (error) {
            console.error('Error storing events in MongoDB:', error);
          }
        }
      }
    });

    console.log('Storage consumer started');
    return consumer;
  } catch (error) {
    console.error('Error starting storage consumer:', error);
    throw error;
  }
}

// Real-time consumer - updates Redis for real-time stats
async function startRealTimeConsumer(kafka, redis, wss) {
  try {
    const consumer = kafka.consumer({
      groupId: CONSUMER_GROUPS.REAL_TIME
    });

    await consumer.connect();
    console.log('Real-time consumer connected');

    // Subscribe to main events topic
    await consumer.subscribe({
      topic: TOPICS.EVENTS,
      fromBeginning: false
    });

    // Process each message
    await consumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        try {
          const event = JSON.parse(message.value.toString());
          const { siteId, visitorId, sessionId, eventType, path } = event;

          // Set active visitor (15 minute expiry)
          await redis.setex(`site:${siteId}:visitor:${visitorId}`, 900, 1);

          // Update metrics based on event type
          if (eventType === 'page_view') {
            // Increment page views
            await redis.incr(`site:${siteId}:pageviews:total`);

            // Track page view by path
            if (path) {
              await redis.incr(`site:${siteId}:pageviews:path:${path}`);
              await redis.zincrby(`site:${siteId}:top_pages`, 1, path);
            }

            // Set session start time
            await redis.set(`site:${siteId}:session:${sessionId}:start`, Date.now());

            // Set active session (30 minute expiry)
            await redis.setex(`site:${siteId}:active_session:${sessionId}`, 1800, 1);
          } else if (eventType === 'click') {
            // Increment clicks
            await redis.incr(`site:${siteId}:clicks:total`);
          }

          // Get real-time metrics
          const activeVisitors = await redis.keys(`site:${siteId}:visitor:*`);
          const activeSessions = await redis.keys(`site:${siteId}:active_session:*`);
          const pageViews = await redis.get(`site:${siteId}:pageviews:total`) || 0;

          // Update real-time dashboard data in Redis
          await redis.hset(`site:${siteId}:realtime`, {
            'active_visitors': activeVisitors.length,
            'active_sessions': activeSessions.length,
            'pageviews': pageViews,
            'last_updated': new Date().toISOString()
          });

          // Prepare update for WebSocket clients
          const update = {
            siteId,
            type: 'event',
            eventType,
            path,
            timestamp: new Date().toISOString(),
            metrics: {
              activeVisitors: activeVisitors.length,
              activeSessions: activeSessions.length,
              pageViews: parseInt(pageViews)
            }
          };

          // Publish update for WebSocket broadcasting
          await redis.publish('dashboard:updates', JSON.stringify(update));

          // Also broadcast directly to WebSocket clients
          wss.clients.forEach(client => {
            if (client.readyState === WebSocket.OPEN && client.siteId === siteId) {
              client.send(JSON.stringify(update));
            }
          });
        } catch (error) {
          console.error('Error processing real-time message:', error);
        }
      }
    });

    console.log('Real-time consumer started');
    return consumer;
  } catch (error) {
    console.error('Error starting real-time consumer:', error);
    throw error;
  }
}

// Daily aggregation consumer - aggregates events for daily stats
async function startDailyAggregationConsumer(kafka) {
  try {
    const consumer = kafka.consumer({
      groupId: CONSUMER_GROUPS.DAILY_AGGREGATION
    });

    await consumer.connect();
    console.log('Daily aggregation consumer connected');

    // Subscribe to page views topic (more efficient than processing all events)
    await consumer.subscribe({
      topic: TOPICS.PAGE_VIEWS,
      fromBeginning: false
    });

    // Process messages in batches
    await consumer.run({
      eachBatch: async ({ batch }) => {
        try {
          // Group events by site and date
          const siteData = {};

          for (const message of batch.messages) {
            const event = JSON.parse(message.value.toString());
            const { siteId, visitorId, timestamp, path, userAgent, properties } = event;

            // Convert timestamp to date (YYYY-MM-DD format)
            const eventDate = new Date(timestamp);
            const dateKey = eventDate.toISOString().split('T')[0];

            // Initialize site and date if needed
            if (!siteData[siteId]) {
              siteData[siteId] = {};
            }

            if (!siteData[siteId][dateKey]) {
              siteData[siteId][dateKey] = {
                pageViews: 0,
                visitors: new Set(),
                sessions: new Set(),
                pages: {},
                referrers: {},
                devices: {
                  desktop: 0,
                  mobile: 0,
                  tablet: 0
                },
                browsers: {}
              };
            }

            // Update metrics
            const stats = siteData[siteId][dateKey];

            // Increment page views
            stats.pageViews++;

            // Add unique visitor
            stats.visitors.add(visitorId);

            // Add unique session
            if (event.sessionId) {
              stats.sessions.add(event.sessionId);
            }

            // Count page views by path
            if (path) {
              stats.pages[path] = (stats.pages[path] || 0) + 1;
            }

            // Count referrers
            if (properties && properties.referrer) {
              try {
                const referrerUrl = new URL(properties.referrer);
                const domain = referrerUrl.hostname;
                stats.referrers[domain] = (stats.referrers[domain] || 0) + 1;
              } catch (e) {
                // Invalid URL, ignore
              }
            }

            // Detect device type
            if (event.deviceType) {
              stats.devices[event.deviceType]++;
            } else if (userAgent) {
              if (/mobile/i.test(userAgent)) {
                stats.devices.mobile++;
              } else if (/tablet/i.test(userAgent)) {
                stats.devices.tablet++;
              } else {
                stats.devices.desktop++;
              }
            } else {
              // Unknown device, default to desktop
              stats.devices.desktop++;
            }

            // Detect browser
            const browser = event.browser || 'Unknown';
            stats.browsers[browser] = (stats.browsers[browser] || 0) + 1;
          }

          // Update database with aggregated stats
          for (const [siteId, dates] of Object.entries(siteData)) {
            for (const [dateStr, stats] of Object.entries(dates)) {
              const date = new Date(dateStr);

              // Convert sets to counts
              const uniqueVisitors = stats.visitors.size;
              const uniqueSessions = stats.sessions.size;

              // Format top pages
              const topPages = Object.entries(stats.pages)
                .map(([path, views]) => ({ path, views }))
                .sort((a, b) => b.views - a.views)
                .slice(0, 10);

              // Format top referrers
              const topReferrers = Object.entries(stats.referrers)
                .map(([domain, count]) => ({ domain, count }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 10);

              // Format browsers
              const browsers = Object.entries(stats.browsers)
                .map(([name, count]) => ({ name, count }))
                .sort((a, b) => b.count - a.count);

              // Update or create daily stats
              try {
                await DailyStats.updateDailyStats(siteId, date, {
                  pageViews: stats.pageViews,
                  uniqueVisitors,
                  uniqueSessions,
                  topPages,
                  topReferrers,
                  devices: stats.devices,
                  browsers
                });
              } catch (error) {
                console.error(`Error updating daily stats for site ${siteId} on ${dateStr}:`, error);
              }
            }
          }

          if (Object.keys(siteData).length > 0) {
            console.log(`Updated daily aggregations for ${Object.keys(siteData).length} sites`);
          }
        } catch (error) {
          console.error('Error processing aggregation batch:', error);
        }
      }
    });

    console.log('Daily aggregation consumer started');
    return consumer;
  } catch (error) {
    console.error('Error starting daily aggregation consumer:', error);
    throw error;
  }
}