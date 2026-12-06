// Yup rules shared by the category forms.
import * as yup from 'yup';

/** Item name: required, at most 200 characters (same limits as the backend). */
export const titleRule = (label: string) =>
  yup.string().trim().required(`${label} is required`).max(200, `${label} is too long`);

/** A required date ("YYYY-MM-DD" from <input type="date">). */
export const requiredDateRule = (label: string) => yup.string().required(`${label} is required`);

/** "Remind me N days before": a whole number from 0 to 365. */
export const reminderDaysRule = yup
  .number()
  .typeError('Enter a number of days')
  .required('Enter a number of days')
  .integer('Use a whole number')
  .min(0, 'Cannot be negative')
  .max(365, 'At most 365 days');
