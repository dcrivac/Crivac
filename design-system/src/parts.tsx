import * as React from 'react'
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from 'framer-motion'
import {
  ArrowDown,
  Cpu,
  ExternalLink,
  Github,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Menu,
  Package,
  Phone,
  Smartphone,
  X,
} from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/components/ui/utils'
import { ImageWithFallback } from '@/components/figma/ImagineWithFallback'

export const Icons = {
  ArrowDown,
  Cpu,
  ExternalLink,
  Github,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Menu,
  Package,
  Phone,
  Smartphone,
  X,
}

const Still = ({ children }: { children: React.ReactNode }) => (
  <MotionConfig reducedMotion="user">{children}</MotionConfig>
)

/* ContactSection.tsx submit · HeroSection.tsx CTA · ProjectsSection.tsx "View More on GitHub" */
const brand = {
  gradient:
    'group relative overflow-hidden rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 px-8 py-3 text-black shadow-lg shadow-emerald-500/50 transition-all duration-300 focus-visible:ring-white',
  solid:
    'bg-emerald-500 py-3 text-black hover:bg-emerald-400 focus-visible:ring-white disabled:opacity-50',
  outline:
    'px-8 py-3 text-emerald-400 hover:text-emerald-400 dark:border-emerald-500/50 dark:hover:bg-emerald-500/10',
}
export function BrandButton({
  variant = 'gradient',
  loading = false,
  loadingLabel = 'Sending...',
  className,
  children,
  disabled,
  href,
  ...props
}: any) {
  if (href && variant === 'outline') {
    return (
      <a
        href={href}
        className={cn(buttonVariants({ variant: 'outline' }), brand.outline, className)}
        {...props}
      >
        {children}
      </a>
    )
  }
  return (
    <Button
      variant={variant === 'outline' ? 'outline' : undefined}
      className={cn(brand[variant as keyof typeof brand], className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin motion-reduce:animate-none" />
          {loadingLabel}
        </>
      ) : variant === 'gradient' ? (
        <>
          <span className="relative z-10">{children}</span>
          <span
            aria-hidden
            className="absolute inset-0 -translate-x-full bg-gradient-to-r from-emerald-400 to-emerald-500 transition-transform duration-300 group-hover:translate-x-0 motion-reduce:transition-none"
          />
        </>
      ) : (
        children
      )}
    </Button>
  )
}

/* ContactSection.tsx fields. React 18 passes a ref on only through forwardRef, and react-hook-form needs it */
export const FormField = React.forwardRef<any, any>(function FormField(
  { label, error, id, multiline = false, className, ...props },
  ref
) {
  const auto = React.useId()
  const fid = id ?? auto
  const field = cn(
    'bg-black/50 text-white placeholder:text-gray-400 dark:border-white/40 dark:focus-visible:border-emerald-500',
    multiline && 'resize-none',
    className
  )
  const aria = error ? { 'aria-describedby': `${fid}-error` } : {}
  return (
    <div>
      <label htmlFor={fid} className="mb-2 block text-sm text-gray-300">
        {label}
      </label>
      {multiline ? (
        <Textarea ref={ref} id={fid} rows={5} className={field} {...aria} {...props} />
      ) : (
        <Input ref={ref} id={fid} className={field} {...aria} {...props} />
      )}
      {error && (
        <p id={`${fid}-error`} className="mt-1 text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  )
})

/* HeroSection.tsx, ContactSection.tsx, ProjectsSection.tsx icon links */
const iconLink = {
  glass: ['h-12 w-12 rounded-full bg-white/10 backdrop-blur-sm hover:bg-emerald-500/20', 'h-5 w-5'],
  square: ['h-12 w-12 rounded-lg bg-white/10 hover:bg-emerald-500 hover:text-black', 'h-5 w-5'],
  overlay: ['h-10 w-10 rounded-full bg-black/70 hover:bg-emerald-500 hover:text-black', 'h-5 w-5'],
  'overlay-sm': [
    'h-8 w-8 rounded-full bg-black/70 hover:bg-emerald-500 hover:text-black',
    'h-4 w-4',
  ],
}
export function IconLink({ icon: Icon, label, variant = 'glass', className, ...props }: any) {
  const [box, glyph] = iconLink[variant as keyof typeof iconLink]
  const hover =
    variant === 'glass'
      ? { scale: 1.15, rotate: 5, boxShadow: '0 0 20px rgba(16, 185, 129, 0.5)' }
      : variant === 'overlay-sm'
        ? undefined
        : { scale: 1.1 }
  return (
    <Still>
      <motion.a
        aria-label={label}
        whileHover={hover}
        whileTap={variant === 'overlay-sm' ? undefined : { scale: 0.95 }}
        transition={{ type: 'spring', stiffness: 400, damping: 17 }}
        className={cn(
          'flex items-center justify-center text-white transition-all duration-300',
          box,
          className
        )}
        {...props}
      >
        <Icon className={glyph} />
      </motion.a>
    </Still>
  )
}

/* ProjectsSection.tsx StatusBadge, verbatim */
export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Shipped: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
    'In development': 'border-blue-400/40 bg-blue-400/15 text-blue-300',
    'Personal tool': 'border-gray-400/40 bg-gray-400/15 text-gray-300',
  }
  return (
    <span
      className={`rounded-full border px-2.5 py-0.5 text-xs ${styles[status] ?? styles['Personal tool']}`}
    >
      {status}
    </span>
  )
}

/* ProjectsSection.tsx technology pills and tags · SkillsSection.tsx skill chips */
const chip = {
  pill: 'cursor-default rounded-full border border-emerald-500/30 bg-emerald-500/20 px-3 py-1 text-sm text-emerald-400 transition-shadow hover:shadow-[0_0_10px_rgba(16,185,129,0.4)]',
  skill:
    'rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-gray-300 transition-colors duration-300 hover:bg-white/10',
  tag: 'rounded bg-gray-700 px-2 py-1 text-xs text-gray-300',
}
export function TechChip({ variant = 'pill', children, className }: any) {
  const c = cn(chip[variant as keyof typeof chip], className)
  if (variant !== 'pill') return <span className={c}>{children}</span>
  return (
    <Still>
      <motion.span whileHover={{ scale: 1.05, y: -2 }} className={c}>
        {children}
      </motion.span>
    </Still>
  )
}

/* The heading block that opens every section */
export function SectionHeading({ title, lead, accent = 'emerald', id }: any) {
  return (
    <div className="mb-16 text-center">
      <h2 id={id} className="mb-6 text-4xl text-white md:text-5xl">
        {title}
      </h2>
      <div
        className={cn(
          'mx-auto h-1 w-24 bg-gradient-to-r',
          accent === 'purple' ? 'from-purple-400 to-pink-400' : 'from-emerald-400 to-blue-400'
        )}
      />
      {lead && <p className="mx-auto mt-6 max-w-2xl text-gray-400">{lead}</p>}
    </div>
  )
}

/* AboutSection.tsx feature cards */
export function FeatureCard({ icon: Icon, title, children }: any) {
  return (
    <Card className="group border-white/10 bg-black/50 p-6 transition-all duration-300 hover:border-emerald-500/50">
      <div className="mb-4 text-emerald-400 transition-transform duration-300 group-hover:scale-110">
        <Icon className="h-8 w-8" />
      </div>
      <h4 className="mb-2 text-lg text-white">{title}</h4>
      <p className="text-sm text-gray-400">{children}</p>
    </Card>
  )
}

/* SkillsSection.tsx category cards */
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
      <h3 className="text-center text-xl text-white">{title}</h3>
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

/* ProjectsSection.tsx featured and "Other Projects" cards */
export function ProjectCard({
  variant = 'featured',
  title,
  description,
  image,
  imageAlt,
  technologies = [],
  status,
  github,
  live,
}: any) {
  const big = variant === 'featured'
  const links = (
    <div className={cn('absolute flex space-x-2', big ? 'top-4 right-4' : 'top-3 right-3')}>
      {github && (
        <IconLink
          icon={Github}
          variant={big ? 'overlay' : 'overlay-sm'}
          href={github}
          label={`${title} source on GitHub`}
        />
      )}
      {live && (
        <IconLink
          icon={ExternalLink}
          variant={big ? 'overlay' : 'overlay-sm'}
          href={live}
          label={`Open ${title}`}
        />
      )}
    </div>
  )
  const card = big ? (
    <Card className="group overflow-hidden border-white/10 bg-black/50 transition-all duration-500 hover:border-emerald-500/50 hover:shadow-[0_0_30px_rgba(16,185,129,0.3)]">
      <div className="relative overflow-hidden">
        <ImageWithFallback
          src={image}
          alt={imageAlt ?? title}
          className="h-64 w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-black/40 transition-all duration-300 group-hover:bg-black/20" />
        {links}
      </div>
      <div className="p-6">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <h3 className="text-xl text-white transition-colors duration-300 group-hover:text-emerald-400">
            {title}
          </h3>
          {status && <StatusBadge status={status} />}
        </div>
        <p className="mb-4 leading-relaxed text-gray-400">{description}</p>
        <div className="flex flex-wrap gap-2">
          {technologies.map((t: string) => (
            <TechChip key={t}>{t}</TechChip>
          ))}
        </div>
      </div>
    </Card>
  ) : (
    <Card className="group h-full overflow-hidden border-white/10 bg-black/30 transition-all duration-300 hover:border-white/30">
      <div className="relative overflow-hidden">
        <ImageWithFallback
          src={image}
          alt={imageAlt ?? title}
          className="h-48 w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-black/40" />
        {links}
      </div>
      <div className="p-4">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <h4 className="text-lg text-white transition-colors duration-300 group-hover:text-emerald-400">
            {title}
          </h4>
          {status && <StatusBadge status={status} />}
        </div>
        <p className="mb-3 line-clamp-3 text-sm text-gray-400">{description}</p>
        <div className="flex flex-wrap gap-1">
          {technologies.slice(0, 3).map((t: string) => (
            <TechChip key={t} variant="tag">
              {t}
            </TechChip>
          ))}
        </div>
      </div>
    </Card>
  )
  return (
    <Still>
      {big ? (
        <motion.div whileHover={{ y: -8, transition: { duration: 0.3 } }}>{card}</motion.div>
      ) : (
        card
      )}
    </Still>
  )
}

/* ContactSection.tsx contact rows */
export function ContactRow({ icon: Icon, label, value, href }: any) {
  const Tag: any = href ? 'a' : 'div'
  return (
    <Tag
      href={href}
      className="group flex items-center space-x-4 rounded-lg border border-white/10 bg-gray-900/50 p-4 transition-all duration-300 hover:border-emerald-500/50"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400 transition-all duration-300 group-hover:bg-emerald-500/30">
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <p className="text-sm text-gray-400">{label}</p>
        <p className="text-white">{value}</p>
      </div>
    </Tag>
  )
}

/* Navigation.tsx. The site switches at a 768px viewport; the bar spans the page, so here it measures itself */
export function NavBar({
  brand: name,
  items = [],
  scrolled = false,
  defaultMenuOpen = false,
  onSelect,
  className,
}: any) {
  const [open, setOpen] = React.useState(defaultMenuOpen)
  const menuId = React.useId()
  React.useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])
  const select = (item: string) => {
    setOpen(false)
    onSelect?.(item)
  }
  return (
    <Still>
      <nav
        className={cn(
          '@container fixed top-0 right-0 left-0 z-50 transition-all duration-300',
          scrolled || open
            ? 'border-b border-white/10 bg-black/80 backdrop-blur-md'
            : 'bg-transparent',
          className
        )}
      >
        <div className="mx-auto max-w-7xl px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="text-xl font-medium text-white">{name}</div>
            <div className="hidden items-center space-x-8 @min-[768px]:flex">
              {items.map((item: string) => (
                <motion.button
                  key={item}
                  type="button"
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => select(item)}
                  className="group relative text-gray-300 capitalize transition-colors duration-200 hover:text-white"
                >
                  {item}
                  <span className="absolute -bottom-1 left-0 h-0.5 w-0 bg-gradient-to-r from-emerald-400 to-blue-400 transition-all duration-300 ease-out group-hover:w-full group-focus-visible:w-full motion-reduce:transition-none" />
                </motion.button>
              ))}
            </div>
            <button
              type="button"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls={menuId}
              onClick={() => setOpen((o: boolean) => !o)}
              className="-my-2.5 -mr-3 flex h-12 w-12 items-center justify-center rounded-lg text-white transition-colors duration-200 hover:bg-white/10 @min-[768px]:hidden"
            >
              {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
          {open && (
            <div id={menuId} className="flex flex-col pt-4 @min-[768px]:hidden">
              {items.map((item: string) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => select(item)}
                  className="border-t border-white/10 py-4 text-left text-gray-300 capitalize transition-colors duration-200 hover:text-white"
                >
                  {item}
                </button>
              ))}
            </div>
          )}
        </div>
      </nav>
    </Still>
  )
}

/* HeroSection.tsx */
export function Hero({ greeting, name, titles = [], lead, children, onMore, className }: any) {
  const still = useReducedMotion()
  const [i, setI] = React.useState(0)
  React.useEffect(() => {
    if (still || titles.length < 2) return
    const t = setInterval(() => setI((p) => (p + 1) % titles.length), 3000)
    return () => clearInterval(t)
  }, [still, titles.length])
  const mx = useMotionValue(0),
    my = useMotionValue(0)
  const spring = { damping: 25, stiffness: 150 }
  const sx = useSpring(mx, spring),
    sy = useSpring(my, spring)
  const dots = React.useMemo(
    () =>
      [...Array(30)].map(() => ({
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        d: Math.random() * 4 + 3,
        w: Math.random() * 3,
      })),
    []
  )
  return (
    <section
      onMouseMove={(e) => {
        if (still) return
        const r = e.currentTarget.getBoundingClientRect()
        mx.set(e.clientX - r.left)
        my.set(e.clientY - r.top)
      }}
      className={cn(
        'relative flex min-h-screen items-center justify-center overflow-hidden bg-black',
        className
      )}
    >
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-blue-500/10 to-purple-500/10" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(16,185,129,0.1),transparent_50%)]" />
        <motion.div
          className="pointer-events-none absolute h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl"
          style={{ left: sx, top: sy, x: '-50%', y: '-50%' }}
        />
      </div>
      <div className="absolute inset-0" aria-hidden>
        {(still ? [] : dots).map((p, k) => (
          <motion.span
            key={k}
            className="absolute h-1 w-1 rounded-full bg-white/30"
            style={{ left: p.left, top: p.top }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0], scale: [0, 1.5, 0] }}
            transition={{ duration: p.d, repeat: Infinity, delay: p.w, ease: 'easeInOut' }}
          />
        ))}
      </div>
      <div className="relative z-10 mx-auto max-w-7xl px-6 text-center">
        <div className="space-y-2">
          <p className="text-lg tracking-wider text-emerald-400">{greeting}</p>
          <h1 className="relative text-5xl text-white md:text-7xl">
            <span className="cc-shimmer bg-gradient-to-r from-white via-emerald-200 to-white bg-[length:200%_auto] bg-clip-text text-transparent">
              {name}
            </span>
          </h1>
          <div className="flex min-h-[60px] items-center justify-center py-2 text-2xl text-gray-300 md:min-h-[80px] md:text-4xl">
            <div className="relative">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={i}
                  initial={{ opacity: 0, y: 40, filter: 'blur(8px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: -40, filter: 'blur(8px)' }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                  className="inline-block bg-gradient-to-r from-emerald-400 via-blue-400 to-purple-400 bg-clip-text text-transparent"
                >
                  {titles[i]}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>
          <p className="mx-auto max-w-2xl pt-2 pb-8 text-lg text-gray-400">{lead}</p>
          <div className="flex flex-col items-center justify-center gap-6 sm:flex-row">
            {children}
          </div>
        </div>
      </div>
      {onMore && (
        <motion.button
          type="button"
          aria-label="Scroll down"
          onClick={onMore}
          animate={still ? undefined : { y: [0, 15, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 text-white/60 drop-shadow-[0_0_10px_rgba(16,185,129,0.5)] [@media(max-height:500px)]:hidden"
        >
          <ArrowDown className="h-6 w-6" />
        </motion.button>
      )}
    </section>
  )
}

/* The scroll entrance used around every block */
const from = { up: { y: 30 }, left: { x: -50 }, right: { x: 50 } }
export function Reveal({ from: dir = 'up', delay = 0, duration = 0.8, className, children }: any) {
  const still = useReducedMotion()
  if (still) return <div className={className}>{children}</div>
  return (
    <motion.div
      initial={{ opacity: 0, ...from[dir as keyof typeof from] }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      transition={{ delay, duration }}
      viewport={{ once: true }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

/* ContactSection.tsx footer */
export function Footer({ children }: any) {
  return (
    <footer className="mt-16 border-t border-white/10 pt-8 text-center">
      <p className="text-gray-400">{children}</p>
    </footer>
  )
}
