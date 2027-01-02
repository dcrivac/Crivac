import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { FormField, FormStatus, HiddenFields, SubmitButton, useSend } from './FormParts'

const subjectLimit = 200
const fromName = 'Crivac.com Contact Form'

const schema = z.object({
  firstName: z.string().trim().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().trim().min(2, 'Last name must be at least 2 characters'),
  email: z.string().trim().pipe(z.email('Please enter a valid email address')),
  subject: z.string().trim().min(5, 'Subject must be at least 5 characters'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters'),
})

type ContactData = z.infer<typeof schema>

export function ContactForm({ accessKey }: { accessKey: string }) {
  const { state, send, clear, unlessSent, formProps } = useSend(accessKey)
  const {
    register,
    handleSubmit,
    reset,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<ContactData>({ resolver: zodResolver(schema) })
  const sending = state === 'sending'

  // The page is built ahead of time, so ?subject= can only be read here. It is put in as plain text.
  useEffect(() => {
    const subject = new URLSearchParams(window.location.search).get('subject')
    if (subject && !getValues('subject')) setValue('subject', subject.slice(0, subjectLimit))
  }, [getValues, setValue])

  const submit = handleSubmit(async ({ firstName, lastName, ...rest }, event) => {
    const fields = { name: `${firstName} ${lastName}`, ...rest, from_name: fromName }
    if (await send(event!.target as HTMLFormElement, fields)) reset()
  }, clear)

  return (
    <form {...formProps} onSubmit={unlessSent(submit)} className="space-y-6">
      <HiddenFields values={{ access_key: accessKey, from_name: fromName }} />
      <div className="grid gap-6 md:grid-cols-2 md:gap-4">
        <FormField
          label="First Name"
          placeholder="Your first name"
          autoComplete="given-name"
          required
          minLength={2}
          readOnly={sending}
          error={errors.firstName?.message}
          {...register('firstName')}
        />
        <FormField
          label="Last Name"
          placeholder="Your last name"
          autoComplete="family-name"
          required
          minLength={2}
          readOnly={sending}
          error={errors.lastName?.message}
          {...register('lastName')}
        />
      </div>
      <FormField
        label="Email"
        type="email"
        placeholder="your.email@example.com"
        autoComplete="email"
        required
        readOnly={sending}
        error={errors.email?.message}
        {...register('email')}
      />
      <FormField
        label="Subject"
        placeholder="Question about Clipso"
        required
        minLength={5}
        maxLength={subjectLimit}
        readOnly={sending}
        error={errors.subject?.message}
        {...register('subject')}
      />
      <FormField
        label="Message"
        multiline
        placeholder="What would you like to ask or tell me?"
        required
        minLength={10}
        readOnly={sending}
        error={errors.message?.message}
        {...register('message')}
      />
      <div>
        <SubmitButton sending={sending}>Send Message</SubmitButton>
        <FormStatus
          state={state}
          sent={{
            title: 'Message sent successfully!',
            text: "Thank you for reaching out. I'll get back to you soon.",
          }}
          failed={{
            title: 'Your message may not have sent',
            text: 'No confirmation came back. Please try again or contact me directly via email.',
          }}
        />
      </div>
    </form>
  )
}
