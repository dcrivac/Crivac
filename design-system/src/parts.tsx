import * as React from 'react'
import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion'
import {
  ArrowDown,
  Cpu,
  ExternalLink,
  Github,
  Loader2,
  Lock,
  Mail,
  Menu,
  Package,
  Smartphone,
  X,
} from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/components/ui/utils'

export const Icons = {
  ArrowDown,
  Cpu,
  ExternalLink,
  Github,
  Loader2,
  Lock,
  Mail,
  Menu,
  Package,
  Smartphone,
  X,
}

/* ButtonLink.astro, and SubmitButton in FormParts.tsx */
const brand = {
  gradient:
    'group relative overflow-hidden rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 px-8 py-3 text-black shadow-lg shadow-emerald-500/50 duration-300 focus-visible:ring-white',
  solid:
    'bg-emerald-500 py-3 text-black hover:bg-emerald-400 focus-visible:ring-white aria-disabled:opacity-70',
  outline:
    'px-8 py-3 text-emerald-400 hover:text-emerald-400 dark:border-emerald-500/50 dark:hover:bg-emerald-500/10',
}
export function BrandButton({
  variant = 'gradient',
  loading = false,
  loadingLabel = 'Sending...',
  className,
  children,
  href,
  onClick,
  ...props
}: any) {
  const shared = {
    className: cn(
      buttonVariants({ variant: variant === 'outline' ? 'outline' : 'default' }),
      'motion-safe:hover:scale-[1.02] motion-safe:active:scale-[0.98]',
      brand[variant as keyof typeof brand],
      className
    ),
    ...props,
  }
  const label =
    variant === 'gradient' ? (
      <>
        <span className="relative z-10">{children}</span>
        <span
          aria-hidden="true"
          className="absolute inset-0 -translate-x-full bg-gradient-to-r from-emerald-400 to-emerald-500 transition-transform duration-300 group-hover:translate-x-0 motion-reduce:transition-none"
        />
      </>
    ) : (
      children
    )
  if (href) {
    return (
      <a href={href} onClick={onClick} {...shared}>
        {label}
      </a>
    )
  }
  return (
    // aria-disabled rather than disabled, so the button keeps keyboard focus while loading.
    <button
      aria-disabled={loading || undefined}
      onClick={loading ? (event) => event.preventDefault() : onClick}
      {...shared}
    >
      {loading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
          {loadingLabel}
        </>
      ) : (
        label
      )}
    </button>
  )
}

/* FormParts.tsx. React 18 passes a ref on only through forwardRef, and react-hook-form needs it */
export const FormField = React.forwardRef<any, any>(function FormField(
  { label, error, id, multiline = false, className, onChange, ...props },
  ref
) {
  const auto = React.useId()
  const fid = id ?? auto
  const field = cn(
    'scroll-mt-24 bg-black/50 text-white placeholder:text-gray-400 dark:border-white/40 dark:focus-visible:border-emerald-500',
    'aria-invalid:border-red-400 dark:aria-invalid:border-red-400',
    multiline && 'field-sizing-fixed resize-none',
    className
  )
  const aria = error ? { 'aria-invalid': true, 'aria-describedby': `${fid}-error` } : {}
  // React skips onChange when a paste or autofill matches what a reset cleared. onInput always runs.
  // A field with a `value` keeps onChange, because React warns without it.
  const changes = props.value === undefined ? { onInput: onChange } : { onChange }
  return (
    <div>
      <label htmlFor={fid} className="mb-2 block text-sm text-gray-300">
        {label}
      </label>
      {multiline ? (
        <Textarea ref={ref} id={fid} rows={5} className={field} {...aria} {...changes} {...props} />
      ) : (
        <Input ref={ref} id={fid} className={field} {...aria} {...changes} {...props} />
      )}
      {error && (
        <p id={`${fid}-error`} className="mt-1 text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  )
})

/* FormParts.tsx. The region is always there, so screen readers hear what appears in it */
export function FormStatus({
  state = 'idle',
  sent,
  failed,
  email = 'admin@crivac.com',
  className,
}: any) {
  const message = state === 'sent' ? sent : state === 'failed' ? failed : undefined
  const box = React.useRef<HTMLDivElement>(null)
  const shown = React.useRef(state)
  // On a short screen the result would otherwise appear out of sight, below the button.
  React.useEffect(() => {
    if (shown.current !== state) box.current?.scrollIntoView({ block: 'nearest' })
    shown.current = state
  }, [state])
  return (
    <div aria-live="polite" className={className}>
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
              href={`mailto:${email}`}
              className="mt-1 inline-block text-emerald-400 underline underline-offset-4"
            >
              {email}
            </a>
          )}
        </div>
      )}
    </div>
  )
}

/* NotifyForm.tsx. The site posts to Web3Forms; here `onSend` does the sending */
const emailError = (email: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? undefined : 'Please enter a valid email address'
export function NotifyForm({ appName, onSend, className }: any) {
  const [state, setState] = React.useState('idle')
  const [error, setError] = React.useState<string>()
  const field = React.useRef<HTMLInputElement>(null)
  const tried = React.useRef(false)
  // State changes too late to stop a second press; this does not.
  const busy = React.useRef(false)
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (busy.current || state === 'sent') return
    const email = field.current!.value.trim()
    const problem = emailError(email)
    tried.current = true
    setError(problem)
    if (problem) {
      setState('idle')
      field.current!.focus()
      return
    }
    busy.current = true
    setState('sending')
    const ok = await Promise.resolve()
      .then(() => onSend(email))
      .catch(() => false)
    busy.current = false
    setState(ok ? 'sent' : 'failed')
    if (!ok) return
    tried.current = false
    if (field.current) field.current.value = ''
  }
  const sending = state === 'sending'
  return (
    <form noValidate onSubmit={submit} className={cn('space-y-4', className)}>
      <FormField
        ref={field}
        label="Email"
        type="email"
        name="email"
        placeholder="your.email@example.com"
        autoComplete="email"
        required
        readOnly={sending}
        error={error}
        onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
          if (state === 'sent') setState('idle')
          if (tried.current) setError(emailError(event.target.value.trim()))
        }}
      />
      <div>
        <BrandButton type="submit" variant="solid" className="w-full" loading={sending}>
          Notify Me
        </BrandButton>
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

/* IconLink.astro */
export function IconLink({ icon: Icon, label, className, ...props }: any) {
  return (
    <a
      aria-label={label}
      className={cn(
        'focus-visible:outline-ring/50 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-sm transition-all duration-300 hover:bg-emerald-500/20 hover:shadow-[0_0_20px_rgba(16,185,129,0.5)] focus-visible:outline-3 motion-safe:hover:scale-115 motion-safe:hover:rotate-5 motion-safe:active:scale-95',
        className
      )}
      {...props}
    >
      <Icon className="h-5 w-5" aria-hidden="true" />
    </a>
  )
}

/* StatusBadge.astro */
const status = {
  Shipped: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  Beta: 'border-purple-400/40 bg-purple-400/15 text-purple-300',
  'In development': 'border-blue-400/40 bg-blue-400/15 text-blue-300',
}
export function StatusBadge({ status: word }: { status: keyof typeof status }) {
  return (
    <span
      className={cn('rounded-full border px-2.5 py-0.5 text-xs whitespace-nowrap', status[word])}
    >
      {word}
    </span>
  )
}

/* TechChip.astro. `skill` belongs to SkillCard, which the site does not use now */
const chip = {
  pill: 'rounded-full border border-emerald-500/30 bg-emerald-500/20 px-3 py-1 text-sm text-emerald-400',
  skill:
    'rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-gray-300 transition-colors duration-300 hover:bg-white/10',
  tag: 'rounded bg-gray-700 px-2 py-1 text-xs text-gray-300',
}
export function TechChip({ as: Tag = 'span', variant = 'pill', children, className }: any) {
  return <Tag className={cn(chip[variant as keyof typeof chip], className)}>{children}</Tag>
}

/* SectionHeading.astro */
export function SectionHeading({ title, lead, accent = 'emerald', id, as: Heading = 'h2' }: any) {
  return (
    <div className="mb-16 text-center">
      <Heading id={id} className="mb-6 text-4xl font-normal text-balance text-white md:text-5xl">
        {title}
      </Heading>
      <div
        className={cn(
          'mx-auto h-1 w-24 bg-gradient-to-r',
          accent === 'purple' ? 'from-purple-400 to-pink-400' : 'from-emerald-400 to-blue-400'
        )}
      />
      {lead && <p className="mx-auto mt-6 max-w-2xl text-balance text-gray-400">{lead}</p>}
    </div>
  )
}

/* AppPageHeader.astro */
export function AppPageHeader({
  name,
  status: word,
  tagline,
  platforms = [],
  children,
  className,
}: any) {
  return (
    <div className={cn('mx-auto max-w-5xl px-6 pt-28 pb-16', className)}>
      <a
        href="/#apps"
        className="focus-visible:outline-ring/50 inline-flex items-center gap-2 rounded-sm py-1 text-gray-400 transition-colors duration-200 hover:text-white focus-visible:outline-3 focus-visible:outline-offset-4"
      >
        <ArrowDown className="h-4 w-4 rotate-90" aria-hidden="true" />
        Apps
      </a>
      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
        <h1 className="text-4xl font-normal text-white md:text-5xl">{name}</h1>
        <StatusBadge status={word} />
      </div>
      <p className="mt-4 max-w-2xl text-xl text-balance text-gray-300">{tagline}</p>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
        {children}
        {platforms.length > 0 && <p className="text-gray-400">{platforms.join(' · ')}</p>}
      </div>
    </div>
  )
}

/* AppPicture.astro */
export function AppPicture({ src, name, alt, width, height, caption }: any) {
  return (
    <figure className="group relative">
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
        className="h-auto w-full rounded-xl border border-white/10"
      />
      <div className="mt-3 flex justify-between gap-4 text-sm text-gray-400">
        {caption && <figcaption className="text-balance">{caption}</figcaption>}
        {/* Small text in a wide picture can't be read on a phone. Its ::after covers the picture. */}
        <a
          href={src}
          aria-label={`View Full Size: ${name}`}
          className="focus-visible:after:outline-ring/50 ml-auto shrink-0 underline-offset-4 outline-none group-hover:text-white group-hover:underline after:absolute after:inset-0 after:rounded-xl focus-visible:after:outline-3 focus-visible:after:outline-offset-4"
        >
          View Full Size
        </a>
      </div>
    </figure>
  )
}

/* DetailsList.astro */
export function DetailsList({ items = [], className }: any) {
  return (
    <dl
      className={cn(
        'divide-y divide-white/10 rounded-xl border border-white/10 bg-gray-900/50 px-6 py-2',
        className
      )}
    >
      {items
        .filter(({ value }: any) => value)
        .map(({ label, value, href }: any) => (
          <div key={label} className="py-4">
            <dt className="text-sm text-gray-400">{label}</dt>
            <dd className="mt-1 text-gray-300">
              {href ? (
                <a
                  href={href}
                  className="focus-visible:outline-ring/50 rounded-sm text-emerald-400 underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-4"
                >
                  {value}
                </a>
              ) : (
                value
              )}
            </dd>
          </div>
        ))}
    </dl>
  )
}

/* Feature cards from the one-page site. Not used on the site now */
export function FeatureCard({ icon: Icon, title, children }: any) {
  return (
    <Card className="group border-white/10 bg-black/50 p-6 transition-all duration-300 hover:border-emerald-500/50">
      <div className="mb-4 text-emerald-400 transition-transform duration-300 group-hover:scale-110">
        <Icon className="h-8 w-8" />
      </div>
      <h4 className="mb-2 text-lg font-normal text-white">{title}</h4>
      <p className="text-sm text-gray-400">{children}</p>
    </Card>
  )
}

/* Skill cards from the one-page site. Not used on the site now */
const skillAccent = {
  emerald: 'from-emerald-400 to-emerald-600',
  blue: 'from-blue-400 to-blue-600',
  purple: 'from-purple-400 to-pink-500',
}
export function SkillCard({ title, note, skills = [], accent = 'emerald' }: any) {
  return (
    <Card className="h-full border-white/10 bg-gray-900/50 p-6 backdrop-blur-sm">
      <div
        className={`mx-auto mb-4 h-1 w-12 rounded-full bg-gradient-to-r ${skillAccent[accent as keyof typeof skillAccent]}`}
      />
      <h3 className="text-center text-xl font-normal text-white">{title}</h3>
      <p className="mt-1 mb-6 text-center text-sm text-gray-400">{note}</p>
      <ul className="flex flex-wrap justify-center gap-2">
        {skills.map((s: string) => (
          <li key={s} className={chip.skill}>
            {s}
          </li>
        ))}
      </ul>
    </Card>
  )
}

/* AppCard.astro */
const glow =
  'duration-500 group-hover:border-emerald-500/50 group-hover:shadow-[0_0_30px_rgba(16,185,129,0.3)] motion-safe:group-hover:-translate-y-[8px]'
const projectCard = {
  lead: `bg-black/50 lg:flex-row ${glow}`,
  featured: `bg-gray-900/50 ${glow}`,
  compact: 'bg-black/30 duration-300 group-hover:border-white/30',
}
const projectTitle = {
  lead: ['h2', 'text-3xl'],
  featured: ['h3', 'text-xl'],
  compact: ['h3', 'text-lg'],
}
const projectKeep = { top: 'object-top', 'top-left': 'object-left-top' }
const projectText = {
  lead: 'mb-4 text-lg',
  featured: 'mb-4 leading-relaxed',
  compact: 'mb-3 line-clamp-3 text-sm',
}
export function ProjectCard({
  variant = 'featured',
  title,
  href,
  description,
  detail,
  image,
  imageAlt = '',
  caption,
  keep,
  technologies = [],
  status: word,
}: any) {
  const kind = variant as keyof typeof projectCard
  const compact = kind === 'compact'
  const lead = kind === 'lead'
  const [Title, size] = projectTitle[kind] as [any, string]
  return (
    // The wrapper stays still while the card lifts, so the cursor can't fall off the card's edge.
    <div className="group h-full">
      <Card className={cn('relative h-full border-white/10 transition-all', projectCard[kind])}>
        {image && (
          <div
            className={cn(
              'flex flex-col overflow-hidden rounded-t-[calc(var(--radius-xl)-1px)]',
              lead &&
                'lg:w-3/5 lg:shrink-0 lg:rounded-l-[calc(var(--radius-xl)-1px)] lg:rounded-tr-none',
              kind === 'featured' && 'lg:h-64'
            )}
          >
            <div
              className={cn(
                'relative aspect-2/1 overflow-hidden',
                lead && 'lg:grow',
                kind === 'featured' && 'lg:aspect-auto lg:min-h-0 lg:flex-1'
              )}
            >
              <img
                src={image}
                alt={imageAlt}
                loading="lazy"
                decoding="async"
                className={cn(
                  'absolute inset-0 h-full w-full object-cover transition-transform motion-safe:group-hover:scale-103',
                  compact ? 'duration-300' : 'duration-500',
                  projectKeep[keep as keyof typeof projectKeep]
                )}
              />
              <div
                data-scrim
                className="absolute inset-0 bg-black/10 transition-colors duration-300 group-hover:bg-transparent"
              />
            </div>
            {caption && (
              <p className={cn('bg-black py-1 text-xs text-gray-300', compact ? 'px-4' : 'px-6')}>
                {caption}
              </p>
            )}
          </div>
        )}
        <div className={cn(compact ? 'p-4' : 'p-6', lead && 'lg:self-center')}>
          <div className={cn('flex flex-wrap items-center', compact ? 'mb-2 gap-2' : 'mb-3 gap-3')}>
            <Title
              className={cn(
                'font-normal text-white transition-colors duration-300 group-hover:text-emerald-400',
                size
              )}
            >
              {/* Its ::after covers the card, so the whole card is the link. Its ::before covers the gap under a lifted card. */}
              <a
                href={href}
                className={cn(
                  'focus-visible:after:outline-ring outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:outline-3 focus-visible:after:-outline-offset-3',
                  !compact &&
                    'motion-safe:before:absolute motion-safe:before:inset-x-0 motion-safe:before:top-full motion-safe:group-hover:before:h-[9px]'
                )}
              >
                {title}
              </a>
            </Title>
            {word && <StatusBadge status={word} />}
          </div>
          <p className={cn('text-gray-400', projectText[kind])}>{description}</p>
          {lead && detail && <p className="mb-4 leading-relaxed text-gray-400">{detail}</p>}
          {technologies.length > 0 && (
            <ul className={cn('flex flex-wrap', compact ? 'gap-1' : 'gap-2')}>
              {technologies.slice(0, 3).map((t: string) => (
                <TechChip key={t} as="li" variant={compact ? 'tag' : 'pill'}>
                  {t}
                </TechChip>
              ))}
            </ul>
          )}
          {lead && (
            <p
              aria-hidden="true"
              className="mt-6 text-emerald-400 underline-offset-4 group-hover:underline"
            >
              Learn More
            </p>
          )}
        </div>
      </Card>
    </div>
  )
}

/* NavBar.tsx. The site switches at a 768px viewport; the bar spans the page, so here it measures itself */
function currentState(href: string, current?: string) {
  if (href === current) return 'page'
  if (href === '/#apps' && current?.startsWith('/apps/')) return 'true'
  return undefined
}
const focusRing =
  'rounded-sm focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ring/50'
export function NavBar({
  brand: name,
  items = [],
  current,
  scrolled: forced,
  defaultMenuOpen = false,
  className,
}: any) {
  const [mounted, setMounted] = React.useState(false)
  const [moved, setMoved] = React.useState(false)
  const [open, setOpen] = React.useState(defaultMenuOpen)
  const menuButton = React.useRef<HTMLButtonElement>(null)
  const menuId = React.useId()
  const scrolled = forced ?? moved

  React.useEffect(() => setMounted(true), [])

  React.useEffect(() => {
    const onScroll = () => setMoved(window.scrollY > 50)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  React.useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      menuButton.current?.focus()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  // Until this script has run, the bar can't turn solid on scroll and the menu can't open.
  return (
    <nav
      aria-label="Main"
      onBlur={(event) => {
        // No relatedTarget means a click or a switch of window, not a Tab to somewhere else.
        const next = event.relatedTarget
        if (next && !event.currentTarget.contains(next)) setOpen(false)
      }}
      className={cn(
        '@container top-0 right-0 left-0 z-50 border-b transition-all duration-300',
        mounted ? 'fixed' : 'absolute',
        scrolled || open
          ? 'border-white/10 bg-black/80 backdrop-blur-md'
          : 'border-transparent bg-transparent',
        className
      )}
    >
      <div className="mx-auto max-w-7xl px-6 py-4">
        <div className="flex items-center justify-between">
          <a href="/" className={cn('text-xl font-medium text-white', focusRing)}>
            {name}
          </a>
          <div className="hidden items-center space-x-8 @min-[768px]:flex">
            {items.map(({ label, href }: any) => {
              const state = currentState(href, current)
              return (
                <a
                  key={href}
                  href={href}
                  aria-current={state}
                  className={cn(
                    'group relative transition-[color,scale,translate] duration-200 hover:text-white motion-safe:hover:-translate-y-0.5 motion-safe:hover:scale-105 motion-safe:active:scale-95',
                    state ? 'text-white' : 'text-gray-300',
                    focusRing
                  )}
                >
                  {label}
                  <span
                    className={cn(
                      'absolute -bottom-1 left-0 h-0.5 bg-gradient-to-r from-emerald-400 to-blue-400 transition-all duration-300 ease-out group-hover:w-full group-focus-visible:w-full motion-reduce:transition-none',
                      state ? 'w-full' : 'w-0'
                    )}
                  />
                </a>
              )
            })}
          </div>
          <button
            ref={menuButton}
            type="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((wasOpen: boolean) => !wasOpen)}
            className={cn(
              '-my-2.5 -mr-3 flex h-12 w-12 items-center justify-center text-white transition-colors duration-200 hover:bg-white/10 @min-[768px]:hidden',
              focusRing,
              'rounded-lg focus-visible:-outline-offset-3',
              !mounted && 'invisible'
            )}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
        <div
          id={menuId}
          hidden={!open}
          className="-mx-3 max-h-[calc(100dvh-5rem)] overflow-y-auto px-3 pt-4 @min-[768px]:hidden"
        >
          {items.map(({ label, href }: any) => {
            const state = currentState(href, current)
            return (
              <div key={href} className="border-t border-white/10">
                <a
                  href={href}
                  aria-current={state}
                  onClick={() => setOpen(false)}
                  className={cn(
                    '-mx-3 block px-3 py-4 transition-colors duration-200 hover:text-white',
                    state ? 'text-white' : 'text-gray-300',
                    focusRing,
                    'rounded-lg focus-visible:-outline-offset-3'
                  )}
                >
                  <span
                    className={cn(
                      state &&
                        'bg-gradient-to-r from-emerald-400 to-blue-400 bg-[length:100%_2px] bg-bottom bg-no-repeat pb-1'
                    )}
                  >
                    {label}
                  </span>
                </a>
              </div>
            )
          })}
        </div>
      </div>
    </nav>
  )
}

/* Hero.tsx */
const spring = { damping: 25, stiffness: 150 }
export function Hero({ name, tagline, lead, more, children, className }: any) {
  const still = useReducedMotion()
  const [particles, setParticles] = React.useState<any[]>([])
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const lightX = useSpring(mouseX, spring)
  const lightY = useSpring(mouseY, spring)

  React.useEffect(() => {
    if (still) return
    setParticles(
      Array.from({ length: 30 }, () => ({
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        duration: Math.random() * 4 + 3,
        delay: Math.random() * 3,
      }))
    )
  }, [still])

  return (
    <section
      onMouseMove={(event) => {
        if (still) return
        const bounds = event.currentTarget.getBoundingClientRect()
        mouseX.set(event.clientX - bounds.left)
        mouseY.set(event.clientY - bounds.top)
      }}
      className={cn(
        'relative flex min-h-screen items-center justify-center overflow-hidden bg-black',
        className
      )}
    >
      <div className="absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-blue-500/10 to-purple-500/10" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(16,185,129,0.1),transparent_50%)]" />
        <motion.div
          className="pointer-events-none absolute h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl motion-reduce:hidden"
          style={{ left: lightX, top: lightY, x: '-50%', y: '-50%' }}
        />
      </div>
      <div className="absolute inset-0 motion-reduce:hidden" aria-hidden="true">
        {particles.map(({ left, top, duration, delay }, index) => (
          <motion.span
            key={index}
            className="absolute h-1 w-1 rounded-full bg-white/30"
            style={{ left, top }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0], scale: [0, 1.5, 0] }}
            transition={{ duration, delay, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}
      </div>
      <div className="relative z-10 mx-auto max-w-7xl px-6 py-20 text-center">
        <h1 className="text-5xl font-normal text-white md:text-7xl">
          <span className="animate-shimmer bg-gradient-to-r from-white via-emerald-200 to-white bg-[length:200%_auto] bg-clip-text text-transparent motion-reduce:animate-none">
            {name}
          </span>
        </h1>
        <p className="mt-4 text-2xl text-balance md:text-4xl">
          <span className="bg-gradient-to-r from-emerald-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
            {tagline}
          </span>
        </p>
        {lead && <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-400">{lead}</p>}
        <div className="mt-8 flex flex-col items-center justify-center gap-6 sm:flex-row">
          {children}
        </div>
      </div>
      {more && (
        <a
          href={more.href}
          aria-label={more.label}
          className="animate-nudge focus-visible:outline-ring/50 absolute bottom-5 left-1/2 z-10 -translate-x-1/2 rounded-full p-3 text-white/60 drop-shadow-[0_0_10px_rgba(16,185,129,0.5)] transition-colors duration-300 hover:text-white focus-visible:text-white focus-visible:outline-3 motion-reduce:animate-none [@media(max-height:500px)]:hidden"
        >
          <ArrowDown className="h-6 w-6" aria-hidden="true" />
        </a>
      )}
    </section>
  )
}

/* Reveal.astro, the [data-reveal] rules in globals.css and the script in Page.astro. The site only slides up */
const away = {
  up: 'motion-safe:translate-y-[30px] motion-safe:opacity-0',
  left: 'motion-safe:-translate-x-[50px] motion-safe:opacity-0',
  right: 'motion-safe:translate-x-[50px] motion-safe:opacity-0',
}
export function Reveal({ from = 'up', delay = 0, duration = 0.8, className, children }: any) {
  const block = React.useRef<HTMLDivElement>(null)
  // Plain until the script runs, so the block can be read without it.
  const [state, setState] = React.useState<'plain' | 'away' | 'shown'>('plain')
  React.useLayoutEffect(() => {
    if (!('IntersectionObserver' in window)) return
    setState('away')
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      setState('shown')
      observer.disconnect()
    })
    observer.observe(block.current!)
    return () => observer.disconnect()
  }, [])
  return (
    <div
      ref={block}
      className={cn(
        state === 'away' && away[from as keyof typeof away],
        state === 'shown' && 'motion-safe:transition-[opacity,translate] motion-safe:ease-[ease]',
        className
      )}
      style={
        state === 'shown'
          ? { transitionDelay: `${delay}s`, transitionDuration: `${duration}s` }
          : undefined
      }
    >
      {children}
    </div>
  )
}

/* Footer.astro */
const footerLink =
  'inline-block rounded-sm py-1 transition-colors duration-200 hover:text-white focus-visible:text-white focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ring/50'
const footerRow = 'flex flex-wrap justify-center gap-x-5 gap-y-3 sm:gap-x-8'
const footerLinks = (links: any[]) =>
  links.map(({ label, href }) => (
    <li key={href}>
      <a href={href} className={footerLink}>
        {label}
      </a>
    </li>
  ))
export function Footer({ items = [], links = [], children }: any) {
  return (
    <footer className="border-t border-white/10 bg-black">
      <div className="mx-auto max-w-7xl px-6 py-12 text-center">
        <nav aria-label="Footer">
          <ul className={cn(footerRow, 'text-gray-300')}>{footerLinks(items)}</ul>
        </nav>
        <ul className={cn(footerRow, 'mt-4 text-sm text-gray-400')}>{footerLinks(links)}</ul>
        {children && (
          <p className="mx-auto mt-8 max-w-2xl text-sm text-balance text-gray-400">{children}</p>
        )}
      </div>
    </footer>
  )
}
