export const Colors = {
  background: '#0f172a',
  surface: '#1e293b',
  surfaceAlt: '#334155',
  border: '#475569',
  text: '#f8fafc',
  textMuted: '#94a3b8',
  primary: '#3b82f6',
  primaryPressed: '#2563eb',
  accent: '#10b981',
  danger: '#ef4444',
  disabled: '#64748b',
} as const;

export type ColorKey = keyof typeof Colors;
