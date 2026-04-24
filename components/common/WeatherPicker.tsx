'use client'

import { useState } from 'react'
import { WEATHERS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

interface WeatherPickerProps {
  value?: string
  onChange: (key: string | undefined) => void
}

export function WeatherPicker({ value, onChange }: WeatherPickerProps) {
  const [open, setOpen] = useState(false)
  const selected = WEATHERS.find((w) => w.key === value)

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
            <span className="text-muted-foreground">날씨 선택</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-56 p-2">
        <div className="grid grid-cols-4 gap-1">
          {WEATHERS.map((weather) => (
            <button
              key={weather.key}
              type="button"
              title={weather.label}
              onClick={() => handleSelect(weather.key)}
              className={cn(
                'flex flex-col items-center gap-0.5 p-1.5 rounded-lg text-xs transition-colors',
                value === weather.key
                  ? 'bg-primary/10 ring-1 ring-primary'
                  : 'hover:bg-muted',
              )}
            >
              <span className="text-xl">{weather.emoji}</span>
              <span className="text-muted-foreground leading-tight">{weather.label}</span>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}
