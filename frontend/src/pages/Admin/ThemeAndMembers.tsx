import React, { useMemo, useState } from 'react';
import { Award, Check, Palette, Plus, Search } from 'lucide-react';
import { api } from '../../api';
import { getErrorMessage } from '../../helper/Helper';
import { THEMES, type ThemeConfig } from '../../themes';
import type { Member, ThemeKey } from '../../types';
import { cardClass, FeedbackBanner, inputClass, labelClass, type FeedbackState } from './AdminUI';

interface ThemeAndMembersProps {
  theme: ThemeConfig;
  onThemeChange: (t: ThemeKey) => void;
  members: Member[];
  onReload: () => Promise<void>;
}

const emptyMemberForm = () => ({
  phone: '',
  fullName: '',
  tierName: 'Thân thiết',
  discountPercent: 5,
});

export const ThemeAndMembers: React.FC<ThemeAndMembersProps> = ({
  theme,
  onThemeChange,
  members,
  onReload,
}) => {
  const [memForm, setMemForm] = useState(emptyMemberForm);
  const [savingMember, setSavingMember] = useState(false);
  const [savingThemeKey, setSavingThemeKey] = useState<ThemeKey | null>(null);
  const [memberSearch, setMemberSearch] = useState('');
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const handleSelectTheme = async (key: ThemeKey) => {
    setSavingThemeKey(key);
    setFeedback(null);
    try {
      await api.setTheme(key);
      onThemeChange(key);
      setFeedback({ type: 'success', text: `Đã đổi giao diện sang "${THEMES[key].label}".` });
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err, 'Không thể lưu giao diện.') });
    } finally {
      setSavingThemeKey(null);
    }
  };

  const saveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingMember(true);
    setFeedback(null);
    try {
      await api.createMember({
        ...memForm,
        discountPercent: Number(memForm.discountPercent) || 0,
      });
      setFeedback({ type: 'success', text: `Đã thêm thành viên "${memForm.fullName}".` });
      setMemForm(emptyMemberForm());
      await onReload();
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err, 'Không thể thêm thành viên.') });
    } finally {
      setSavingMember(false);
    }
  };

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (m) =>
        m.fullName.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q) ||
        m.tierName.toLowerCase().includes(q),
    );
  }, [members, memberSearch]);

  return (
    <div className="space-y-4">
      <FeedbackBanner feedback={feedback} onDismiss={() => setFeedback(null)} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Theme Picker */}
        <div className={`lg:col-span-6 ${cardClass} space-y-4 h-fit`}>
          <div>
            <h3 className="font-extrabold text-slate-800 flex items-center gap-2">
              <Palette className={`w-4 h-4 ${theme.accentText}`} />
              Tùy chỉnh Theme giao diện theo dịp lễ
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Thay đổi giao diện cho toàn bộ hệ thống (POS & Quản lý), lưu trực tiếp vào cơ sở dữ liệu.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(Object.keys(THEMES) as ThemeKey[]).map((key) => {
              const t = THEMES[key];
              const active = theme.key === key;
              const isSaving = savingThemeKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  disabled={savingThemeKey !== null}
                  onClick={() => handleSelectTheme(key)}
                  className={`p-4 rounded-2xl border-2 text-left transition cursor-pointer relative focus:outline-none focus:ring-2 focus:ring-slate-900/15 disabled:opacity-70 ${
                    active
                      ? `${t.accentBorder} shadow-md ${t.accentLight}`
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  {active && (
                    <span
                      className={`absolute top-3 right-3 w-6 h-6 rounded-full ${t.accentBg} text-white flex items-center justify-center shadow-sm`}
                    >
                      <Check className="w-4 h-4" />
                    </span>
                  )}
                  <div className={`h-10 rounded-xl ${t.headerBg} mb-2.5 flex items-center px-3 text-lg`}>
                    {t.emoji}
                  </div>
                  <div className="font-extrabold text-slate-800 text-sm">
                    {t.label} {isSaving ? '...' : ''}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">{t.greeting}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Members */}
        <div className={`lg:col-span-6 ${cardClass} space-y-4`}>
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-slate-800 flex items-center gap-2">
              <Award className={`w-4 h-4 ${theme.accentText}`} />
              Quản lý Khách hàng Thành viên
            </h3>
            <span className="text-xs font-semibold text-slate-400">{members.length} thành viên</span>
          </div>

          <form onSubmit={saveMember} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="mem-phone" className={labelClass}>Số điện thoại</label>
              <input
                id="mem-phone"
                required
                placeholder="09xx xxx xxx"
                value={memForm.phone}
                onChange={(e) => setMemForm({ ...memForm, phone: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="mem-name" className={labelClass}>Họ tên khách</label>
              <input
                id="mem-name"
                required
                placeholder="Nguyễn Văn B..."
                value={memForm.fullName}
                onChange={(e) => setMemForm({ ...memForm, fullName: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="mem-tier" className={labelClass}>Hạng thành viên</label>
              <input
                id="mem-tier"
                placeholder="VD: Thân thiết, VIP"
                value={memForm.tierName}
                onChange={(e) => setMemForm({ ...memForm, tierName: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="flex gap-2 items-end">
              <div className="w-24 shrink-0">
                <label htmlFor="mem-discount" className={labelClass}>% Giảm</label>
                <input
                  id="mem-discount"
                  type="number"
                  min={0}
                  max={100}
                  value={memForm.discountPercent}
                  onChange={(e) =>
                    setMemForm({ ...memForm, discountPercent: Number(e.target.value) })
                  }
                  className={inputClass}
                />
              </div>
              <button
                type="submit"
                disabled={savingMember}
                className={`flex-1 py-2 px-3 rounded-xl text-white font-bold text-sm cursor-pointer transition disabled:opacity-60 flex items-center justify-center gap-1 ${theme.accentBg} ${theme.accentHover}`}
              >
                <Plus className="w-4 h-4" />
                {savingMember ? 'Đang thêm...' : 'Thêm'}
              </button>
            </div>
          </form>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              placeholder="Tìm thành viên theo SĐT hoặc tên..."
              value={memberSearch}
              onChange={(e) => setMemberSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
          </div>

          {filteredMembers.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-400">
              {members.length === 0 ? 'Chưa có thành viên nào.' : 'Không tìm thấy thành viên phù hợp.'}
            </div>
          ) : (
            <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto pr-1">
              {filteredMembers.map((m) => (
                <div key={m.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                  <div className="min-w-0">
                    <span className="font-bold text-slate-800">{m.fullName}</span>
                    <span className="mx-1.5 text-slate-300">•</span>
                    <span className="font-mono text-xs text-slate-600">{m.phone}</span>
                  </div>
                  <div className="text-xs shrink-0 flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold">
                      {m.tierName} (-{m.discountPercent}%)
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold tabular-nums">
                      {m.points} điểm
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
