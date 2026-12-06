import type { SVGProps } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Brain,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleAlert,
  Compass,
  Contrast,
  Crown,
  Dices,
  Eye,
  Flame,
  FlaskConical,
  GitCompare,
  GraduationCap,
  Hand,
  Hash,
  Heart,
  Home,
  Infinity as InfinityIcon,
  Info,
  Layers,
  Lightbulb,
  Link2,
  Loader2,
  Lock,
  Map as MapIcon,
  Menu,
  MessageCircle,
  Mic,
  MicOff,
  MoreHorizontal,
  Pencil,
  Plane,
  Play,
  Printer,
  Puzzle,
  RefreshCw,
  Rocket,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Sprout,
  Star,
  Sun,
  Table2,
  Target,
  Trash2,
  Trophy,
  Type,
  Unlock,
  Volume1,
  Volume2,
  VolumeX,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export type IconName =
  | 'sprout'
  | 'compass'
  | 'crown'
  | 'star'
  | 'starOutline'
  | 'trophy'
  | 'medal'
  | 'chart'
  | 'volume'
  | 'volumeMute'
  | 'refresh'
  | 'map'
  | 'lock'
  | 'unlock'
  | 'gear'
  | 'book'
  | 'hand'
  | 'lightbulb'
  | 'target'
  | 'infinity'
  | 'sparkle'
  | 'spark'
  | 'dice'
  | 'flask'
  | 'printer'
  | 'pencil'
  | 'speaker'
  | 'close'
  | 'mic'
  | 'micOff'
  | 'trash'
  | 'check'
  | 'checkCircle'
  | 'alertCircle'
  | 'loader'
  | 'flame'
  | 'owl'
  | 'city'
  | 'numbers'
  | 'rocket'
  | 'sun'
  | 'link'
  | 'bridge'
  | 'eye'
  | 'speech'
  | 'plane'
  | 'puzzle'
  | 'brain'
  | 'search'
  | 'million-reader'
  | 'zero-hunter'
  | 'formula-architect'
  | 'chevronDown'
  | 'chevronUp'
  | 'chevronLeft'
  | 'chevronRight'
  | 'arrowLeft'
  | 'arrowRight'
  | 'info'
  | 'alert'
  | 'menu'
  | 'home'
  | 'heartOn'
  | 'heartOff'
  | 'table'
  | 'layers'
  | 'shieldCheck'
  | 'moreHorizontal'
  | 'graduation'
  | 'play'
  | 'type'
  | 'contrast';

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  name: IconName | string;
  size?: number;
  strokeWidth?: number;
}

const LUCIDE_MAP: Record<string, LucideIcon> = {
  sprout: Sprout,
  compass: Compass,
  crown: Crown,
  star: Star,
  starOutline: Star,
  trophy: Trophy,
  medal: Award,
  chart: BarChart3,
  volume: Volume2,
  volumeMute: VolumeX,
  refresh: RefreshCw,
  map: MapIcon,
  lock: Lock,
  unlock: Unlock,
  gear: Settings,
  book: BookOpen,
  hand: Hand,
  lightbulb: Lightbulb,
  target: Target,
  infinity: InfinityIcon,
  sparkle: Sparkles,
  spark: Zap,
  dice: Dices,
  flask: FlaskConical,
  printer: Printer,
  pencil: Pencil,
  speaker: Volume1,
  close: X,
  mic: Mic,
  micOff: MicOff,
  trash: Trash2,
  check: Check,
  checkCircle: CheckCircle2,
  alertCircle: CircleAlert,
  loader: Loader2,
  flame: Flame,
  city: Building2,
  numbers: Hash,
  rocket: Rocket,
  sun: Sun,
  link: Link2,
  bridge: GitCompare,
  eye: Eye,
  speech: MessageCircle,
  plane: Plane,
  puzzle: Puzzle,
  brain: Brain,
  search: Search,
  chevronDown: ChevronDown,
  chevronUp: ChevronUp,
  chevronLeft: ChevronLeft,
  chevronRight: ChevronRight,
  arrowLeft: ArrowLeft,
  arrowRight: ArrowRight,
  info: Info,
  alert: AlertTriangle,
  menu: Menu,
  home: Home,
  heartOn: Heart,
  heartOff: Heart,
  table: Table2,
  layers: Layers,
  shieldCheck: ShieldCheck,
  moreHorizontal: MoreHorizontal,
  graduation: GraduationCap,
  play: Play,
  type: Type,
  contrast: Contrast,
};

/**
 * Unified UI icon system built on `lucide-react` with domain SVG emblems (`owl`, badge crests).
 * Zero emoji, crisp `currentColor` strokes, and tabular alignment.
 */
export function Icon({
  name,
  size = 20,
  strokeWidth = 2.15,
  className = '',
  'aria-hidden': ariaHidden = true,
  ...rest
}: IconProps) {
  const baseClass = cn('svg-ico inline-block shrink-0', className);

  if (name === 'owl') {
    return (
      <svg
        viewBox="0 0 32 32"
        width={size}
        height={size}
        className={baseClass}
        fill="none"
        aria-hidden={ariaHidden}
        {...rest}
      >
        <ellipse cx="16" cy="18" rx="12" ry="11" fill="var(--brand-mascot-body)" />
        <ellipse cx="12" cy="15" rx="4.5" ry="5" fill="#ffffff" />
        <ellipse cx="20" cy="15" rx="4.5" ry="5" fill="#ffffff" />
        <circle cx="12" cy="15" r="2" fill="var(--ink-dark)" />
        <circle cx="20" cy="15" r="2" fill="var(--ink-dark)" />
        <polygon points="16,18 18,22 14,22" fill="var(--brand-mascot-accent)" />
      </svg>
    );
  }

  if (name === 'million-reader') {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        className={baseClass}
        fill="none"
        stroke="currentColor"
        strokeWidth={2.15}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden={ariaHidden}
        {...rest}
      >
        <circle cx="12" cy="12" r="9.5" fill="currentColor" fillOpacity={0.16} />
        <polygon
          points="12,5 13.5,8.5 17,9 14.5,11.5 15,15 12,13 9,15 9.5,11.5 7,9 10.5,8.5"
          fill="currentColor"
        />
      </svg>
    );
  }

  if (name === 'zero-hunter') {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        className={baseClass}
        fill="none"
        stroke="currentColor"
        strokeWidth={2.15}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden={ariaHidden}
        {...rest}
      >
        <circle cx="12" cy="12" r="9.5" />
        <ellipse cx="8.5" cy="12" rx="1.8" ry="3.2" fill="currentColor" fillOpacity={0.3} />
        <ellipse cx="15.5" cy="12" rx="1.8" ry="3.2" fill="currentColor" fillOpacity={0.3} />
        <line x1="12" y1="2.5" x2="12" y2="5.5" />
        <line x1="12" y1="18.5" x2="12" y2="21.5" />
      </svg>
    );
  }

  if (name === 'formula-architect') {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        className={baseClass}
        fill="none"
        stroke="currentColor"
        strokeWidth={2.15}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden={ariaHidden}
        {...rest}
      >
        <circle cx="12" cy="12" r="9.5" />
        <path d="M7 18.5l5-13 5 13" />
        <line x1="9" y1="13.5" x2="15" y2="13.5" />
        <circle cx="12" cy="5.5" r="1.5" fill="currentColor" />
      </svg>
    );
  }

  const LucideComponent = LUCIDE_MAP[name] ?? BookOpen;
  const filledIcon =
    name === 'star' || name === 'heartOn' ? 'currentColor' : 'none';

  return (
    <LucideComponent
      size={size}
      strokeWidth={strokeWidth}
      fill={filledIcon}
      className={baseClass}
      aria-hidden={ariaHidden}
      {...rest}
    />
  );
}
