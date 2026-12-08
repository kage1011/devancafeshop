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
    label: 'Mộc Mạc (Giản dị)',
    emoji: '☕',
    greeting: 'Quán nhỏ bình yên — Hương vị cà phê nguyên bản',
    pageBg: 'bg-[#F7F3EC]',
    headerBg: 'bg-gradient-to-r from-[#4A3222] via-[#5C3D28] to-[#3E281B]',
    headerText: 'text-[#FDF8F2]',
    accentBg: 'bg-[#8B5A2B]',
    accentHover: 'hover:bg-[#734820]',
    accentText: 'text-[#8B5A2B]',
    accentLight: 'bg-[#F5EDE2]',
    accentBorder: 'border-[#D9C3A9]',
    badgeBg: 'bg-[#EFE3D2] text-[#5C3D28]',
    decorIcons: ['☕', '🌿', '🫘'],
  },
  tet: {
    key: 'tet',
    label: 'Tết Nguyên Đán',
    emoji: '🧧',
    greeting: 'Chúc Mừng Năm Mới — An Khang Thịnh Vượng!',
    pageBg: 'bg-gradient-to-br from-[#FFF8EE] via-[#FEF1E1] to-[#FFF5F0]',
    headerBg: 'bg-gradient-to-r from-red-700 via-rose-600 to-amber-600',
    headerText: 'text-amber-50',
    accentBg: 'bg-red-600',
    accentHover: 'hover:bg-red-700',
    accentText: 'text-red-700',
    accentLight: 'bg-red-50',
    accentBorder: 'border-red-200',
    badgeBg: 'bg-amber-100 text-red-800',
    decorIcons: ['🌸', '🧧', '🏮', '🌼'],
  },
  noel: {
    key: 'noel',
    label: 'Giáng Sinh (Noel)',
    emoji: '🎄',
    greeting: 'Merry Christmas — Giáng Sinh An Lành!',
    pageBg: 'bg-gradient-to-b from-[#EEF5F3] via-[#F4F8F7] to-[#FAF5F5]',
    headerBg: 'bg-gradient-to-r from-[#134E4A] via-[#0F766E] to-[#991B1B]',
    headerText: 'text-white',
    accentBg: 'bg-[#0F766E]',
    accentHover: 'hover:bg-[#115E59]',
    accentText: 'text-[#0F766E]',
    accentLight: 'bg-emerald-50',
    accentBorder: 'border-emerald-200',
    badgeBg: 'bg-rose-100 text-rose-800',
    decorIcons: ['🎄', '❄️', '⭐', '⛄'],
  },
  quockhanh: {
    key: 'quockhanh',
    label: 'Quốc Khánh 2/9',
    emoji: '🇻🇳',
    greeting: 'Chào Mừng Ngày Quốc Khánh 2/9 — Tự Hào Việt Nam!',
    pageBg: 'bg-gradient-to-b from-[#FDECEC] via-[#FFF3F3] to-[#FFF9EB]',
    headerBg: 'bg-gradient-to-r from-[#B91C1C] via-[#DC2626] to-[#991B1B]',
    headerText: 'text-amber-50',
    accentBg: 'bg-[#DC2626]',
    accentHover: 'hover:bg-[#B91C1C]',
    accentText: 'text-[#B91C1C]',
    accentLight: 'bg-red-50',
    accentBorder: 'border-red-300',
    badgeBg: 'bg-amber-200 text-red-900',
    decorIcons: ['🇻🇳', '⭐', '🌺'],
  },
};

export function formatVnd(amount: number): string {
  return new Intl.NumberFormat('vi-VN').format(Math.round(amount)) + 'đ';
}
