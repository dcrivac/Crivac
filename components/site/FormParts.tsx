import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type FormEvent,
  type FormEventHandler,
  type ReactNode,
} from 'react'
import { Loader2 } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/components/ui/utils'
import { sendForm, web3formsUrl } from '@/lib/web3forms'

type FieldProps = Omit<ComponentPropsWithoutRef<'input'>, 'ref'> & {
  label: string
  error?: string
  multiline?: boolean
}

export const FormField = forwardRef<HTMLInputElement | HTMLTextAreaElement, FieldProps>(
  ({ label, error, multiline = false, onChange, ...props }, ref) => {
    const id = useId()
    const shared = {
      id,
      className: cn(
        'scroll-mt-24 bg-black/50 text-white placeholder:text-gray-400 dark:border-white/40 dark:focus-visible:border-emerald-500',
        'aria-invalid:border-red-400 dark:aria-invalid:border-red-400',
        multiline && 'field-sizing-fixed resize-none'
      ),
      'aria-invalid': error ? true : undefined,
      'aria-describedby': error ? `${id}-error` : undefined,
      // React skips onChange when a paste or autofill matches what a reset cleared. onInput always runs.
      onInput: onChange as FormEventHandler<HTMLElement> | undefined,
    }
    return (
      <div>
        <label htmlFor={id} className="mb-2 block text-sm text-gray-300">
          {label}
        </label>
        {multiline ? (
          <Textarea
            rows={5}
            {...(props as ComponentPropsWithoutRef<'textarea'>)}
            {...shared}
            ref={ref as React.Ref<HTMLTextAreaElement>}
          />
        ) : (
          <Input {...props} {...shared} ref={ref as React.Ref<HTMLInputElement>} />
        )}
        {error && (
          <p id={`${id}-error`} className="mt-1 text-sm text-red-400">
            {error}
          </p>
        )}
      </div>
    )
  }
)
FormField.displayName = 'FormField'

type SendState = 'idle' | 'sending' | 'sent' | 'failed'

export function useSend(accessKey: string) {
  const [state, setState] = useState<SendState>('idle')
  const [mounted, setMounted] = useState(false)
  // State changes too late to stop a second press; this does not.
  const busy = useRef(false)

  useEffect(() => setMounted(true), [])

  const send = async (form: HTMLFormElement, fields: Record<string, string>) => {
    if (busy.current) return false
    busy.current = true
    setState('sending')
    // As in a normal form post, an unticked box is left out. Any text, even 'false', counts as ticked.
    const ticked = new FormData(form).has('botcheck')
    const { ok } = await sendForm(accessKey, ticked ? { ...fields, botcheck: 'on' } : fields)
    busy.current = false
    setState(ok ? 'sent' : 'failed')
    return ok
  }

  return {
    state,
    send,
    clear: () => setState((now) => (now === 'sending' ? now : 'idle')),
    // The fields are empty after a send, so another press would only swap the message for errors.
    unlessSent:
      (submit: FormEventHandler<HTMLFormElement>) => (event: FormEvent<HTMLFormElement>) =>
        state === 'sent' ? event.preventDefault() : submit(event),
    // The browser's own checks cover the form until this script can.
    formProps: {
      method: 'post',
      action: web3formsUrl,
      noValidate: mounted,
      onInput: () => setState((now) => (now === 'sent' ? 'idle' : now)),
    },
  }
}

// What the form needs when the browser posts it without this script.
export function HiddenFields({ values }: { values: Record<string, string> }) {
  return (
    <>
      {Object.entries({ ...values, redirect: 'https://web3forms.com/success' }).map(
        ([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        )
      )}
      <input
        type="checkbox"
        name="botcheck"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ display: 'none' }}
      />
    </>
  )
}

export function SubmitButton({ sending, children }: { sending: boolean; children: ReactNode }) {
  return (
    // aria-disabled rather than disabled, so the button keeps keyboard focus while sending.
    <button
      type="submit"
      aria-disabled={sending || undefined}
      className={cn(
        buttonVariants(),
        'w-full bg-emerald-500 py-3 text-black hover:bg-emerald-400 focus-visible:ring-white aria-disabled:opacity-70 motion-safe:hover:scale-[1.02] motion-safe:active:scale-[0.98]'
      )}
    >
      {sending ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
          Sending...
        </>
      ) : (
        children
      )}
    </button>
  )
}

interface Message {
  title: string
  text: string
}

export function FormStatus({
  state,
  sent,
  failed,
}: {
  state: SendState
  sent: Message
  failed: Message
}) {
  const message = state === 'sent' ? sent : state === 'failed' ? failed : undefined
  const box = useRef<HTMLDivElement>(null)

  // On a short screen the result would otherwise appear out of sight, below the button.
  useEffect(() => {
    box.current?.scrollIntoView({ block: 'nearest' })
  }, [state])
  // The region is always there, so screen readers hear what appears in it.
  return (
    <div aria-live="polite">
      {message && (
        <div
          ref={box}
          className={cn(
            'mt-6 rounded-lg border p-4 text-sm',
            state === 'sent' ? 'border-emerald-500/50' : 'border-red-400/50'
          )}
        >
          <p className={state === 'sent' ? 'text-emerald-400' : 'text-red-400'}>{message.title}</p>
          <p className="mt-1 text-gray-300">{message.text}</p>
          {state === 'failed' && (
            <a
              href="mailto:admin@crivac.com"
              className="mt-1 inline-block text-emerald-400 underline underline-offset-4"
            >
              admin@crivac.com
            </a>
          )}
        </div>
      )}
    </div>
  )
}
