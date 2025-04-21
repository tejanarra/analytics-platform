import React, { useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField,
  CircularProgress,
  Alert,
  Box,
} from "@mui/material";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useSite } from "../../contexts/SiteContext";

// Validation schema for site form
const validationSchema = Yup.object({
  name: Yup.string()
    .required("Site name is required")
    .max(100, "Site name cannot exceed 100 characters"),
  url: Yup.string().required("URL is required").url("Please enter a valid URL"),
});

const AddSiteDialog = ({ open, onClose }) => {
  const { createSite, error, clearError } = useSite();
  const [success, setSuccess] = useState(false);

  // Formik setup
  const formik = useFormik({
    initialValues: {
      name: "",
      url: "",
      description: "",
    },
    validationSchema: validationSchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        // Clear any previous error or success
        clearError();
        setSuccess(false);

        // Create site
        await createSite(values);

        // Show success message
        setSuccess(true);

        // Reset form
        resetForm();

        // Close dialog after a short delay
        setTimeout(() => {
          onClose();
          setSuccess(false);
        }, 1500);
      } catch (err) {
        console.error("Error creating site:", err);
      } finally {
        setSubmitting(false);
      }
    },
  });

  // Handle dialog close
  const handleClose = () => {
    if (!formik.isSubmitting) {
      formik.resetForm();
      clearError();
      setSuccess(false);
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Add New Website</DialogTitle>
      <form onSubmit={formik.handleSubmit}>
        <DialogContent>
          <DialogContentText sx={{ mb: 3 }}>
            Add a website to start tracking visitor analytics. You'll get a
            tracking code to add to your site.
          </DialogContentText>

          {/* Show error if any */}
          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {/* Show success message if site was created */}
          {success && (
            <Alert severity="success" sx={{ mb: 3 }}>
              Website added successfully!
            </Alert>
          )}

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {/* Site name */}
            <TextField
              id="name"
              name="name"
              label="Website Name"
              fullWidth
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.name && Boolean(formik.errors.name)}
              helperText={formik.touched.name && formik.errors.name}
              placeholder="My Awesome Website"
              autoFocus
            />

            {/* Site URL */}
            <TextField
              id="url"
              name="url"
              label="Website URL"
              fullWidth
              value={formik.values.url}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.url && Boolean(formik.errors.url)}
              helperText={formik.touched.url && formik.errors.url}
              placeholder="https://example.com"
            />

            {/* Site description (optional) */}
            <TextField
              id="description"
              name="description"
              label="Description (optional)"
              fullWidth
              multiline
              rows={3}
              value={formik.values.description}
              onChange={formik.handleChange}
              placeholder="Brief description of your website"
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={handleClose} disabled={formik.isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={formik.isSubmitting}
            startIcon={
              formik.isSubmitting ? (
                <CircularProgress size={20} color="inherit" />
              ) : null
            }
          >
            {formik.isSubmitting ? "Adding..." : "Add Website"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default AddSiteDialog;
