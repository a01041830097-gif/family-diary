'use client'

import { LayoutGrid, List } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type ViewMode = 'card' | 'list'

interface ViewToggleProps {
  view: ViewMode
  onChange: (view: ViewMode) => void
}

export function ViewToggle({ view, onChange }: ViewToggleProps) {
  return (
    <div className="flex items-center gap-1 border border-border rounded-md p-0.5">
      <Button
        variant="ghost"
        size="sm"
        className={cn('h-7 px-2', view === 'card' && 'bg-accent text-accent-foreground')}
        onClick={() => onChange('card')}
        title="카드형"
      >
        <LayoutGrid className="size-4" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className={cn('h-7 px-2', view === 'list' && 'bg-accent text-accent-foreground')}
        onClick={() => onChange('list')}
        title="리스트형"
      >
        <List className="size-4" />
      </Button>
    </div>
  )
}
