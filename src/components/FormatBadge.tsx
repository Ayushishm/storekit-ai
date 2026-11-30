import {
  FileText,
  LayoutGrid,
  MessageCircle,
  PhoneCall,
  PlaySquare,
  Sparkles,
  Users,
} from 'lucide-react'
import type { ProductFormat, ThemeId } from '@/lib/schema'
import { cn } from '@/lib/utils'

const FORMAT_ICON: Record<ProductFormat, React.ComponentType<{ className?: string }>> = {
  pdf_guide: FileText,
  template: LayoutGrid,
  video_course: PlaySquare,
  one_on_one_call: PhoneCall,
  cohort_course: Users,
  community: MessageCircle,
  workshop: Sparkles,
}

export function FormatBadge({
  format,
  label,
  theme,
}: {
  format: ProductFormat
  label: string
  theme: ThemeId
}) {
  const Icon = FORMAT_ICON[format] ?? FileText

  const themeClass =
    theme === 'warm'
      ? 'bg-warm-badge text-warm-badge-ink'
      : theme === 'bold'
      ? 'bg-bold-badge text-bold-badge-ink'
      : 'bg-minimal-badge text-minimal-badge-ink'

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-semibold w-fit',
        themeClass
      )}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{label}</span>
    </span>
  )
}
