import { Box, MenuItem, TextField, Typography, type TextFieldProps } from '@mui/material';
import { useId } from 'react';
import { tokens } from '../theme';
import { describeReminder } from '../utils/status';

type FieldProps = TextFieldProps & { label: string };

/**
 * A text field with its label ABOVE the box, as in the design ("Task name *").
 * Takes the same props as MUI's TextField:
 *
 *   <Field label="Task name" required {...textFieldProps(formik, 'title')} />
 */
export function Field({ label, required, id, sx, ...props }: FieldProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, ...sx }}>
      <Typography component="label" htmlFor={fieldId} sx={{ fontSize: 12, fontWeight: 500, color: tokens.ink, lineHeight: 1.45 }}>
        {label}
        {required && ' *'}
      </Typography>
      <TextField id={fieldId} fullWidth {...props} />
    </Box>
  );
}

/** A date picker (the browser's own), value "YYYY-MM-DD". */
export function DateField(props: FieldProps) {
  return <Field {...props} type="date" />;
}

/** The usual choices for "Remind me" (days before the date) */
const REMINDER_OPTIONS = [0, 1, 2, 3, 7, 14, 30, 60, 90];

/** "Reminder: 1 day before ⌄" — when to get a notification. */
export function ReminderDaysField(props: Omit<FieldProps, 'label'>) {
  const current = Number(props.value);
  // Keep a custom value (e.g. 5 days, set earlier) selectable
  const options =
    Number.isInteger(current) && !REMINDER_OPTIONS.includes(current)
      ? [...REMINDER_OPTIONS, current].sort((a, b) => a - b)
      : REMINDER_OPTIONS;

  return (
    <Field
      {...props}
      label="Reminder"
      select
      helperText={props.helperText ?? 'When to get a notification about this date'}
    >
      {options.map((days) => (
        <MenuItem key={days} value={days}>
          {describeReminder(days)}
        </MenuItem>
      ))}
    </Field>
  );
}
