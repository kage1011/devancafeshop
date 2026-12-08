import type { Category, Product, Topping } from "../../types";
import { formatVnd, type ThemeConfig } from "../../themes";
import { Pencil, Trash2, Calendar } from "lucide-react";
import { api } from "../../api";
interface ReportProps {
  editTopId: number | null;
  editProdId: number | null;
  topForm: { name: string; price: number; isAvailable: boolean };
  theme: ThemeConfig;
  toppings: Topping[];
  categories: Category[];
  products: Product[];
  prodForm: {
    categoryId: number;
    name: string;
    description: string;
    basePrice: number;
    discountPercent: number;
    discountStart: string;
    discountEnd: string;
    isAvailable: boolean;
  };
  setEditProdId: (value: number | null) => void;
  setEditTopId: (value: number | null) => void;

  setProdForm: (value: {
    categoryId: number;
    name: string;
    description: string;
    basePrice: number;
    discountPercent: number;
    discountStart: string;
    discountEnd: string;
    isAvailable: boolean;
  }) => void;
  setTopForm: (value: {
    name: string;
    price: number;
    isAvailable: boolean;
  }) => void;
  saveProduct: (e: React.FormEvent) => void;
  saveTopping: (e: React.FormEvent) => void;
  loadAll: () => void;
}

export const Products: React.FC<ReportProps> = ({
  editTopId,
  editProdId,
  categories,
  prodForm,
  topForm,
  theme,
  toppings,
  products,
  setProdForm,
  saveProduct,
  saveTopping,
  setEditProdId,
  setEditTopId,
  setTopForm,
  loadAll,
}) => {
  function toLocalInput(dt: string | null): string {
    if (!dt) return "";
    const d = new Date(dt);
    if (isNaN(d.getTime())) return "";
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-4 space-y-5">
        <form
          onSubmit={saveProduct}
          className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-3"
        >
          <h3 className="font-extrabold text-slate-800">
            {editProdId ? "Cập nhật đồ uống" : "Thêm đồ uống mới"}
          </h3>
          <div>
            <label className="text-xs font-bold text-slate-600">
              Phân loại
            </label>
            <select
              value={prodForm.categoryId}
              onChange={(e) =>
                setProdForm({ ...prodForm, categoryId: Number(e.target.value) })
              }
              className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600">
              Tên đồ uống
            </label>
            <input
              required
              value={prodForm.name}
              onChange={(e) =>
                setProdForm({ ...prodForm, name: e.target.value })
              }
              className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600">Mô tả</label>
            <input
              value={prodForm.description}
              onChange={(e) =>
                setProdForm({ ...prodForm, description: e.target.value })
              }
              className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs font-bold text-slate-600">
                Giá gốc (VNĐ)
              </label>
              <input
                type="number"
                required
                value={prodForm.basePrice}
                onChange={(e) =>
                  setProdForm({
                    ...prodForm,
                    basePrice: Number(e.target.value),
                  })
                }
                className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600">
                Giảm giá (%)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={prodForm.discountPercent}
                onChange={(e) =>
                  setProdForm({
                    ...prodForm,
                    discountPercent: Number(e.target.value),
                  })
                }
                className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>
          <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
            <div className="text-xs font-bold text-amber-800 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> Thời gian áp dụng giảm giá
              (hết hạn tự về giá cũ)
            </div>
            <div>
              <label className="text-[11px] text-slate-600">Bắt đầu</label>
              <input
                type="datetime-local"
                value={prodForm.discountStart}
                onChange={(e) =>
                  setProdForm({ ...prodForm, discountStart: e.target.value })
                }
                className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-600">Kết thúc</label>
              <input
                type="datetime-local"
                value={prodForm.discountEnd}
                onChange={(e) =>
                  setProdForm({ ...prodForm, discountEnd: e.target.value })
                }
                className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={prodForm.isAvailable}
              onChange={(e) =>
                setProdForm({ ...prodForm, isAvailable: e.target.checked })
              }
            />
            Đang bán
          </label>
          <div className="flex gap-2">
            {editProdId && (
              <button
                type="button"
                onClick={() => {
                  setEditProdId(null);
                  setProdForm({
                    categoryId: categories[0]?.id || 1,
                    name: "",
                    description: "",
                    basePrice: 35000,
                    discountPercent: 0,
                    discountStart: "",
                    discountEnd: "",
                    isAvailable: true,
                  });
                }}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer"
              >
                Hủy
              </button>
            )}
            <button
              type="submit"
              className={`flex-1 py-2 rounded-xl text-white font-bold text-sm cursor-pointer ${theme.accentBg}`}
            >
              {editProdId ? "Lưu thay đổi" : "Thêm đồ uống"}
            </button>
          </div>
        </form>

        {/* Topping Manager */}
        <form
          onSubmit={saveTopping}
          className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-3"
        >
          <h3 className="font-extrabold text-slate-800">Quản lý Topping</h3>
          <div className="grid grid-cols-2 gap-2">
            <input
              required
              placeholder="Tên topping..."
              value={topForm.name}
              onChange={(e) => setTopForm({ ...topForm, name: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="number"
              required
              placeholder="Giá..."
              value={topForm.price}
              onChange={(e) =>
                setTopForm({ ...topForm, price: Number(e.target.value) })
              }
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <button
            type="submit"
            className={`w-full py-2 rounded-xl text-white font-bold text-sm cursor-pointer ${theme.accentBg}`}
          >
            {editTopId ? "Cập nhật Topping" : "Thêm Topping"}
          </button>
          <div className="divide-y divide-slate-100 pt-2">
            {toppings.map((t) => (
              <div
                key={t.id}
                className="py-2 flex items-center justify-between text-sm"
              >
                <span>
                  {t.name} — <b>{formatVnd(t.price)}</b>
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditTopId(t.id);
                      setTopForm({
                        name: t.name,
                        price: t.price,
                        isAvailable: t.isAvailable,
                      });
                    }}
                    className="p-1 text-slate-500 hover:text-orange-600 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await api.deleteTopping(t.id);
                      await loadAll();
                    }}
                    className="p-1 text-slate-500 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </form>
      </div>

      <div className="lg:col-span-8 bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
        <h3 className="font-extrabold text-slate-800 mb-3">
          Danh sách đồ uống & Lịch khuyến mãi
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-left">
                <th className="py-2">Đồ uống</th>
                <th className="py-2">Loại</th>
                <th className="py-2 text-right">Giá gốc</th>
                <th className="py-2 text-center">Khuyến mãi</th>
                <th className="py-2 text-right">Giá hiện tại</th>
                <th className="py-2 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="py-2.5 pr-2 font-bold text-slate-800">
                    {p.name}
                    {!p.isAvailable && (
                      <span className="ml-1.5 text-[10px] text-rose-500">
                        (Ẩn)
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 pr-2 text-slate-600">
                    {p.categoryName}
                  </td>
                  <td className="py-2.5 pr-2 text-right">
                    {formatVnd(p.basePrice)}
                  </td>
                  <td className="py-2.5 pr-2 text-center">
                    {p.discountPercent > 0 ? (
                      <div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                            p.activeDiscountPercent > 0
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          -{p.discountPercent}% (
                          {p.activeDiscountPercent > 0
                            ? "Đang chạy"
                            : "Hết hạn/Chờ"}
                          )
                        </span>
                        {(p.discountStart || p.discountEnd) && (
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            {p.discountStart
                              ? new Date(p.discountStart).toLocaleDateString(
                                  "vi-VN",
                                )
                              : "..."}{" "}
                            →{" "}
                            {p.discountEnd
                              ? new Date(p.discountEnd).toLocaleDateString(
                                  "vi-VN",
                                )
                              : "..."}
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                  <td className="py-2.5 pr-2 text-right font-extrabold text-orange-600">
                    {formatVnd(p.effectivePrice)}
                  </td>
                  <td className="py-2.5 text-right whitespace-nowrap">
                    <button
                      onClick={() => {
                        setEditProdId(p.id);
                        setProdForm({
                          categoryId: p.categoryId,
                          name: p.name,
                          description: p.description || "",
                          basePrice: p.basePrice,
                          discountPercent: p.discountPercent,
                          discountStart: toLocalInput(p.discountStart),
                          discountEnd: toLocalInput(p.discountEnd),
                          isAvailable: p.isAvailable,
                        });
                      }}
                      className="p-1.5 text-slate-500 hover:text-orange-600 cursor-pointer"
                    >
                      <Pencil className="w-4 h-4 inline" />
                    </button>
                    <button
                      onClick={async () => {
                        await api.deleteProduct(p.id);
                        await loadAll();
                      }}
                      className="p-1.5 text-slate-500 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4 inline" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
