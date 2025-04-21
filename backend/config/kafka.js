const { Kafka } = require('kafkajs');

// Kafka topics
const TOPICS = {
  EVENTS: 'analytics-events',
  PAGE_VIEWS: 'analytics-page-views',
  CLICKS: 'analytics-clicks'
};

// Initialize Kafka
const initKafka = async () => {
  try {
    const brokers = process.env.KAFKA_BROKERS.split(',');
    
    // Configure Kafka client
    const kafka = new Kafka({
      clientId: process.env.KAFKA_CLIENT_ID || 'analytics-service',
      brokers,
      retry: {
        initialRetryTime: 100,
        retries: 8
      }
    });
    
    // Initialize Admin client to create topics
    const admin = kafka.admin();
    await admin.connect();
    
    // Define topics to be created if they don't exist
    const topicsToCreate = [
      {
        topic: TOPICS.EVENTS,
        numPartitions: 6,
        replicationFactor: 1
      },
      {
        topic: TOPICS.PAGE_VIEWS,
        numPartitions: 6,
        replicationFactor: 1
      },
      {
        topic: TOPICS.CLICKS,
        numPartitions: 6,
        replicationFactor: 1
      }
    ];
    
    // Create topics
    await admin.createTopics({
      topics: topicsToCreate,
      waitForLeaders: true
    });
    
    console.log('Kafka topics created or already exist');
    await admin.disconnect();
    
    // Create and connect producer
    const producer = kafka.producer();
    await producer.connect();
    console.log('Kafka producer connected');
    
    return { kafka, producer, TOPICS };
  } catch (error) {
    console.error('Error initializing Kafka:', error);
    throw error;
  }
};

module.exports = {
  initKafka,
  TOPICS
};