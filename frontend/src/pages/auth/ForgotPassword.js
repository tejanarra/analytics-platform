import React, { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Link,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useAuth } from '../../contexts/AuthContext';

// Validation schema
const validationSchema = Yup.object({
  email: Yup.string()
    .email('Enter a valid email')
    .required('Email is required')
});

const ForgotPassword = () => {
  const { forgotPassword, error, clearError } = useAuth();
  const [success, setSuccess] = useState(false);
  
  // Formik setup
  const formik = useFormik({
    initialValues: {
      email: ''
    },
    validationSchema: validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        await forgotPassword(values.email);
        setSuccess(true);
      } catch (error) {
        console.error('Forgot password error:', error);
        setSuccess(false);
      } finally {
        setSubmitting(false);
      }
    }
  });

  // If reset email sent successfully, show success message
  if (success) {
    return (
      <Box>
        <Typography variant="h5" component="h1" gutterBottom sx={{ fontWeight: 600 }}>
          Check your email
        </Typography>
        
        <Alert severity="success" sx={{ mb: 3 }}>
          We've sent a password reset link to {formik.values.email}
        </Alert>
        
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Please check your email and follow the instructions to reset your password.
          If you don't see the email, check your spam folder.
        </Typography>
        
        <Stack spacing={2}>
          <Button
            variant="outlined"
            fullWidth
            onClick={() => {
              formik.resetForm();
              setSuccess(false);
              clearError();
            }}
          >
            Back to forgot password
          </Button>
          
          <Button
            component={RouterLink}
            to="/login"
            variant="contained"
            fullWidth
          >
            Back to login
          </Button>
        </Stack>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h5" component="h1" gutterBottom sx={{ fontWeight: 600 }}>
        Forgot Password
      </Typography>
      
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        No worries, we'll send you reset instructions.
      </Typography>
      
      {/* Display error if any */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={clearError}>
          {error}
        </Alert>
      )}
      
      <form onSubmit={formik.handleSubmit}>
        <Stack spacing={3}>
          {/* Email field */}
          <TextField
            id="email"
            name="email"
            label="Email"
            variant="outlined"
            fullWidth
            value={formik.values.email}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.email && Boolean(formik.errors.email)}
            helperText={formik.touched.email && formik.errors.email}
          />
          
          {/* Submit button */}
          <Button
            type="submit"
            variant="contained"
            size="large"
            fullWidth
            disabled={formik.isSubmitting}
            sx={{ py: 1.5 }}
          >
            {formik.isSubmitting ? (
              <CircularProgress size={24} />
            ) : (
              'Send reset link'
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

export default ForgotPassword;