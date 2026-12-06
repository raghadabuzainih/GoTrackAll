import { MenuItem } from '@mui/material';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { debtsApi } from '../../api/items.api';
import { FieldRow, FormDialog } from '../../components/FormDialog';
import { DateField, Field, ReminderDaysField } from '../../components/FormFields';
import type { Debt, DebtDirection } from '../../types/api';
import { saveForm, textFieldProps } from '../../utils/formik';
import { reminderDaysRule, titleRule } from '../items/item.validation';

const schema = yup.object({
  title: titleRule('Title'),
  direction: yup.string().oneOf(['i_owe', 'owed_to_me']).required(),
  personName: yup.string().trim().required('Person name is required').max(100, 'Person name is too long'),
  amount: yup
    .number()
    .typeError('Enter an amount')
    .required('Enter an amount')
    .positive('Amount must be greater than 0')
    // e.g. 12, 12.5 and 12.50 are fine; 12.345 is not
    .test('two-decimals', 'At most 2 decimal places', (value) => value === undefined || /^\d+(\.\d{1,2})?$/.test(String(value)))
    .max(9_999_999_999.99, 'Amount is too large'),
  dueDate: yup.string(),
  reminderDaysBefore: reminderDaysRule,
});

type DebtFormProps = {
  item?: Debt;
  onClose: () => void;
  onSaved: () => void;
};

export function DebtForm({ item, onClose, onSaved }: DebtFormProps) {
  const empty = item ? null : undefined;

  const formik = useFormik({
    initialValues: {
      title: item?.title ?? '',
      direction: item?.direction ?? ('i_owe' as DebtDirection),
      personName: item?.personName ?? '',
      amount: item?.amount ?? ('' as number | ''),
      dueDate: item?.dueDate ?? '',
      reminderDaysBefore: item?.reminderDaysBefore ?? 1,
    },
    validationSchema: schema,
    onSubmit: (values, helpers) =>
      saveForm(
        helpers,
        () => {
          const input = {
            title: values.title.trim(),
            direction: values.direction,
            personName: values.personName.trim(),
            amount: Number(values.amount),
            dueDate: values.dueDate || empty,
            reminderDaysBefore: Number(values.reminderDaysBefore),
          };
          return item ? debtsApi.update(item.id, input) : debtsApi.create(input);
        },
        onSaved,
      ),
  });

  return (
    <FormDialog
      title={item ? 'Edit payment' : 'Add a payment'}
      subtitle="Money you owe, or money owed to you."
      submitLabel={item ? 'Save changes' : 'Add payment'}
      error={formik.status as string | undefined}
      submitting={formik.isSubmitting}
      onSubmit={formik.handleSubmit}
      onClose={onClose}
    >
      <Field label="Title" required placeholder="e.g. Dinner last Friday" autoFocus {...textFieldProps(formik, 'title')} />
      <FieldRow>
        <Field label="Type" select {...textFieldProps(formik, 'direction')}>
          <MenuItem value="i_owe">I owe someone</MenuItem>
          <MenuItem value="owed_to_me">Someone owes me</MenuItem>
        </Field>
        <Field label="Person" required {...textFieldProps(formik, 'personName')} />
      </FieldRow>
      <FieldRow>
        <Field
          label="Amount"
          required
          type="number"
          slotProps={{ htmlInput: { min: 0, step: 0.01 } }}
          {...textFieldProps(formik, 'amount')}
        />
        <DateField label="Due date" {...textFieldProps(formik, 'dueDate')} />
      </FieldRow>
      {/* Without a due date there is nothing to remind about */}
      {formik.values.dueDate && <ReminderDaysField {...textFieldProps(formik, 'reminderDaysBefore')} />}
    </FormDialog>
  );
}
