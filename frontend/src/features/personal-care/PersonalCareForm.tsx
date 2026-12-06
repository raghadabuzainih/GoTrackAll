import { MenuItem } from '@mui/material';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { personalCareApi } from '../../api/items.api';
import { FieldRow, FormDialog } from '../../components/FormDialog';
import { DateField, Field, ReminderDaysField } from '../../components/FormFields';
import type { PersonalCareProduct } from '../../types/api';
import { saveForm, textFieldProps } from '../../utils/formik';
import { reminderDaysRule, titleRule } from '../items/item.validation';

/** The usual numbers printed in the open-jar icon (6M, 12M, ...) */
const PAO_OPTIONS = [3, 6, 9, 12, 18, 24, 36];

const schema = yup.object({
  // The dates and PAO are all optional, so there is nothing to check for them
  title: titleRule('Product name'),
  reminderDaysBefore: reminderDaysRule,
});

type PersonalCareFormProps = {
  item?: PersonalCareProduct;
  onClose: () => void;
  onSaved: () => void;
};

export function PersonalCareForm({ item, onClose, onSaved }: PersonalCareFormProps) {
  const empty = item ? null : undefined;

  const formik = useFormik({
    initialValues: {
      title: item?.title ?? '',
      expiryDate: item?.expiryDate ?? '',
      openedDate: item?.openedDate ?? '',
      // '' = no PAO
      paoMonths: item?.paoMonths ?? ('' as number | ''),
      reminderDaysBefore: item?.reminderDaysBefore ?? 1,
    },
    validationSchema: schema,
    onSubmit: (values, helpers) =>
      saveForm(
        helpers,
        () => {
          const input = {
            title: values.title.trim(),
            expiryDate: values.expiryDate || empty,
            openedDate: values.openedDate || empty,
            paoMonths: values.paoMonths === '' ? empty : Number(values.paoMonths),
            reminderDaysBefore: Number(values.reminderDaysBefore),
          };
          return item ? personalCareApi.update(item.id, input) : personalCareApi.create(input);
        },
        onSaved,
      ),
  });

  // PAO only counts once the product has been opened
  const paoWithoutOpenedDate = formik.values.paoMonths !== '' && !formik.values.openedDate;

  // Keep a PAO that isn't in the list (e.g. 5 months, added through the API) selectable
  const paoOptions =
    item?.paoMonths && !PAO_OPTIONS.includes(item.paoMonths)
      ? [...PAO_OPTIONS, item.paoMonths].sort((a, b) => a - b)
      : PAO_OPTIONS;

  return (
    <FormDialog
      title={item ? 'Edit product' : 'Add a product'}
      subtitle="Track the printed expiry, or the open date and PAO, whichever you know."
      submitLabel={item ? 'Save changes' : 'Add product'}
      error={formik.status as string | undefined}
      submitting={formik.isSubmitting}
      onSubmit={formik.handleSubmit}
      onClose={onClose}
    >
      <Field label="Product name" required placeholder="e.g. Sunscreen" autoFocus {...textFieldProps(formik, 'title')} />
      <FieldRow>
        <DateField label="Printed expiry date" {...textFieldProps(formik, 'expiryDate')} />
        <DateField label="Opened on" {...textFieldProps(formik, 'openedDate')} />
      </FieldRow>
      <Field
        label="PAO (period after opening)"
        select
        {...textFieldProps(formik, 'paoMonths')}
        helperText={
          paoWithoutOpenedDate
            ? 'Add the date you opened it, so the PAO can be counted'
            : 'The number in the open-jar icon on the pack, e.g. 12M = 12 months'
        }
      >
        <MenuItem value="">
          <em>No PAO</em>
        </MenuItem>
        {paoOptions.map((months) => (
          <MenuItem key={months} value={months}>
            {months} months
          </MenuItem>
        ))}
      </Field>
      <ReminderDaysField {...textFieldProps(formik, 'reminderDaysBefore')} />
    </FormDialog>
  );
}
