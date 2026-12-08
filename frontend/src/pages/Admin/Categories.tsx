import React, { useState } from 'react';
import { FolderKanban, Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '../../api';
import { getErrorMessage } from '../../helper/Helper';
import type { ThemeConfig } from '../../themes';
import type { Category } from '../../types';
import { cardClass, FeedbackBanner, inputClass, labelClass, type FeedbackState } from './AdminUI';

interface CategoriesProps {
  categories: Category[];
  theme: ThemeConfig;
  onReload: () => Promise<void>;
}

const emptyCategoryForm = () => ({
  name: '',
  description: '',
  sortOrder: 1,
  isActive: true,
});

export const Categories: React.FC<CategoriesProps> = ({ categories, theme, onReload }) => {
  const [editCatId, setEditCatId] = useState<number | null>(null);
  const [catForm, setCatForm] = useState(emptyCategoryForm);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const resetForm = () => {
    setEditCatId(null);
    setCatForm(emptyCategoryForm());
  };

  const saveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const payload = {
        ...catForm,
        sortOrder: Number(catForm.sortOrder) || 1,
      };
      if (editCatId) {
        await api.updateCategory(editCatId, payload);
        setFeedback({ type: 'success', text: `Đã cập nhật danh mục "${catForm.name}".` });
      } else {
        await api.createCategory(payload);
        setFeedback({ type: 'success', text: `Đã thêm danh mục "${catForm.name}".` });
      }
      resetForm();
      await onReload();
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err, 'Không thể lưu danh mục.') });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (c: Category) => {
    if (!window.confirm(`Xóa danh mục "${c.name}"?`)) return;
    setFeedback(null);
    try {
      await api.deleteCategory(c.id);
      if (editCatId === c.id) resetForm();
      setFeedback({ type: 'success', text: `Đã xóa danh mục "${c.name}".` });
      await onReload();
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err, 'Không thể xóa danh mục.') });
    }
  };

  return (
    <div className="space-y-4">
      <FeedbackBanner feedback={feedback} onDismiss={() => setFeedback(null)} />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        <form onSubmit={saveCategory} className={`md:col-span-4 ${cardClass} space-y-3 h-fit`}>
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-slate-800 flex items-center gap-2">
              <FolderKanban className={`w-4 h-4 ${theme.accentText}`} />
              {editCatId ? 'Sửa danh mục' : 'Thêm danh mục'}
            </h3>
            {editCatId && (
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                Đang sửa
              </span>
            )}
          </div>

          <div>
            <label htmlFor="cat-name" className={labelClass}>Tên danh mục</label>
            <input
              id="cat-name"
              required
              placeholder="VD: Cafe, Trà trái cây..."
              value={catForm.name}
              onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="cat-desc" className={labelClass}>Mô tả</label>
            <input
              id="cat-desc"
              placeholder="Mô tả ngắn..."
              value={catForm.description}
              onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="cat-order" className={labelClass}>Thứ tự hiển thị</label>
            <input
              id="cat-order"
              type="number"
              min={0}
              value={catForm.sortOrder}
              onChange={(e) => setCatForm({ ...catForm, sortOrder: Number(e.target.value) })}
              className={inputClass}
            />
          </div>

          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={catForm.isActive}
              onChange={(e) => setCatForm({ ...catForm, isActive: e.target.checked })}
              className="rounded border-slate-300"
            />
            Hiển thị trên menu POS
          </label>

          <div className="flex gap-2 pt-1">
            {editCatId && (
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
              {!editCatId && <Plus className="w-4 h-4" />}
              {saving ? 'Đang lưu...' : editCatId ? 'Lưu danh mục' : 'Thêm danh mục'}
            </button>
          </div>
        </form>

        <div className={`md:col-span-8 ${cardClass}`}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-extrabold text-slate-800">Danh mục đồ uống</h3>
            <span className="text-xs font-semibold text-slate-400">{categories.length} danh mục</span>
          </div>

          {categories.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400">
              Chưa có danh mục nào. Hãy thêm danh mục đầu tiên bên trái.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {categories.map((c) => (
                <div
                  key={c.id}
                  className={`py-3 px-2 -mx-2 rounded-xl flex items-center justify-between gap-3 transition-colors ${
                    editCatId === c.id ? 'bg-amber-50/50' : 'hover:bg-slate-50/70'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800">{c.name}</span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-semibold tabular-nums">
                        #{c.sortOrder}
                      </span>
                      {!c.isActive && (
                        <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-600 text-[11px] font-bold">
                          Đang ẩn
                        </span>
                      )}
                    </div>
                    {c.description && (
                      <div className="text-xs text-slate-500 mt-0.5 truncate">{c.description}</div>
                    )}
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <button
                      type="button"
                      aria-label={`Sửa danh mục ${c.name}`}
                      onClick={() => {
                        setEditCatId(c.id);
                        setCatForm({
                          name: c.name,
                          description: c.description || '',
                          sortOrder: c.sortOrder,
                          isActive: c.isActive,
                        });
                      }}
                      className="p-2 rounded-lg bg-slate-100 hover:bg-orange-100 text-slate-700 hover:text-orange-700 cursor-pointer transition"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Xóa danh mục ${c.name}`}
                      onClick={() => handleDelete(c)}
                      className="p-2 rounded-lg bg-slate-100 hover:bg-rose-100 text-rose-600 cursor-pointer transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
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
