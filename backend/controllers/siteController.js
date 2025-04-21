const Site = require("../models/siteModel");

// Get all sites for current user
exports.getMySites = async (req, res) => {
  try {
    const sites = await Site.find({ user: req.user.id });

    res.status(200).json({
      status: "success",
      results: sites.length,
      data: {
        sites,
      },
    });
  } catch (err) {
    res.status(400).json({
      status: "fail",
      message: err.message,
    });
  }
};

// Get site by ID (if belongs to current user)
exports.getSite = async (req, res) => {
  try {
    const site = await Site.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!site) {
      return res.status(404).json({
        status: "fail",
        message: "No site found with that ID",
      });
    }

    res.status(200).json({
      status: "success",
      data: {
        site,
      },
    });
  } catch (err) {
    res.status(400).json({
      status: "fail",
      message: err.message,
    });
  }
};

// Create new site
exports.createSite = async (req, res) => {
  try {
    // Add user ID to site data
    const siteData = {
      ...req.body,
      user: req.user.id,
    };

    const newSite = await Site.create(siteData);

    res.status(201).json({
      status: "success",
      data: {
        site: newSite,
      },
    });
  } catch (err) {
    res.status(400).json({
      status: "fail",
      message: err.message,
    });
  }
};

// Update site
exports.updateSite = async (req, res) => {
  try {
    const site = await Site.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id,
      },
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!site) {
      return res.status(404).json({
        status: "fail",
        message: "No site found with that ID",
      });
    }

    res.status(200).json({
      status: "success",
      data: {
        site,
      },
    });
  } catch (err) {
    res.status(400).json({
      status: "fail",
      message: err.message,
    });
  }
};

// Delete site
exports.deleteSite = async (req, res) => {
  try {
    const site = await Site.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!site) {
      return res.status(404).json({
        status: "fail",
        message: "No site found with that ID",
      });
    }

    res.status(204).json({
      status: "success",
      data: null,
    });
  } catch (err) {
    res.status(400).json({
      status: "fail",
      message: err.message,
    });
  }
};

// Get tracking code for a site
exports.getTrackingCode = async (req, res) => {
  try {
    const site = await Site.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!site) {
      return res.status(404).json({
        status: "fail",
        message: "No site found with that ID",
      });
    }

    // Generate the tracking code snippet with absolute URL to ensure cross-origin works
    const protocol = req.get("x-forwarded-proto") || req.protocol;
    const baseUrl =
      process.env.NODE_ENV === "production"
        ? `https://${req.get("host")}`
        : `${protocol}://${req.get("host")}`;

    const trackingCode = `<script>
  (function(w,d,s,sid){
    w.AnalyticsTracker=w.AnalyticsTracker||function(){(w.AnalyticsTracker.q=w.AnalyticsTracker.q||[]).push(arguments)};
    w.AnalyticsTracker.l=1*new Date();
    a=d.createElement(s),
    m=d.getElementsByTagName(s)[0];
    a.async=1;
    a.src='${baseUrl}/tracker.js';
    m.parentNode.insertBefore(a,m);
    w.AnalyticsTracker('setSiteId', '${site.siteId}');
  })(window,document,'script');
</script>`;

    res.status(200).json({
      status: "success",
      data: {
        siteId: site.siteId,
        trackingCode,
      },
    });
  } catch (err) {
    res.status(400).json({
      status: "fail",
      message: err.message,
    });
  }
};
