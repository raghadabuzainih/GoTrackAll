import { useFormik } from 'formik';
import * as yup from 'yup';
import { FieldRow, FormDialog } from '../../components/FormDialog';
import { DateField, Field, ReminderDaysField } from '../../components/FormFields';
import type { Medicine } from '../../types/api';
import { saveForm, textFieldProps } from '../../utils/formik';
import { reminderDaysRule, requiredDateRule, titleRule } from '../items/item.validation';
import type { ExpiryPageConfig } from './expiry-configs';

type ExpiryItemFormProps = {
  config: ExpiryPageConfig;
  // Medicine and FoodItem have the same fields
  item?: Medicine;
  onClose: () => void;
  onSaved: () => void;
};

/** The form for Medicines and Food & Groceries: a name and an expiration date. */
export function ExpiryItemForm({ config, item, onClose, onSaved }: ExpiryItemFormProps) {
  const formik = useFormik({
    initialValues: {
      title: item?.title ?? '',
      expiryDate: item?.expiryDate ?? '',
      reminderDaysBefore: item?.reminderDaysBefore ?? 1,
    },
    validationSchema: yup.object({
      title: titleRule('Item name'),
      expiryDate: requiredDateRule('Expiration date'),
      reminderDaysBefore: reminderDaysRule,
    }),
    onSubmit: (values, helpers) =>
      saveForm(
        helpers,
        () => {
          const input = {
            title: values.title.trim(),
            expiryDate: values.expiryDate,
            reminderDaysBefore: Number(values.reminderDaysBefore),
          };
          return item ? config.itemsApi.update(item.id, input) : config.itemsApi.create(input);
        },
        onSaved,
      ),
  });

  return (
    <FormDialog
      title={item ? `Edit ${config.noun}` : config.addLabel}
      subtitle={config.formSubtitle}
      submitLabel={item ? 'Save changes' : config.addLabel}
      error={formik.status as string | undefined}
      submitting={formik.isSubmitting}
      onSubmit={formik.handleSubmit}
      onClose={onClose}
    >
      <FieldRow>
        <Field label="Item name" required autoFocus {...textFieldProps(formik, 'title')} />
        <DateField label="Expiration date" required {...textFieldProps(formik, 'expiryDate')} />
      </FieldRow>
      <ReminderDaysField {...textFieldProps(formik, 'reminderDaysBefore')} />
    </FormDialog>
  );
}
