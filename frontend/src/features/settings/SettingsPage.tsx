import { Alert, Autocomplete, Box, Button, Paper, TextField, Typography } from '@mui/material';
import { useFormik } from 'formik';
import { useMemo, type ReactNode } from 'react';
import { authApi } from '../../api/auth.api';
import { getErrorMessage, toFieldErrors } from '../../api/client';
import { Field } from '../../components/FormFields';
import { PageHeading } from '../../components/PageHeading';
import { useAuth } from '../../context/auth-context';
import { tokens } from '../../theme';
import { textFieldProps } from '../../utils/formik';
import { getAllTimeZones, getBrowserTimeZone } from '../../utils/timezones';
import { changePasswordSchema, profileSchema } from '../auth/auth.validation';

type FormStatus = { type: 'success' | 'error'; message: string } | undefined;

export function SettingsPage() {
  return (
    <>
      <PageHeading eyebrow="YOUR PERSONAL WORKSPACE" title="Settings" subtitle="Make GoTrackAll feel like you." />
      <Box sx={{ display: 'grid', gap: '20px', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, alignItems: 'start' }}>
        <ProfileForm />
        <ChangePasswordForm />
      </Box>
    </>
  );
}

/** A white settings card: title, short description, then its fields. */
function SettingsCard({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <Paper variant="outlined" sx={{ p: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <Box>
        <Typography component="h2" sx={{ fontSize: 17, fontWeight: 600, color: tokens.ink, lineHeight: 1.45, mb: '8px' }}>
          {title}
        </Typography>
        <Typography sx={{ fontSize: 12, color: tokens.muted }}>{description}</Typography>
      </Box>
      {children}
    </Paper>
  );
}

/** Personal details + time zone, saved together with the footer's "Save changes". */
function ProfileForm() {
  const { user, setUser } = useAuth();
  // The list never changes, so build it only once
  const timeZones = useMemo(() => getAllTimeZones(), []);
  const browserTimeZone = getBrowserTimeZone();

  const formik = useFormik({
    initialValues: { name: user?.name ?? '', timezone: user?.timezone ?? 'UTC' },
    validationSchema: profileSchema,
    onSubmit: async (values, helpers) => {
      helpers.setStatus(undefined);
      try {
        const updatedUser = await authApi.updateProfile({ name: values.name.trim(), timezone: values.timezone });
        setUser(updatedUser);
        // The saved values become the new starting point, so "Save changes" is disabled again
        helpers.resetForm({
          values: { name: updatedUser.name, timezone: updatedUser.timezone },
          status: { type: 'success', message: 'Your changes are saved.' } satisfies FormStatus,
        });
      } catch (error) {
        helpers.setErrors(toFieldErrors(error));
        helpers.setStatus({ type: 'error', message: getErrorMessage(error) } satisfies FormStatus);
      }
    },
  });

  const status = formik.status as FormStatus;

  return (
    <Box component="form" onSubmit={formik.handleSubmit} noValidate sx={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <SettingsCard title="Personal details" description="The basics that make this space yours.">
        <Field label="Full name" autoComplete="name" {...textFieldProps(formik, 'name')} />
        <Field
          label="Email address"
          value={user?.email ?? ''}
          slotProps={{ input: { readOnly: true } }}
          sx={{ '& .MuiOutlinedInput-root': { bgcolor: tokens.bg, color: tokens.muted } }}
          helperText="Your email is only used for account updates and reminders."
        />
      </SettingsCard>

      <SettingsCard title="Time zone" description="Decides what “today” means for your dates and reminders.">
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <Typography component="label" htmlFor="settings-timezone" sx={{ fontSize: 12, fontWeight: 500, color: tokens.ink }}>
            Time zone
          </Typography>
          <Autocomplete
            id="settings-timezone"
            options={timeZones}
            value={formik.values.timezone}
            onChange={(_event, value) => formik.setFieldValue('timezone', value)}
            disableClearable
            // Same height as the other inputs (Autocomplete adds its own padding)
            sx={{ '& .MuiOutlinedInput-root': { py: '4px' } }}
            renderInput={(params) => <TextField {...params} />}
          />
          {formik.values.timezone !== browserTimeZone && (
            <Button
              variant="text"
              size="small"
              sx={{ alignSelf: 'flex-start', px: 0, fontWeight: 500 }}
              onClick={() => formik.setFieldValue('timezone', browserTimeZone)}
            >
              Use my current time zone ({browserTimeZone})
            </Button>
          )}
        </Box>
      </SettingsCard>

      {status && <Alert severity={status.type}>{status.message}</Alert>}

      {/* Footer, like the design: note + Cancel + Save changes */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '12px', flexWrap: 'wrap' }}>
        <Typography sx={{ fontSize: 11, color: tokens.muted, mr: 'auto' }}>All changes are private to your account.</Typography>
        <Button variant="outlined" disabled={!formik.dirty || formik.isSubmitting} onClick={() => formik.resetForm()}>
          Cancel
        </Button>
        <Button type="submit" variant="contained" loading={formik.isSubmitting} disabled={!formik.dirty}>
          Save changes
        </Button>
      </Box>
    </Box>
  );
}

/** Current password + new password (twice). */
function ChangePasswordForm() {
  const formik = useFormik({
    initialValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
    validationSchema: changePasswordSchema,
    onSubmit: async (values, helpers) => {
      try {
        await authApi.changePassword({ currentPassword: values.currentPassword, newPassword: values.newPassword });
        // The backend logs out other devices and gives this browser a fresh cookie
        helpers.resetForm();
        helpers.setStatus({
          type: 'success',
          message: 'Password changed. You were logged out on your other devices.',
        } satisfies FormStatus);
      } catch (error) {
        helpers.setErrors(toFieldErrors(error));
        helpers.setStatus({ type: 'error', message: getErrorMessage(error) } satisfies FormStatus);
      }
    },
  });

  const status = formik.status as FormStatus;

  return (
    <Box component="form" onSubmit={formik.handleSubmit} noValidate>
      <SettingsCard title="Change password" description="Choose a strong password you don’t use anywhere else.">
        {status && <Alert severity={status.type}>{status.message}</Alert>}
        <Field label="Current password" type="password" autoComplete="current-password" {...textFieldProps(formik, 'currentPassword')} />
        <Field label="New password" type="password" autoComplete="new-password" {...textFieldProps(formik, 'newPassword')} />
        <Field label="Confirm new password" type="password" autoComplete="new-password" {...textFieldProps(formik, 'confirmPassword')} />
        <Button type="submit" variant="contained" loading={formik.isSubmitting} sx={{ alignSelf: 'flex-start' }}>
          Update password
        </Button>
      </SettingsCard>
    </Box>
  );
}
