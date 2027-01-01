import { useEffect, useRef, useState } from 'react'
import { motion, MotionConfig } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { cn } from '@/components/ui/utils'

interface NavBarProps {
  brand: string
  items: { label: string; href: string }[]
  current: string
}

function currentState(href: string, current: string) {
  if (href === current) return 'page'
  if (href === '/#apps' && current.startsWith('/apps/')) return 'true'
  return undefined
}

const focusRing =
  'rounded-sm focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ring/50'

export function NavBar({ brand, items, current }: NavBarProps) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      menuButton.current?.focus()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <MotionConfig reducedMotion="user">
      {/* Without a script the bar can't turn solid on scroll, so it stays at the top of the page. */}
      <nav
        aria-label="Main"
        className={cn(
          'fixed top-0 right-0 left-0 z-50 border-b transition-all duration-300 [html:not(.js)_&]:absolute',
          scrolled || open
            ? 'border-white/10 bg-black/80 backdrop-blur-md'
            : 'border-transparent bg-transparent'
        )}
      >
        <div className="mx-auto max-w-7xl px-6 py-4">
          <div className="flex items-center justify-between">
            <a href="/" className={cn('text-xl font-medium text-white', focusRing)}>
              {brand}
            </a>
            <div className="hidden items-center space-x-8 md:flex">
              {items.map(({ label, href }) => {
                const state = currentState(href, current)
                return (
                  <motion.a
                    key={href}
                    href={href}
                    aria-current={state}
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    className={cn(
                      'group relative transition-colors duration-200 hover:text-white',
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
                  </motion.a>
                )
              })}
            </div>
            <button
              ref={menuButton}
              type="button"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => setOpen((wasOpen) => !wasOpen)}
              className={cn(
                '-my-2.5 -mr-3 flex h-12 w-12 items-center justify-center text-white transition-colors duration-200 hover:bg-white/10 md:hidden [html:not(.js)_&]:hidden',
                focusRing,
                'rounded-lg focus-visible:-outline-offset-3'
              )}
            >
              {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
          <div
            id="site-menu"
            hidden={!open}
            className="-mx-3 max-h-[calc(100dvh-5rem)] overflow-y-auto px-3 pt-4 md:hidden"
          >
            {items.map(({ label, href }) => {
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
    </MotionConfig>
  )
}
