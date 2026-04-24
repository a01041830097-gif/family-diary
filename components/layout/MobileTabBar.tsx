'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Search, Plus, ImageIcon, Calendar } from 'lucide-react'
import { cn } from '@/lib/utils'
import { MobileSearchModal } from '@/components/sidebar/MobileSearchModal'
import { MobileCalendarModal } from '@/components/sidebar/MobileCalendarModal'

export function MobileTabBar() {
  const pathname = usePathname()
  const [searchOpen, setSearchOpen] = useState(false)
  const [calendarOpen, setCalendarOpen] = useState(false)

  const tabs = [
    { label: '홈', icon: Home, href: '/', active: pathname === '/' },
    { label: '검색', icon: Search, onClick: () => setSearchOpen(true) },
    { label: '작성', icon: Plus, href: '/new', active: pathname === '/new' },
    {
      label: '사진첩',
      icon: ImageIcon,
      href: '/photos',
      active: pathname.startsWith('/photos'),
    },
    { label: '달력', icon: Calendar, onClick: () => setCalendarOpen(true) },
  ]

  return (
    <>
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background h-16 flex items-stretch">
        {tabs.map((tab) => {
          const Icon = tab.icon

          if ('href' in tab && tab.href) {
            return (
              <Link
                key={tab.label}
                href={tab.href}
                className={cn(
                  'flex-1 flex flex-col items-center justify-center gap-1 text-xs transition-colors',
                  tab.active ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon className="size-5" />
                <span>{tab.label}</span>
              </Link>
            )
          }

          return (
            <button
              key={tab.label}
              onClick={(tab as { onClick: () => void }).onClick}
              className="flex-1 flex flex-col items-center justify-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <Icon className="size-5" />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </nav>

      <MobileSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <MobileCalendarModal open={calendarOpen} onClose={() => setCalendarOpen(false)} />
    </>
  )
}
