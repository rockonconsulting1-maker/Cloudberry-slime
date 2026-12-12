import React from 'react';
import { Check, ArrowRight } from 'lucide-react';
import { Order, PageRoute } from '../types';
import { formatCad } from '../services/storage';

interface ConfirmationPageProps {
  order: Order | null;
  onNavigate: (route: PageRoute) => void;
}

export const ConfirmationPage: React.FC<ConfirmationPageProps> = ({
  order,
  onNavigate,
}) => {
  if (!order) {
    return (
      <section className="max-w-2xl mx-auto px-4 sm:px-6 py-16 text-center space-y-5 animate-calm-in">
        <h1 className="font-display text-3xl font-medium text-[#4A3F33]">
          No recent order found
        </h1>
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="px-6 py-3 rounded-full bg-[#5B705D] text-[#FBF7F0] text-sm font-medium cursor-pointer"
        >
          Return Home
        </button>
      </section>
    );
  }

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 animate-calm-in">
      <div className="bg-[#FBF7F0] border border-[#E8DCC8] rounded-3xl p-8 sm:p-12 space-y-8">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#5B705D] text-[#FBF7F0] mx-auto flex items-center justify-center">
            <Check className="w-6 h-6" />
          </div>
          <p className="text-xs font-medium text-[#5B705D]">
            Order {order.orderNumber} Confirmed · {order.status}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#4A3F33]">
            Thank you for your order, {order.shippingAddress.firstName}
          </h1>
          <p className="text-sm sm:text-base text-[#6B5B4A] max-w-lg mx-auto leading-relaxed">
            We have received your order and will begin mixing your small batch shortly.
            A receipt has been prepared for {order.shippingAddress.email}.
          </p>
        </div>

        {/* Item Summary */}
        <div className="border-t border-b border-[#E8DCC8] py-6 space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6B5B4A]">
            What You Ordered
          </h2>
          <div className="space-y-3">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-[#4A3F33]">
                    {item.name} × {item.quantity}
                  </p>
                  {item.customConfig ? (
                    <p className="text-xs text-[#6B5B4A]">
                      {item.customConfig.texture} · {item.customConfig.sizeMl} ml /{' '}
                      {item.customConfig.sizeOz ?? 4} oz ·{' '}
                      {item.customConfig.colorName}
                      {item.customConfig.charms && item.customConfig.charms.length > 0
                        ? ` · ${item.customConfig.charms
                            .map((c) => `${c.scoops}× ${c.name}`)
                            .join(', ')}`
                        : ' · No charms'}
                    </p>
                  ) : item.detailsText ? (
                    <p className="text-xs text-[#6B5B4A]">{item.detailsText}</p>
                  ) : null}
                </div>
                <span className="text-sm font-medium text-[#4A3F33] tabular-nums">
                  {formatCad(item.unitPriceCad * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Totals & Payment summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          <div className="space-y-1 text-[#6B5B4A]">
            <p className="font-semibold text-[#4A3F33]">Shipping To</p>
            <p>
              {order.shippingAddress.firstName} {order.shippingAddress.lastName}
            </p>
            <p>{order.shippingAddress.street}</p>
            {(order.shippingAddress.boxNumber || order.shippingAddress.apartment) && (
              <p>Box / Unit: {order.shippingAddress.boxNumber || order.shippingAddress.apartment}</p>
            )}
            <p>
              {order.shippingAddress.city}
              {order.shippingAddress.province ? `, ${order.shippingAddress.province}` : ''}{' '}
              {order.shippingAddress.postalCode}
            </p>
            <p>{order.shippingAddress.country}</p>
            <p className="pt-1 text-xs">
              Paid via {order.paymentSummary.brand} ending in {order.paymentSummary.last4}
            </p>
          </div>

          <div className="space-y-1.5 text-[#6B5B4A]">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="tabular-nums text-[#4A3F33]">
                {formatCad(order.subtotalCad)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span className="tabular-nums text-[#4A3F33]">
                {order.shippingCad === 0 ? 'Free ($0.00 CAD)' : formatCad(order.shippingCad)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>GST (5%)</span>
              <span className="tabular-nums text-[#4A3F33]">{formatCad(order.gstCad)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#E8DCC8] font-semibold text-[#4A3F33]">
              <span>Total Paid</span>
              <span className="tabular-nums">{formatCad(order.totalCad)}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('account')}
            className="px-6 py-3 rounded-full bg-[#EFE6D8] hover:bg-[#E8DCC8] text-sm font-medium text-[#4A3F33] transition-colors cursor-pointer"
          >
            View Order History
          </button>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="px-6 py-3 rounded-full bg-[#5B705D] hover:bg-[#4C5F4E] text-sm font-medium text-[#FBF7F0] transition-colors inline-flex items-center gap-2 cursor-pointer"
          >
            Back to Home
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
