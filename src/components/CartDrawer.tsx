import React, { useEffect } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { FREE_SHIPPING_THRESHOLD_CAD } from '../data/slimeOptions';
import { CartItem, CustomSlimeConfig, PageRoute } from '../types';
import { calculateTotals, formatCad } from '../services/storage';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onNavigate: (route: PageRoute) => void;
}

function formatCustomSummary(cfg: CustomSlimeConfig): string {
  const charmSummary =
    cfg.charms && cfg.charms.length > 0
      ? `Charms: ${cfg.charms.map((c) => `${c.scoops}× ${c.name}`).join(', ')}`
      : 'No charms';
  return `${cfg.texture} · ${cfg.sizeMl} ml / ${cfg.sizeOz ?? 4} oz · ${charmSummary}`;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onNavigate,
}) => {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const { subtotalCad } = calculateTotals(items);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart drawer"
      className="fixed inset-0 z-50 flex justify-end bg-[#4A3F33]/30 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#F7F1E6] h-full shadow-2xl border-l border-[#E8DCC8] flex flex-col animate-calm-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#E8DCC8] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#4A3F33]" strokeWidth={1.75} />
            <h2 className="font-display text-xl font-medium text-[#4A3F33]">
              Your Cart
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart drawer"
            className="w-9 h-9 inline-flex items-center justify-center rounded-full text-[#6B5B4A] hover:text-[#4A3F33] hover:bg-[#EFE6D8] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
              <div className="w-14 h-14 rounded-full bg-[#EFE6D8] flex items-center justify-center text-[#6B5B4A]">
                <ShoppingBag className="w-6 h-6" strokeWidth={1.5} />
              </div>
              <div className="space-y-1.5 max-w-xs">
                <p className="font-display text-lg text-[#4A3F33]">
                  Your cart is quietly empty
                </p>
                <p className="text-sm text-[#6B5B4A]">
                  Explore the shop or design your own custom 125 ml / 4 oz fluffy slime.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate('home');
                  }}
                  className="px-5 py-2.5 rounded-full bg-[#EFE6D8] hover:bg-[#E8DCC8] text-xs font-medium text-[#4A3F33] transition-colors cursor-pointer"
                >
                  Back to Home / Shop
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate('create');
                  }}
                  className="px-5 py-2.5 rounded-full bg-[#5B705D] hover:bg-[#4C5F4E] text-xs font-medium text-[#FBF7F0] transition-colors cursor-pointer"
                >
                  Create Your Own
                </button>
              </div>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="bg-[#FBF7F0] border border-[#E8DCC8] rounded-2xl p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    {item.customConfig ? (
                      <span
                        aria-hidden="true"
                        className="w-9 h-9 rounded-xl border border-[#4A3F33]/15 shrink-0 mt-0.5"
                        style={{ backgroundColor: item.customConfig.colorHex }}
                      />
                    ) : item.swatchHex ? (
                      <span
                        aria-hidden="true"
                        className="w-9 h-9 rounded-xl border border-[#4A3F33]/15 shrink-0 mt-0.5"
                        style={{ backgroundColor: item.swatchHex }}
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-xl bg-[#EFE6D8] shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-[#4A3F33]">{item.name}</p>
                      {item.customConfig ? (
                        <p className="text-xs text-[#6B5B4A] leading-relaxed">
                          {formatCustomSummary(item.customConfig)}
                        </p>
                      ) : item.detailsText ? (
                        <p className="text-xs text-[#6B5B4A] leading-relaxed">
                          {item.detailsText}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.id)}
                    aria-label={`Remove ${item.name}`}
                    className="p-1.5 rounded-full text-[#6B5B4A] hover:text-[#9D4946] hover:bg-[#EFE6D8] transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="inline-flex items-center rounded-full border border-[#D8CBB8] bg-[#F7F1E6]">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.id, -1)}
                      aria-label={`Decrease quantity of ${item.name}`}
                      className="w-8 h-8 inline-flex items-center justify-center rounded-l-full text-[#4A3F33] hover:bg-[#EFE6D8] cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-7 text-center text-xs font-semibold tabular-nums text-[#4A3F33]">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.id, 1)}
                      aria-label={`Increase quantity of ${item.name}`}
                      className="w-8 h-8 inline-flex items-center justify-center rounded-r-full text-[#4A3F33] hover:bg-[#EFE6D8] cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <span className="text-sm font-semibold text-[#4A3F33] tabular-nums">
                    {formatCad(item.unitPriceCad * item.quantity)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="px-6 py-5 bg-[#EFE6D8]/80 border-t border-[#E8DCC8] space-y-4">
            <div className="space-y-2 text-xs text-[#6B5B4A]">
              <div className="flex justify-between text-sm font-semibold text-[#4A3F33]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatCad(subtotalCad)}</span>
              </div>
              <p className="text-[11px] text-[#5B705D] leading-relaxed">
                {subtotalCad >= FREE_SHIPPING_THRESHOLD_CAD
                  ? 'Free shipping unlocked ($40+ CAD). Taxes calculated at checkout.'
                  : 'Shipping & taxes calculated at checkout once your address is entered (orders $40+ CAD ship free).'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('cart');
                }}
                className="py-3 px-4 rounded-full bg-[#FBF7F0] hover:bg-[#E8DCC8] border border-[#D8CBB8] text-xs font-medium text-[#4A3F33] transition-colors cursor-pointer"
              >
                View Full Cart
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('checkout');
                }}
                className="py-3 px-4 rounded-full bg-[#5B705D] hover:bg-[#4C5F4E] text-xs font-medium text-[#FBF7F0] transition-colors cursor-pointer"
              >
                Checkout
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
