import { t, type Static } from 'elysia'

export const companySizes = ['1-10', '11-50', '51-200', '201-1000', '1000+'] as const
export const interests = ['Payments', 'Corporate cards', 'Treasury', 'Payouts', 'Other'] as const

/** Request body for POST /api/contact, validated by Elysia (TypeBox) before the handler runs. */
export const contactSchema = t.Object(
  {
    name: t.String({ minLength: 2, maxLength: 100, error: 'Name must be 2–100 characters.' }),
    email: t.String({ format: 'email', maxLength: 254, error: 'Please provide a valid email address.' }),
    company: t.Optional(t.String({ maxLength: 120, error: 'Company must be at most 120 characters.' })),
    companySize: t.Optional(
      t.Union(
        companySizes.map((s) => t.Literal(s)),
        { error: 'Company size is not a valid option.' },
      ),
    ),
    interest: t.Optional(
      t.Union(
        interests.map((s) => t.Literal(s)),
        { error: 'Interest is not a valid option.' },
      ),
    ),
    message: t.String({ minLength: 10, maxLength: 5000, error: 'Message must be 10–5000 characters.' }),
    /** Honeypot: hidden from humans, bots tend to fill it in. Must be empty. */
    website: t.Optional(t.String({ maxLength: 200 })),
  },
  { additionalProperties: false, error: 'Invalid request body.' },
)

export type ContactBody = Static<typeof contactSchema>
