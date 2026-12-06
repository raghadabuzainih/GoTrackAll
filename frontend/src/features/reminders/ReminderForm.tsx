import { useFormik } from 'formik';
import * as yup from 'yup';
import { remindersApi } from '../../api/items.api';
import { FieldRow, FormDialog } from '../../components/FormDialog';
import { DateField, Field } from '../../components/FormFields';
import type { PersonalReminder } from '../../types/api';
import { saveForm, textFieldProps } from '../../utils/formik';
import { requiredDateRule, titleRule } from '../items/item.validation';

const schema = yup.object({
  title: titleRule('Title'),
  remindDate: requiredDateRule('Date'),
  remindTime: yup.string(),
});

type ReminderFormProps = {
  item?: PersonalReminder;
  onClose: () => void;
  onSaved: () => void;
};

export function ReminderForm({ item, onClose, onSaved }: ReminderFormProps) {
  const empty = item ? null : undefined;

  const formik = useFormik({
    initialValues: {
      title: item?.title ?? '',
      remindDate: item?.remindDate ?? '',
      remindTime: item?.remindTime ?? '',
    },
    validationSchema: schema,
    onSubmit: (values, helpers) =>
      saveForm(
        helpers,
        () => {
          const input = {
            title: values.title.trim(),
            remindDate: values.remindDate,
            // <input type="time"> gives "HH:MM", the format the API expects
            remindTime: values.remindTime || empty,
          };
          return item ? remindersApi.update(item.id, input) : remindersApi.create(input);
        },
        onSaved,
      ),
  });

  const timeField = textFieldProps(formik, 'remindTime');

  return (
    <FormDialog
      title={item ? 'Edit reminder' : 'Add a reminder'}
      subtitle="For the things you don’t want to forget."
      submitLabel={item ? 'Save changes' : 'Create reminder'}
      error={formik.status as string | undefined}
      submitting={formik.isSubmitting}
      onSubmit={formik.handleSubmit}
      onClose={onClose}
    >
      <Field label="Remind me to…" required placeholder="e.g. Call Mum" autoFocus {...textFieldProps(formik, 'title')} />
      <FieldRow>
        <DateField label="Date" required {...textFieldProps(formik, 'remindDate')} />
        <Field
          label="Time"
          type="time"
          {...timeField}
          helperText={timeField.helperText ?? 'Leave empty to be reminded at the start of the day'}
        />
      </FieldRow>
    </FormDialog>
  );
}
