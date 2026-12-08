import React, { useState } from 'react';
import { Calendar, ImagePlus, Megaphone, Pencil, Plus, Trash2, X } from 'lucide-react';
import { api } from '../../api';
import { getErrorMessage, toLocalInput } from '../../helper/Helper';
import type { ThemeConfig } from '../../themes';
import type { Banner } from '../../types';
import { cardClass, FeedbackBanner, inputClass, labelClass, type FeedbackState } from './AdminUI';

interface BannersProps {
  banners: Banner[];
  theme: ThemeConfig;
  onReload: () => Promise<void>;
}

const BANNER_GRADIENTS = [
  { label: 'Cam Rực Rỡ', value: 'linear-gradient(135deg, #FF6B35 0%, #F7931E 100%)' },
  { label: 'Xanh Ngọc Tươi', value: 'linear-gradient(135deg, #10B981 0%, #059669 100%)' },
  { label: 'Đỏ Vàng Lễ Hội', value: 'linear-gradient(135deg, #E11D48 0%, #F59E0B 100%)' },
  { label: 'Tím Hồng Hiện Đại', value: 'linear-gradient(135deg, #6366F1 0%, #EC4899 100%)' },
];

const emptyBannerForm = () => ({
  title: '',
  subtitle: '',
  badgeText: 'ƯU ĐÃI',
  bgColor: BANNER_GRADIENTS[0].value,
  imageUrl: '',
  startDate: toLocalInput(new Date().toISOString()),
  endDate: toLocalInput(new Date(Date.now() + 7 * 86400000).toISOString()),
  isActive: true,
  sortOrder: 1,
});

export const Banners: React.FC<BannersProps> = ({ banners, theme, onReload }) => {
  const [editBanId, setEditBanId] = useState<number | null>(null);
  const [banForm, setBanForm] = useState(emptyBannerForm);
  const [saving, setSaving] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const resetForm = () => {
    setEditBanId(null);
    setBanForm(emptyBannerForm());
  };

  const handleBannerImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    setFeedback(null);
    try {
      const { url } = await api.uploadImage(file);
      setBanForm((prev) => ({ ...prev, imageUrl: url }));
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err, 'Không thể tải ảnh banner.') });
    } finally {
      setUploadingImg(false);
      e.target.value = '';
    }
  };

  const saveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const payload = {
        ...banForm,
        imageUrl: banForm.imageUrl.trim() || null,
      };
      if (editBanId) {
        await api.updateBanner(editBanId, payload);
        setFeedback({ type: 'success', text: `Đã cập nhật banner "${banForm.title}".` });
      } else {
        await api.createBanner(payload);
        setFeedback({ type: 'success', text: `Đã tạo banner "${banForm.title}".` });
      }
      resetForm();
      await onReload();
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err, 'Không thể lưu banner.') });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (b: Banner) => {
    if (!window.confirm(`Xóa banner "${b.title}"?`)) return;
    setFeedback(null);
    try {
      await api.deleteBanner(b.id);
      if (editBanId === b.id) resetForm();
      setFeedback({ type: 'success', text: `Đã xóa banner "${b.title}".` });
      await onReload();
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err, 'Không thể xóa banner.') });
    }
  };

  return (
    <div className="space-y-4">
      <FeedbackBanner feedback={feedback} onDismiss={() => setFeedback(null)} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form onSubmit={saveBanner} className={`lg:col-span-5 ${cardClass} space-y-3 h-fit`}>
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-slate-800 flex items-center gap-2">
              <Megaphone className={`w-4 h-4 ${theme.accentText}`} />
              {editBanId ? 'Sửa Banner' : 'Tạo Banner mới'}
            </h3>
            {editBanId && (
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                Đang sửa
              </span>
            )}
          </div>

          <div>
            <label htmlFor="ban-title" className={labelClass}>Tiêu đề banner</label>
            <input
              id="ban-title"
              required
              placeholder="VD: Mua 2 tặng 1 Trà Đào..."
              value={banForm.title}
              onChange={(e) => setBanForm({ ...banForm, title: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="ban-sub" className={labelClass}>Mô tả chi tiết</label>
            <input
              id="ban-sub"
              placeholder="Áp dụng cho đơn tại quầy..."
              value={banForm.subtitle}
              onChange={(e) => setBanForm({ ...banForm, subtitle: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="ban-badge" className={labelClass}>Nhãn nổi bật</label>
              <input
                id="ban-badge"
                placeholder="VD: HOT DEAL"
                value={banForm.badgeText}
                onChange={(e) => setBanForm({ ...banForm, badgeText: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="ban-bg" className={labelClass}>Màu nền</label>
              <select
                id="ban-bg"
                value={banForm.bgColor}
                onChange={(e) => setBanForm({ ...banForm, bgColor: e.target.value })}
                className={inputClass}
              >
                {BANNER_GRADIENTS.map((g) => (
                  <option key={g.value} value={g.value}>{g.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="ban-start" className={labelClass}>Hiển thị từ</label>
              <input
                id="ban-start"
                type="datetime-local"
                required
                value={banForm.startDate}
                onChange={(e) => setBanForm({ ...banForm, startDate: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="ban-end" className={labelClass}>Hiển thị đến</label>
              <input
                id="ban-end"
                type="datetime-local"
                required
                value={banForm.endDate}
                onChange={(e) => setBanForm({ ...banForm, endDate: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          {/* Banner Image Upload */}
          <div>
            <span className={labelClass}>Ảnh nền banner (tùy chọn)</span>
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer transition shrink-0">
                <ImagePlus className="w-3.5 h-3.5" />
                {uploadingImg ? 'Đang tải...' : 'Upload ảnh'}
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingImg}
                  onChange={handleBannerImageUpload}
                  className="sr-only"
                />
              </label>
              <input
                type="text"
                placeholder="Hoặc dán URL ảnh..."
                value={banForm.imageUrl}
                onChange={(e) => setBanForm({ ...banForm, imageUrl: e.target.value })}
                className={inputClass}
              />
              {banForm.imageUrl && (
                <button
                  type="button"
                  aria-label="Xóa ảnh banner"
                  onClick={() => setBanForm({ ...banForm, imageUrl: '' })}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-rose-100 text-slate-600 hover:text-rose-600 cursor-pointer transition shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Live Preview */}
          <div className="pt-1">
            <div className="text-[11px] font-bold uppercase tracking-wide text-slate-400 mb-1.5">
              Xem trước
            </div>
            <div
              style={{ background: banForm.bgColor }}
              className="rounded-xl overflow-hidden relative text-white shadow-sm min-h-[84px] flex items-center"
            >
              {banForm.imageUrl && (
                <>
                  <img
                    src={banForm.imageUrl}
                    alt="Xem trước banner"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/45 to-black/15" />
                </>
              )}
              <div className="relative z-10 p-3.5">
                <div className="text-[11px] font-bold uppercase opacity-90">
                  {banForm.badgeText || 'ƯU ĐÃI'}
                </div>
                <div className="font-extrabold">{banForm.title || 'Tiêu đề banner sẽ hiện ở đây'}</div>
                {banForm.subtitle && <div className="text-xs opacity-90 mt-0.5">{banForm.subtitle}</div>}
              </div>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={banForm.isActive}
              onChange={(e) => setBanForm({ ...banForm, isActive: e.target.checked })}
              className="rounded border-slate-300"
            />
            Kích hoạt hiển thị
          </label>

          <div className="flex gap-2 pt-1">
            {editBanId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer transition"
              >
                Hủy
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className={`flex-1 py-2.5 rounded-xl text-white font-bold text-sm cursor-pointer transition disabled:opacity-60 flex items-center justify-center gap-1.5 ${theme.accentBg} ${theme.accentHover}`}
            >
              {!editBanId && <Plus className="w-4 h-4" />}
              {saving ? 'Đang lưu...' : editBanId ? 'Cập nhật Banner' : 'Thêm Banner'}
            </button>
          </div>
        </form>

        <div className="lg:col-span-7 space-y-3">
          {banners.length === 0 ? (
            <div className={`${cardClass} py-12 text-center text-sm text-slate-400`}>
              Chưa có banner quảng cáo nào.
            </div>
          ) : (
            banners.map((b) => (
              <div
                key={b.id}
                className={`${cardClass} !p-4 space-y-2.5 ${editBanId === b.id ? 'ring-2 ring-amber-400' : ''}`}
              >
                <div
                  style={{ background: b.bgColor || '#FF6B35' }}
                  className="rounded-xl overflow-hidden relative text-white min-h-[84px] flex items-center"
                >
                  {b.imageUrl && (
                    <>
                      <img
                        src={b.imageUrl}
                        alt={b.title}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/45 to-black/15" />
                    </>
                  )}
                  <div className="relative z-10 p-3.5">
                    <div className="text-[11px] font-bold uppercase opacity-90">{b.badgeText}</div>
                    <div className="font-extrabold">{b.title}</div>
                    {b.subtitle && <div className="text-xs opacity-90 mt-0.5">{b.subtitle}</div>}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    {new Date(b.startDate).toLocaleString('vi-VN')} →{' '}
                    {new Date(b.endDate).toLocaleString('vi-VN')}
                    <span
                      className={`ml-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        b.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-600'
                      }`}
                    >
                      {b.isActive ? 'Đang bật' : 'Đang tắt'}
                    </span>
                  </span>

                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      aria-label={`Sửa banner ${b.title}`}
                      onClick={() => {
                        setEditBanId(b.id);
                        setBanForm({
                          title: b.title,
                          subtitle: b.subtitle || '',
                          badgeText: b.badgeText || '',
                          bgColor: b.bgColor || BANNER_GRADIENTS[0].value,
                          imageUrl: b.imageUrl || '',
                          startDate: toLocalInput(b.startDate),
                          endDate: toLocalInput(b.endDate),
                          isActive: b.isActive,
                          sortOrder: b.sortOrder,
                        });
                      }}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-orange-100 text-slate-700 hover:text-orange-700 cursor-pointer transition"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Xóa banner ${b.title}`}
                      onClick={() => handleDelete(b)}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-100 text-rose-600 cursor-pointer transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
