import { useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { ArrowDown } from 'lucide-react'

interface HeroProps {
  name: string
  tagline: string
  lead?: string
  more?: { label: string; href: string }
  children?: ReactNode
}

interface Particle {
  left: string
  top: string
  duration: number
  delay: number
}

const spring = { damping: 25, stiffness: 150 }

export function Hero({ name, tagline, lead, more, children }: HeroProps) {
  const reduceMotion = useReducedMotion()
  const [particles, setParticles] = useState<Particle[]>([])
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const lightX = useSpring(mouseX, spring)
  const lightY = useSpring(mouseY, spring)

  // Random positions in the server HTML would not match the browser's, so these wait for mount.
  useEffect(() => {
    if (reduceMotion) return
    setParticles(
      Array.from({ length: 30 }, () => ({
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        duration: Math.random() * 4 + 3,
        delay: Math.random() * 3,
      }))
    )
  }, [reduceMotion])

  const moveLight = (event: MouseEvent<HTMLElement>) => {
    if (reduceMotion) return
    const bounds = event.currentTarget.getBoundingClientRect()
    mouseX.set(event.clientX - bounds.left)
    mouseY.set(event.clientY - bounds.top)
  }

  return (
    <section
      onMouseMove={moveLight}
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black"
    >
      <div className="absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-blue-500/10 to-purple-500/10" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(16,185,129,0.1),transparent_50%)]" />
        <motion.div
          data-cursor-light
          className="pointer-events-none absolute h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl motion-reduce:hidden"
          style={{ left: lightX, top: lightY, x: '-50%', y: '-50%' }}
        />
      </div>
      <div className="absolute inset-0 motion-reduce:hidden" aria-hidden="true">
        {particles.map(({ left, top, duration, delay }, index) => (
          <motion.span
            key={index}
            data-particle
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
