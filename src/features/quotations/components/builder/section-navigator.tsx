import { useState } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  FileText,
  Users,
  ListTodo,
  Calendar,
  DollarSign,
  UserCog,
  File,
  Mail,
  Plus,
  GripVertical,
  Pencil,
  Trash2,
  Copy,
  Eye,
  EyeOff,
  Check,
  MoreVertical,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import type { SectionType } from './types'
import { useBuilderStore } from './use-builder-store'

const SECTION_ICONS: Record<SectionType, React.ElementType> = {
  cover: FileText,
  about: Users,
  scope: ListTodo,
  timeline: Calendar,
  pricing: DollarSign,
  team: UserCog,
  terms: File,
  contact: Mail,
}

const SECTION_OPTIONS: Array<{ type: SectionType; label: string }> = [
  { type: 'cover', label: 'Cover Page' },
  { type: 'about', label: 'About Us' },
  { type: 'scope', label: 'Scope of Work' },
  { type: 'timeline', label: 'Timeline' },
  { type: 'pricing', label: 'Pricing' },
  { type: 'team', label: 'Team' },
  { type: 'terms', label: 'Terms & Conditions' },
  { type: 'contact', label: 'Contact' },
]

interface SortableItemProps {
  id: string
  label: string
  type: SectionType
  isVisible: boolean
  isActive: boolean
  onSelect: () => void
  onRename: (label: string) => void
  onDelete: () => void
  onDuplicate: () => void
  onToggleVisibility: () => void
}

function SortableSectionItem({
  id,
  label,
  type,
  isVisible,
  isActive,
  onSelect,
  onRename,
  onDelete,
  onDuplicate,
  onToggleVisibility,
}: SortableItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editLabel, setEditLabel] = useState(label)
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false)

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const handleSubmit = () => {
    if (editLabel.trim() && editLabel !== label) {
      onRename(editLabel.trim())
    } else {
      setEditLabel(label)
    }
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditLabel(label)
    setIsEditing(false)
  }

  const Icon = SECTION_ICONS[type]

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'group relative rounded-lg border transition-all duration-200 select-none',
        isDragging && 'z-50 opacity-50 shadow-xl',
        isActive
          ? 'border-primary/20 bg-primary/5 ring-1 ring-primary/10'
          : 'border-transparent bg-background hover:border-muted-foreground/10 hover:bg-muted/30'
      )}
    >
      <div className='flex items-center gap-0'>
        <button
          {...attributes}
          {...listeners}
          className='flex h-10 w-8 cursor-grab items-center justify-center text-muted-foreground/30 hover:text-muted-foreground active:cursor-grabbing'
        >
          <GripVertical className='size-3.5' />
        </button>

        <button
          onClick={onSelect}
          className='flex flex-1 items-center gap-2.5 overflow-hidden py-2.5 pr-1'
        >
          <div
            className={cn(
              'flex size-6 shrink-0 items-center justify-center rounded-md transition-colors',
              isActive
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground group-hover:bg-muted-foreground/10'
            )}
          >
            <Icon className='size-3.5' />
          </div>

          {isEditing ? (
            <div className='flex flex-1 items-center gap-1 pr-2'>
              <input
                value={editLabel}
                onChange={(e) => setEditLabel(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSubmit()
                  if (e.key === 'Escape') handleCancel()
                }}
                onClick={(e) => e.stopPropagation()}
                className='flex-1 rounded border bg-background px-1.5 py-0.5 text-xs font-medium focus:ring-1 focus:ring-primary focus:outline-none'
                autoFocus
              />
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  handleSubmit()
                }}
                className='rounded p-1 text-green-500 hover:bg-green-500/10'
              >
                <Check className='size-3' />
              </button>
            </div>
          ) : (
            <div className='flex flex-1 items-center justify-between overflow-hidden'>
              <span
                className={cn(
                  'max-w-28 truncate text-left text-xs font-bold tracking-tight transition-colors',
                  isActive
                    ? 'text-foreground'
                    : 'text-muted-foreground group-hover:text-foreground'
                )}
              >
                {label}
              </span>
              {!isVisible && (
                <EyeOff className='mr-1 size-3 text-muted-foreground/40' />
              )}
            </div>
          )}
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant='ghost'
              size='icon'
              className='mr-1 size-8 opacity-0 transition-opacity group-hover:opacity-100'
            >
              <MoreVertical className='size-3.5 text-muted-foreground' />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' className='w-40'>
            <DropdownMenuItem onClick={() => setIsEditing(true)}>
              <Pencil className='mr-2 size-3.5' />
              <span>Rename</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onDuplicate}>
              <Copy className='mr-2 size-3.5' />
              <span>Duplicate</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onToggleVisibility}>
              {isVisible ? (
                <>
                  <EyeOff className='mr-2 size-3.5' />
                  <span>Hide Section</span>
                </>
              ) : (
                <>
                  <Eye className='mr-2 size-3.5' />
                  <span>Show Section</span>
                </>
              )}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={(e) => {
                e.preventDefault()
                setIsDeleteAlertOpen(true)
              }}
              className='text-destructive focus:bg-destructive/10 focus:text-destructive'
            >
              <Trash2 className='mr-2 size-3.5' />
              <span>Remove</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Delete Confirmation Dialog */}
        <AlertDialog
          open={isDeleteAlertOpen}
          onOpenChange={setIsDeleteAlertOpen}
        >
          <AlertDialogContent className='border-border bg-background shadow-lg'>
            <AlertDialogHeader>
              <AlertDialogTitle className='font-(family-name:--p-heading-font) text-lg font-semibold text-foreground'>
                Delete Section
              </AlertDialogTitle>
              <AlertDialogDescription className='font-(family-name:--p-heading-font) text-sm text-muted-foreground'>
                Are you sure you want to delete "{label}"? This action cannot be
                undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className='border-border font-(family-name:--p-heading-font) hover:bg-muted/50'>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  onDelete()
                  setIsDeleteAlertOpen(false)
                }}
                className='border-none bg-destructive font-(family-name:--p-heading-font) text-white hover:bg-red-700'
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  )
}

export function SectionNavigator() {
  const {
    document,
    activeSectionId,
    setActiveSection,
    addSection,
    reorderSections,
    removeSection,
    duplicateSection,
    updateSectionLabel,
    toggleSectionVisibility,
  } = useBuilderStore()

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id) {
      reorderSections(active.id as string, over.id as string)
    }
  }

  if (!document) return null

  const sectionIds = document.sections.map((s) => s.id)

  return (
    <div className='flex h-full flex-col bg-background'>
      <div className='flex h-12 items-center justify-between border-b bg-muted/10 px-6 py-3.5'>
        <h2 className='text-xs font-black tracking-[0.2em] text-muted-foreground uppercase'>
          Structure
        </h2>
        <Badge
          variant='secondary'
          className='h-5 px-1.5 text-[10px] font-bold opacity-60'
        >
          {document.sections.length}
        </Badge>
      </div>

      <ScrollArea className='flex-1'>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={sectionIds}
            strategy={verticalListSortingStrategy}
          >
            <div className='space-y-1.5 p-4'>
              {document.sections.map((section) => (
                <SortableSectionItem
                  key={section.id}
                  id={section.id}
                  label={section.label}
                  type={section.type}
                  isVisible={section.isVisible}
                  isActive={section.id === activeSectionId}
                  onSelect={() => setActiveSection(section.id)}
                  onRename={(label) => updateSectionLabel(section.id, label)}
                  onDelete={() => removeSection(section.id)}
                  onDuplicate={() => duplicateSection(section.id)}
                  onToggleVisibility={() => toggleSectionVisibility(section.id)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </ScrollArea>

      <div className='border-t bg-muted/5 p-4'>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              className='group h-10 w-full gap-2 border-2 border-primary/20 text-xs font-bold shadow-sm transition-all hover:border-primary'
              variant='outline'
            >
              <Plus className='size-3.5 transition-transform duration-300 group-hover:rotate-90' />
              New Section
            </Button>
          </PopoverTrigger>
          <PopoverContent className='w-56 p-1.5' align='start' side='bottom'>
            <div className='grid gap-0.5'>
              {SECTION_OPTIONS.map((option) => {
                const Icon = SECTION_ICONS[option.type]
                return (
                  <button
                    key={option.type}
                    onClick={() => addSection(option.type)}
                    className='flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-xs font-bold text-muted-foreground transition-colors hover:bg-primary/5 hover:text-primary'
                  >
                    <div className='flex size-5 items-center justify-center rounded bg-muted/50'>
                      <Icon className='size-3' />
                    </div>
                    {option.label}
                  </button>
                )
              })}
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  )
}

function Badge({
  children,
  variant = 'default',
  className,
}: {
  children: React.ReactNode
  variant?: 'default' | 'secondary'
  className?: string
}) {
  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold transition-colors',
        variant === 'default'
          ? 'border-transparent bg-primary text-primary-foreground hover:bg-primary/80'
          : 'border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80',
        className
      )}
    >
      {children}
    </div>
  )
}
