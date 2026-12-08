import React, { useCallback, useEffect, useState } from 'react';
import { CircleDollarSign, Coffee, Receipt, RefreshCw, Store as StoreIcon, Trophy } from 'lucide-react';
import { api } from '../../api';
import { getErrorMessage } from '../../helper/Helper';
import { formatVnd, type ThemeConfig } from '../../themes';
import type { StaffSalesRow, Store, StoreSalesRow, TopProductRow, User } from '../../types';
import { cardClass, FeedbackBanner, inputClass, labelClass, type FeedbackState } from './AdminUI';

interface ReportProps {
  stores: Store[];
  users: User[];
  theme: ThemeConfig;
}

function isoDaysAgo(days: number): string {
  return new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
}

export const Report: React.FC<ReportProps> = ({ stores, users, theme }) => {
  const [initialRange] = useState(() => ({
    from: isoDaysAgo(30),
    to: isoDaysAgo(0),
  }));
  const [repFrom, setRepFrom] = useState(initialRange.from);
  const [repTo, setRepTo] = useState(initialRange.to);
  const [repStoreId, setRepStoreId] = useState<number | ''>('');
  const [repUserId, setRepUserId] = useState<number | ''>('');
  const [byStaff, setByStaff] = useState<StaffSalesRow[]>([]);
  const [byStore, setByStore] = useState<StoreSalesRow[]>([]);
  const [topProducts, setTopProducts] = useState<TopProductRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const loadReport = useCallback(async (from = repFrom, to = repTo, storeId = repStoreId, userId = repUserId) => {
    setLoading(true);
    setFeedback(null);
    try {
      const res = await api.getSalesReport({
        from,
        to,
        storeId: storeId === '' ? undefined : Number(storeId),
        userId: userId === '' ? undefined : Number(userId),
      });
      setByStaff(res.byStaff);
      setByStore(res.byStore);
      setTopProducts(res.topProducts);
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err, 'Không thể tải báo cáo doanh thu.') });
    } finally {
      setLoading(false);
    }
  }, [repFrom, repTo, repStoreId, repUserId]);

  useEffect(() => {
    let active = true;
    api
      .getSalesReport({ from: initialRange.from, to: initialRange.to })
      .then((res) => {
        if (!active) return;
        setByStaff(res.byStaff);
        setByStore(res.byStore);
        setTopProducts(res.topProducts);
      })
      .catch((err) => {
        if (active) {
          setFeedback({ type: 'error', text: getErrorMessage(err, 'Không thể tải báo cáo doanh thu.') });
        }
      });
    return () => {
      active = false;
    };
  }, [initialRange]);

  const applyPreset = (days: number | 'month') => {
    const to = isoDaysAgo(0);
    const from =
      days === 'month'
        ? `${to.slice(0, 8)}01`
        : isoDaysAgo(days);
    setRepFrom(from);
    setRepTo(to);
    loadReport(from, to, repStoreId, repUserId);
  };

  const totalRev = byStore.reduce((s, r) => s + r.TotalRevenue, 0);
  const totalOrders = byStore.reduce((s, r) => s + r.OrderCount, 0);
  const totalCups = byStore.reduce((s, r) => s + r.TotalCups, 0);

  return (
    <div className="space-y-5">
      <FeedbackBanner feedback={feedback} onDismiss={() => setFeedback(null)} />

      {/* Filter Bar */}
      <div className={`${cardClass} space-y-3`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
            Bộ lọc thống kê
          </span>
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: 'Hôm nay', value: 0 as const },
              { label: '7 ngày', value: 7 as const },
              { label: '30 ngày', value: 30 as const },
              { label: 'Tháng này', value: 'month' as const },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => applyPreset(p.value)}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div>
            <label htmlFor="rep-from" className={labelClass}>Từ ngày</label>
            <input
              id="rep-from"
              type="date"
              value={repFrom}
              onChange={(e) => setRepFrom(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="rep-to" className={labelClass}>Đến ngày</label>
            <input
              id="rep-to"
              type="date"
              value={repTo}
              onChange={(e) => setRepTo(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="rep-store" className={labelClass}>Lọc theo Tiệm</label>
            <select
              id="rep-store"
              value={repStoreId}
              onChange={(e) => setRepStoreId(e.target.value ? Number(e.target.value) : '')}
              className={inputClass}
            >
              <option value="">Tất cả tiệm</option>
              {stores.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="rep-user" className={labelClass}>Tài khoản nhân viên</label>
            <select
              id="rep-user"
              value={repUserId}
              onChange={(e) => setRepUserId(e.target.value ? Number(e.target.value) : '')}
              className={inputClass}
            >
              <option value="">Tất cả tài khoản</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.username} ({u.fullName})</option>
              ))}
            </select>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={() => loadReport()}
            className={`w-full py-2 px-4 rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60 ${theme.accentBg} ${theme.accentHover}`}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Đang tải...' : 'Xem thống kê'}
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={`${cardClass} flex items-center justify-between gap-3`}>
          <div>
            <div className="text-xs font-bold text-slate-500 uppercase">Tổng doanh thu</div>
            <div className={`text-2xl font-extrabold mt-1 tabular-nums ${theme.accentText}`}>
              {formatVnd(totalRev)}
            </div>
          </div>
          <div className={`w-11 h-11 rounded-xl ${theme.accentLight} ${theme.accentText} flex items-center justify-center shrink-0`}>
            <CircleDollarSign className="w-5 h-5" />
          </div>
        </div>

        <div className={`${cardClass} flex items-center justify-between gap-3`}>
          <div>
            <div className="text-xs font-bold text-slate-500 uppercase">Tổng số hóa đơn</div>
            <div className="text-2xl font-extrabold text-slate-800 mt-1 tabular-nums">
              {totalOrders} <span className="text-sm font-semibold text-slate-500">đơn</span>
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
            <Receipt className="w-5 h-5" />
          </div>
        </div>

        <div className={`${cardClass} flex items-center justify-between gap-3`}>
          <div>
            <div className="text-xs font-bold text-slate-500 uppercase">Tổng sản lượng ly</div>
            <div className="text-2xl font-extrabold text-emerald-600 mt-1 tabular-nums">
              {totalCups} <span className="text-sm font-semibold text-emerald-600/80">ly</span>
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Coffee className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* By Staff & Store */}
      <div className={cardClass}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-extrabold text-slate-800">
            Sản lượng bán hàng theo từng Tiệm & Tài khoản đăng nhập
          </h3>
          <span className="text-xs font-semibold text-slate-400">{byStaff.length} dòng</span>
        </div>
        {byStaff.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-400">
            Không có dữ liệu bán hàng trong khoảng thời gian đã chọn.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-left text-xs uppercase">
                  <th className="py-2.5 pr-3">Tiệm / Chi nhánh</th>
                  <th className="py-2.5 pr-3">Tài khoản</th>
                  <th className="py-2.5 pr-3">Nhân viên</th>
                  <th className="py-2.5 text-right pr-3">Số đơn</th>
                  <th className="py-2.5 text-right pr-3">Sản lượng</th>
                  <th className="py-2.5 text-right pr-3">Ly tặng 0đ</th>
                  <th className="py-2.5 text-right">Doanh thu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {byStaff.map((r) => (
                  <tr key={`${r.StoreId}_${r.UserId}`} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-2.5 pr-3 font-semibold text-slate-700">{r.StoreName}</td>
                    <td className="py-2.5 pr-3 font-mono text-xs text-slate-600">{r.Username}</td>
                    <td className="py-2.5 pr-3 text-slate-800">{r.StaffName}</td>
                    <td className="py-2.5 pr-3 text-right font-semibold tabular-nums">{r.OrderCount}</td>
                    <td className="py-2.5 pr-3 text-right font-bold text-emerald-700 tabular-nums">{r.TotalCups} ly</td>
                    <td className="py-2.5 pr-3 text-right text-slate-500 tabular-nums">{r.GiftCups}</td>
                    <td className={`py-2.5 text-right font-extrabold tabular-nums ${theme.accentText}`}>
                      {formatVnd(r.TotalRevenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className={cardClass}>
          <h3 className="font-extrabold text-slate-800 mb-3 flex items-center gap-2">
            <StoreIcon className="w-4 h-4 text-slate-500" />
            Tổng hợp theo Tiệm
          </h3>
          {byStore.length === 0 ? (
            <div className="py-6 text-center text-sm text-slate-400">Chưa có dữ liệu theo tiệm.</div>
          ) : (
            <div className="space-y-2.5">
              {byStore.map((s) => (
                <div key={s.StoreId} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div>
                    <div className="font-bold text-sm text-slate-800">{s.StoreName}</div>
                    <div className="text-xs text-slate-500">{s.OrderCount} đơn • {s.TotalCups} ly</div>
                  </div>
                  <div className={`font-extrabold tabular-nums ${theme.accentText}`}>
                    {formatVnd(s.TotalRevenue)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={cardClass}>
          <h3 className="font-extrabold text-slate-800 mb-3 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-500" />
            Top đồ uống bán chạy
          </h3>
          {topProducts.length === 0 ? (
            <div className="py-6 text-center text-sm text-slate-400">Chưa có dữ liệu bán hàng.</div>
          ) : (
            <div className="space-y-2">
              {topProducts.map((tp, idx) => (
                <div key={tp.ProductName} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-sm">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={`w-6 h-6 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0 ${
                      idx === 0 ? 'bg-amber-100 text-amber-700' : 'bg-slate-200/70 text-slate-600'
                    }`}>
                      {idx + 1}
                    </span>
                    <span className="font-semibold text-slate-800 truncate">{tp.ProductName}</span>
                  </div>
                  <span className="text-slate-600 shrink-0 tabular-nums text-xs sm:text-sm">
                    <b>{tp.TotalCups}</b> ly • <b className={theme.accentText}>{formatVnd(tp.TotalRevenue)}</b>
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
