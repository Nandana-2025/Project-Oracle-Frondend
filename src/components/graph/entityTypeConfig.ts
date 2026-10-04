import {
  MapPin, Waves, Building2, Wallet, Scale, Shield, Users, Building, FileText, MessageSquare,
  type LucideIcon,
} from 'lucide-react';

/* ──────────────────────────────────────────────────────────────────────────────
 *  Entity type visual configuration
 *
 *  Each entity type maps to a semantic color, Lucide icon, and readable label.
 *  Colors are chosen for accessibility — icons + labels provide redundancy.
 * ────────────────────────────────────────────────────────────────────────────── */

export interface EntityTypeConfig {
  color: string;       // Primary brand color
  bgLight: string;     // Light background (for node fills)
  bgDark: string;      // Dark-mode background
  borderLight: string; // Light border
  borderDark: string;  // Dark border
  icon: LucideIcon;
  label: string;
}

const configs: Record<string, EntityTypeConfig> = {
  'Location':       { color: '#0f172a', bgLight: '#f8fafc', bgDark: '#0f172a', borderLight: '#cbd5e1', borderDark: '#334155', icon: MapPin, label: 'Location' },
  'Flood Hazard':   { color: '#b91c1c', bgLight: '#fef2f2', bgDark: '#450a0a', borderLight: '#fca5a5', borderDark: '#991b1b', icon: Waves, label: 'Flood Hazard' },
  'Infrastructure': { color: '#1e40af', bgLight: '#eff6ff', bgDark: '#1e3a8a', borderLight: '#93c5fd', borderDark: '#1d4ed8', icon: Building2, label: 'Infrastructure' },
  'Budget':         { color: '#047857', bgLight: '#ecfdf5', bgDark: '#064e3b', borderLight: '#6ee7b7', borderDark: '#059669', icon: Wallet, label: 'Budget' },
  'Policy':         { color: '#4338ca', bgLight: '#eef2ff', bgDark: '#312e81', borderLight: '#a5b4fc', borderDark: '#3730a3', icon: Scale, label: 'Policy' },
  'Intervention':   { color: '#0369a1', bgLight: '#f0f9ff', bgDark: '#0c4a6e', borderLight: '#7dd3fc', borderDark: '#0284c7', icon: Shield, label: 'Intervention' },
  'Population':     { color: '#c2410c', bgLight: '#fff7ed', bgDark: '#7c2d12', borderLight: '#fdba74', borderDark: '#ea580c', icon: Users, label: 'Population' },
  'Organization':   { color: '#334155', bgLight: '#f8fafc', bgDark: '#1e293b', borderLight: '#94a3b8', borderDark: '#475569', icon: Building, label: 'Organization' },
  'Document':       { color: '#2563eb', bgLight: '#f0f6ff', bgDark: '#1e3a8a', borderLight: '#bfdbfe', borderDark: '#1d4ed8', icon: FileText, label: 'Document' },
  'Claim':          { color: '#0f766e', bgLight: '#f0fdfa', bgDark: '#134e4a', borderLight: '#5eead4', borderDark: '#0d9488', icon: MessageSquare, label: 'Claim' },
};

const fallback: EntityTypeConfig = {
  color: '#94a3b8', bgLight: '#f1f5f9', bgDark: '#334155', borderLight: '#e2e8f0', borderDark: '#64748b',
  icon: FileText, label: 'Unknown',
};

export function getEntityTypeConfig(type: string): EntityTypeConfig {
  return configs[type] ?? fallback;
}

export function getAllEntityTypeConfigs(): { type: string; config: EntityTypeConfig }[] {
  return Object.entries(configs).map(([type, config]) => ({ type, config }));
}
