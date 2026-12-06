import type { StaffSalesRow, Store, StoreSalesRow, TopProductRow, User } from '../../types';
import { formatVnd, type ThemeConfig } from '../../themes';
interface ReportProps {
    repFrom: string;
    setRepFrom: (value: string) => void;
    repTo: string;
    setRepTo: (value: string) => void;
    repStoreId: number | '';
    setRepStoreId: (value: number | '') => void;
    repUserId: number | '';
    setRepUserId: (value: number | '') => void;
    stores: Store[];
    users: User[];
    totalRev: number;
    loadReport: () => void;
    theme: ThemeConfig;
    totalOrders: number;
    totalCups: number;
    byStaff: StaffSalesRow[];
    byStore: StoreSalesRow[];
    topProducts: TopProductRow[];
}

export const Report: React.FC<ReportProps> = ({ repFrom, setRepFrom, repTo, setRepTo, repStoreId, setRepStoreId, repUserId, setRepUserId, stores, users, totalRev, loadReport, theme, totalOrders, totalCups, byStaff, byStore, topProducts }) => {

    return (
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
    );
}