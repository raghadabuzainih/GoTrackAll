import { Alert, Button, Link, Stack, Typography } from '@mui/material';
import { useFormik } from 'formik';
import { Link as RouterLink } from 'react-router';
import { ApiError, getErrorMessage, toFieldErrors } from '../../api/client';
import { Field } from '../../components/FormFields';
import { useAuth } from '../../context/auth-context';
import { tokens } from '../../theme';
import { textFieldProps } from '../../utils/formik';
import { getBrowserTimeZone } from '../../utils/timezones';
import { registerSchema } from './auth.validation';
import { AuthLayout } from './AuthLayout';

export function RegisterPage() {
  const { register } = useAuth();
  // Reminders are calculated in the user's time zone; we detect it from the browser
  const timezone = getBrowserTimeZone();

  const formik = useFormik({
    initialValues: { name: '', email: '', password: '', confirmPassword: '' },
    validationSchema: registerSchema,
    onSubmit: async (values, helpers) => {
      helpers.setStatus(undefined);
      try {
        await register({
          name: values.name.trim(),
          email: values.email.trim(),
          password: values.password,
          timezone,
        });
        // Success: GuestRoute sees the user and redirects to the dashboard
      } catch (error) {
        if (error instanceof ApiError && error.status === 409) {
          // "An account with this email already exists": show it under the email field
          helpers.setFieldError('email', error.message);
          return;
        }
        const fieldErrors = toFieldErrors(error);
        helpers.setErrors(fieldErrors);
        if (Object.keys(fieldErrors).length === 0) {
          helpers.setStatus(getErrorMessage(error));
        }
      }
    },
  });

  return (
    <AuthLayout title="Create your account" subtitle="Tasks, documents, payments and expiry dates, all in one calm place.">
      <form onSubmit={formik.handleSubmit} noValidate>
        <Stack spacing="18px">
          {formik.status && <Alert severity="error">{formik.status}</Alert>}
          <Field label="Full name" autoComplete="name" autoFocus {...textFieldProps(formik, 'name')} />
          <Field label="Email address" type="email" autoComplete="email" {...textFieldProps(formik, 'email')} />
          <Field label="Password" type="password" autoComplete="new-password" {...textFieldProps(formik, 'password')} />
          <Field label="Confirm password" type="password" autoComplete="new-password" {...textFieldProps(formik, 'confirmPassword')} />
          <Typography sx={{ fontSize: 12, color: tokens.muted }}>
            Time zone: <strong>{timezone}</strong> (detected from your browser, you can change it later in Settings)
          </Typography>
          <Button type="submit" variant="contained" size="large" loading={formik.isSubmitting}>
            Create account
          </Button>
          <Typography sx={{ textAlign: 'center', fontSize: 13, color: tokens.muted }}>
            Already have an account?{' '}
            <Link component={RouterLink} to="/login" sx={{ fontWeight: 500 }}>
              Log in
            </Link>
          </Typography>
        </Stack>
      </form>
    </AuthLayout>
  );
}
