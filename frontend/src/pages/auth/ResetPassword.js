import React, { useState } from 'react';
import { Link as RouterLink, useParams, useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormControl,
  FormHelperText,
  IconButton,
  InputAdornment,
  InputLabel,
  Link,
  OutlinedInput,
  Stack,
  Typography
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useAuth } from '../../contexts/AuthContext';

// Validation schema
const validationSchema = Yup.object({
  password: Yup.string()
    .min(8, 'Password should be at least 8 characters')
    .required('Password is required'),
  passwordConfirm: Yup.string()
    .oneOf([Yup.ref('password'), null], 'Passwords must match')
    .required('Please confirm your password')
});

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { resetPassword, error, clearError } = useAuth();
  
  // State for password visibility
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
  
  // Formik setup
  const formik = useFormik({
    initialValues: {
      password: '',
      passwordConfirm: ''
    },
    validationSchema: validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        await resetPassword(token, values.password, values.passwordConfirm);
        navigate('/');
      } catch (error) {
        console.error('Reset password error:', error);
      } finally {
        setSubmitting(false);
      }
    }
  });

  // Toggle password visibility
  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  // Toggle confirm password visibility
  const handleClickShowPasswordConfirm = () => {
    setShowPasswordConfirm(!showPasswordConfirm);
  };

  // Prevent default on mouse down for password toggle
  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };

  return (
    <Box>
      <Typography variant="h5" component="h1" gutterBottom sx={{ fontWeight: 600 }}>
        Reset Password
      </Typography>
      
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Enter your new password below to reset your account password.
      </Typography>
      
      {/* Display error if any */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={clearError}>
          {error}
        </Alert>
      )}
      
      {/* Display warning if token is not provided */}
      {!token && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          Invalid or missing reset token. Please try again or request a new password reset link.
        </Alert>
      )}
      
      <form onSubmit={formik.handleSubmit}>
        <Stack spacing={3}>
          {/* Password field */}
          <FormControl variant="outlined" fullWidth error={formik.touched.password && Boolean(formik.errors.password)}>
            <InputLabel htmlFor="password">New Password</InputLabel>
            <OutlinedInput
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              endAdornment={
                <InputAdornment position="end">
                  <IconButton
                    aria-label="toggle password visibility"
                    onClick={handleClickShowPassword}
                    onMouseDown={handleMouseDownPassword}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              }
              label="New Password"
              disabled={!token}
            />
            {formik.touched.password && formik.errors.password && (
              <FormHelperText>{formik.errors.password}</FormHelperText>
            )}
          </FormControl>
          
          {/* Confirm Password field */}
          <FormControl variant="outlined" fullWidth error={formik.touched.passwordConfirm && Boolean(formik.errors.passwordConfirm)}>
            <InputLabel htmlFor="passwordConfirm">Confirm New Password</InputLabel>
            <OutlinedInput
              id="passwordConfirm"
              name="passwordConfirm"
              type={showPasswordConfirm ? 'text' : 'password'}
              value={formik.values.passwordConfirm}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              endAdornment={
                <InputAdornment position="end">
                  <IconButton
                    aria-label="toggle password visibility"
                    onClick={handleClickShowPasswordConfirm}
                    onMouseDown={handleMouseDownPassword}
                    edge="end"
                  >
                    {showPasswordConfirm ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              }
              label="Confirm New Password"
              disabled={!token}
            />
            {formik.touched.passwordConfirm && formik.errors.passwordConfirm && (
              <FormHelperText>{formik.errors.passwordConfirm}</FormHelperText>
            )}
          </FormControl>
          
          {/* Submit button */}
          <Button
            type="submit"
            variant="contained"
            size="large"
            fullWidth
            disabled={formik.isSubmitting || !token}
            sx={{ py: 1.5 }}
          >
            {formik.isSubmitting ? (
              <CircularProgress size={24} />
            ) : (
              'Reset Password'
            )}
          </Button>
          
          {/* Back to login link */}
          <Box sx={{ textAlign: 'center' }}>
            <Link component={RouterLink} to="/login" variant="body2">
              Back to login
            </Link>
          </Box>
        </Stack>
      </form>
    </Box>
  );
};

export default ResetPassword;