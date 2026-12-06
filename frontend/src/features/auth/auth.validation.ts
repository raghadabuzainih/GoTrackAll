// Yup rules for the auth forms. They match the backend's rules,
// so most mistakes are shown before anything is sent.
import * as yup from 'yup';

const email = yup.string().trim().email('Invalid email address').max(255, 'Email is too long').required('Email is required');

const newPassword = yup
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must be at most 128 characters')
  .required('Password is required');

export const loginSchema = yup.object({
  email,
  password: yup.string().required('Password is required'),
});

export const registerSchema = yup.object({
  name: yup.string().trim().max(100, 'Name is too long').required('Name is required'),
  email,
  password: newPassword,
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'Passwords do not match')
    .required('Please confirm your password'),
});

export const profileSchema = yup.object({
  name: yup.string().trim().max(100, 'Name is too long').required('Name is required'),
  timezone: yup.string().required('Time zone is required'),
});

export const changePasswordSchema = yup.object({
  currentPassword: yup.string().required('Current password is required'),
  newPassword: newPassword.notOneOf([yup.ref('currentPassword')], 'New password must be different'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('newPassword')], 'Passwords do not match')
    .required('Please confirm the new password'),
});
