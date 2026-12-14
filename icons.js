import {
  createIcons, Sun, Moon, Plus, Minus, Map, MapPin, ChevronDown, ChevronRight,
  ChevronLeft, Play, Pause, X, Info, LocateFixed, Maximize, Minimize, Check,
  Bridge, Mosque, Landmark, Church, Trees, Mouse, Orbit, Move, ZoomIn, Download,
  Globe, ChevronUp, Drama, Palette, Waves, BookOpen, Music, GraduationCap,
  Goal, Hotel, Bike, FerrisWheel, Film, House,
} from 'lucide'

export function icons(root=document) {
  createIcons({
    root,
    icons: {
      Sun, Moon, Plus, Minus, Map, MapPin, ChevronDown, ChevronRight, ChevronLeft,
      Play, Pause, X, Info, LocateFixed, Maximize, Minimize, Check, Bridge, Mosque,
      Landmark, Church, Trees, Mouse, Orbit, Move, ZoomIn, Download,
      Globe, ChevronUp, Drama, Palette, Waves, BookOpen, Music, GraduationCap,
      Goal, Hotel, Bike, FerrisWheel, Film, House,
    },
    attrs: { 'stroke-width': 2, 'aria-hidden': true },
  })
}
