import { useFormik } from 'formik';
import * as yup from 'yup';
import { tasksApi } from '../../api/items.api';
import { FieldRow, FormDialog } from '../../components/FormDialog';
import { DateField, Field, ReminderDaysField } from '../../components/FormFields';
import type { Task } from '../../types/api';
import { saveForm, textFieldProps } from '../../utils/formik';
import { reminderDaysRule, requiredDateRule, titleRule } from '../items/item.validation';

const schema = yup.object({
  title: titleRule('Task name'),
  description: yup.string().max(2000, 'Notes are too long'),
  deadline: requiredDateRule('Due date'),
  reminderDaysBefore: reminderDaysRule,
});

type TaskFormProps = {
  /** The task to edit; leave out to add a new one */
  item?: Task;
  onClose: () => void;
  onSaved: () => void;
};

export function TaskForm({ item, onClose, onSaved }: TaskFormProps) {
  // An empty optional field: left out when adding, null ("remove it") when editing
  const empty = item ? null : undefined;

  const formik = useFormik({
    initialValues: {
      title: item?.title ?? '',
      description: item?.description ?? '',
      deadline: item?.deadline ?? '',
      reminderDaysBefore: item?.reminderDaysBefore ?? 1,
    },
    validationSchema: schema,
    onSubmit: (values, helpers) =>
      saveForm(
        helpers,
        () => {
          const input = {
            title: values.title.trim(),
            description: values.description.trim() || empty,
            deadline: values.deadline,
            reminderDaysBefore: Number(values.reminderDaysBefore),
          };
          return item ? tasksApi.update(item.id, input) : tasksApi.create(input);
        },
        onSaved,
      ),
  });

  return (
    <FormDialog
      title={item ? 'Edit task' : 'Add a task'}
      subtitle="A small step toward a lighter day."
      submitLabel={item ? 'Save changes' : 'Create task'}
      error={formik.status as string | undefined}
      submitting={formik.isSubmitting}
      onSubmit={formik.handleSubmit}
      onClose={onClose}
    >
      <Field label="Task name" required placeholder="e.g. Renew car insurance" autoFocus {...textFieldProps(formik, 'title')} />
      <FieldRow>
        <DateField label="Due date" required {...textFieldProps(formik, 'deadline')} />
        <ReminderDaysField {...textFieldProps(formik, 'reminderDaysBefore')} />
      </FieldRow>
      <Field
        label="Notes"
        multiline
        minRows={3}
        placeholder="Anything you want to remember about this task"
        {...textFieldProps(formik, 'description')}
      />
    </FormDialog>
  );
}
