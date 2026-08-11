import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  Bell,
  Bookmark,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleAlert,
  Copy,
  Ellipsis,
  EllipsisVertical,
  Heart,
  House,
  Image,
  Info,
  ListFilter,
  LogOut,
  Map,
  MapPin,
  Menu,
  MessageCircle,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Share2,
  Star,
  Trash2,
  TriangleAlert,
  User,
  X,
  type LucideIcon,
} from 'lucide-react'

/** design.pen 의 아이콘 컴포넌트는 이 4개 사이즈로만 존재한다. */
export const ICON_SIZES = [16, 20, 24, 32] as const

export type IconSize = (typeof ICON_SIZES)[number]

type IconEntry = {
  component: LucideIcon
  /** lucide 원본 이름. DS 이름과 다른 경우가 있어 매핑을 남겨둔다. */
  lucide: string
}

/**
 * DS 아이콘 이름 → lucide 아이콘.
 * design.pen 의 Iconography 프레임에 있는 36종을 그대로 옮긴 것이고, 순서도 같다.
 * 뒤의 map / map-pin 2종은 Iconography 프레임에 없지만 08 Detail·09 Register 화면이
 * 직접 lucide 노드로 쓰고 있어서 추가했다. inventory.ts 의 DESIGN_FINDINGS 참고.
 */
export const ICON_REGISTRY = {
  'arrow-left': { component: ArrowLeft, lucide: 'arrow-left' },
  'arrow-right': { component: ArrowRight, lucide: 'arrow-right' },
  'arrow-up': { component: ArrowUp, lucide: 'arrow-up' },
  'arrow-down': { component: ArrowDown, lucide: 'arrow-down' },
  'chevron-left': { component: ChevronLeft, lucide: 'chevron-left' },
  'chevron-right': { component: ChevronRight, lucide: 'chevron-right' },
  'chevron-up': { component: ChevronUp, lucide: 'chevron-up' },
  'chevron-down': { component: ChevronDown, lucide: 'chevron-down' },
  home: { component: House, lucide: 'house' },
  calendar: { component: Calendar, lucide: 'calendar' },
  copy: { component: Copy, lucide: 'copy' },
  refresh: { component: RefreshCw, lucide: 'refresh-cw' },
  logout: { component: LogOut, lucide: 'log-out' },
  close: { component: X, lucide: 'x' },
  menu: { component: Menu, lucide: 'menu' },
  search: { component: Search, lucide: 'search' },
  filter: { component: ListFilter, lucide: 'list-filter' },
  sort: { component: ArrowUpDown, lucide: 'arrow-up-down' },
  plus: { component: Plus, lucide: 'plus' },
  edit: { component: Pencil, lucide: 'pencil' },
  delete: { component: Trash2, lucide: 'trash-2' },
  bookmark: { component: Bookmark, lucide: 'bookmark' },
  share: { component: Share2, lucide: 'share-2' },
  'more-horizontal': { component: Ellipsis, lucide: 'ellipsis' },
  'more-vertical': { component: EllipsisVertical, lucide: 'ellipsis-vertical' },
  check: { component: Check, lucide: 'check' },
  info: { component: Info, lucide: 'info' },
  warning: { component: TriangleAlert, lucide: 'triangle-alert' },
  error: { component: CircleAlert, lucide: 'circle-alert' },
  user: { component: User, lucide: 'user' },
  settings: { component: Settings, lucide: 'settings' },
  notification: { component: Bell, lucide: 'bell' },
  heart: { component: Heart, lucide: 'heart' },
  star: { component: Star, lucide: 'star' },
  comment: { component: MessageCircle, lucide: 'message-circle' },
  image: { component: Image, lucide: 'image' },
  /* --- Iconography 프레임 밖. 화면 프레임이 직접 쓰는 것들 -------------------- */
  map: { component: Map, lucide: 'map' },
  'map-pin': { component: MapPin, lucide: 'map-pin' },
} satisfies Record<string, IconEntry>

/** design.pen 의 Iconography 프레임에 정식으로 정의된 아이콘 수. */
export const DOCUMENTED_ICON_COUNT = 36

export type IconName = keyof typeof ICON_REGISTRY

export const ICON_NAMES = Object.keys(ICON_REGISTRY) as IconName[]
