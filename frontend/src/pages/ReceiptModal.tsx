import React from 'react';
import { Printer, X, CheckCircle2 } from 'lucide-react';
import type { OrderReceipt } from '../types';
import { formatVnd } from '../themes';

interface ReceiptModalProps {
  receipt: OrderReceipt;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ receipt, onClose }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[92vh] flex flex-col overflow-hidden">
        <div className="no-print flex items-center justify-between px-5 py-3.5 border-b border-slate-100 bg-emerald-50">
          <div className="flex items-center gap-2 text-emerald-700 font-bold">
            <CheckCircle2 className="w-5 h-5" />
            Thanh toán thành công!
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-emerald-100 text-slate-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 flex-1">
          <div id="printable-receipt" className="text-slate-800 text-xs leading-relaxed">
            <div className="text-center border-b border-dashed border-slate-300 pb-3 mb-3">
              <h2 className="text-base font-extrabold uppercase tracking-wide">
                {receipt.storeName}
              </h2>
              {receipt.storeAddress && <p className="text-[11px] text-slate-600">{receipt.storeAddress}</p>}
              {receipt.storePhone && <p className="text-[11px] text-slate-600">ĐT: {receipt.storePhone}</p>}
              <div className="mt-2 font-bold text-sm">HÓA ĐƠN BÁN HÀNG</div>
              <div className="text-[11px] text-slate-500">Mã: {receipt.orderCode}</div>
            </div>

            <div className="space-y-0.5 text-[11px] mb-3 border-b border-dashed border-slate-300 pb-2.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Thời gian:</span>
                <span>{new Date(receipt.createdAt).toLocaleString('vi-VN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Thu ngân:</span>
                <span className="font-medium">{receipt.staffName}</span>
              </div>
              {receipt.memberPhone && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Thành viên:</span>
                  <span className="font-medium">
                    {receipt.memberName ? `${receipt.memberName} (${receipt.memberPhone})` : receipt.memberPhone}
                  </span>
                </div>
              )}
            </div>

            <table className="w-full text-[11px] mb-3 border-b border-dashed border-slate-300">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="text-left py-1">Món</th>
                  <th className="text-right py-1">Giá gốc</th>
                  <th className="text-right py-1">KM</th>
                  <th className="text-right py-1">Thực tế</th>
                  <th className="text-center py-1">SL</th>
                  <th className="text-right py-1">Thành tiền</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {receipt.items.map((item) => {
                  let toppings: { name: string; price: number }[] = [];
                  try {
                    if (item.toppingsJson) toppings = JSON.parse(item.toppingsJson);
                  } catch {}
                  return (
                    <tr key={item.id} className="align-top">
                      <td className="py-1.5 pr-1">
                        <div className="font-semibold">
                          {item.productName}
                          {item.isGift && (
                            <span className="ml-1 px-1 py-0.5 rounded bg-emerald-100 text-emerald-700 text-[9px] font-bold">
                              TẶNG 0Đ
                            </span>
                          )}
                        </div>
                        {toppings.length > 0 && (
                          <div className="text-[10px] text-slate-500">
                            + {toppings.map((t) => `${t.name} (${formatVnd(t.price)})`).join(', ')}
                          </div>
                        )}
                      </td>
                      <td className="text-right py-1.5 text-slate-500">
                        {formatVnd(item.originalPrice)}
                      </td>
                      <td className="text-right py-1.5 text-rose-600 font-medium">
                        {item.discountPercent > 0 ? `-${item.discountPercent}%` : '-'}
                      </td>
                      <td className="text-right py-1.5 font-medium">
                        {formatVnd(item.effectiveUnitPrice + item.toppingsTotalPerCup)}
                      </td>
                      <td className="text-center py-1.5 font-semibold">{item.quantity}</td>
                      <td className="text-right py-1.5 font-bold">{formatVnd(item.lineTotal)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span>Tạm tính:</span>
                <span>{formatVnd(receipt.subTotal)}</span>
              </div>
              {receipt.memberDiscountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Ưu đãi thành viên (-{receipt.memberDiscountPercent}%):</span>
                  <span>-{formatVnd(receipt.memberDiscountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-extrabold border-t border-slate-200 pt-1.5 mt-1.5">
                <span>TỔNG THANH TOÁN:</span>
                <span>{formatVnd(receipt.finalTotal)}</span>
              </div>
              <div className="flex justify-between text-[11px] text-slate-600 pt-1">
                <span>Phương thức:</span>
                <span className="font-semibold">
                  {receipt.paymentMethod === 'Cash' ? 'Tiền mặt' : 'Chuyển khoản'}
                </span>
              </div>
              {receipt.paymentMethod === 'Cash' && (
                <>
                  <div className="flex justify-between text-[11px] text-slate-600">
                    <span>Tiền khách đưa:</span>
                    <span>{formatVnd(receipt.cashReceived)}</span>
                  </div>
                  <div className="flex justify-between text-[11px] font-bold text-slate-800">
                    <span>Tiền thừa trả khách:</span>
                    <span>{formatVnd(receipt.changeAmount)}</span>
                  </div>
                </>
              )}
            </div>

            <div className="text-center mt-4 pt-3 border-t border-dashed border-slate-300 text-[11px] text-slate-500">
              Cảm ơn quý khách & Hẹn gặp lại!
            </div>
          </div>
        </div>

        <div className="no-print p-4 border-t border-slate-100 bg-slate-50 flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-slate-200 font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            Đóng
          </button>
          <button
            onClick={handlePrint}
            className="flex-1 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold flex items-center justify-center gap-2 shadow cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            In hóa đơn
          </button>
        </div>
      </div>
    </div>
  );
};
