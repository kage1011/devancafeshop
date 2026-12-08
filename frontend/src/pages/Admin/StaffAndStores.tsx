import React, { useState } from 'react';
import { Pencil, Plus, Store as StoreIcon, UserPlus, Users } from 'lucide-react';
import { api } from '../../api';
import { getErrorMessage } from '../../helper/Helper';
import type { ThemeConfig } from '../../themes';
import type { Store, User } from '../../types';
import { cardClass, FeedbackBanner, inputClass, labelClass, type FeedbackState } from './AdminUI';

interface StaffAndStoresProps {
  stores: Store[];
  users: User[];
  theme: ThemeConfig;
  onReload: () => Promise<void>;
}

const emptyStoreForm = () => ({
  name: '',
  address: '',
  phone: '',
  isActive: true,
});

const emptyUserForm = (defaultStoreId: number | null) => ({
  username: '',
  password: '',
  fullName: '',
  role: 'Staff' as 'Admin' | 'Staff',
  storeId: defaultStoreId,
  isActive: true,
});

export const StaffAndStores: React.FC<StaffAndStoresProps> = ({
  stores,
  users,
  theme,
  onReload,
}) => {
  const defaultStoreId = stores[0]?.id ?? 1;

  const [editStoreId, setEditStoreId] = useState<number | null>(null);
  const [storeForm, setStoreForm] = useState(emptyStoreForm);
  const [savingStore, setSavingStore] = useState(false);

  const [editUserId, setEditUserId] = useState<number | null>(null);
  const [userForm, setUserForm] = useState(() => emptyUserForm(defaultStoreId));
  const [savingUser, setSavingUser] = useState(false);

  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const resetStoreForm = () => {
    setEditStoreId(null);
    setStoreForm(emptyStoreForm());
  };

  const resetUserForm = () => {
    setEditUserId(null);
    setUserForm(emptyUserForm(stores[0]?.id ?? 1));
  };

  const saveStore = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingStore(true);
    setFeedback(null);
    try {
      if (editStoreId) {
        await api.updateStore(editStoreId, storeForm);
        setFeedback({ type: 'success', text: `Đã cập nhật tiệm "${storeForm.name}".` });
      } else {
        await api.createStore(storeForm);
        setFeedback({ type: 'success', text: `Đã thêm tiệm "${storeForm.name}".` });
      }
      resetStoreForm();
      await onReload();
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err, 'Không thể lưu thông tin tiệm.') });
    } finally {
      setSavingStore(false);
    }
  };

  const saveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingUser(true);
    setFeedback(null);
    try {
      const payload = {
        ...userForm,
        storeId: userForm.storeId ?? (stores[0]?.id || 1),
      };
      if (editUserId) {
        await api.updateUser(editUserId, payload);
        setFeedback({ type: 'success', text: `Đã cập nhật tài khoản "${userForm.username}".` });
      } else {
        await api.createUser(payload);
        setFeedback({ type: 'success', text: `Đã tạo tài khoản "${userForm.username}".` });
      }
      resetUserForm();
      await onReload();
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err, 'Không thể lưu tài khoản nhân viên.') });
    } finally {
      setSavingUser(false);
    }
  };

  return (
    <div className="space-y-4">
      <FeedbackBanner feedback={feedback} onDismiss={() => setFeedback(null)} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Stores */}
        <div className="lg:col-span-5 space-y-4">
          <form onSubmit={saveStore} className={`${cardClass} space-y-3`}>
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-slate-800 flex items-center gap-2">
                <StoreIcon className={`w-4 h-4 ${theme.accentText}`} />
                {editStoreId ? 'Cập nhật Tiệm' : 'Thêm Tiệm / Chi nhánh'}
              </h3>
              {editStoreId && (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                  Đang sửa
                </span>
              )}
            </div>

            <div>
              <label htmlFor="store-name" className={labelClass}>Tên tiệm</label>
              <input
                id="store-name"
                required
                placeholder="VD: Devan Cafe - Quận 7"
                value={storeForm.name}
                onChange={(e) => setStoreForm({ ...storeForm, name: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="store-addr" className={labelClass}>Địa chỉ</label>
              <input
                id="store-addr"
                placeholder="Số nhà, đường, quận..."
                value={storeForm.address}
                onChange={(e) => setStoreForm({ ...storeForm, address: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="store-phone" className={labelClass}>Số điện thoại</label>
              <input
                id="store-phone"
                placeholder="09xx xxx xxx"
                value={storeForm.phone}
                onChange={(e) => setStoreForm({ ...storeForm, phone: e.target.value })}
                className={inputClass}
              />
            </div>

            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={storeForm.isActive}
                onChange={(e) => setStoreForm({ ...storeForm, isActive: e.target.checked })}
                className="rounded border-slate-300"
              />
              Đang hoạt động
            </label>

            <div className="flex gap-2 pt-1">
              {editStoreId && (
                <button
                  type="button"
                  onClick={resetStoreForm}
                  className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer transition"
                >
                  Hủy
                </button>
              )}
              <button
                type="submit"
                disabled={savingStore}
                className={`flex-1 py-2 rounded-xl text-white font-bold text-sm cursor-pointer transition disabled:opacity-60 flex items-center justify-center gap-1.5 ${theme.accentBg} ${theme.accentHover}`}
              >
                {!editStoreId && <Plus className="w-4 h-4" />}
                {savingStore ? 'Đang lưu...' : editStoreId ? 'Lưu Tiệm' : 'Thêm Tiệm'}
              </button>
            </div>
          </form>

          <div className={`${cardClass} space-y-2.5`}>
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-slate-800 text-sm">Danh sách Tiệm</h4>
              <span className="text-xs font-semibold text-slate-400">{stores.length} chi nhánh</span>
            </div>
            {stores.length === 0 ? (
              <div className="py-6 text-center text-sm text-slate-400">Chưa có tiệm nào.</div>
            ) : (
              stores.map((s) => (
                <div
                  key={s.id}
                  className={`p-3 rounded-xl border flex items-center justify-between gap-2 transition-colors ${
                    editStoreId === s.id
                      ? 'bg-amber-50/50 border-amber-200'
                      : 'bg-slate-50 border-slate-100'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-800 truncate">{s.name}</span>
                      {!s.isActive && (
                        <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-600 text-[10px] font-bold">
                          Ngưng
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 truncate mt-0.5">
                      {[s.address, s.phone].filter(Boolean).join(' • ') || 'Chưa cập nhật địa chỉ/SĐT'}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`Sửa tiệm ${s.name}`}
                    onClick={() => {
                      setEditStoreId(s.id);
                      setStoreForm({
                        name: s.name,
                        address: s.address || '',
                        phone: s.phone || '',
                        isActive: s.isActive,
                      });
                    }}
                    className="p-1.5 rounded-lg text-slate-500 hover:bg-orange-100 hover:text-orange-600 cursor-pointer transition shrink-0"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Staff Accounts */}
        <div className="lg:col-span-7 space-y-4">
          <form onSubmit={saveUser} className={`${cardClass} space-y-3`}>
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-slate-800 flex items-center gap-2">
                <UserPlus className={`w-4 h-4 ${theme.accentText}`} />
                {editUserId ? 'Cập nhật tài khoản nhân viên' : 'Tạo tài khoản nhân viên theo Tiệm'}
              </h3>
              {editUserId && (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                  Đang sửa
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="user-username" className={labelClass}>Tên đăng nhập</label>
                <input
                  id="user-username"
                  required
                  placeholder="VD: nv_q7"
                  value={userForm.username}
                  onChange={(e) => setUserForm({ ...userForm, username: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="user-password" className={labelClass}>
                  {editUserId ? 'Mật khẩu mới' : 'Mật khẩu'}
                </label>
                <input
                  id="user-password"
                  type="password"
                  placeholder={editUserId ? 'Để trống nếu giữ nguyên' : 'Mặc định 123456'}
                  value={userForm.password}
                  onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="user-fullname" className={labelClass}>Họ tên nhân viên</label>
                <input
                  id="user-fullname"
                  required
                  placeholder="Nguyễn Văn A..."
                  value={userForm.fullName}
                  onChange={(e) => setUserForm({ ...userForm, fullName: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="user-store" className={labelClass}>Phân bổ tiệm</label>
                <select
                  id="user-store"
                  value={userForm.storeId ?? ''}
                  onChange={(e) =>
                    setUserForm({
                      ...userForm,
                      storeId: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                  className={inputClass}
                >
                  {stores.map((s) => (
                    <option key={s.id} value={s.id}>Thuộc tiệm: {s.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="user-role" className={labelClass}>Vai trò</label>
                <select
                  id="user-role"
                  value={userForm.role}
                  onChange={(e) =>
                    setUserForm({ ...userForm, role: e.target.value as 'Admin' | 'Staff' })
                  }
                  className={inputClass}
                >
                  <option value="Staff">Nhân viên bán hàng (Staff)</option>
                  <option value="Admin">Chủ cửa hàng (Admin)</option>
                </select>
              </div>
              <div className="flex items-end pb-2">
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={userForm.isActive}
                    onChange={(e) => setUserForm({ ...userForm, isActive: e.target.checked })}
                    className="rounded border-slate-300"
                  />
                  Đang hoạt động
                </label>
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              {editUserId && (
                <button
                  type="button"
                  onClick={resetUserForm}
                  className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer transition"
                >
                  Hủy
                </button>
              )}
              <button
                type="submit"
                disabled={savingUser}
                className={`flex-1 py-2.5 rounded-xl text-white font-bold text-sm cursor-pointer transition disabled:opacity-60 ${theme.accentBg} ${theme.accentHover}`}
              >
                {savingUser ? 'Đang lưu...' : editUserId ? 'Lưu tài khoản' : 'Tạo tài khoản'}
              </button>
            </div>
          </form>

          <div className={cardClass}>
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-bold text-slate-800 flex items-center gap-2">
                <Users className="w-4 h-4 text-slate-500" />
                Danh sách tài khoản & Phân bổ tiệm
              </h4>
              <span className="text-xs font-semibold text-slate-400">{users.length} tài khoản</span>
            </div>

            {users.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-400">Chưa có tài khoản nào.</div>
            ) : (
              <div className="divide-y divide-slate-100">
                {users.map((u) => (
                  <div
                    key={u.id}
                    className={`py-2.5 px-2 -mx-2 rounded-xl flex items-center justify-between text-sm transition-colors ${
                      editUserId === u.id ? 'bg-amber-50/50' : 'hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-800">{u.fullName}</span>
                        <span className="font-mono text-xs text-slate-500">({u.username})</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            u.role === 'Admin'
                              ? 'bg-purple-100 text-purple-700'
                              : 'bg-sky-100 text-sky-700'
                          }`}
                        >
                          {u.role === 'Admin' ? 'Chủ cửa hàng' : 'Nhân viên'}
                        </span>
                        {!u.isActive && (
                          <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-600 text-[11px] font-bold">
                            Đã khóa
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        Tiệm: <b className="text-slate-700">{u.storeName || 'Chưa gán'}</b>
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label={`Sửa tài khoản ${u.fullName}`}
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
                      className="p-2 rounded-lg text-slate-500 hover:bg-orange-100 hover:text-orange-600 cursor-pointer transition shrink-0"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
