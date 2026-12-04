import React, { useEffect, useState } from 'react';
import {
  BarChart3, Coffee, FolderKanban, Megaphone, Users, Palette,
  Plus, Pencil, Trash2, Store as StoreIcon, Calendar, Check
} from 'lucide-react';
import { api } from '../api';
import { formatVnd, THEMES } from '../themes';
import type { ThemeConfig } from '../themes';
import type {
  Banner, Category, Member, Product, StaffSalesRow, Store, StoreSalesRow,
  ThemeKey, TopProductRow, Topping, User
} from '../types';

interface AdminViewProps {
  theme: ThemeConfig;
  onThemeChange: (t: ThemeKey) => void;
}

type AdminTab = 'reports' | 'products' | 'categories' | 'banners' | 'staff' | 'theme';

function toLocalInput(dt: string | null): string {
  if (!dt) return '';
  const d = new Date(dt);
  if (isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const AdminView: React.FC<AdminViewProps> = ({ theme, onThemeChange }) => {
  const [tab, setTab] = useState<AdminTab>('reports');

  // Data
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [toppings, setToppings] = useState<Topping[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [members, setMembers] = useState<Member[]>([]);

  // Reports
  const todayStr = new Date().toISOString().slice(0, 10);
  const monthAgoStr = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
  const [repFrom, setRepFrom] = useState(monthAgoStr);
  const [repTo, setRepTo] = useState(todayStr);
  const [repStoreId, setRepStoreId] = useState<number | ''>('');
  const [repUserId, setRepUserId] = useState<number | ''>('');
  const [byStaff, setByStaff] = useState<StaffSalesRow[]>([]);
  const [byStore, setByStore] = useState<StoreSalesRow[]>([]);
  const [topProducts, setTopProducts] = useState<TopProductRow[]>([]);

  const loadAll = async () => {
    const [cats, prods, tops, bans, strs, usrs, mems] = await Promise.all([
      api.getCategories(),
      api.getProducts(),
      api.getToppings(),
      api.getBanners(),
      api.getStores(),
      api.getUsers(),
      api.getMembers(),
    ]);
    setCategories(cats);
    setProducts(prods);
    setToppings(tops);
    setBanners(bans);
    setStores(strs);
    setUsers(usrs);
    setMembers(mems);
  };

  const loadReport = async () => {
    const res = await api.getSalesReport({
      from: repFrom,
      to: repTo,
      storeId: repStoreId === '' ? undefined : Number(repStoreId),
      userId: repUserId === '' ? undefined : Number(repUserId),
    });
    setByStaff(res.byStaff);
    setByStore(res.byStore);
    setTopProducts(res.topProducts);
        console.log(byStaff, byStore, topProducts);

  };

  useEffect(() => {
    loadAll();
    loadReport();
  }, []);

  // ============================================================
  // FORMS STATE
  // ============================================================
  // Product Form
  const [editProdId, setEditProdId] = useState<number | null>(null);
  const [prodForm, setProdForm] = useState({
    categoryId: 1,
    name: '',
    description: '',
    basePrice: 35000,
    discountPercent: 0,
    discountStart: '',
    discountEnd: '',
    isAvailable: true,
  });

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...prodForm,
      categoryId: Number(prodForm.categoryId),
      basePrice: Number(prodForm.basePrice),
      discountPercent: Number(prodForm.discountPercent) || 0,
      discountStart: prodForm.discountStart ? prodForm.discountStart : null,
      discountEnd: prodForm.discountEnd ? prodForm.discountEnd : null,
      imageUrl: null,
    };
    if (editProdId) await api.updateProduct(editProdId, payload);
    else await api.createProduct(payload);
    setEditProdId(null);
    setProdForm({
      categoryId: categories[0]?.id || 1,
      name: '',
      description: '',
      basePrice: 35000,
      discountPercent: 0,
      discountStart: '',
      discountEnd: '',
      isAvailable: true,
    });
    await loadAll();
  };

  // Topping Form
  const [editTopId, setEditTopId] = useState<number | null>(null);
  const [topForm, setTopForm] = useState({ name: '', price: 8000, isAvailable: true });
  const saveTopping = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editTopId) await api.updateTopping(editTopId, topForm);
    else await api.createTopping(topForm);
    setEditTopId(null);
    setTopForm({ name: '', price: 8000, isAvailable: true });
    await loadAll();
  };

  // Category Form
  const [editCatId, setEditCatId] = useState<number | null>(null);
  const [catForm, setCatForm] = useState({ name: '', description: '', sortOrder: 1, isActive: true });
  const saveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editCatId) await api.updateCategory(editCatId, catForm);
    else await api.createCategory(catForm);
    setEditCatId(null);
    setCatForm({ name: '', description: '', sortOrder: 1, isActive: true });
    await loadAll();
  };

  // Banner Form
  const [editBanId, setEditBanId] = useState<number | null>(null);
  const [banForm, setBanForm] = useState({
    title: '',
    subtitle: '',
    badgeText: 'ƯU ĐÃI',
    bgColor: 'linear-gradient(135deg, #FF6B35 0%, #F7931E 100%)',
    startDate: toLocalInput(new Date().toISOString()),
    endDate: toLocalInput(new Date(Date.now() + 7 * 86400000).toISOString()),
    isActive: true,
    sortOrder: 1,
  });
  const saveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editBanId) await api.updateBanner(editBanId, banForm);
    else await api.createBanner(banForm);
    setEditBanId(null);
    setBanForm({
      title: '',
      subtitle: '',
      badgeText: 'ƯU ĐÃI',
      bgColor: 'linear-gradient(135deg, #FF6B35 0%, #F7931E 100%)',
      startDate: toLocalInput(new Date().toISOString()),
      endDate: toLocalInput(new Date(Date.now() + 7 * 86400000).toISOString()),
      isActive: true,
      sortOrder: 1,
    });
    await loadAll();
  };

  // Store Form
  const [editStoreId, setEditStoreId] = useState<number | null>(null);
  const [storeForm, setStoreForm] = useState({ name: '', address: '', phone: '', isActive: true });
  const saveStore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editStoreId) await api.updateStore(editStoreId, storeForm);
    else await api.createStore(storeForm);
    setEditStoreId(null);
    setStoreForm({ name: '', address: '', phone: '', isActive: true });
    await loadAll();
  };

  // User Form
  const [editUserId, setEditUserId] = useState<number | null>(null);
  const [userForm, setUserForm] = useState({
    username: '',
    password: '',
    fullName: '',
    role: 'Staff' as 'Admin' | 'Staff',
    storeId: 1 as number | null,
    isActive: true,
  });
  const saveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editUserId) await api.updateUser(editUserId, userForm);
      else await api.createUser(userForm);
      setEditUserId(null);
      setUserForm({ username: '', password: '', fullName: '', role: 'Staff', storeId: stores[0]?.id || 1, isActive: true });
      await loadAll();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Member Form
  const [memForm, setMemForm] = useState({ phone: '', fullName: '', tierName: 'Thân thiết', discountPercent: 5 });
  const saveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createMember(memForm);
      setMemForm({ phone: '', fullName: '', tierName: 'Thân thiết', discountPercent: 5 });
      await loadAll();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleSelectTheme = async (key: ThemeKey) => {
    await api.setTheme(key);
    onThemeChange(key);
  };

  const totalRev = byStore.reduce((s, r) => s + r.TotalRevenue, 0);
  const totalOrders = byStore.reduce((s, r) => s + r.OrderCount, 0);
  const totalCups = byStore.reduce((s, r) => s + r.TotalCups, 0);

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'reports', label: 'Sản lượng & Doanh thu', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'products', label: 'Đồ uống & Khuyến mãi', icon: <Coffee className="w-4 h-4" /> },
    { id: 'categories', label: 'Danh mục', icon: <FolderKanban className="w-4 h-4" /> },
    { id: 'banners', label: 'Banner quảng cáo', icon: <Megaphone className="w-4 h-4" /> },
    { id: 'staff', label: 'Nhân viên & Tiệm', icon: <Users className="w-4 h-4" /> },
    { id: 'theme', label: 'Theme & Thành viên', icon: <Palette className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-[1440px] mx-auto px-4 py-5 space-y-5">
      {/* Admin Sub-Navigation */}
      <div className="bg-white rounded-2xl p-2 shadow-sm border border-slate-100 flex flex-wrap gap-1.5">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition cursor-pointer ${
              tab === t.id
                ? `${theme.accentBg} text-white shadow-sm`
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: REPORTS */}
      {tab === 'reports' && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-wrap items-end gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Từ ngày</label>
              <input
                type="date"
                value={repFrom}
                onChange={(e) => setRepFrom(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Đến ngày</label>
              <input
                type="date"
                value={repTo}
                onChange={(e) => setRepTo(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Lọc theo Tiệm</label>
              <select
                value={repStoreId}
                onChange={(e) => setRepStoreId(e.target.value ? Number(e.target.value) : '')}
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="">Tất cả tiệm</option>
                {stores.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Tài khoản nhân viên</label>
              <select
                value={repUserId}
                onChange={(e) => setRepUserId(e.target.value ? Number(e.target.value) : '')}
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="">Tất cả tài khoản</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>{u.username} ({u.fullName})</option>
                ))}
              </select>
            </div>
            <button
              onClick={loadReport}
              className={`px-4 py-2 rounded-xl text-white text-sm font-bold cursor-pointer ${theme.accentBg} ${theme.accentHover}`}
            >
              Xem thống kê
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
              <div className="text-xs font-bold text-slate-400 uppercase">Tổng doanh thu</div>
              <div className={`text-2xl font-extrabold mt-1 ${theme.accentText}`}>{formatVnd(totalRev)}</div>
            </div>
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
              <div className="text-xs font-bold text-slate-400 uppercase">Tổng số hóa đơn</div>
              <div className="text-2xl font-extrabold text-slate-800 mt-1">{totalOrders} đơn</div>
            </div>
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
              <div className="text-xs font-bold text-slate-400 uppercase">Tổng sản lượng ly</div>
              <div className="text-2xl font-extrabold text-emerald-600 mt-1">{totalCups} ly</div>
            </div>
          </div>

          {/* By Staff & Store */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
            <h3 className="font-extrabold text-slate-800 mb-3">
              Sản lượng bán hàng theo từng Tiệm & Tài khoản đăng nhập
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 text-left">
                    <th className="py-2.5 pr-3">Tiệm / Chi nhánh</th>
                    <th className="py-2.5 pr-3">Tài khoản</th>
                    <th className="py-2.5 pr-3">Nhân viên</th>
                    <th className="py-2.5 text-right pr-3">Số đơn</th>
                    <th className="py-2.5 text-right pr-3">Sản lượng (ly)</th>
                    <th className="py-2.5 text-right pr-3">Ly tặng 0đ</th>
                    <th className="py-2.5 text-right">Doanh thu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {byStaff.map((r) => (
                    console.log('Rendering row:', r),
                    <tr key={`${r.StoreId}_${r.UserId}`} className="hover:bg-slate-50">
                      <td className="py-2.5 pr-3 font-semibold text-slate-700">{r.StoreName}</td>
                      <td className="py-2.5 pr-3 font-mono text-xs text-slate-600">{r.Username}</td>
                      <td className="py-2.5 pr-3">{r.StaffName}</td>
                      <td className="py-2.5 pr-3 text-right font-semibold">{r.OrderCount}</td>
                      <td className="py-2.5 pr-3 text-right font-bold text-emerald-700">{r.TotalCups}</td>
                      <td className="py-2.5 pr-3 text-right text-slate-500">{r.GiftCups}</td>
                      <td className="py-2.5 text-right font-extrabold text-orange-600">{formatVnd(r.TotalRevenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
              <h3 className="font-extrabold text-slate-800 mb-3">Tổng hợp theo Tiệm</h3>
              <div className="space-y-2.5">
                {byStore.map((s) => (
                  <div key={s.StoreId} className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                    <div>
                      <div className="font-bold text-sm text-slate-800">{s.StoreName}</div>
                      <div className="text-xs text-slate-500">{s.OrderCount} đơn • {s.TotalCups} ly</div>
                    </div>
                    <div className="font-extrabold text-orange-600">{formatVnd(s.TotalRevenue)}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
              <h3 className="font-extrabold text-slate-800 mb-3">Top đồ uống bán chạy</h3>
              <div className="space-y-2">
                {topProducts.length === 0 ? (
                  <div className="text-sm text-slate-400">Chưa có dữ liệu bán hàng.</div>
                ) : (
                  topProducts.map((tp, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 text-sm">
                      <span className="font-semibold text-slate-800">
                        {idx + 1}. {tp.ProductName}
                      </span>
                      <span className="text-slate-600">
                        <b>{tp.TotalCups}</b> ly • <b className="text-orange-600">{formatVnd(tp.TotalRevenue)}</b>
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PRODUCTS & SCHEDULED DISCOUNTS + TOPPINGS */}
      {tab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 space-y-5">
            <form onSubmit={saveProduct} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-3">
              <h3 className="font-extrabold text-slate-800">
                {editProdId ? 'Cập nhật đồ uống' : 'Thêm đồ uống mới'}
              </h3>
              <div>
                <label className="text-xs font-bold text-slate-600">Phân loại</label>
                <select
                  value={prodForm.categoryId}
                  onChange={(e) => setProdForm({ ...prodForm, categoryId: Number(e.target.value) })}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600">Tên đồ uống</label>
                <input
                  required
                  value={prodForm.name}
                  onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600">Mô tả</label>
                <input
                  value={prodForm.description}
                  onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-slate-600">Giá gốc (VNĐ)</label>
                  <input
                    type="number"
                    required
                    value={prodForm.basePrice}
                    onChange={(e) => setProdForm({ ...prodForm, basePrice: Number(e.target.value) })}
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600">Giảm giá (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={prodForm.discountPercent}
                    onChange={(e) => setProdForm({ ...prodForm, discountPercent: Number(e.target.value) })}
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>
              <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
                <div className="text-xs font-bold text-amber-800 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Thời gian áp dụng giảm giá (hết hạn tự về giá cũ)
                </div>
                <div>
                  <label className="text-[11px] text-slate-600">Bắt đầu</label>
                  <input
                    type="datetime-local"
                    value={prodForm.discountStart}
                    onChange={(e) => setProdForm({ ...prodForm, discountStart: e.target.value })}
                    className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-600">Kết thúc</label>
                  <input
                    type="datetime-local"
                    value={prodForm.discountEnd}
                    onChange={(e) => setProdForm({ ...prodForm, discountEnd: e.target.value })}
                    className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={prodForm.isAvailable}
                  onChange={(e) => setProdForm({ ...prodForm, isAvailable: e.target.checked })}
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
                        name: '', description: '', basePrice: 35000, discountPercent: 0,
                        discountStart: '', discountEnd: '', isAvailable: true,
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
                  {editProdId ? 'Lưu thay đổi' : 'Thêm đồ uống'}
                </button>
              </div>
            </form>

            {/* Topping Manager */}
            <form onSubmit={saveTopping} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-3">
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
                  onChange={(e) => setTopForm({ ...topForm, price: Number(e.target.value) })}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <button
                type="submit"
                className={`w-full py-2 rounded-xl text-white font-bold text-sm cursor-pointer ${theme.accentBg}`}
              >
                {editTopId ? 'Cập nhật Topping' : 'Thêm Topping'}
              </button>
              <div className="divide-y divide-slate-100 pt-2">
                {toppings.map((t) => (
                  <div key={t.id} className="py-2 flex items-center justify-between text-sm">
                    <span>{t.name} — <b>{formatVnd(t.price)}</b></span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => { setEditTopId(t.id); setTopForm({ name: t.name, price: t.price, isAvailable: t.isAvailable }); }}
                        className="p-1 text-slate-500 hover:text-orange-600 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => { await api.deleteTopping(t.id); await loadAll(); }}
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
            <h3 className="font-extrabold text-slate-800 mb-3">Danh sách đồ uống & Lịch khuyến mãi</h3>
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
                        {!p.isAvailable && <span className="ml-1.5 text-[10px] text-rose-500">(Ẩn)</span>}
                      </td>
                      <td className="py-2.5 pr-2 text-slate-600">{p.categoryName}</td>
                      <td className="py-2.5 pr-2 text-right">{formatVnd(p.basePrice)}</td>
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
                              description: p.description || '',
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
                          onClick={async () => { await api.deleteProduct(p.id); await loadAll(); }}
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
      )}

      {/* TAB 3: CATEGORIES */}
      {tab === 'categories' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          <form onSubmit={saveCategory} className="md:col-span-4 bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-3 h-fit">
            <h3 className="font-extrabold text-slate-800">{editCatId ? 'Sửa danh mục' : 'Thêm danh mục'}</h3>
            <input
              required
              placeholder="Tên danh mục (VD: Cafe, Trà trái cây...)"
              value={catForm.name}
              onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              placeholder="Mô tả..."
              value={catForm.description}
              onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="number"
              placeholder="Thứ tự hiển thị"
              value={catForm.sortOrder}
              onChange={(e) => setCatForm({ ...catForm, sortOrder: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <button type="submit" className={`w-full py-2.5 rounded-xl text-white font-bold text-sm cursor-pointer ${theme.accentBg}`}>
              {editCatId ? 'Lưu danh mục' : 'Thêm danh mục'}
            </button>
          </form>

          <div className="md:col-span-8 bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
            <h3 className="font-extrabold text-slate-800 mb-3">Danh mục đồ uống</h3>
            <div className="divide-y divide-slate-100">
              {categories.map((c) => (
                <div key={c.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-800">{c.name}</div>
                    <div className="text-xs text-slate-500">{c.description} • Thứ tự: {c.sortOrder}</div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => { setEditCatId(c.id); setCatForm({ name: c.name, description: c.description || '', sortOrder: c.sortOrder, isActive: c.isActive }); }}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-orange-100 text-slate-700 cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={async () => {
                        try { await api.deleteCategory(c.id); await loadAll(); }
                        catch (err: any) { alert(err.message); }
                      }}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-100 text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: BANNERS */}
      {tab === 'banners' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form onSubmit={saveBanner} className="lg:col-span-5 bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-3 h-fit">
            <h3 className="font-extrabold text-slate-800">{editBanId ? 'Sửa Banner' : 'Tạo Banner mới'}</h3>
            <input
              required
              placeholder="Tiêu đề banner..."
              value={banForm.title}
              onChange={(e) => setBanForm({ ...banForm, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              placeholder="Mô tả chi tiết..."
              value={banForm.subtitle}
              onChange={(e) => setBanForm({ ...banForm, subtitle: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                placeholder="Nhãn (VD: HOT DEAL)"
                value={banForm.badgeText}
                onChange={(e) => setBanForm({ ...banForm, badgeText: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <select
                value={banForm.bgColor}
                onChange={(e) => setBanForm({ ...banForm, bgColor: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="linear-gradient(135deg, #FF6B35 0%, #F7931E 100%)">Cam Rực Rỡ</option>
                <option value="linear-gradient(135deg, #10B981 0%, #059669 100%)">Xanh Ngọc Tươi</option>
                <option value="linear-gradient(135deg, #E11D48 0%, #F59E0B 100%)">Đỏ Vàng Lễ Hội</option>
                <option value="linear-gradient(135deg, #6366F1 0%, #EC4899 100%)">Tím Hồng Hiện Đại</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-bold text-slate-600">Hiển thị từ</label>
                <input
                  type="datetime-local"
                  required
                  value={banForm.startDate}
                  onChange={(e) => setBanForm({ ...banForm, startDate: e.target.value })}
                  className="w-full mt-1 px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600">Hiển thị đến</label>
                <input
                  type="datetime-local"
                  required
                  value={banForm.endDate}
                  onChange={(e) => setBanForm({ ...banForm, endDate: e.target.value })}
                  className="w-full mt-1 px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={banForm.isActive}
                onChange={(e) => setBanForm({ ...banForm, isActive: e.target.checked })}
              />
              Kích hoạt hiển thị
            </label>
            <button type="submit" className={`w-full py-2.5 rounded-xl text-white font-bold text-sm cursor-pointer ${theme.accentBg}`}>
              {editBanId ? 'Cập nhật Banner' : 'Thêm Banner'}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {banners.map((b) => (
              <div key={b.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-2">
                <div
                  style={{ background: b.bgColor || '#FF6B35' }}
                  className="rounded-xl p-3.5 text-white"
                >
                  <div className="text-[11px] font-bold uppercase opacity-90">{b.badgeText}</div>
                  <div className="font-extrabold">{b.title}</div>
                  {b.subtitle && <div className="text-xs opacity-90">{b.subtitle}</div>}
                </div>
                <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                  <span>
                    Thời gian: {new Date(b.startDate).toLocaleString('vi-VN')} → {new Date(b.endDate).toLocaleString('vi-VN')}
                    {!b.isActive && <b className="ml-2 text-rose-500">(Đang tắt)</b>}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setEditBanId(b.id);
                        setBanForm({
                          title: b.title,
                          subtitle: b.subtitle || '',
                          badgeText: b.badgeText || '',
                          bgColor: b.bgColor || 'linear-gradient(135deg, #FF6B35 0%, #F7931E 100%)',
                          startDate: toLocalInput(b.startDate),
                          endDate: toLocalInput(b.endDate),
                          isActive: b.isActive,
                          sortOrder: b.sortOrder,
                        });
                      }}
                      className="text-orange-600 font-bold cursor-pointer"
                    >
                      Sửa
                    </button>
                    <button
                      onClick={async () => { await api.deleteBanner(b.id); await loadAll(); }}
                      className="text-rose-600 font-bold cursor-pointer"
                    >
                      Xóa
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: STAFF & STORES */}
      {tab === 'staff' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Stores */}
          <div className="lg:col-span-5 space-y-4">
            <form onSubmit={saveStore} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-3">
              <h3 className="font-extrabold text-slate-800 flex items-center gap-2">
                <StoreIcon className="w-4 h-4 text-orange-500" />
                {editStoreId ? 'Cập nhật Tiệm' : 'Thêm Tiệm / Chi nhánh'}
              </h3>
              <input
                required
                placeholder="Tên tiệm (VD: Devan Cafe - Quận 7)"
                value={storeForm.name}
                onChange={(e) => setStoreForm({ ...storeForm, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <input
                placeholder="Địa chỉ..."
                value={storeForm.address}
                onChange={(e) => setStoreForm({ ...storeForm, address: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <input
                placeholder="Số điện thoại..."
                value={storeForm.phone}
                onChange={(e) => setStoreForm({ ...storeForm, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <button type="submit" className={`w-full py-2 rounded-xl text-white font-bold text-sm cursor-pointer ${theme.accentBg}`}>
                {editStoreId ? 'Lưu Tiệm' : 'Thêm Tiệm'}
              </button>
            </form>

            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-2">
              <h4 className="font-bold text-slate-800 text-sm">Danh sách Tiệm</h4>
              {stores.map((s) => (
                <div key={s.id} className="p-3 rounded-xl bg-slate-50 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-sm text-slate-800">{s.name}</div>
                    <div className="text-xs text-slate-500">{s.address} • {s.phone}</div>
                  </div>
                  <button
                    onClick={() => { setEditStoreId(s.id); setStoreForm({ name: s.name, address: s.address || '', phone: s.phone || '', isActive: s.isActive }); }}
                    className="p-1.5 text-slate-500 hover:text-orange-600 cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Staff Accounts */}
          <div className="lg:col-span-7 space-y-4">
            <form onSubmit={saveUser} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-3">
              <h3 className="font-extrabold text-slate-800">
                {editUserId ? 'Cập nhật tài khoản nhân viên' : 'Tạo tài khoản nhân viên theo Tiệm'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Tên đăng nhập (VD: nv_q7)"
                  value={userForm.username}
                  onChange={(e) => setUserForm({ ...userForm, username: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="password"
                  placeholder={editUserId ? 'Mật khẩu mới (để trống nếu giữ nguyên)' : 'Mật khẩu (mặc định 123456)'}
                  value={userForm.password}
                  onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  required
                  placeholder="Họ tên nhân viên..."
                  value={userForm.fullName}
                  onChange={(e) => setUserForm({ ...userForm, fullName: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
                <select
                  value={userForm.storeId ?? ''}
                  onChange={(e) => setUserForm({ ...userForm, storeId: e.target.value ? Number(e.target.value) : null })}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {stores.map((s) => (
                    <option key={s.id} value={s.id}>Thuộc tiệm: {s.name}</option>
                  ))}
                </select>
                <select
                  value={userForm.role}
                  onChange={(e) => setUserForm({ ...userForm, role: e.target.value as 'Admin' | 'Staff' })}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option value="Staff">Nhân viên bán hàng (Staff)</option>
                  <option value="Admin">Chủ cửa hàng (Admin)</option>
                </select>
                <label className="flex items-center gap-2 text-sm font-semibold">
                  <input
                    type="checkbox"
                    checked={userForm.isActive}
                    onChange={(e) => setUserForm({ ...userForm, isActive: e.target.checked })}
                  />
                  Đang hoạt động
                </label>
              </div>
              <button type="submit" className={`w-full py-2.5 rounded-xl text-white font-bold text-sm cursor-pointer ${theme.accentBg}`}>
                {editUserId ? 'Lưu tài khoản' : 'Tạo tài khoản'}
              </button>
            </form>

            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
              <h4 className="font-bold text-slate-800 mb-3">Danh sách tài khoản & Phân bổ tiệm</h4>
              <div className="divide-y divide-slate-100">
                {users.map((u) => (
                  <div key={u.id} className="py-2.5 flex items-center justify-between text-sm">
                    <div>
                      <div className="font-bold text-slate-800">
                        {u.fullName}{' '}
                        <span className="font-mono text-xs text-slate-500">({u.username})</span>
                        {!u.isActive && <span className="ml-2 text-xs text-rose-500">(Đã khóa)</span>}
                      </div>
                      <div className="text-xs text-slate-500">
                        Quyền: <b>{u.role === 'Admin' ? 'Chủ cửa hàng' : 'Nhân viên'}</b> • Tiệm: <b>{u.storeName || 'Chưa gán'}</b>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setEditUserId(u.id);
                        setUserForm({
                          username: u.username,
                          password: '',
                          fullName: u.fullName,
                          role: u.role,
                          storeId: u.storeId,
                          isActive: u.isActive,
                        });
                      }}
                      className="p-1.5 text-slate-500 hover:text-orange-600 cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: THEME & MEMBERS */}
      {tab === 'theme' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-4">
            <h3 className="font-extrabold text-slate-800">Tùy chỉnh Theme giao diện theo dịp lễ</h3>
            <p className="text-xs text-slate-500">
              Thay đổi giao diện cho toàn bộ hệ thống (cả màn hình bán hàng POS và màn hình quản lý), lưu trực tiếp vào SQL Server.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(Object.keys(THEMES) as ThemeKey[]).map((key) => {
                const t = THEMES[key];
                const active = theme.key === key;
                return (
                  <button
                    key={key}
                    onClick={() => handleSelectTheme(key)}
                    className={`p-4 rounded-2xl border-2 text-left transition cursor-pointer relative ${
                      active ? 'border-orange-500 shadow-md bg-orange-50/40' : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {active && (
                      <span className="absolute top-3 right-3 w-6 h-6 rounded-full bg-orange-500 text-white flex items-center justify-center">
                        <Check className="w-4 h-4" />
                      </span>
                    )}
                    <div className={`h-10 rounded-xl ${t.headerBg} mb-2.5 flex items-center px-3 text-lg`}>
                      {t.emoji}
                    </div>
                    <div className="font-extrabold text-slate-800 text-sm">{t.label}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{t.greeting}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-6 bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-4">
            <h3 className="font-extrabold text-slate-800">Quản lý Khách hàng Thành viên</h3>
            <form onSubmit={saveMember} className="grid grid-cols-2 gap-2">
              <input
                required
                placeholder="SĐT thành viên..."
                value={memForm.phone}
                onChange={(e) => setMemForm({ ...memForm, phone: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <input
                required
                placeholder="Họ tên..."
                value={memForm.fullName}
                onChange={(e) => setMemForm({ ...memForm, fullName: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <input
                placeholder="Hạng (VD: VIP)"
                value={memForm.tierName}
                onChange={(e) => setMemForm({ ...memForm, tierName: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="% Giảm"
                  value={memForm.discountPercent}
                  onChange={(e) => setMemForm({ ...memForm, discountPercent: Number(e.target.value) })}
                  className="w-24 px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
                <button type="submit" className={`flex-1 rounded-xl text-white font-bold text-sm cursor-pointer ${theme.accentBg}`}>
                  <Plus className="w-4 h-4 inline" /> Thêm
                </button>
              </div>
            </form>
            <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
              {members.map((m) => (
                <div key={m.id} className="py-2.5 flex items-center justify-between text-sm">
                  <div>
                    <span className="font-bold text-slate-800">{m.fullName}</span> •{' '}
                    <span className="font-mono text-slate-600">{m.phone}</span>
                  </div>
                  <div className="text-xs">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold">
                      {m.tierName} (-{m.discountPercent}%)
                    </span>
                    <span className="ml-2 text-slate-500">{m.points} điểm</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
