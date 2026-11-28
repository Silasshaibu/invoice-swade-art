import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().min(1, 'Name is required'),
})

export const accessRequestSchema = z.object({
  email: z.string().email('Invalid email address'),
  name: z.string().min(1, 'Name is required'),
})

export const createClientSchema = z.object({
  name: z.string().min(1, 'Client name is required'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  phone: z.string().optional().or(z.literal('')),
  address: z.string().optional().or(z.literal('')),
  company: z.string().optional().or(z.literal('')),
  tax_id: z.string().optional().or(z.literal('')),
  notes: z.string().optional().or(z.literal('')),
})

export const createInvoiceSchema = z.object({
  client_id: z.number().int().positive('Valid client required'),
  invoice_number: z.string().optional(),
  status: z.enum(['draft', 'sent', 'paid', 'overdue', 'cancelled']).optional(),
  issue_date: z.string().optional(),
  // Empty string from the date input means "no due date"
  due_date: z.preprocess(v => (v === '' ? null : v), z.string().nullable().optional()),
  notes: z.string().optional().or(z.literal('')),
  // Postgres NUMERIC columns come back from Neon as strings ("7.50"), so coerce
  tax_rate: z.coerce.number().nonnegative().max(100).optional(),
  discount: z.coerce.number().nonnegative().optional(),
  currency: z.string().length(3).optional(),
  // Only the "Mark as Sent" button sets this. Saving the form never emails the client.
  send_email: z.boolean().optional(),
  items: z.array(z.object({
    description: z.string().trim().min(1, 'Item description is required'),
    quantity: z.coerce.number().positive('Quantity must be positive'),
    unit_price: z.coerce.number().nonnegative('Price cannot be negative'),
  })).min(1, 'Add at least one line item'),
})

export const updateInvoiceSchema = createInvoiceSchema.partial()

export const createPaymentSchema = z.object({
  invoice_id: z.number().int().positive('Valid invoice required'),
  amount: z.number().positive('Amount must be positive'),
  payment_date: z.string().date('Valid date required'),
  method: z.string().optional().or(z.literal('')),
  reference: z.string().optional().or(z.literal('')),
  notes: z.string().optional().or(z.literal('')),
})

export const updateUserSchema = z.object({
  name: z.string().min(1).optional(),
  company_name: z.string().optional(),
  company_address: z.string().optional(),
  company_phone: z.string().optional(),
  company_email: z.string().email().optional(),
  company_website: z.string().url().optional(),
  currency: z.string().length(3).optional(),
  tax_id: z.string().optional(),
  invoice_prefix: z.string().optional(),
  next_invoice_num: z.string().optional(),
  payment_terms: z.number().int().nonnegative().optional(),
  invoice_notes: z.string().optional(),
  pdf_template: z.enum(['professional', 'classic', 'modern', 'compact']).optional(),
  email_sent: z.boolean().optional(),
  email_received: z.boolean().optional(),
  email_overdue: z.boolean().optional(),
})
