import React, { useMemo, useState } from 'react';
import { Calendar, Coffee, ImagePlus, Pencil, Plus, Search, Sparkles, Trash2, X } from 'lucide-react';
import { api } from '../../api';
import { getErrorMessage, toLocalInput } from '../../helper/Helper';
import { formatVnd, type ThemeConfig } from '../../themes';
import type { Category, Product, Topping } from '../../types';
import { cardClass, FeedbackBanner, inputClass, labelClass, type FeedbackState } from './AdminUI';

interface ProductsProps {
  categories: Category[];
  products: Product[];
  toppings: Topping[];
  theme: ThemeConfig;
  onReload: () => Promise<void>;
}

const emptyProductForm = (defaultCategoryId: number) => ({
  categoryId: defaultCategoryId,
  name: '',
  description: '',
  basePrice: 35000,
  imageUrl: '',
  discountPercent: 0,
  discountStart: '',
  discountEnd: '',
  isAvailable: true,
});

const emptyToppingForm = () => ({
  name: '',
  price: 8000,
  isAvailable: true,
});

export const Products: React.FC<ProductsProps> = ({
  categories,
  products,
  toppings,
  theme,
  onReload,
}) => {
  const defaultCategoryId = categories[0]?.id || 1;
  const [editProdId, setEditProdId] = useState<number | null>(null);
  const [prodForm, setProdForm] = useState(() => emptyProductForm(defaultCategoryId));
  const [savingProd, setSavingProd] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);

  const [editTopId, setEditTopId] = useState<number | null>(null);
  const [topForm, setTopForm] = useState(emptyToppingForm);
  const [savingTop, setSavingTop] = useState(false);

  const [search, setSearch] = useState('');
  const [filterCatId, setFilterCatId] = useState<number | 'all'>('all');
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const resetProductForm = () => {
    setEditProdId(null);
    setProdForm(emptyProductForm(categories[0]?.id || 1));
  };

  const resetToppingForm = () => {
    setEditTopId(null);
    setTopForm(emptyToppingForm());
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProd(true);
    setFeedback(null);
    try {
      const payload = {
        ...prodForm,
        categoryId: Number(prodForm.categoryId || defaultCategoryId),
        basePrice: Number(prodForm.basePrice),
        discountPercent: Number(prodForm.discountPercent) || 0,
        discountStart: prodForm.discountStart || null,
        discountEnd: prodForm.discountEnd || null,
        imageUrl: prodForm.imageUrl.trim() || null,
      };
      if (editProdId) {
        await api.updateProduct(editProdId, payload);
        setFeedback({ type: 'success', text: `Đã cập nhật "${prodForm.name}".` });
      } else {
        await api.createProduct(payload);
        setFeedback({ type: 'success', text: `Đã thêm đồ uống "${prodForm.name}".` });
      }
      resetProductForm();
      await onReload();
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err, 'Không thể lưu đồ uống.') });
    } finally {
      setSavingProd(false);
    }
  };

  const handleProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    setFeedback(null);
    try {
      const { url } = await api.uploadImage(file);
      setProdForm((prev) => ({ ...prev, imageUrl: url }));
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err, 'Không thể tải ảnh lên.') });
    } finally {
      setUploadingImg(false);
      e.target.value = '';
    }
  };

  const handleDeleteProduct = async (p: Product) => {
    if (!window.confirm(`Xóa đồ uống "${p.name}"?`)) return;
    setFeedback(null);
    try {
      await api.deleteProduct(p.id);
      if (editProdId === p.id) resetProductForm();
      setFeedback({ type: 'success', text: `Đã xóa "${p.name}".` });
      await onReload();
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err, 'Không thể xóa đồ uống.') });
    }
  };

  const saveTopping = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingTop(true);
    setFeedback(null);
    try {
      const payload = { ...topForm, price: Number(topForm.price) };
      if (editTopId) {
        await api.updateTopping(editTopId, payload);
        setFeedback({ type: 'success', text: `Đã cập nhật topping "${topForm.name}".` });
      } else {
        await api.createTopping(payload);
        setFeedback({ type: 'success', text: `Đã thêm topping "${topForm.name}".` });
      }
      resetToppingForm();
      await onReload();
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err, 'Không thể lưu topping.') });
    } finally {
      setSavingTop(false);
    }
  };

  const handleDeleteTopping = async (t: Topping) => {
    if (!window.confirm(`Xóa topping "${t.name}"?`)) return;
    setFeedback(null);
    try {
      await api.deleteTopping(t.id);
      if (editTopId === t.id) resetToppingForm();
      setFeedback({ type: 'success', text: `Đã xóa topping "${t.name}".` });
      await onReload();
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err, 'Không thể xóa topping.') });
    }
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (filterCatId !== 'all' && p.categoryId !== filterCatId) return false;
      if (q && !p.name.toLowerCase().includes(q) && !(p.categoryName || '').toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [products, search, filterCatId]);

  return (
    <div className="space-y-4">
      <FeedbackBanner feedback={feedback} onDismiss={() => setFeedback(null)} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Forms */}
        <div className="lg:col-span-4 space-y-5">
          <form onSubmit={saveProduct} className={`${cardClass} space-y-3`}>
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-slate-800 flex items-center gap-2">
                <Coffee className={`w-4 h-4 ${theme.accentText}`} />
                {editProdId ? 'Cập nhật đồ uống' : 'Thêm đồ uống mới'}
              </h3>
              {editProdId && (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                  Đang sửa
                </span>
              )}
            </div>

            <div>
              <label htmlFor="prod-category" className={labelClass}>Phân loại</label>
              <select
                id="prod-category"
                value={prodForm.categoryId}
                onChange={(e) => setProdForm({ ...prodForm, categoryId: Number(e.target.value) })}
                className={inputClass}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prod-name" className={labelClass}>Tên đồ uống</label>
              <input
                id="prod-name"
                required
                placeholder="VD: Cà phê sữa đá..."
                value={prodForm.name}
                onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="prod-desc" className={labelClass}>Mô tả</label>
              <input
                id="prod-desc"
                placeholder="Ghi chú ngắn cho món..."
                value={prodForm.description}
                onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <span className={labelClass}>Hình ảnh đồ uống</span>
              <div className="flex items-center gap-3">
                {prodForm.imageUrl ? (
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-slate-200 shrink-0 bg-stone-50">
                    <img src={prodForm.imageUrl} alt="Xem trước đồ uống" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      aria-label="Xóa ảnh đồ uống"
                      onClick={() => setProdForm({ ...prodForm, imageUrl: '' })}
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white flex items-center justify-center cursor-pointer hover:bg-black/80"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <div className="w-16 h-16 rounded-xl border border-dashed border-slate-300 bg-stone-50 flex items-center justify-center text-slate-400 shrink-0">
                    <Coffee className="w-6 h-6" />
                  </div>
                )}
                <div className="flex-1 space-y-1.5">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer transition">
                    <ImagePlus className="w-3.5 h-3.5" />
                    {uploadingImg ? 'Đang tải...' : 'Tải ảnh lên'}
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingImg}
                      onChange={handleProductImageUpload}
                      className="sr-only"
                    />
                  </label>
                  <input
                    type="text"
                    placeholder="Hoặc dán URL ảnh..."
                    value={prodForm.imageUrl}
                    onChange={(e) => setProdForm({ ...prodForm, imageUrl: e.target.value })}
                    className="w-full px-2.5 py-1 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="prod-price" className={labelClass}>Giá gốc (VNĐ)</label>
                <input
                  id="prod-price"
                  type="number"
                  min={0}
                  step={1000}
                  required
                  value={prodForm.basePrice}
                  onChange={(e) => setProdForm({ ...prodForm, basePrice: Number(e.target.value) })}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="prod-discount" className={labelClass}>Giảm giá (%)</label>
                <input
                  id="prod-discount"
                  type="number"
                  min={0}
                  max={100}
                  value={prodForm.discountPercent}
                  onChange={(e) => setProdForm({ ...prodForm, discountPercent: Number(e.target.value) })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
              <div className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 shrink-0" />
                Lịch áp dụng giảm giá (hết hạn tự về giá cũ)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                <div>
                  <label htmlFor="prod-start" className="text-[11px] font-semibold text-slate-600">Bắt đầu</label>
                  <input
                    id="prod-start"
                    type="datetime-local"
                    value={prodForm.discountStart}
                    onChange={(e) => setProdForm({ ...prodForm, discountStart: e.target.value })}
                    className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-amber-400/40"
                  />
                </div>
                <div>
                  <label htmlFor="prod-end" className="text-[11px] font-semibold text-slate-600">Kết thúc</label>
                  <input
                    id="prod-end"
                    type="datetime-local"
                    value={prodForm.discountEnd}
                    onChange={(e) => setProdForm({ ...prodForm, discountEnd: e.target.value })}
                    className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-amber-400/40"
                  />
                </div>
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={prodForm.isAvailable}
                onChange={(e) => setProdForm({ ...prodForm, isAvailable: e.target.checked })}
                className="rounded border-slate-300"
              />
              Đang bán trên POS
            </label>

            <div className="flex gap-2 pt-1">
              {editProdId && (
                <button
                  type="button"
                  onClick={resetProductForm}
                  className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer transition"
                >
                  Hủy
                </button>
              )}
              <button
                type="submit"
                disabled={savingProd}
                className={`flex-1 py-2 rounded-xl text-white font-bold text-sm cursor-pointer transition disabled:opacity-60 flex items-center justify-center gap-1.5 ${theme.accentBg} ${theme.accentHover}`}
              >
                {!editProdId && <Plus className="w-4 h-4" />}
                {savingProd ? 'Đang lưu...' : editProdId ? 'Lưu thay đổi' : 'Thêm đồ uống'}
              </button>
            </div>
          </form>

          {/* Topping Manager */}
          <form onSubmit={saveTopping} className={`${cardClass} space-y-3`}>
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-slate-800 flex items-center gap-2">
                <Sparkles className={`w-4 h-4 ${theme.accentText}`} />
                Quản lý Topping ({toppings.length})
              </h3>
              {editTopId && (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                  Đang sửa
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="top-name" className={labelClass}>Tên topping</label>
                <input
                  id="top-name"
                  required
                  placeholder="VD: Trân châu trắng"
                  value={topForm.name}
                  onChange={(e) => setTopForm({ ...topForm, name: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="top-price" className={labelClass}>Giá thêm (VNĐ)</label>
                <input
                  id="top-price"
                  type="number"
                  min={0}
                  step={1000}
                  required
                  value={topForm.price}
                  onChange={(e) => setTopForm({ ...topForm, price: Number(e.target.value) })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="flex gap-2">
              {editTopId && (
                <button
                  type="button"
                  onClick={resetToppingForm}
                  className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer transition"
                >
                  Hủy
                </button>
              )}
              <button
                type="submit"
                disabled={savingTop}
                className={`flex-1 py-2 rounded-xl text-white font-bold text-sm cursor-pointer transition disabled:opacity-60 ${theme.accentBg} ${theme.accentHover}`}
              >
                {savingTop ? 'Đang lưu...' : editTopId ? 'Cập nhật Topping' : 'Thêm Topping'}
              </button>
            </div>

            {toppings.length === 0 ? (
              <div className="pt-2 text-xs text-slate-400 text-center">Chưa có topping nào.</div>
            ) : (
              <div className="divide-y divide-slate-100 pt-1 max-h-60 overflow-y-auto">
                {toppings.map((t) => (
                  <div key={t.id} className="py-2 flex items-center justify-between text-sm">
                    <span className="text-slate-700">
                      {t.name} — <b className="tabular-nums text-slate-900">{formatVnd(t.price)}</b>
                    </span>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        aria-label={`Sửa topping ${t.name}`}
                        onClick={() => {
                          setEditTopId(t.id);
                          setTopForm({ name: t.name, price: t.price, isAvailable: t.isAvailable });
                        }}
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-orange-50 hover:text-orange-600 cursor-pointer transition"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Xóa topping ${t.name}`}
                        onClick={() => handleDeleteTopping(t)}
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </form>
        </div>

        {/* Right Products Table */}
        <div className={`lg:col-span-8 ${cardClass} space-y-4`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-extrabold text-slate-800">
                Danh sách đồ uống & Lịch khuyến mãi
              </h3>
              <p className="text-xs text-slate-500">
                Hiển thị {filteredProducts.length}/{products.length} món
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  placeholder="Tìm đồ uống..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 text-sm w-44 sm:w-52 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                />
              </div>
              <select
                aria-label="Lọc theo danh mục"
                value={filterCatId}
                onChange={(e) => setFilterCatId(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              >
                <option value="all">Tất cả loại</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              Không tìm thấy đồ uống phù hợp.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 text-left text-xs uppercase">
                    <th className="py-2.5 pr-2">Đồ uống</th>
                    <th className="py-2.5 pr-2">Loại</th>
                    <th className="py-2.5 pr-2 text-right">Giá gốc</th>
                    <th className="py-2.5 pr-2 text-center">Khuyến mãi</th>
                    <th className="py-2.5 pr-2 text-right">Giá hiện tại</th>
                    <th className="py-2.5 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProducts.map((p) => (
                    <tr
                      key={p.id}
                      className={`hover:bg-slate-50/80 transition-colors ${editProdId === p.id ? 'bg-amber-50/40' : ''}`}
                    >
                      <td className="py-2.5 pr-2 font-bold text-slate-800">
                        <div className="flex items-center gap-2.5">
                          {p.imageUrl ? (
                            <img
                              src={p.imageUrl}
                              alt={p.name}
                              className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0 bg-stone-50"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-stone-100 text-stone-400 flex items-center justify-center shrink-0">
                              <Coffee className="w-4 h-4" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span>{p.name}</span>
                              {!p.isAvailable && (
                                <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-600 text-[10px] font-bold">
                                  Ẩn
                                </span>
                              )}
                            </div>
                            {p.description && (
                              <div className="text-[11px] font-normal text-slate-400 truncate max-w-[200px]">
                                {p.description}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 pr-2">
                        <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold">
                          {p.categoryName}
                        </span>
                      </td>
                      <td className="py-2.5 pr-2 text-right tabular-nums text-slate-600">
                        {formatVnd(p.basePrice)}
                      </td>
                      <td className="py-2.5 pr-2 text-center">
                        {p.discountPercent > 0 ? (
                          <div>
                            <span
                              className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                                p.activeDiscountPercent > 0
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-slate-100 text-slate-500'
                              }`}
                            >
                              -{p.discountPercent}% ({p.activeDiscountPercent > 0 ? 'Đang chạy' : 'Hết hạn/Chờ'})
                            </span>
                            {(p.discountStart || p.discountEnd) && (
                              <div className="text-[10px] text-slate-400 mt-0.5">
                                {p.discountStart ? new Date(p.discountStart).toLocaleDateString('vi-VN') : '...'} →{' '}
                                {p.discountEnd ? new Date(p.discountEnd).toLocaleDateString('vi-VN') : '...'}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                      <td className={`py-2.5 pr-2 text-right font-extrabold tabular-nums ${theme.accentText}`}>
                        {formatVnd(p.effectivePrice)}
                      </td>
                      <td className="py-2.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          aria-label={`Sửa ${p.name}`}
                          onClick={() => {
                            setEditProdId(p.id);
                            setProdForm({
                              categoryId: p.categoryId,
                              name: p.name,
                              description: p.description || '',
                              basePrice: p.basePrice,
                              imageUrl: p.imageUrl || '',
                              discountPercent: p.discountPercent,
                              discountStart: toLocalInput(p.discountStart),
                              discountEnd: toLocalInput(p.discountEnd),
                              isAvailable: p.isAvailable,
                            });
                          }}
                          className="p-1.5 rounded-lg text-slate-500 hover:bg-orange-50 hover:text-orange-600 cursor-pointer transition"
                        >
                          <Pencil className="w-4 h-4 inline" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Xóa ${p.name}`}
                          onClick={() => handleDeleteProduct(p)}
                          className="p-1.5 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer transition"
                        >
                          <Trash2 className="w-4 h-4 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
