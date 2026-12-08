import { Coffee, LogOut, ShieldCheck, ShoppingBag, Store } from 'lucide-react';
import type { User} from '../types';
import type { ThemeConfig } from '../themes';
import { HeaderThemeMotif } from './ThemeDecorations';

interface HeaderProps {
  theme: ThemeConfig;
  mode: 'pos' | 'admin';
  user : User;
  setMode: (t: 'pos' | 'admin') => void;
  handleLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({ theme, mode, user, setMode, handleLogout }) => {
  return (
    <div className="relative z-20">
      {/* Top Navbar */}
      <header className={`${theme.headerBg} ${theme.headerText} shadow-sm no-print`}>
        <div className="max-w-[1440px] mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center border border-white/15">
              <Coffee className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="font-extrabold text-lg leading-none tracking-tight">Devan Cafe</h1>
                <HeaderThemeMotif themeKey={theme.key} />
              </div>
              <p className="text-xs opacity-90 mt-0.5">{theme.greeting}</p>
            </div>
          </div>

          {/* Mode Switcher */}
          <div className="flex items-center gap-2 bg-black/15 p-1 rounded-xl">
            <button
              onClick={() => setMode('pos')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                mode === 'pos' ? 'bg-white text-slate-900 shadow-sm' : 'text-white/90 hover:bg-white/10'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Bán hàng (POS)
            </button>
            {user.role === 'Admin' && (
              <button
                onClick={() => setMode('admin')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                  mode === 'admin' ? 'bg-white text-slate-900 shadow-sm' : 'text-white/90 hover:bg-white/10'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Quản lý cửa hàng
              </button>
            )}
          </div>

          {/* User Info & Logout */}
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-bold leading-tight">{user.fullName}</div>
              <div className="text-[11px] opacity-90 flex items-center justify-end gap-1">
                <Store className="w-3 h-3" />
                {user.storeName || 'Toàn hệ thống'}
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="px-3 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition"
              title="Đăng xuất"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline">Đăng xuất</span>
            </button>
          </div>
        </div>
      </header>
    </div>
  );
}