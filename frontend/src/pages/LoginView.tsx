import React, { useState } from 'react';
import { Coffee, Lock, User as UserIcon, Sparkles } from 'lucide-react';
import { api } from '../api';
import type { ThemeConfig } from '../themes';
import type { User } from '../types';
import { PineTreeSvg, ThemeDecorations, VietnamFlagSvg } from '../components/ThemeDecorations';

interface LoginViewProps {
  theme: ThemeConfig;
  onLogin: (user: User) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ theme, onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await api.login(username, password);
      onLogin(user);
    } catch {
      setError('Tên đăng nhập hoặc mật khẩu không đúng (hoặc tài khoản đã bị khóa).');
    } finally {
      setLoading(false);
    }
  };

  const quickFill = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
    setError('');
  };

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 relative ${theme.pageBg}`}>
      <ThemeDecorations themeKey={theme.key} />
      <div className="w-full max-w-md bg-white/95 backdrop-blur rounded-3xl shadow-xl border border-stone-200/70 overflow-hidden relative z-10">
        <div className={`${theme.headerBg} ${theme.headerText} p-7 text-center relative overflow-hidden`}>
          <div className="flex justify-center items-center gap-3 mb-3">
            {theme.key === 'noel' && <PineTreeSvg className="w-10 h-14 animate-float-slow" />}
            {theme.key === 'quockhanh' && <VietnamFlagSvg className="w-12 h-8 animate-flag-wave" />}
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/20 backdrop-blur border border-white/20">
              <Coffee className="w-8 h-8" />
            </div>
            {theme.key === 'noel' && <PineTreeSvg className="w-10 h-14 animate-float-slow" />}
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">Devan Cafe</h1>
          <p className="text-sm opacity-90 mt-1">{theme.greeting}</p>
        </div>

        <form onSubmit={handleSubmit} className="p-7 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Tài khoản đăng nhập
            </label>
            <div className="relative">
              <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Nhập tên đăng nhập..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-400 bg-slate-50/60"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Mật khẩu
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-400 bg-slate-50/60"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-xl font-bold text-white shadow-md transition ${theme.accentBg} ${theme.accentHover} disabled:opacity-60 cursor-pointer`}
          >
            {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>

          <div className="pt-4 border-t border-slate-100">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Tài khoản dùng thử nhanh:
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <button
                type="button"
                onClick={() => quickFill('nv_q1', '123456')}
                className="p-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-left cursor-pointer transition"
              >
                <div className="font-bold">NV Quận 1</div>
                <div className="text-[11px] opacity-75">nv_q1 / 123456</div>
              </button>
              <button
                type="button"
                onClick={() => quickFill('nv_q3', '123456')}
                className="p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 text-left cursor-pointer transition"
              >
                <div className="font-bold">NV Quận 3</div>
                <div className="text-[11px] opacity-75">nv_q3 / 123456</div>
              </button>
              <button
                type="button"
                onClick={() => quickFill('admin', 'admin123')}
                className="p-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 text-left cursor-pointer transition"
              >
                <div className="font-bold">Chủ Tiệm</div>
                <div className="text-[11px] opacity-75">admin / admin123</div>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
