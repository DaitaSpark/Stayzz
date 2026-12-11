/**
 * Named icon registry: data (tags, badges) stores icon names as strings; this maps them
 * to lucide components with explicit imports so the bundle stays tree-shaken.
 */
import {
  Accessibility, AirVent, AppWindow, ArrowUpDown, AudioLines, BadgeCheck, Bath, BedDouble, BedSingle, Biohazard,
  BrickWall, Bug, Building2, Camera, Car, Cigarette, Cloud, CloudFog, DoorClosed, DoorOpen, Droplet, Droplets, EyeOff,
  Fan, Flame, Footprints, Gauge, Globe, Grip, Hammer, KeyRound, Lightbulb, Maximize2, Minimize2, Moon, MoonStar,
  Mountain, MoveHorizontal, ParkingSquare, Plug, PlugZap, Shield, Shirt, ShowerHead, Snowflake, Sparkles, SprayCan,
  Square, Sun, SunDim, Sunrise, Tag as TagIcon, Thermometer, ThermometerSnowflake, ThermometerSun, TvMinimal, Volume2,
  VolumeX, Waves, Wifi, WifiOff, Wind, Wrench, type LucideIcon,
} from 'lucide-react';

const registry: Record<string, LucideIcon> = {
  Accessibility, AirVent, AppWindow, ArrowUpDown, AudioLines, BadgeCheck, Bath, BedDouble, BedSingle, Biohazard,
  BrickWall, Bug, Building2, Camera, Car, Cigarette, Cloud, CloudFog, DoorClosed, DoorOpen, Droplet, Droplets, EyeOff,
  Fan, Flame, Footprints, Gauge, Globe, Grip, Hammer, KeyRound, Lightbulb, Maximize2, Minimize2, Moon, MoonStar,
  Mountain, MoveHorizontal, ParkingSquare, Plug, PlugZap, Shield, Shirt, ShowerHead, Snowflake, Sparkles, SprayCan,
  Square, Sun, SunDim, Sunrise, Thermometer, ThermometerSnowflake, ThermometerSun, TvMinimal, Volume2, VolumeX,
  Waves, Wifi, WifiOff, Wind, Wrench,
};

/** Render an icon by its lucide name; falls back to a tag glyph. */
export function NamedIcon({ name, className = 'h-4 w-4' }: { name: string; className?: string }) {
  const Icon = registry[name] ?? TagIcon;
  return <Icon className={className} aria-hidden strokeWidth={1.75} />;
}
