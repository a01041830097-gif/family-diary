'use client'

import { useState } from 'react'
import { EMOTIONS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

interface EmotionPickerProps {
  value?: string
  onChange: (key: string | undefined) => void
}

export function EmotionPicker({ value, onChange }: EmotionPickerProps) {
  const [open, setOpen] = useState(false)
  const selected = EMOTIONS.find((e) => e.key === value)

  function handleSelect(key: string) {
    onChange(value === key ? undefined : key)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" className="gap-2 min-w-32">
          {selected ? (
            <>
              <span className="text-base">{selected.emoji}</span>
              <span>{selected.label}</span>
            </>
          ) : (
            <span className="text-muted-foreground">감정 선택</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-64 p-2">
        <div className="grid grid-cols-4 gap-1">
          {EMOTIONS.map((emotion) => (
            <button
              key={emotion.key}
              type="button"
              title={emotion.label}
              onClick={() => handleSelect(emotion.key)}
              className={cn(
                'flex flex-col items-center gap-0.5 p-1.5 rounded-lg text-xs transition-colors',
                value === emotion.key
                  ? 'bg-primary/10 ring-1 ring-primary'
                  : 'hover:bg-muted',
              )}
            >
              <span className="text-xl">{emotion.emoji}</span>
              <span className="text-muted-foreground leading-tight">{emotion.label}</span>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}
