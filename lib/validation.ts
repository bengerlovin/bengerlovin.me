import * as Yup from 'yup';

// Shared by the contact form (client) and /api/contact (server).
export const ContactFormSchema = {
    name: Yup.string()
        .trim()
        .min(2, 'Name is too short')
        .max(50, 'Name is too long')
        .required('Name is required'),
    email: Yup.string().trim().email('Invalid email').required('Email is required'),
    message: Yup.string()
        .trim()
        .min(10, 'Message is too short')
        .max(600, 'Message is too long (greater than 600 characters)')
        .required('Message is required'),
}
