const http = require("http");
const WebSocket = require("ws");
const dotenv = require("dotenv");
const app = require("./app");
const connectDatabase = require("./config/database");
const { initKafka } = require("./config/kafka");
const { initRedis } = require("./config/redis");
const kafkaConsumers = require("./services/kafkaConsumers");
const fs = require("fs");
const path = require("path");

// Load environment variables
dotenv.config({ path: "./.env" });

// Create HTTP server
const server = http.createServer(app);

// Initialize WebSocket server
const wss = new WebSocket.Server({ server });

// Handle WebSocket connections
wss.on("connection", function connection(ws, req) {
  console.log("WebSocket client connected");

  // Parse URL parameters to get siteId if available
  const url = new URL(req.url, `http://${req.headers.host}`);
  const siteId = url.searchParams.get("siteId");

  if (siteId) {
    // Store siteId in WebSocket object for later use
    ws.siteId = siteId;
    console.log(`Client connected for site: ${siteId}`);
  }

  // Send initial message
  ws.send(
    JSON.stringify({
      type: "connection",
      message: "Connected to Analytics WebSocket server",
      timestamp: new Date().toISOString(),
    })
  );

  // Handle incoming messages
  ws.on("message", function incoming(message) {
    try {
      const data = JSON.parse(message);
      console.log("Received message:", data);

      // Handle message based on type
      if (data.type === "subscribe" && data.siteId) {
        ws.siteId = data.siteId;
        console.log(`Client subscribed to site: ${data.siteId}`);
      }
    } catch (error) {
      console.error("Error processing WebSocket message:", error);
    }
  });

  // Handle disconnection
  ws.on("close", function close() {
    console.log("WebSocket client disconnected");
  });
});

// Check if tracker.js exists in public directory, if not create it
const ensureTrackerJs = () => {
  const publicDir = path.join(__dirname, "public");
  const trackerJsPath = path.join(publicDir, "tracker.js");

  // Create public directory if it doesn't exist
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
    console.log("Created public directory for static files");
  }

  // Check if tracker.js exists in public directory
  if (!fs.existsSync(trackerJsPath)) {
    // Copy from source to public directory
    const sourceTrackerJs = path.join(__dirname, "tracker.js");
    if (fs.existsSync(sourceTrackerJs)) {
      fs.copyFileSync(sourceTrackerJs, trackerJsPath);
      console.log("Copied tracker.js to public directory");
    } else {
      console.warn(
        "tracker.js source file not found. Tracker functionality may be limited."
      );
    }
  }
};

// Initialize services and start server
async function startServer() {
  try {
    // Ensure tracker.js is in the public directory
    ensureTrackerJs();

    // Connect to MongoDB
    await connectDatabase();

    // Initialize Kafka
    const { producer } = await initKafka();

    // Initialize Redis
    const { redis, redisSub } = await initRedis();

    // Store producer and Redis clients in app for access in routes
    app.set("kafkaProducer", producer);
    app.set("redis", redis);
    app.set("redisSub", redisSub);
    app.set("wss", wss); // Store WebSocket server

    // Start Kafka consumers
    await kafkaConsumers.startConsumers({ redis, producer, wss });

    // Subscribe to Redis notifications for dashboard updates
    redisSub.subscribe("dashboard:updates");
    redisSub.on("message", (channel, message) => {
      if (channel === "dashboard:updates") {
        try {
          const update = JSON.parse(message);

          // Broadcast to all clients subscribed to this site
          wss.clients.forEach((client) => {
            if (
              client.readyState === WebSocket.OPEN &&
              client.siteId === update.siteId
            ) {
              client.send(JSON.stringify(update));
            }
          });
        } catch (error) {
          console.error("Error broadcasting WebSocket message:", error);
        }
      }
    });

    // Start the server
    const PORT = process.env.PORT || 5000;
    server.listen(PORT, () => {
      console.log(
        `Server running in ${process.env.NODE_ENV} mode on port ${PORT}`
      );
      console.log(
        `Tracker.js available at http://localhost:${PORT}/tracker.js`
      );
    });

    // Handle unhandled promise rejections
    process.on("unhandledRejection", (err) => {
      console.error("UNHANDLED REJECTION! 💥 Shutting down...");
      console.error(err.name, err.message);

      // Gracefully close server before exiting
      server.close(() => {
        process.exit(1);
      });
    });

    // Handle SIGTERM (e.g., Heroku shutdown)
    process.on("SIGTERM", () => {
      console.log("👋 SIGTERM RECEIVED. Shutting down gracefully...");

      // Close server
      server.close(() => {
        console.log("💥 Process terminated!");
      });

      // Disconnect Kafka producer
      producer.disconnect().catch(console.error);

      // Disconnect Redis clients
      redis.quit().catch(console.error);
      redisSub.quit().catch(console.error);
    });
  } catch (error) {
    console.error("Error starting server:", error);
    process.exit(1);
  }
}

// Start the server
startServer();
