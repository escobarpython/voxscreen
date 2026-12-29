import {
  Activity,
  AudioLines,
  Check,
  ChevronDown,
  Clock,
  Download,
  FileText,
  Gauge,
  HeartHandshake,
  Image as ImageIcon,
  Menu,
  Mic,
  Pause,
  Play,
  RotateCcw,
  ScanEye,
  Square,
  Stethoscope,
  Volume2,
  X,
  type LucideIcon,
} from "lucide-react";

const ICONS = {
  play: Play,
  pause: Pause,
  stop: Square,
  replay: RotateCcw,
  speaker: Volume2,
  mic: Mic,
  chevron: ChevronDown,
  menu: Menu,
  close: X,
  check: Check,
  scene: ImageIcon,
  look: ScanEye,
  result: Gauge,
  voice: AudioLines,
  activity: Activity,
  clock: Clock,
  download: Download,
  report: FileText,
  care: HeartHandshake,
  clinic: Stethoscope,
} satisfies Record<string, LucideIcon>;

const FILLED = new Set<keyof typeof ICONS>(["play", "stop"]);

export default function Icon({ name, size = 20 }: { name: keyof typeof ICONS; size?: number }) {
  const Glyph = ICONS[name];
  return (
    <Glyph
      className={`icon icon-${name}`}
      size={size}
      strokeWidth={1.9}
      fill={FILLED.has(name) ? "currentColor" : "none"}
      aria-hidden="true"
    />
  );
}
