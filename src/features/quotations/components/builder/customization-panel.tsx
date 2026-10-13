import { Check, Palette, Type, Globe } from 'lucide-react'
import { COUNTRIES, CURRENCIES, getCurrencyForCountry } from '@/lib/currency'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { useBuilderStore } from './use-builder-store'

const THEME_PRESETS = [
  {
    id: 'corporate',
    label: 'Corporate',
    primary: '#000000',
    secondary: '#ffffff',
    headingFont: 'inter',
    bodyFont: 'inter',
  },
  {
    id: 'minimal',
    label: 'Minimalist',
    primary: '#000000',
    secondary: '#ffffff',
    headingFont: 'system',
    bodyFont: 'system',
  },
  {
    id: 'creative',
    label: 'Creative',
    primary: '#8b5cf6',
    secondary: '#db2777',
    headingFont: 'manrope',
    bodyFont: 'manrope',
  },
]

const FONT_OPTIONS = [
  { label: 'Inter', value: 'inter' },
  { label: 'Manrope', value: 'manrope' },
  { label: 'System Sans', value: 'system' },
]

export function CustomizationPanel() {
  const { document, updateTheme, setDocument } = useBuilderStore()

  if (!document) return null

  const { theme } = document

  return (
    <div className='max-w-60 space-y-8 p-6'>
      {/* Regional Settings */}
      <section className='space-y-4'>
        <div className='flex items-center gap-2 text-xs font-bold tracking-wider text-muted-foreground uppercase'>
          <Globe className='size-3' />
          Regional Settings
        </div>
        <div className='grid gap-4'>
          <div className='space-y-2'>
            <Label className='text-[10px] font-black uppercase opacity-60'>
              Country
            </Label>
            <Select
              value={document.countryCode}
              onValueChange={(v) => {
                const currency = getCurrencyForCountry(v)
                setDocument({
                  ...document,
                  countryCode: v,
                  currency: currency,
                })
              }}
            >
              <SelectTrigger className='w-full max-w-50'>
                <SelectValue placeholder='Select Country' />
              </SelectTrigger>
              <SelectContent>
                {COUNTRIES.map((c) => (
                  <SelectItem key={c.value} value={c.value}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className='space-y-2'>
            <Label className='text-[10px] font-black uppercase opacity-60'>
              Currency
            </Label>
            <Select
              value={document.currency}
              onValueChange={(v) => setDocument({ ...document, currency: v })}
            >
              <SelectTrigger className='w-full max-w-50'>
                <SelectValue placeholder='Select Currency' />
              </SelectTrigger>
              <SelectContent>
                {CURRENCIES.map((c) => (
                  <SelectItem key={c.value} value={c.value}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      <Separator />

      {/* Theme Presets */}
      <section className='space-y-4'>
        <div className='flex items-center gap-2 text-xs font-bold tracking-wider text-muted-foreground uppercase'>
          <Palette className='size-3' />
          Theme Presets
        </div>
        <div className='grid grid-cols-1 gap-2'>
          {THEME_PRESETS.map((preset) => (
            <Button
              key={preset.id}
              variant='outline'
              className={cn(
                'h-auto justify-start border-2 p-3 text-left',
                theme.preset === preset.id
                  ? 'border-primary'
                  : 'border-transparent'
              )}
              onClick={() =>
                updateTheme({
                  preset: preset.id as typeof theme.preset,
                  primaryColor: preset.primary,
                  secondaryColor: preset.secondary,
                  headingFont: preset.headingFont,
                  bodyFont: preset.bodyFont,
                })
              }
            >
              <div className='flex w-full items-center gap-3'>
                <div className='flex -space-x-2'>
                  <div
                    className='size-6 rounded-full border-2 border-background'
                    style={{ backgroundColor: preset.primary }}
                  />
                  <div
                    className='size-6 rounded-full border-2 border-background'
                    style={{ backgroundColor: preset.secondary }}
                  />
                </div>
                <div className='flex-1'>
                  <div className='text-sm font-bold'>{preset.label}</div>
                  <div className='text-[10px] tracking-tight text-muted-foreground uppercase'>
                    {preset.headingFont} + {preset.bodyFont}
                  </div>
                </div>
                {theme.preset === preset.id && (
                  <Check className='size-4 text-primary' />
                )}
              </div>
            </Button>
          ))}
        </div>
      </section>

      <Separator />

      {/* Colors */}
      <section className='space-y-4'>
        <div className='flex items-center gap-2 text-xs font-bold tracking-wider text-muted-foreground uppercase'>
          <div className='size-3 rounded-sm bg-primary' />
          Brand Colors
        </div>
        <div className='grid grid-cols-2 gap-4'>
          <div className='space-y-2'>
            <Label className='text-[10px] font-black uppercase opacity-60'>
              Primary
            </Label>
            <div className='flex items-center gap-2'>
              <input
                type='color'
                value={theme.primaryColor}
                onChange={(e) => updateTheme({ primaryColor: e.target.value })}
                className='size-8 cursor-pointer rounded-md border-none p-0'
              />
              <span className='font-mono text-xs uppercase'>
                {theme.primaryColor}
              </span>
            </div>
          </div>
          <div className='space-y-2'>
            <Label className='text-[10px] font-black uppercase opacity-60'>
              Secondary
            </Label>
            <div className='flex items-center gap-2'>
              <input
                type='color'
                value={theme.secondaryColor}
                onChange={(e) =>
                  updateTheme({ secondaryColor: e.target.value })
                }
                className='size-8 cursor-pointer rounded-md border-none p-0'
              />
              <span className='font-mono text-xs uppercase'>
                {theme.secondaryColor}
              </span>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      {/* Typography */}
      <section className='space-y-4'>
        <div className='flex items-center gap-2 text-xs font-bold tracking-wider text-muted-foreground uppercase'>
          <Type className='size-3' />
          Typography
        </div>
        <div className='space-y-4'>
          <div className='space-y-2'>
            <Label className='text-[10px] font-black uppercase opacity-60'>
              Heading Font
            </Label>
            <Select
              value={theme.headingFont}
              onValueChange={(v) => updateTheme({ headingFont: v })}
            >
              <SelectTrigger className='w-full max-w-50'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FONT_OPTIONS.map((f) => (
                  <SelectItem key={f.value} value={f.value}>
                    {f.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className='space-y-2'>
            <Label className='text-[10px] font-black uppercase opacity-60'>
              Body Font
            </Label>
            <Select
              value={theme.bodyFont}
              onValueChange={(v) => updateTheme({ bodyFont: v })}
            >
              <SelectTrigger className='w-full max-w-50'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FONT_OPTIONS.map((f) => (
                  <SelectItem key={f.value} value={f.value}>
                    {f.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      <Separator />

      {/* Layout & Spacing */}
      <section className='space-y-4'>
        <div className='flex items-center gap-2 text-xs font-bold tracking-wider text-muted-foreground uppercase'>
          <div className='size-3 rounded-sm border-2 border-muted-foreground/40' />
          Layout Spacing
        </div>
        <RadioGroup
          value={theme.spacing}
          onValueChange={(v) =>
            updateTheme({ spacing: v as typeof theme.spacing })
          }
          className='grid grid-cols-3 gap-2'
        >
          {['compact', 'standard', 'spacious'].map((s) => (
            <Label
              key={s}
              htmlFor={`spacing-${s}`}
              className={cn(
                'flex cursor-pointer flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-2 transition-colors hover:bg-accent hover:text-accent-foreground',
                theme.spacing === s && 'border-primary bg-primary/5'
              )}
            >
              <RadioGroupItem
                value={s}
                id={`spacing-${s}`}
                className='sr-only'
              />
              <div className='flex flex-col items-center gap-1.5'>
                <div className='flex flex-col gap-0.5'>
                  <div className='h-1 w-6 rounded-full bg-muted-foreground/30' />
                  <div
                    className={cn(
                      'w-6 rounded-full bg-muted-foreground/30 transition-all',
                      s === 'compact'
                        ? 'h-0.5'
                        : s === 'standard'
                          ? 'h-1.5'
                          : 'h-3'
                    )}
                  />
                  <div className='h-1 w-6 rounded-full bg-muted-foreground/30' />
                </div>
                <span className='text-[10px] font-bold capitalize'>{s}</span>
              </div>
            </Label>
          ))}
        </RadioGroup>
      </section>
    </div>
  )
}
