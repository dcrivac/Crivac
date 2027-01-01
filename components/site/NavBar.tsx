import { useEffect, useRef, useState } from 'react'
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
  const [mounted, setMounted] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)

  useEffect(() => setMounted(true), [])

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
        'top-0 right-0 left-0 z-50 border-b transition-all duration-300',
        mounted ? 'fixed' : 'absolute',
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
            aria-controls="site-menu"
            onClick={() => setOpen((wasOpen) => !wasOpen)}
            className={cn(
              '-my-2.5 -mr-3 flex h-12 w-12 items-center justify-center text-white transition-colors duration-200 hover:bg-white/10 md:hidden',
              focusRing,
              'rounded-lg focus-visible:-outline-offset-3',
              !mounted && 'invisible'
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
  )
}
