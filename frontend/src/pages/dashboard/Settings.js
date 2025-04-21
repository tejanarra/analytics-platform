import React, { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  Divider,
  FormControl,
  FormHelperText,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  OutlinedInput,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  Save as SaveIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Lock as LockIcon,
} from "@mui/icons-material";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useAuth } from "../../contexts/AuthContext";

// Profile update validation schema
const profileSchema = Yup.object({
  name: Yup.string().required("Name is required"),
  email: Yup.string()
    .email("Enter a valid email")
    .required("Email is required"),
});

// Password update validation schema
const passwordSchema = Yup.object({
  passwordCurrent: Yup.string().required("Current password is required"),
  password: Yup.string()
    .required("New password is required")
    .min(8, "Password should be at least 8 characters"),
  passwordConfirm: Yup.string()
    .oneOf([Yup.ref("password"), null], "Passwords must match")
    .required("Please confirm your password"),
});

const Settings = () => {
  const { currentUser, updateProfile, updatePassword, error, clearError } =
    useAuth();

  // Success message state
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  // Password visibility states
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Profile update form
  const profileFormik = useFormik({
    initialValues: {
      name: currentUser?.name || "",
      email: currentUser?.email || "",
    },
    validationSchema: profileSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        clearError();
        setProfileSuccess(false);

        await updateProfile(values);

        setProfileSuccess(true);
        setTimeout(() => setProfileSuccess(false), 5000);
      } catch (err) {
        console.error("Error updating profile:", err);
      } finally {
        setSubmitting(false);
      }
    },
  });

  // Password update form
  const passwordFormik = useFormik({
    initialValues: {
      passwordCurrent: "",
      password: "",
      passwordConfirm: "",
    },
    validationSchema: passwordSchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        clearError();
        setPasswordSuccess(false);

        await updatePassword(
          values.passwordCurrent,
          values.password,
          values.passwordConfirm
        );

        setPasswordSuccess(true);
        resetForm();
        setTimeout(() => setPasswordSuccess(false), 5000);
      } catch (err) {
        console.error("Error updating password:", err);
      } finally {
        setSubmitting(false);
      }
    },
  });

  // Toggle password visibility
  const handleClickShowPassword = (field) => {
    switch (field) {
      case "current":
        setShowCurrentPassword(!showCurrentPassword);
        break;
      case "new":
        setShowNewPassword(!showNewPassword);
        break;
      case "confirm":
        setShowConfirmPassword(!showConfirmPassword);
        break;
      default:
        break;
    }
  };

  // Prevent default on mouse down for password toggle
  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography
          variant="h4"
          component="h1"
          gutterBottom
          sx={{ fontWeight: 600 }}
        >
          Account Settings
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage your account information and security settings
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Profile Settings */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardHeader
              title="Profile Information"
              avatar={<PersonIcon color="primary" />}
            />
            <Divider />
            <CardContent>
              {/* Error message */}
              {error && !passwordSuccess && (
                <Alert severity="error" sx={{ mb: 3 }} onClose={clearError}>
                  {error}
                </Alert>
              )}

              {/* Success message */}
              {profileSuccess && (
                <Alert severity="success" sx={{ mb: 3 }}>
                  Profile updated successfully!
                </Alert>
              )}

              <form onSubmit={profileFormik.handleSubmit}>
                <Stack spacing={3}>
                  {/* Name */}
                  <TextField
                    id="name"
                    name="name"
                    label="Full Name"
                    fullWidth
                    value={profileFormik.values.name}
                    onChange={profileFormik.handleChange}
                    onBlur={profileFormik.handleBlur}
                    error={
                      profileFormik.touched.name &&
                      Boolean(profileFormik.errors.name)
                    }
                    helperText={
                      profileFormik.touched.name && profileFormik.errors.name
                    }
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonIcon />
                        </InputAdornment>
                      ),
                    }}
                  />

                  {/* Email */}
                  <TextField
                    id="email"
                    name="email"
                    label="Email Address"
                    fullWidth
                    value={profileFormik.values.email}
                    onChange={profileFormik.handleChange}
                    onBlur={profileFormik.handleBlur}
                    error={
                      profileFormik.touched.email &&
                      Boolean(profileFormik.errors.email)
                    }
                    helperText={
                      profileFormik.touched.email && profileFormik.errors.email
                    }
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <EmailIcon />
                        </InputAdornment>
                      ),
                    }}
                  />

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={
                      profileFormik.isSubmitting || !profileFormik.dirty
                    }
                    startIcon={
                      profileFormik.isSubmitting ? (
                        <CircularProgress size={20} />
                      ) : (
                        <SaveIcon />
                      )
                    }
                  >
                    {profileFormik.isSubmitting ? "Saving..." : "Save Changes"}
                  </Button>
                </Stack>
              </form>
            </CardContent>
          </Card>
        </Grid>

        {/* Password Settings */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardHeader
              title="Change Password"
              avatar={<LockIcon color="primary" />}
            />
            <Divider />
            <CardContent>
              {/* Error message */}
              {error && !profileSuccess && (
                <Alert severity="error" sx={{ mb: 3 }} onClose={clearError}>
                  {error}
                </Alert>
              )}

              {/* Success message */}
              {passwordSuccess && (
                <Alert severity="success" sx={{ mb: 3 }}>
                  Password updated successfully!
                </Alert>
              )}

              <form onSubmit={passwordFormik.handleSubmit}>
                <Stack spacing={3}>
                  {/* Current Password */}
                  <FormControl
                    variant="outlined"
                    fullWidth
                    error={
                      passwordFormik.touched.passwordCurrent &&
                      Boolean(passwordFormik.errors.passwordCurrent)
                    }
                  >
                    <InputLabel htmlFor="passwordCurrent">
                      Current Password
                    </InputLabel>
                    <OutlinedInput
                      id="passwordCurrent"
                      name="passwordCurrent"
                      type={showCurrentPassword ? "text" : "password"}
                      value={passwordFormik.values.passwordCurrent}
                      onChange={passwordFormik.handleChange}
                      onBlur={passwordFormik.handleBlur}
                      endAdornment={
                        <InputAdornment position="end">
                          <IconButton
                            aria-label="toggle password visibility"
                            onClick={() => handleClickShowPassword("current")}
                            onMouseDown={handleMouseDownPassword}
                            edge="end"
                          >
                            {showCurrentPassword ? (
                              <VisibilityOffIcon />
                            ) : (
                              <VisibilityIcon />
                            )}
                          </IconButton>
                        </InputAdornment>
                      }
                      label="Current Password"
                    />
                    {passwordFormik.touched.passwordCurrent &&
                      passwordFormik.errors.passwordCurrent && (
                        <FormHelperText>
                          {passwordFormik.errors.passwordCurrent}
                        </FormHelperText>
                      )}
                  </FormControl>

                  {/* New Password */}
                  <FormControl
                    variant="outlined"
                    fullWidth
                    error={
                      passwordFormik.touched.password &&
                      Boolean(passwordFormik.errors.password)
                    }
                  >
                    <InputLabel htmlFor="password">New Password</InputLabel>
                    <OutlinedInput
                      id="password"
                      name="password"
                      type={showNewPassword ? "text" : "password"}
                      value={passwordFormik.values.password}
                      onChange={passwordFormik.handleChange}
                      onBlur={passwordFormik.handleBlur}
                      endAdornment={
                        <InputAdornment position="end">
                          <IconButton
                            aria-label="toggle password visibility"
                            onClick={() => handleClickShowPassword("new")}
                            onMouseDown={handleMouseDownPassword}
                            edge="end"
                          >
                            {showNewPassword ? (
                              <VisibilityOffIcon />
                            ) : (
                              <VisibilityIcon />
                            )}
                          </IconButton>
                        </InputAdornment>
                      }
                      label="New Password"
                    />
                    {passwordFormik.touched.password &&
                      passwordFormik.errors.password && (
                        <FormHelperText>
                          {passwordFormik.errors.password}
                        </FormHelperText>
                      )}
                  </FormControl>

                  {/* Confirm Password */}
                  <FormControl
                    variant="outlined"
                    fullWidth
                    error={
                      passwordFormik.touched.passwordConfirm &&
                      Boolean(passwordFormik.errors.passwordConfirm)
                    }
                  >
                    <InputLabel htmlFor="passwordConfirm">
                      Confirm New Password
                    </InputLabel>
                    <OutlinedInput
                      id="passwordConfirm"
                      name="passwordConfirm"
                      type={showConfirmPassword ? "text" : "password"}
                      value={passwordFormik.values.passwordConfirm}
                      onChange={passwordFormik.handleChange}
                      onBlur={passwordFormik.handleBlur}
                      endAdornment={
                        <InputAdornment position="end">
                          <IconButton
                            aria-label="toggle password visibility"
                            onClick={() => handleClickShowPassword("confirm")}
                            onMouseDown={handleMouseDownPassword}
                            edge="end"
                          >
                            {showConfirmPassword ? (
                              <VisibilityOffIcon />
                            ) : (
                              <VisibilityIcon />
                            )}
                          </IconButton>
                        </InputAdornment>
                      }
                      label="Confirm New Password"
                    />
                    {passwordFormik.touched.passwordConfirm &&
                      passwordFormik.errors.passwordConfirm && (
                        <FormHelperText>
                          {passwordFormik.errors.passwordConfirm}
                        </FormHelperText>
                      )}
                  </FormControl>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={
                      passwordFormik.isSubmitting || !passwordFormik.dirty
                    }
                    startIcon={
                      passwordFormik.isSubmitting ? (
                        <CircularProgress size={20} />
                      ) : (
                        <SaveIcon />
                      )
                    }
                  >
                    {passwordFormik.isSubmitting
                      ? "Updating..."
                      : "Update Password"}
                  </Button>
                </Stack>
              </form>
            </CardContent>
          </Card>
        </Grid>

        {/* Account Info */}
        <Grid item xs={12}>
          <Card>
            <CardHeader title="Account Information" />
            <Divider />
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Account ID
                  </Typography>
                  <Typography variant="body1">
                    {currentUser?._id || "N/A"}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Account Type
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{ textTransform: "capitalize" }}
                  >
                    {currentUser?.role || "user"}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Created On
                  </Typography>
                  <Typography variant="body1">
                    {currentUser?.createdAt
                      ? new Date(currentUser.createdAt).toLocaleDateString()
                      : "N/A"}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Last Updated
                  </Typography>
                  <Typography variant="body1">
                    {currentUser?.updatedAt
                      ? new Date(currentUser.updatedAt).toLocaleDateString()
                      : "N/A"}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Settings;
