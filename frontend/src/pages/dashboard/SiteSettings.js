import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  IconButton,
  Paper,
  Switch,
  TextField,
  Typography,
  FormControlLabel,
  FormHelperText,
  Stack,
} from "@mui/material";
import {
  Save as SaveIcon,
  Delete as DeleteIcon,
  ArrowBack as ArrowBackIcon,
  Add as AddIcon,
  Close as CloseIcon,
  Code as CodeIcon,
} from "@mui/icons-material";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useSite } from "../../contexts/SiteContext";
import DeleteConfirmDialog from "../../components/common/DeleteConfirmDialog";
import TrackingCodeDialog from "../../components/sites/TrackingCodeDialog";
import EmptyState from "../../components/common/EmptyState";

// Validation schema
const validationSchema = Yup.object({
  name: Yup.string()
    .required("Site name is required")
    .max(100, "Site name must be at most 100 characters"),
  url: Yup.string().required("URL is required").url("Enter a valid URL"),
});

const SiteSettings = () => {
  const { siteId } = useParams();
  const navigate = useNavigate();
  const { sites, updateSite, deleteSite, error, clearError, loading } =
    useSite();

  // Local state
  const [site, setSite] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [trackingCodeDialogOpen, setTrackingCodeDialogOpen] = useState(false);
  const [newExcludePath, setNewExcludePath] = useState("");
  const [newExcludeIP, setNewExcludeIP] = useState("");

  // Load site data
  useEffect(() => {
    if (sites.length > 0) {
      const currentSite = sites.find((s) => s._id === siteId);
      if (currentSite) {
        setSite(currentSite);
      } else {
        // Site not found, redirect to sites page
        navigate("/sites");
      }
    }
  }, [sites, siteId, navigate]);

  // Formik setup
  const formik = useFormik({
    initialValues: {
      name: site?.name || "",
      url: site?.url || "",
      description: site?.description || "",
      settings: {
        trackBots: site?.settings?.trackBots || false,
        excludeIPs: site?.settings?.excludeIPs || [],
        excludePaths: site?.settings?.excludePaths || [],
      },
    },
    enableReinitialize: true,
    validationSchema: validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        clearError();
        setSaveSuccess(false);

        await updateSite(siteId, values);

        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      } catch (err) {
        console.error("Error updating site:", err);
      } finally {
        setSubmitting(false);
      }
    },
  });

  // Handle delete site
  const handleDeleteSite = async () => {
    try {
      await deleteSite(siteId);
      navigate("/sites");
    } catch (err) {
      console.error("Error deleting site:", err);
    }
  };

  // Add exclude path
  const handleAddExcludePath = () => {
    if (!newExcludePath) return;

    // Make sure the path starts with a slash
    const formattedPath = newExcludePath.startsWith("/")
      ? newExcludePath
      : `/${newExcludePath}`;

    // Add to formik values if not already present
    if (!formik.values.settings.excludePaths.includes(formattedPath)) {
      formik.setFieldValue("settings.excludePaths", [
        ...formik.values.settings.excludePaths,
        formattedPath,
      ]);
    }

    setNewExcludePath("");
  };

  // Remove exclude path
  const handleRemoveExcludePath = (path) => {
    formik.setFieldValue(
      "settings.excludePaths",
      formik.values.settings.excludePaths.filter((p) => p !== path)
    );
  };

  // Add exclude IP
  const handleAddExcludeIP = () => {
    if (!newExcludeIP) return;

    // Add to formik values if not already present
    if (!formik.values.settings.excludeIPs.includes(newExcludeIP)) {
      formik.setFieldValue("settings.excludeIPs", [
        ...formik.values.settings.excludeIPs,
        newExcludeIP,
      ]);
    }

    setNewExcludeIP("");
  };

  // Remove exclude IP
  const handleRemoveExcludeIP = (ip) => {
    formik.setFieldValue(
      "settings.excludeIPs",
      formik.values.settings.excludeIPs.filter((i) => i !== ip)
    );
  };

  // If loading or site not found yet
  if (loading || !site) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100%",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Header with back button */}
      <Box sx={{ mb: 3, display: "flex", alignItems: "center" }}>
        <IconButton
          edge="start"
          onClick={() => navigate("/sites")}
          sx={{ mr: 2 }}
        >
          <ArrowBackIcon />
        </IconButton>
        <Box>
          <Typography
            variant="h4"
            component="h1"
            gutterBottom
            sx={{ fontWeight: 600 }}
          >
            Site Settings
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Configure settings for {site.name}
          </Typography>
        </Box>
      </Box>

      {/* Error and success messages */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={clearError}>
          {error}
        </Alert>
      )}

      {saveSuccess && (
        <Alert severity="success" sx={{ mb: 3 }}>
          Changes saved successfully!
        </Alert>
      )}

      <form onSubmit={formik.handleSubmit}>
        <Grid container spacing={3}>
          {/* Basic Settings */}
          <Grid item xs={12} md={8}>
            <Card>
              <CardHeader title="Basic Information" />
              <Divider />
              <CardContent>
                <Stack spacing={3}>
                  <TextField
                    id="name"
                    name="name"
                    label="Site Name"
                    fullWidth
                    value={formik.values.name}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.name && Boolean(formik.errors.name)}
                    helperText={formik.touched.name && formik.errors.name}
                  />

                  <TextField
                    id="url"
                    name="url"
                    label="Site URL"
                    fullWidth
                    value={formik.values.url}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.url && Boolean(formik.errors.url)}
                    helperText={formik.touched.url && formik.errors.url}
                  />

                  <TextField
                    id="description"
                    name="description"
                    label="Description"
                    fullWidth
                    multiline
                    rows={3}
                    value={formik.values.description}
                    onChange={formik.handleChange}
                  />
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          {/* Tracking Code Card */}
          <Grid item xs={12} md={4}>
            <Card>
              <CardHeader title="Tracking Code" />
              <Divider />
              <CardContent>
                <Typography variant="body2" color="text.secondary" paragraph>
                  Add the tracking code to your website to start collecting
                  analytics data.
                </Typography>
                <Button
                  variant="outlined"
                  startIcon={<CodeIcon />}
                  onClick={() => setTrackingCodeDialogOpen(true)}
                  fullWidth
                >
                  View Tracking Code
                </Button>
              </CardContent>
            </Card>
          </Grid>

          {/* Tracking Settings */}
          <Grid item xs={12} md={8}>
            <Card>
              <CardHeader title="Tracking Settings" />
              <Divider />
              <CardContent>
                <FormControlLabel
                  control={
                    <Switch
                      id="settings.trackBots"
                      name="settings.trackBots"
                      checked={formik.values.settings.trackBots}
                      onChange={formik.handleChange}
                    />
                  }
                  label="Track Bot Traffic"
                />
                <FormHelperText>
                  When enabled, visits from bots and crawlers will be tracked.
                  Disable to only track human visitors.
                </FormHelperText>

                <Typography variant="subtitle1" sx={{ mt: 3, mb: 1 }}>
                  Exclude Paths
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 2 }}
                >
                  Specify paths that should not be tracked (e.g., /admin,
                  /private).
                </Typography>

                <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                  <TextField
                    size="small"
                    placeholder="/path-to-exclude"
                    value={newExcludePath}
                    onChange={(e) => setNewExcludePath(e.target.value)}
                    sx={{ flexGrow: 1, mr: 1 }}
                  />
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={handleAddExcludePath}
                    disabled={!newExcludePath}
                  >
                    Add
                  </Button>
                </Box>

                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 3 }}>
                  {formik.values.settings.excludePaths.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                      No excluded paths added yet.
                    </Typography>
                  ) : (
                    formik.values.settings.excludePaths.map((path, index) => (
                      <Chip
                        key={index}
                        label={path}
                        onDelete={() => handleRemoveExcludePath(path)}
                        deleteIcon={<CloseIcon />}
                      />
                    ))
                  )}
                </Box>

                <Typography variant="subtitle1" sx={{ mt: 3, mb: 1 }}>
                  Exclude IP Addresses
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 2 }}
                >
                  Specify IP addresses that should not be tracked (e.g., your
                  office IP).
                </Typography>

                <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                  <TextField
                    size="small"
                    placeholder="192.168.1.1"
                    value={newExcludeIP}
                    onChange={(e) => setNewExcludeIP(e.target.value)}
                    sx={{ flexGrow: 1, mr: 1 }}
                  />
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={handleAddExcludeIP}
                    disabled={!newExcludeIP}
                  >
                    Add
                  </Button>
                </Box>

                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                  {formik.values.settings.excludeIPs.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                      No excluded IPs added yet.
                    </Typography>
                  ) : (
                    formik.values.settings.excludeIPs.map((ip, index) => (
                      <Chip
                        key={index}
                        label={ip}
                        onDelete={() => handleRemoveExcludeIP(ip)}
                        deleteIcon={<CloseIcon />}
                      />
                    ))
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Danger Zone */}
          <Grid item xs={12} md={4}>
            <Card sx={{ borderTop: "4px solid", borderColor: "error.main" }}>
              <CardHeader
                title="Danger Zone"
                titleTypographyProps={{ color: "error" }}
              />
              <Divider />
              <CardContent>
                <Typography variant="body2" paragraph>
                  Deleting this site will permanently remove all its data and
                  analytics.
                </Typography>
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<DeleteIcon />}
                  onClick={() => setDeleteDialogOpen(true)}
                  fullWidth
                >
                  Delete Site
                </Button>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Submit Button */}
        <Box sx={{ mt: 3, display: "flex", justifyContent: "flex-end" }}>
          <Button
            type="submit"
            variant="contained"
            startIcon={
              formik.isSubmitting ? (
                <CircularProgress size={20} />
              ) : (
                <SaveIcon />
              )
            }
            disabled={formik.isSubmitting || !formik.dirty}
          >
            {formik.isSubmitting ? "Saving..." : "Save Changes"}
          </Button>
        </Box>
      </form>

      {/* Tracking Code Dialog */}
      <TrackingCodeDialog
        open={trackingCodeDialogOpen}
        onClose={() => setTrackingCodeDialogOpen(false)}
        site={site}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDeleteSite}
        title="Delete Website"
        content={`Are you sure you want to delete "${site.name}"? This action cannot be undone and all analytics data for this site will be permanently lost.`}
        confirmText="DELETE"
        requireConfirmText={true}
      />
    </Box>
  );
};

export default SiteSettings;
