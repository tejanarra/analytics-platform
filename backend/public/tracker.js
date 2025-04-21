/**
 * Analytics Platform Tracking Script
 * Tracks user interactions and sends them to the analytics backend
 */
(function (window, document) {
  "use strict";

  // Analytics Tracker Configuration
  const AnalyticsTracker = function () {
    // Private variables
    let _siteId = "";
    let _endpoint = "/api/events";
    let _batchSize = 10;
    let _batchInterval = 5000; // 5 seconds
    let _events = [];
    let _timer = null;
    let _sessionId = generateSessionId();
    let _visitorId = getVisitorId();

    // Initialize and setup event listeners
    function init() {
      // Start timer for batch sending
      _timer = setInterval(sendBatch, _batchInterval);

      // Track page view on load
      trackPageView();

      // Setup event listeners
      setupEventListeners();

      // Handle page exit
      window.addEventListener("beforeunload", () => {
        sendBatch(true); // Force sync send on page unload
      });

      console.log("Analytics tracker initialized. Session:", _sessionId);
    }

    // Generate session ID
    function generateSessionId() {
      return (
        "session_" +
        Math.random().toString(36).substring(2, 15) +
        "_" +
        Date.now()
      );
    }

    // Get or create visitor ID
    function getVisitorId() {
      const storageKey = "analytics_visitor_id";
      let visitorId = localStorage.getItem(storageKey);

      if (!visitorId) {
        visitorId = "visitor_" + Math.random().toString(36).substring(2, 15);
        localStorage.setItem(storageKey, visitorId);
      }

      return visitorId;
    }

    // Set site ID
    function setSiteId(siteId) {
      _siteId = siteId;
      console.log("Site ID set:", _siteId);
    }

    // Set custom endpoint
    function setEndpoint(endpoint) {
      _endpoint = endpoint;
    }

    // Track page view
    function trackPageView() {
      track("page_view", {
        url: window.location.href,
        path: window.location.pathname,
        title: document.title,
        referrer: document.referrer,
      });
    }

    // Track any event
    function track(eventType, properties = {}) {
      if (!_siteId) {
        console.warn(
          'Site ID not set. Please call AnalyticsTracker("setSiteId", "your-site-id")'
        );
        return;
      }

      const event = {
        siteId: _siteId,
        visitorId: _visitorId,
        sessionId: _sessionId,
        timestamp: new Date().toISOString(),
        eventType: eventType,
        url: window.location.href,
        path: window.location.pathname,
        userAgent: navigator.userAgent,
        screenWidth: window.innerWidth,
        screenHeight: window.innerHeight,
        language: navigator.language,
        properties: properties,
      };

      _events.push(event);

      // If batch size reached, send immediately
      if (_events.length >= _batchSize) {
        sendBatch();
      }
    }

    // Send events batch to server
    function sendBatch(sync = false) {
      if (_events.length === 0) return;

      const batch = [..._events];
      _events = [];

      const data = JSON.stringify(batch);

      // Get the base URL from the script tag to ensure same-origin for API calls
      const scriptTag = document.querySelector('script[src*="/tracker.js"]');
      const scriptSrc = scriptTag ? scriptTag.src : "";
      const baseUrl = scriptSrc ? new URL(scriptSrc).origin : "";

      // Build the full endpoint URL
      const endpointUrl = baseUrl + _endpoint;

      if (sync && navigator.sendBeacon) {
        // Use sendBeacon for reliable delivery when page is unloading
        navigator.sendBeacon(endpointUrl, data);
      } else {
        // Use fetch for normal operation
        fetch(endpointUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: data,
          keepalive: true,
          mode: "cors", // Explicitly set CORS mode
        }).catch((err) => {
          console.error("Failed to send analytics events:", err);
          // Add events back to queue for retry
          _events = [..._events, ...batch];
        });
      }
    }

    // Setup common event listeners
    function setupEventListeners() {
      // Track clicks
      document.addEventListener("click", (e) => {
        const element = e.target;
        const clickTarget = element.closest(
          'a, button, [role="button"], input[type="submit"]'
        );

        if (clickTarget) {
          const props = {
            tagName: clickTarget.tagName.toLowerCase(),
            id: clickTarget.id || "",
            classes: clickTarget.className || "",
            text: clickTarget.innerText || clickTarget.value || "",
          };

          if (clickTarget.tagName === "A") {
            props.href = clickTarget.href;
          }

          track("click", props);
        }
      });

      // Track form submissions
      document.addEventListener("submit", (e) => {
        const form = e.target;
        track("form_submit", {
          formId: form.id || "",
          formAction: form.action || "",
          formClasses: form.className || "",
        });
      });

      // Track scroll depth
      let maxScroll = 0;
      document.addEventListener("scroll", () => {
        const scrollPercent = Math.round(
          (window.scrollY / (document.body.scrollHeight - window.innerHeight)) *
            100
        );

        // Track at 25%, 50%, 75%, 100%
        if (scrollPercent > maxScroll && scrollPercent % 25 === 0) {
          maxScroll = scrollPercent;
          track("scroll_depth", { depth: scrollPercent });
        }
      });

      // Track time on page (every 30 seconds)
      let timeOnPage = 0;
      setInterval(() => {
        timeOnPage += 30;
        track("time_on_page", { seconds: timeOnPage });
      }, 30000);
    }

    // Public API
    return {
      init: init,
      setSiteId: setSiteId,
      setEndpoint: setEndpoint,
      trackEvent: track,
      trackPageView: trackPageView,
    };
  };

  // Initialize global tracker
  window.AnalyticsTracker = window.AnalyticsTracker || {};

  // Handle queue of commands
  const queue = window.AnalyticsTracker.q || [];
  const tracker = new AnalyticsTracker();

  // Process any queued commands
  window.AnalyticsTracker = function () {
    const args = Array.prototype.slice.call(arguments);
    const command = args[0];
    const params = args.slice(1);

    if (typeof tracker[command] === "function") {
      return tracker[command].apply(tracker, params);
    }
  };

  // Process any queued commands
  for (let i = 0; i < queue.length; i++) {
    window.AnalyticsTracker.apply(null, queue[i]);
  }

  // Initialize tracker
  tracker.init();
})(window, document);
