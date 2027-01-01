import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { FormField, FormStatus, HiddenFields, SubmitButton, useSend } from './FormParts'

const schema = z.object({
  email: z.string().trim().pipe(z.email('Please enter a valid email address')),
})

type NotifyData = z.infer<typeof schema>

export function NotifyForm({ accessKey, appName }: { accessKey: string; appName: string }) {
  const { state, send, clear, unlessSent, formProps } = useSend(accessKey)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NotifyData>({ resolver: zodResolver(schema) })
  const sending = state === 'sending'
  const subject = `Notify me: ${appName}`

  const submit = handleSubmit(async ({ email }, event) => {
    if (await send(event!.target as HTMLFormElement, { email, subject })) reset()
  }, clear)

  return (
    <form {...formProps} onSubmit={unlessSent(submit)} className="space-y-4">
      <HiddenFields values={{ access_key: accessKey, subject }} />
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
      <div>
        <SubmitButton sending={sending}>Notify Me</SubmitButton>
        <FormStatus
          state={state}
          sent={{ title: "You're on the list", text: `I'll email you when ${appName} is ready.` }}
          failed={{
            title: 'Your sign-up may not have gone through',
            text: 'No confirmation came back. Please try again or email me to ask.',
          }}
        />
      </div>
    </form>
  )
}
