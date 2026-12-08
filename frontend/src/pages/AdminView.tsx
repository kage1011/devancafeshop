import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Coffee,
  FolderKanban,
  Megaphone,
  Palette,
  RefreshCw,
  Users,
} from 'lucide-react';
import { api } from '../api';
import { getErrorMessage } from '../helper/Helper';
import type { ThemeConfig } from '../themes';
import type {
  Banner,
  Category,
  Member,
  Product,
  Store,
  ThemeKey,
  Topping,
  User,
} from '../types';
import { FeedbackBanner, type FeedbackState } from './Admin/AdminUI';
import { Banners } from './Admin/Banners';
import { Categories } from './Admin/Categories';
import { Products } from './Admin/Product';
import { Report } from './Admin/Report';
import { StaffAndStores } from './Admin/StaffAndStores';
import { ThemeAndMembers } from './Admin/ThemeAndMembers';

interface AdminViewProps {
  theme: ThemeConfig;
  onThemeChange: (t: ThemeKey) => void;
}

type AdminTab =
  | 'reports'
  | 'products'
  | 'categories'
  | 'banners'
  | 'staff'
  | 'theme';

export const AdminView: React.FC<AdminViewProps> = ({ theme, onThemeChange }) => {
  const [tab, setTab] = useState<AdminTab>('reports');
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [toppings, setToppings] = useState<Topping[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const fetchAll = useCallback(async () => {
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
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      await fetchAll();
      setFeedback(null);
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err, 'Không thể tải dữ liệu quản trị.') });
    } finally {
      setLoading(false);
    }
  }, [fetchAll]);

  useEffect(() => {
    let active = true;
    fetchAll().catch((err) => {
      if (active) {
        setFeedback({ type: 'error', text: getErrorMessage(err, 'Không thể tải dữ liệu quản trị.') });
      }
    });
    return () => {
      active = false;
    };
  }, [fetchAll]);

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'reports', label: 'Sản lượng & Doanh thu', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'products', label: 'Đồ uống & Khuyến mãi', icon: <Coffee className="w-4 h-4" />, count: products.length },
    { id: 'categories', label: 'Danh mục', icon: <FolderKanban className="w-4 h-4" />, count: categories.length },
    { id: 'banners', label: 'Banner quảng cáo', icon: <Megaphone className="w-4 h-4" />, count: banners.length },
    { id: 'staff', label: 'Nhân viên & Tiệm', icon: <Users className="w-4 h-4" />, count: users.length },
    { id: 'theme', label: 'Theme & Thành viên', icon: <Palette className="w-4 h-4" />, count: members.length },
  ];

  return (
    <div className="max-w-[1440px] mx-auto px-4 py-5 space-y-5">
      {/* Admin Sub-Navigation */}
      <div className="bg-white rounded-2xl p-2 shadow-sm border border-slate-200/70 flex flex-wrap items-center justify-between gap-2">
        <div role="tablist" aria-label="Quản lý cửa hàng" className="flex flex-wrap gap-1.5">
          {tabs.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition cursor-pointer focus:outline-none focus:ring-2 focus:ring-slate-900/15 ${
                  active
                    ? `${theme.accentBg} text-white shadow-sm`
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
                {t.count !== undefined && (
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[11px] font-bold tabular-nums ${
                      active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {t.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={loadAll}
          disabled={loading}
          title="Làm mới dữ liệu"
          aria-label="Làm mới dữ liệu"
          className="px-3 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 flex items-center gap-1.5 cursor-pointer transition disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Làm mới</span>
        </button>
      </div>

      <FeedbackBanner feedback={feedback} onDismiss={() => setFeedback(null)} />

      {/* Active Tab Content */}
      {tab === 'reports' && <Report stores={stores} users={users} theme={theme} />}

      {tab === 'products' && (
        <Products
          categories={categories}
          products={products}
          toppings={toppings}
          theme={theme}
          onReload={loadAll}
        />
      )}

      {tab === 'categories' && (
        <Categories categories={categories} theme={theme} onReload={loadAll} />
      )}

      {tab === 'banners' && (
        <Banners banners={banners} theme={theme} onReload={loadAll} />
      )}

      {tab === 'staff' && (
        <StaffAndStores stores={stores} users={users} theme={theme} onReload={loadAll} />
      )}

      {tab === 'theme' && (
        <ThemeAndMembers
          theme={theme}
          onThemeChange={onThemeChange}
          members={members}
          onReload={loadAll}
        />
      )}
    </div>
  );
};
