import { useEffect, useState } from 'react';
import { api } from './api';
import { THEMES } from './themes';
import type { ThemeKey, User } from './types';
import { LoginView } from './pages/LoginView';
import { PosView } from './pages/PosView';
import { AdminView } from './pages/AdminView';
import { Header } from './components/Header';
import { ThemeDecorations } from './components/ThemeDecorations';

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
    }).catch(() => { });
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
    <div className={`min-h-screen ${theme.pageBg} transition-colors duration-300 relative`}>
      <ThemeDecorations themeKey={theme.key} />
      {/* Top Navbar */}
      <Header theme={theme} mode={mode} user={user} setMode={setMode} handleLogout={handleLogout} />
      {/* Main Content */}
      <main className="relative z-10">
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
