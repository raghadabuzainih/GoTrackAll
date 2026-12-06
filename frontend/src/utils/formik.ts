import type { FormikErrors, FormikHelpers, FormikProps } from 'formik';
import { getErrorMessage, toFieldErrors } from '../api/client';

/**
 * Connects a MUI <TextField> to a Formik field in one line:
 *
 *   <TextField label="Email" {...textFieldProps(formik, 'email')} />
 *
 * It fills in name, value, onChange, onBlur, and shows the field's error
 * (only after the user has touched the field or tried to submit).
 */
export function textFieldProps<Values>(formik: FormikProps<Values>, name: keyof Values & string) {
  const touched = Boolean(formik.touched[name]);
  const error = formik.errors[name];
  const errorText = typeof error === 'string' ? error : undefined;

  return {
    name,
    value: (formik.values[name] ?? '') as string | number,
    onChange: formik.handleChange,
    onBlur: formik.handleBlur,
    error: touched && Boolean(errorText),
    helperText: touched ? errorText : undefined,
  };
}

/**
 * The usual "save" flow for an item form's onSubmit:
 * call the API; on success run onSaved(); on failure show the API's
 * field errors under the fields and its message at the top of the form (formik.status).
 */
export async function saveForm<Values>(
  helpers: FormikHelpers<Values>,
  save: () => Promise<unknown>,
  onSaved: () => void,
): Promise<void> {
  helpers.setStatus(undefined);
  try {
    await save();
    onSaved();
  } catch (error) {
    // The API's field names match the form's field names
    helpers.setErrors(toFieldErrors(error) as FormikErrors<Values>);
    helpers.setStatus(getErrorMessage(error));
  }
}
