import { useFormik } from 'formik';
import * as yup from 'yup';
import { documentsApi } from '../../api/items.api';
import { FieldRow, FormDialog } from '../../components/FormDialog';
import { DateField, Field, ReminderDaysField } from '../../components/FormFields';
import type { DocumentItem } from '../../types/api';
import { saveForm, textFieldProps } from '../../utils/formik';
import { reminderDaysRule, requiredDateRule, titleRule } from '../items/item.validation';

const schema = yup.object({
  title: titleRule('Document name'),
  issueDate: yup
    .string()
    // "YYYY-MM-DD" strings can be compared directly
    .test('before-expiry', 'Issue date cannot be after the renewal date', function (issueDate) {
      const { expiryDate } = this.parent as { expiryDate: string };
      return !issueDate || !expiryDate || issueDate <= expiryDate;
    }),
  expiryDate: requiredDateRule('Renewal date'),
  reminderDaysBefore: reminderDaysRule,
});

type DocumentFormProps = {
  item?: DocumentItem;
  onClose: () => void;
  onSaved: () => void;
};

export function DocumentForm({ item, onClose, onSaved }: DocumentFormProps) {
  const empty = item ? null : undefined;

  const formik = useFormik({
    initialValues: {
      title: item?.title ?? '',
      issueDate: item?.issueDate ?? '',
      expiryDate: item?.expiryDate ?? '',
      reminderDaysBefore: item?.reminderDaysBefore ?? 1,
    },
    validationSchema: schema,
    onSubmit: (values, helpers) =>
      saveForm(
        helpers,
        () => {
          const input = {
            title: values.title.trim(),
            issueDate: values.issueDate || empty,
            expiryDate: values.expiryDate,
            reminderDaysBefore: Number(values.reminderDaysBefore),
          };
          return item ? documentsApi.update(item.id, input) : documentsApi.create(input);
        },
        onSaved,
      ),
  });

  return (
    <FormDialog
      title={item ? 'Edit document' : 'Document details'}
      subtitle="Keep important papers and their renewal dates in one place."
      submitLabel={item ? 'Save changes' : 'Add document'}
      error={formik.status as string | undefined}
      submitting={formik.isSubmitting}
      onSubmit={formik.handleSubmit}
      onClose={onClose}
    >
      <Field label="Document name" required placeholder="e.g. Car insurance" autoFocus {...textFieldProps(formik, 'title')} />
      <FieldRow>
        <DateField label="Issue date" {...textFieldProps(formik, 'issueDate')} />
        <DateField label="Renewal date" required {...textFieldProps(formik, 'expiryDate')} />
      </FieldRow>
      <ReminderDaysField {...textFieldProps(formik, 'reminderDaysBefore')} />
    </FormDialog>
  );
}
