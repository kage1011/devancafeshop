import React from 'react';
import type { ThemeKey } from '../types';

/** Crisp SVG Vietnamese Flag (Cờ đỏ sao vàng) */
export const VietnamFlagSvg: React.FC<{ className?: string }> = ({ className = 'w-8 h-5' }) => (
  <svg
    viewBox="0 0 30 20"
    className={`${className} rounded-[3px] shadow-sm`}
    aria-hidden="true"
  >
    <rect width="30" height="20" fill="#DA251D" />
    <polygon
      points="15,4 16.76,9.42 22.46,9.42 17.85,12.77 19.61,18.19 15,14.84 10.39,18.19 12.15,12.77 7.54,9.42 13.24,9.42"
      fill="#FFFF00"
    />
  </svg>
);

/** Crisp SVG Pine Tree (Thông Noel) */
export const PineTreeSvg: React.FC<{ className?: string }> = ({ className = 'w-14 h-20' }) => (
  <svg viewBox="0 0 64 88" className={className} aria-hidden="true">
    {/* Star */}
    <polygon
      points="32,2 34.4,7.4 40.2,8 35.8,11.9 37,17.6 32,14.6 27,17.6 28.2,11.9 23.8,8 29.6,7.4"
      fill="#FBBF24"
    />
    {/* Tree layers */}
    <polygon points="32,14 16,36 48,36" fill="#0F766E" />
    <polygon points="32,26 12,52 52,52" fill="#0D9488" />
    <polygon points="32,38 8,70 56,70" fill="#115E59" />
    {/* Ornaments */}
    <circle cx="26" cy="32" r="2.2" fill="#F87171" />
    <circle cx="38" cy="44" r="2.4" fill="#FBBF24" />
    <circle cx="22" cy="58" r="2.5" fill="#F87171" />
    <circle cx="40" cy="62" r="2.2" fill="#FDE047" />
    {/* Trunk */}
    <rect x="27" y="70" width="10" height="14" rx="2" fill="#78350F" />
  </svg>
);

const SNOWFLAKES = [
  { left: '4%', size: 10, delay: '0s', duration: '9s' },
  { left: '11%', size: 14, delay: '2s', duration: '12s' },
  { left: '19%', size: 8, delay: '4.5s', duration: '10s' },
  { left: '27%', size: 12, delay: '1.2s', duration: '11s' },
  { left: '35%', size: 9, delay: '3.4s', duration: '9.5s' },
  { left: '44%', size: 15, delay: '0.7s', duration: '13s' },
  { left: '53%', size: 10, delay: '5s', duration: '10.5s' },
  { left: '62%', size: 13, delay: '2.5s', duration: '11.5s' },
  { left: '71%', size: 8, delay: '1.8s', duration: '9s' },
  { left: '79%', size: 14, delay: '4s', duration: '12.5s' },
  { left: '87%', size: 10, delay: '0.3s', duration: '10s' },
  { left: '94%', size: 12, delay: '3s', duration: '11s' },
];

const PETALS = [
  { left: '8%', size: 10, delay: '0s', duration: '11s', color: '#FBBF24' },
  { left: '22%', size: 9, delay: '2.5s', duration: '13s', color: '#FB7185' },
  { left: '38%', size: 11, delay: '1s', duration: '10s', color: '#FBBF24' },
  { left: '56%', size: 9, delay: '4s', duration: '12s', color: '#FB7185' },
  { left: '74%', size: 10, delay: '1.8s', duration: '11.5s', color: '#FBBF24' },
  { left: '90%', size: 9, delay: '3.2s', duration: '12.5s', color: '#FB7185' },
];

export const ThemeDecorations: React.FC<{ themeKey: ThemeKey }> = ({ themeKey }) => {
  if (themeKey === 'noel') {
    return (
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-40 no-print" aria-hidden="true">
        {/* Falling Snowflakes */}
        {SNOWFLAKES.map((f, i) => (
          <svg
            key={i}
            viewBox="0 0 24 24"
            style={{
              left: f.left,
              width: f.size,
              height: f.size,
              animationDelay: f.delay,
              animationDuration: f.duration,
            }}
            className="absolute -top-6 text-sky-400/70 animate-snowfall drop-shadow-sm"
            fill="currentColor"
          >
            <circle cx="12" cy="12" r="7" />
          </svg>
        ))}

        {/* Bottom Corner Christmas Trees */}
        <div className="hidden lg:flex items-end gap-1 absolute bottom-0 left-3 opacity-85">
          <PineTreeSvg className="w-16 h-22" />
          <PineTreeSvg className="w-11 h-16 -ml-4" />
        </div>
        <div className="hidden lg:flex items-end gap-1 absolute bottom-0 right-3 opacity-85">
          <PineTreeSvg className="w-12 h-16 -mr-4" />
          <PineTreeSvg className="w-16 h-22" />
        </div>
      </div>
    );
  }

  if (themeKey === 'quockhanh') {
    return (
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 no-print" aria-hidden="true">
        {/* Subtle crimson backdrop glow */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[320px] rounded-full bg-red-500/10 blur-3xl" />
        {/* Waving Corner Flags on wide screens */}
        <div className="hidden xl:block fixed bottom-5 left-5 opacity-90">
          <VietnamFlagSvg className="w-14 h-9 animate-flag-wave" />
        </div>
        <div className="hidden xl:block fixed bottom-5 right-5 opacity-90">
          <VietnamFlagSvg className="w-14 h-9 animate-flag-wave" />
        </div>
      </div>
    );
  }

  if (themeKey === 'tet') {
    return (
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-40 no-print" aria-hidden="true">
        {PETALS.map((p, i) => (
          <svg
            key={i}
            viewBox="0 0 20 20"
            style={{
              left: p.left,
              width: p.size,
              height: p.size,
              animationDelay: p.delay,
              animationDuration: p.duration,
              color: p.color,
            }}
            className="absolute -top-6 opacity-75 animate-snowfall"
            fill="currentColor"
          >
            <path d="M10 2C12 5 15 6 18 10C15 12 12 15 10 18C8 15 5 12 2 10C5 6 8 5 10 2Z" />
          </svg>
        ))}
      </div>
    );
  }

  return null;
};

/** Small inline theme badge rendered in Header & Login */
export const HeaderThemeMotif: React.FC<{ themeKey: ThemeKey }> = ({ themeKey }) => {
  if (themeKey === 'noel') {
    return (
      <span className="inline-flex items-center gap-1.5 ml-1" aria-hidden="true">
        <PineTreeSvg className="w-5 h-6" />
      </span>
    );
  }
  if (themeKey === 'quockhanh') {
    return (
      <span className="inline-flex items-center gap-1.5 ml-1" aria-hidden="true">
        <VietnamFlagSvg className="w-7 h-5 animate-flag-wave" />
      </span>
    );
  }
  return null;
};
