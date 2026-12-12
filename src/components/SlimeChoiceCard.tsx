import React, { useState } from 'react';
import { Image as ImageIcon, Minus, Plus, ShoppingBag } from 'lucide-react';
import {
  EXTRA_CHARM_SCOOP_PRICE_CAD,
  MAX_EXTRA_SCOOPS,
} from '../data/slimeChoices';
import { SlimeChoice } from '../types';
import { formatCad } from '../services/storage';

interface SlimeChoiceCardProps {
  choice: SlimeChoice;
  getCartQuantity: (choiceId: string, extraScoops: number) => number;
  onAddChoice: (choice: SlimeChoice, extraScoops: number, quantity: number) => void;
  onUpdateChoiceQuantity: (
    choiceId: string,
    extraScoops: number,
    delta: number
  ) => void;
  onOpenCart: () => void;
}

export const SlimeChoiceCard: React.FC<SlimeChoiceCardProps> = ({
  choice,
  getCartQuantity,
  onAddChoice,
  onUpdateChoiceQuantity,
  onOpenCart,
}) => {
  const [extraScoops, setExtraScoops] = useState<number>(0);
  const [imgErr, setImgErr] = useState<boolean>(false);

  const unitPriceCad =
    choice.basePriceCad + extraScoops * EXTRA_CHARM_SCOOP_PRICE_CAD;
  const totalScoops = 1 + extraScoops;
  const cartQty = getCartQuantity(choice.id, extraScoops);

  return (
    <article className="bg-[#FBF7F0] border border-[#E8DCC8] rounded-3xl overflow-hidden shadow-xs hover:shadow-sm hover:-translate-y-0.5 transition-all duration-200 flex flex-col">
      {/* Empty Photo Slot Above Each Slime Choice */}
      <div className="aspect-[4/3] bg-[#EFE6D8]/75 border-b border-[#E8DCC8] relative overflow-hidden">
        {choice.imageUrl && !imgErr ? (
          <img
            src={choice.imageUrl}
            alt={choice.name}
            referrerPolicy="no-referrer"
            onError={() => setImgErr(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-5 text-center">
            <div className="w-11 h-11 rounded-2xl border border-dashed border-[#CBBBA4] bg-[#F7F1E6]/80 flex items-center justify-center text-[#877664] mb-2">
              <ImageIcon className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <span className="text-xs text-[#877664]">Photo coming soon</span>
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-display text-lg font-medium text-[#4A3F33] leading-snug">
              {choice.name}
            </h3>
            <span className="text-sm font-semibold text-[#4A3F33] tabular-nums shrink-0">
              {formatCad(unitPriceCad)}
            </span>
          </div>

          <p className="text-xs text-[#6B5B4A]">
            Fluffy · 125 ml / 4 oz
          </p>

          <div className="flex items-start gap-2 pt-0.5">
            <span
              aria-hidden="true"
              className="w-3 h-3 rounded-full border border-[#4A3F33]/15 shrink-0 mt-0.5"
              style={{ backgroundColor: choice.accentHex }}
            />
            <p className="text-xs text-[#6B5B4A] leading-relaxed">
              Includes 1 scoop of <span className="font-medium text-[#4A3F33]">{choice.charmName}</span>{' '}
              ({choice.charmDescription.toLowerCase()}).
            </p>
          </div>
        </div>

        <div className="space-y-3 pt-2 border-t border-[#E8DCC8]">
          {/* Extra Charm Scoops Selector (0, 1, or 2 extra scoops at $0.75 CAD each) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#4A3F33]">
                Extra charm scoops
              </span>
              <span className="text-[#6B5B4A] tabular-nums">
                {totalScoops} {totalScoops === 1 ? 'scoop' : 'scoops'} total
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {[0, 1, 2].map((extra) => {
                const active = extraScoops === extra;
                return (
                  <button
                    key={extra}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setExtraScoops(extra)}
                    className={`py-1.5 px-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer tabular-nums ${
                      active
                        ? 'bg-[#4A3F33] text-[#FBF7F0] border-[#4A3F33]'
                        : 'bg-[#F7F1E6] text-[#4A3F33] border-[#D8CBB8] hover:bg-[#EFE6D8]'
                    }`}
                  >
                    {extra === 0
                      ? 'Included'
                      : `+${extra} (+$${(extra * EXTRA_CHARM_SCOOP_PRICE_CAD).toFixed(2)})`}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-[#6B5B4A]">
              Add up to {MAX_EXTRA_SCOOPS} extra scoops (+$0.75 CAD each)
            </p>
          </div>

          {/* Add to Cart first; Quantity Stepper appears only after adding to cart */}
          <div className="flex items-center gap-2.5 pt-1">
            {cartQty === 0 ? (
              <button
                type="button"
                onClick={() => onAddChoice(choice, extraScoops, 1)}
                className="w-full py-2.5 px-4 rounded-full bg-[#5B705D] hover:bg-[#4C5F4E] text-[#FBF7F0] text-xs font-medium transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                Add to Cart · {formatCad(unitPriceCad)}
              </button>
            ) : (
              <>
                <div className="inline-flex items-center rounded-full border border-[#D8CBB8] bg-[#F7F1E6] animate-calm-in">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateChoiceQuantity(choice.id, extraScoops, -1)
                    }
                    aria-label={`Decrease quantity for ${choice.name}`}
                    className="w-8 h-9 inline-flex items-center justify-center rounded-l-full text-[#4A3F33] hover:bg-[#EFE6D8] cursor-pointer"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-6 text-center text-xs font-semibold tabular-nums text-[#4A3F33]">
                    {cartQty}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateChoiceQuantity(choice.id, extraScoops, 1)
                    }
                    aria-label={`Increase quantity for ${choice.name}`}
                    className="w-8 h-9 inline-flex items-center justify-center rounded-r-full text-[#4A3F33] hover:bg-[#EFE6D8] cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onOpenCart}
                  className="flex-1 py-2.5 px-3.5 rounded-full bg-[#EFE6D8] hover:bg-[#E8DCC8] text-[#4A3F33] text-xs font-medium transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  In Cart · {formatCad(unitPriceCad * cartQty)}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
