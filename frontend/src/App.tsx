import { useEffect, useState } from 'react';
import { Coffee, LogOut, ShieldCheck, ShoppingBag, Store } from 'lucide-react';
import { api } from './api';
import { THEMES } from './themes';
import type { ThemeKey, User } from './types';
import { LoginView } from './components/LoginView';
import { PosView } from './components/PosView';
import { AdminView } from './components/AdminView';

export function App() {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('devancafe_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [themeKey, setThemeKey] = useState<ThemeKey>('default');
  const [mode, setMode] = useState<'pos' | 'admin'>('pos');

  useEffect(() => {
    api.getTheme().then((res) => {
      if (res.theme && THEMES[res.theme]) setThemeKey(res.theme);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (user?.role === 'Admin') setMode('admin');
    else setMode('pos');
  }, [user]);

  const handleLogin = (u: User) => {
    setUser(u);
    localStorage.setItem('devancafe_user', JSON.stringify(u));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('devancafe_user');
  };

  const theme = THEMES[themeKey] || THEMES.default;

  if (!user) {
    return <LoginView theme={theme} onLogin={handleLogin} />;
  }

  return (
    <div className={`min-h-screen ${theme.pageBg} transition-colors duration-300`}>
      {/* Top Navbar */}
      <header className={`${theme.headerBg} ${theme.headerText} shadow-md no-print`}>
        <div className="max-w-[1440px] mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
              <Coffee className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-lg leading-none">Devan Cafe Shop</h1>
                <span className="text-base">{theme.decorIcons.slice(0, 2).join(' ')}</span>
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

      {/* Main Content */}
      <main>
        {mode === 'pos' ? (
          <PosView user={user} theme={theme} onThemeSync={(t) => THEMES[t as ThemeKey] && setThemeKey(t)} />
        ) : (
          <AdminView theme={theme} onThemeChange={setThemeKey} />
        )}
      </main>
    </div>
  );
}

export default App;
