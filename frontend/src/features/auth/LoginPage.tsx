import { Alert, Button, Link, Stack, Typography } from '@mui/material';
import { useFormik } from 'formik';
import { Link as RouterLink } from 'react-router';
import { getErrorMessage, toFieldErrors } from '../../api/client';
import { Field } from '../../components/FormFields';
import { useAuth } from '../../context/auth-context';
import { tokens } from '../../theme';
import { textFieldProps } from '../../utils/formik';
import { loginSchema } from './auth.validation';
import { AuthLayout } from './AuthLayout';

export function LoginPage() {
  const { login } = useAuth();

  const formik = useFormik({
    initialValues: { email: '', password: '' },
    validationSchema: loginSchema,
    onSubmit: async (values, helpers) => {
      helpers.setStatus(undefined);
      try {
        await login({ email: values.email.trim(), password: values.password });
        // Success: GuestRoute sees the user and redirects automatically
      } catch (error) {
        helpers.setErrors(toFieldErrors(error));
        // e.g. "Invalid email or password" or "Cannot reach the server"
        helpers.setStatus(getErrorMessage(error));
      }
    },
  });

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to see what needs your attention.">
      <form onSubmit={formik.handleSubmit} noValidate>
        <Stack spacing="18px">
          {formik.status && <Alert severity="error">{formik.status}</Alert>}
          <Field label="Email address" type="email" autoComplete="email" autoFocus {...textFieldProps(formik, 'email')} />
          <Field label="Password" type="password" autoComplete="current-password" {...textFieldProps(formik, 'password')} />
          <Button type="submit" variant="contained" size="large" loading={formik.isSubmitting}>
            Log in
          </Button>
          <Typography sx={{ textAlign: 'center', fontSize: 13, color: tokens.muted }}>
            No account yet?{' '}
            <Link component={RouterLink} to="/register" sx={{ fontWeight: 500 }}>
              Create one
            </Link>
          </Typography>
        </Stack>
      </form>
    </AuthLayout>
  );
}
