import { 
  LayoutDashboard, 
  Shirt, 
  Users, 
  CalendarDays, 
  ClipboardList,
  Settings,
  Plus,
  Search,
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  X,
  Check,
  Edit,
  Trash2,
  Eye,
  Phone,
  Mail,
  MapPin,
  Package,
  CreditCard,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  RefreshCw,
  Snowflake,
  Wrench,
  Sparkles
} from 'lucide-react';

// Navigation items
export const NAV_ITEMS = [
  { path: '/', label: 'ראשי', icon: LayoutDashboard },
  { path: '/inventory', label: 'מלאי', icon: Shirt },
  { path: '/customers', label: 'לקוחות', icon: Users },
  { path: '/rentals', label: 'השכרות', icon: ClipboardList },
  { path: '/calendar', label: 'לוח שנה', icon: CalendarDays },
];

// Status configurations
export const UNIT_STATUS = {
  available: { label: 'זמין', color: 'success', icon: CheckCircle },
  rented: { label: 'מושכר', color: 'error', icon: XCircle },
  in_repair: { label: 'בתיקון', color: 'warning', icon: Wrench },
  cleaning: { label: 'בניקוי', color: 'info', icon: Sparkles },
  frozen: { label: 'מוקפא', color: 'secondary', icon: Snowflake },
};

export const RENTAL_STATUS = {
  active: { label: 'פעיל', color: 'info' },
  completed: { label: 'הושלם', color: 'success' },
  cancelled: { label: 'בוטל', color: 'secondary' },
};

export const CONDITION = {
  excellent: { label: 'מצוין', color: 'success' },
  good: { label: 'טוב', color: 'info' },
  fair: { label: 'סביר', color: 'warning' },
  poor: { label: 'גרוע', color: 'error' },
};

export const RETURN_CONDITION = {
  good: { label: 'תקין', color: 'success' },
  needs_cleaning: { label: 'צריך ניקוי', color: 'info' },
  needs_repair: { label: 'צריך תיקון', color: 'warning' },
};

// Common suit types
export const SUIT_TYPES = [
  'חליפה שחורה',
  'חליפת שמנת',
  'חליפה כחולה',
];

// Common sizes
export const SUIT_SIZES = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13'];

// Common colors
export const SUIT_COLORS = [
  'שחור',
  'כחול כהה',
  'שמנת',
];

// Export icons for use in components
export const Icons = {
  LayoutDashboard,
  Shirt,
  Users,
  CalendarDays,
  ClipboardList,
  Settings,
  Plus,
  Search,
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  X,
  Check,
  Edit,
  Trash2,
  Eye,
  Phone,
  Mail,
  MapPin,
  Package,
  CreditCard,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  RefreshCw,
  Snowflake,
  Wrench,
  Sparkles,
};
