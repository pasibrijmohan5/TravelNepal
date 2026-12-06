
import { z } from 'zod';

// ==========================================
// TOURIST REGISTRATION VALIDATION
// ==========================================

export const registerSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, 'Name must contain at least 2 characters')
        .max(100, 'Name is too long'),

    email: z
        .string()
        .trim()
        .email('Enter a valid email address')
        .max(254, 'Email is too long')
        .transform((value) => value.toLowerCase()),

    password: z
        .string()
        .min(8, 'Password must contain at least 8 characters')
        .max(72, 'Password must not exceed 72 characters')
        .regex(/[A-Z]/, 'Password needs an uppercase letter')
        .regex(/[a-z]/, 'Password needs a lowercase letter')
        .regex(/[0-9]/, 'Password needs a number'),

    confirmPassword: z.string()
}).strict().refine(
    (data) => data.password === data.confirmPassword,
    {
        message: 'Passwords do not match',
        path: ['confirmPassword']
    }
);

// ==========================================
// EMAIL VERIFICATION VALIDATION
// ==========================================

export const verifyEmailSchema = z.object({
    token: z
        .string()
        .length(64, 'Invalid verification token')
        .regex(/^[a-f0-9]{64}$/i, 'Invalid verification token')
}).strict();

export const loginSchema = z.object({
    email: z
        .string()
        .trim()
        .email('Enter a valid email address')
        .max(254)
        .transform((value) => value.toLowerCase()),

    password: z
        .string()
        .min(1, 'Password is required')
        .max(72, 'Password is too long')
}).strict();

export const forgotPasswordSchema = z.object({
    email: z.string()
        .trim()
        .email('Enter a valid email address')
        .max(254)
        .transform(value => value.toLowerCase())
}).strict();

export const resetPasswordSchema = z.object({
    token: z.string()
        .regex(/^[a-f0-9]{64}$/i, 'Invalid reset token'),

    password: z.string()
        .min(8, 'Password must contain at least 8 characters')
        .max(72, 'Password must not exceed 72 characters'),

    confirmPassword: z.string()
}).strict().refine(
    data => data.password === data.confirmPassword,
    {
        message: 'Passwords do not match',
        path: ['confirmPassword']
    }
);

export const changePasswordSchema = z.object({
    currentPassword: z.string().min(1, 'Current password is required'),

    newPassword: z.string()
        .min(8, 'New password must contain at least 8 characters')
        .max(72, 'New password must not exceed 72 characters'),

    confirmPassword: z.string()
}).strict().refine(
    data => data.newPassword === data.confirmPassword,
    {
        message: 'Passwords do not match',
        path: ['confirmPassword']
    }
).refine(
    data => data.currentPassword !== data.newPassword,
    {
        message: 'New password must be different from the current password',
        path: ['newPassword']
    }
);

export const partnerApplicationSchema = z.object({
    partnerType: z.enum(
        ['agency', 'hotel_owner', 'tour_guide']
    ),

    businessName: z.string()
        .trim()
        .max(150)
        .optional(),

    applicantName: z.string()
        .trim()
        .min(2)
        .max(100),

    contactEmail: z.string()
        .trim()
        .email()
        .max(254)
        .transform(value => value.toLowerCase()),

    contactPhone: z.string()
        .trim()
        .min(7)
        .max(25),

    address: z.string()
        .trim()
        .min(3)
        .max(300),

    description: z.string()
        .trim()
        .min(10)
        .max(2000),

    registrationNumber: z.string()
        .trim()
        .max(100)
        .optional()
}).strict().refine(
    data => {
        if (
            data.partnerType === 'agency' ||
            data.partnerType === 'hotel_owner'
        ) {
            return Boolean(data.businessName);
        }

        return true;
    },
    {
        message: 'Business name is required for agencies and hotel owners.',
        path: ['businessName']
    }
);

export const adminDecisionSchema = z.object({
    adminRemarks: z.string()
        .trim()
        .max(1000)
        .optional()
}).strict();

export const adminRejectionSchema = z.object({
    adminRemarks: z.string()
        .trim()
        .min(5, 'Please provide a rejection reason.')
        .max(1000)
}).strict();
