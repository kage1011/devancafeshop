import type { ThemeKey } from './types';

export interface ThemeConfig {
  key: ThemeKey;
  label: string;
  emoji: string;
  greeting: string;
  pageBg: string;
  headerBg: string;
  headerText: string;
  accentBg: string;
  accentHover: string;
  accentText: string;
  accentLight: string;
  accentBorder: string;
  badgeBg: string;
  decorIcons: string[];
}

export const THEMES: Record<ThemeKey, ThemeConfig> = {
  default: {
    key: 'default',
    label: 'Tươi Sáng (Mặc định)',
    emoji: '☀️',
    greeting: 'Chúc một ngày bán hàng rực rỡ!',
    pageBg: 'bg-gradient-to-br from-amber-50 via-orange-50/40 to-emerald-50/50',
    headerBg: 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600',
    headerText: 'text-white',
    accentBg: 'bg-orange-500',
    accentHover: 'hover:bg-orange-600',
    accentText: 'text-orange-600',
    accentLight: 'bg-orange-50',
    accentBorder: 'border-orange-200',
    badgeBg: 'bg-amber-100 text-amber-800',
    decorIcons: ['☕', '🧋', '🍊'],
  },
  tet: {
    key: 'tet',
    label: 'Tết Nguyên Đán',
    emoji: '🧧',
    greeting: 'Chúc Mừng Năm Mới — An Khang Thịnh Vượng!',
    pageBg: 'bg-gradient-to-br from-red-50 via-amber-50 to-yellow-50',
    headerBg: 'bg-gradient-to-r from-red-600 via-rose-600 to-amber-500',
    headerText: 'text-yellow-50',
    accentBg: 'bg-red-600',
    accentHover: 'hover:bg-red-700',
    accentText: 'text-red-600',
    accentLight: 'bg-red-50',
    accentBorder: 'border-red-200',
    badgeBg: 'bg-yellow-100 text-red-700',
    decorIcons: ['🌸', '🧧', '🏮', '🌼'],
  },
  noel: {
    key: 'noel',
    label: 'Giáng Sinh (Noel)',
    emoji: '🎄',
    greeting: 'Merry Christmas — Giáng Sinh An Lành!',
    pageBg: 'bg-gradient-to-br from-emerald-50 via-sky-50 to-red-50/40',
    headerBg: 'bg-gradient-to-r from-emerald-700 via-teal-600 to-red-600',
    headerText: 'text-white',
    accentBg: 'bg-emerald-600',
    accentHover: 'hover:bg-emerald-700',
    accentText: 'text-emerald-700',
    accentLight: 'bg-emerald-50',
    accentBorder: 'border-emerald-200',
    badgeBg: 'bg-red-100 text-red-700',
    decorIcons: ['🎄', '❄️', '🎅', '⛄'],
  },
  quockhanh: {
    key: 'quockhanh',
    label: 'Quốc Khánh 2/9',
    emoji: '🇻🇳',
    greeting: 'Chào Mừng Ngày Quốc Khánh 2/9!',
    pageBg: 'bg-gradient-to-br from-rose-50 via-amber-50/60 to-yellow-50',
    headerBg: 'bg-gradient-to-r from-red-700 via-red-600 to-yellow-500',
    headerText: 'text-yellow-50',
    accentBg: 'bg-red-600',
    accentHover: 'hover:bg-red-700',
    accentText: 'text-red-700',
    accentLight: 'bg-rose-50',
    accentBorder: 'border-rose-200',
    badgeBg: 'bg-yellow-200 text-red-800',
    decorIcons: ['🇻🇳', '⭐', '🎉'],
  },
};

export function formatVnd(amount: number): string {
  return new Intl.NumberFormat('vi-VN').format(Math.round(amount)) + 'đ';
}
