import React from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { FREE_SHIPPING_THRESHOLD_CAD } from '../data/slimeOptions';
import { CartItem, PageRoute } from '../types';
import { calculateTotals, formatCad } from '../services/storage';

interface CartPageProps {
  items: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onNavigate: (route: PageRoute) => void;
}

export const CartPage: React.FC<CartPageProps> = ({
  items,
  onUpdateQuantity,
  onRemoveItem,
  onNavigate,
}) => {
  const { subtotalCad } = calculateTotals(items);

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 animate-calm-in">
      <div className="mb-8 space-y-2">
        <p className="text-xs font-medium text-[#6B5B4A]">Cloudberry Slime Studio</p>
        <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#4A3F33]">
          Your Shopping Cart
        </h1>
      </div>

      {items.length === 0 ? (
        <div className="bg-[#FBF7F0] border border-[#E8DCC8] rounded-3xl p-10 sm:p-16 text-center max-w-2xl mx-auto space-y-5">
          <div className="w-16 h-16 rounded-full bg-[#EFE6D8] mx-auto flex items-center justify-center text-[#6B5B4A]">
            <ShoppingBag className="w-7 h-7" strokeWidth={1.5} />
          </div>
          <div className="space-y-2">
            <h2 className="font-display text-2xl font-medium text-[#4A3F33]">
              Your cart is empty
            </h2>
            <p className="text-sm sm:text-base text-[#6B5B4A]">
              Nothing here yet. Browse the shop or craft your own custom 125 ml / 4 oz
              fluffy slime jar.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="px-6 py-3 rounded-full bg-[#EFE6D8] hover:bg-[#E8DCC8] text-sm font-medium text-[#4A3F33] transition-colors cursor-pointer"
            >
              Back to Home / Shop
            </button>
            <button
              type="button"
              onClick={() => onNavigate('create')}
              className="px-6 py-3 rounded-full bg-[#5B705D] hover:bg-[#4C5F4E] text-sm font-medium text-[#FBF7F0] transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              Create Your Own Slime
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-[#FBF7F0] border border-[#E8DCC8] rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
              >
                <div className="flex items-start gap-4">
                  {item.customConfig ? (
                    <div
                      aria-hidden="true"
                      className="w-14 h-14 rounded-2xl border border-[#4A3F33]/15 shrink-0"
                      style={{ backgroundColor: item.customConfig.colorHex }}
                    />
                  ) : item.swatchHex ? (
                    <div
                      aria-hidden="true"
                      className="w-14 h-14 rounded-2xl border border-[#4A3F33]/15 shrink-0"
                      style={{ backgroundColor: item.swatchHex }}
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-2xl bg-[#EFE6D8] shrink-0" />
                  )}

                  <div className="space-y-1">
                    <h2 className="font-display text-lg font-medium text-[#4A3F33]">
                      {item.name}
                    </h2>
                    {item.customConfig ? (
                      <div className="text-xs sm:text-sm text-[#6B5B4A] space-y-0.5">
                        <p>
                          Custom {item.customConfig.texture} Slime ·{' '}
                          {item.customConfig.sizeMl} ml / {item.customConfig.sizeOz ?? 4}{' '}
                          oz · {item.customConfig.colorName}
                        </p>
                        <p>
                          {item.customConfig.charms && item.customConfig.charms.length > 0
                            ? `Charms (${item.customConfig.totalCharmScoops} scoops): ${item.customConfig.charms
                                .map((c) => `${c.scoops}× ${c.name}`)
                                .join(', ')}`
                            : 'No charms'}
                        </p>
                      </div>
                    ) : (
                      <p className="text-xs sm:text-sm text-[#6B5B4A]">
                        {item.detailsText ?? 'Fluffy · 125 ml / 4 oz'}
                      </p>
                    )}
                    <p className="text-xs text-[#6B5B4A] tabular-nums pt-0.5">
                      {formatCad(item.unitPriceCad)} each
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="inline-flex items-center rounded-full border border-[#D8CBB8] bg-[#F7F1E6]">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.id, -1)}
                      aria-label={`Decrease quantity of ${item.name}`}
                      className="w-9 h-9 inline-flex items-center justify-center rounded-l-full text-[#4A3F33] hover:bg-[#EFE6D8] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-medium tabular-nums text-[#4A3F33]">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.id, 1)}
                      aria-label={`Increase quantity of ${item.name}`}
                      className="w-9 h-9 inline-flex items-center justify-center rounded-r-full text-[#4A3F33] hover:bg-[#EFE6D8] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <span className="text-base font-semibold text-[#4A3F33] tabular-nums min-w-[6.5rem] text-right">
                    {formatCad(item.unitPriceCad * item.quantity)}
                  </span>

                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.id)}
                    aria-label={`Remove ${item.name} from cart`}
                    className="p-2 rounded-full text-[#6B5B4A] hover:text-[#9D4946] hover:bg-[#EFE6D8] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="lg:col-span-4 bg-[#FBF7F0] border border-[#E8DCC8] rounded-3xl p-6 space-y-5 lg:sticky lg:top-24">
            <h2 className="font-display text-xl font-medium text-[#4A3F33]">
              Order Summary
            </h2>
            <div className="space-y-2.5 text-sm text-[#6B5B4A]">
              <div className="flex justify-between pt-1 text-base font-semibold text-[#4A3F33]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatCad(subtotalCad)}</span>
              </div>
              <p className="text-xs text-[#5B705D] leading-relaxed pt-1 border-t border-[#E8DCC8]">
                {subtotalCad >= FREE_SHIPPING_THRESHOLD_CAD
                  ? 'Your order qualifies for free shipping ($40+ CAD). GST will be added at checkout.'
                  : 'Shipping & GST are calculated at checkout after you enter your shipping address. Orders $40+ CAD ship free.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('checkout')}
              className="w-full py-3.5 px-6 rounded-full bg-[#5B705D] hover:bg-[#4C5F4E] text-[#FBF7F0] text-sm font-medium transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              Pay Now / Checkout
              <ArrowRight className="w-4 h-4" />
            </button>
          </aside>
        </div>
      )}
    </section>
  );
};
