import React, { useRef, useState } from 'react';
import { Check, Minus, Plus, RotateCcw, ShoppingBag, Sparkles } from 'lucide-react';
import {
  BASE_CUSTOM_SLIME_PRICE_CAD,
  CHARM_SCOOP_PRICE_CAD,
  FIXED_TEXTURE,
  FRUIT_CHARMS,
  FRUIT_CHARMS_PHOTO,
  MAX_CHARM_KINDS_PER_SLIME,
  MAX_CHARM_SCOOPS_PER_SLIME,
  SLIME_COLORS,
  SLIME_MIXINS,
  STANDARD_JAR_LABEL,
  STANDARD_JAR_ML,
  STANDARD_JAR_OZ,
} from '../data/slimeOptions';
import { CustomSlimeConfig, SelectedCharmScoop } from '../types';
import { formatCad } from '../services/storage';
import { SlimeJarPreview } from '../components/SlimeJarPreview';

interface SlimeDraft {
  uid: string;
  colorId: string;
  charmScoops: Record<string, number>;
}

interface CreateYourOwnPageProps {
  onAddCustomSlimes: (
    items: { config: CustomSlimeConfig; unitPriceCad: number }[]
  ) => void;
}

function createEmptyDraft(index: number): SlimeDraft {
  return {
    uid: `draft_${Date.now()}_${index}_${Math.random().toString(36).slice(2, 6)}`,
    colorId: '',
    charmScoops: {},
  };
}

function getTotalScoops(charmScoops: Record<string, number>): number {
  return Object.values(charmScoops).reduce((sum, n) => sum + n, 0);
}

function getDistinctKindCount(charmScoops: Record<string, number>): number {
  return Object.values(charmScoops).filter((n) => n > 0).length;
}

export const CreateYourOwnPage: React.FC<CreateYourOwnPageProps> = ({
  onAddCustomSlimes,
}) => {
  const [slimeCount, setSlimeCount] = useState<number>(1);
  const [countInput, setCountInput] = useState<string>('1');
  const [drafts, setDrafts] = useState<SlimeDraft[]>(() => [createEmptyDraft(1)]);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [charmImgErr, setCharmImgErr] = useState(false);

  const formRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const applySlimeCount = (nextCount: number) => {
    const normalized = Math.max(1, Math.floor(nextCount));
    setSlimeCount(normalized);
    setDrafts((prev) => {
      if (normalized === prev.length) return prev;
      if (normalized < prev.length) return prev.slice(0, normalized);
      const additions = Array.from({ length: normalized - prev.length }, (_, i) =>
        createEmptyDraft(prev.length + i + 1)
      );
      return [...prev, ...additions];
    });
  };

  const handleCountChange = (nextCount: number) => {
    const normalized = Math.max(1, Math.floor(nextCount));
    setCountInput(String(normalized));
    applySlimeCount(normalized);
  };

  const selectColor = (uid: string, colorId: string) => {
    setDrafts((prev) =>
      prev.map((d) => (d.uid === uid ? { ...d, colorId } : d))
    );
    setFormErrors((prev) => {
      if (!prev[uid]) return prev;
      const copy = { ...prev };
      delete copy[uid];
      return copy;
    });
  };

  const adjustCharmScoop = (uid: string, charmId: string, delta: number) => {
    setDrafts((prev) =>
      prev.map((d) => {
        if (d.uid !== uid) return d;
        const current = d.charmScoops[charmId] ?? 0;
        const totalScoops = getTotalScoops(d.charmScoops);
        const distinctKinds = getDistinctKindCount(d.charmScoops);

        if (delta > 0) {
          if (totalScoops >= MAX_CHARM_SCOOPS_PER_SLIME) return d;
          if (current === 0 && distinctKinds >= MAX_CHARM_KINDS_PER_SLIME) return d;
          return {
            ...d,
            charmScoops: { ...d.charmScoops, [charmId]: current + 1 },
          };
        }

        if (delta < 0) {
          if (current <= 0) return d;
          const nextScoops = { ...d.charmScoops };
          if (current === 1) {
            delete nextScoops[charmId];
          } else {
            nextScoops[charmId] = current - 1;
          }
          return { ...d, charmScoops: nextScoops };
        }

        return d;
      })
    );
  };

  const clearCharms = (uid: string) => {
    setDrafts((prev) =>
      prev.map((d) => (d.uid === uid ? { ...d, charmScoops: {} } : d))
    );
  };

  const grandTotalCad = drafts.reduce((sum, d) => {
    const scoops = getTotalScoops(d.charmScoops);
    return sum + BASE_CUSTOM_SLIME_PRICE_CAD + scoops * CHARM_SCOOP_PRICE_CAD;
  }, 0);

  const handleAddAllToCart = (e: React.FormEvent) => {
    e.preventDefault();

    const errors: Record<string, string> = {};
    let firstInvalidUid: string | null = null;

    drafts.forEach((d, idx) => {
      if (!d.colorId) {
        errors[d.uid] = `Please choose a colour for Slime #${idx + 1}.`;
        if (!firstInvalidUid) firstInvalidUid = d.uid;
      }
    });

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      if (firstInvalidUid && formRefs.current[firstInvalidUid]) {
        formRefs.current[firstInvalidUid]?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }
      return;
    }

    const builtItems = drafts.map((d) => {
      const color =
        SLIME_COLORS.find((c) => c.id === d.colorId) ?? SLIME_COLORS[0];
      const charms: SelectedCharmScoop[] = FRUIT_CHARMS.filter(
        (c) => (d.charmScoops[c.id] ?? 0) > 0
      ).map((c) => ({
        charmId: c.id,
        number: c.number,
        name: c.name,
        scoops: d.charmScoops[c.id],
      }));
      const totalCharmScoops = charms.reduce((s, c) => s + c.scoops, 0);
      const unitPriceCad =
        BASE_CUSTOM_SLIME_PRICE_CAD + totalCharmScoops * CHARM_SCOOP_PRICE_CAD;

      const config: CustomSlimeConfig = {
        colorId: color.id,
        colorName: color.name,
        colorHex: color.hex,
        charms,
        totalCharmScoops,
        texture: FIXED_TEXTURE,
        sizeMl: STANDARD_JAR_ML,
        sizeOz: STANDARD_JAR_OZ,
      };

      return { config, unitPriceCad };
    });

    onAddCustomSlimes(builtItems);
    setSlimeCount(1);
    setCountInput('1');
    setDrafts([createEmptyDraft(1)]);
    setFormErrors({});
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 animate-calm-in">
      {/* Page Intro */}
      <div className="max-w-3xl space-y-3 mb-8">
        <p className="text-xs font-medium text-[#6B5B4A]">
          Custom Slime Studio · {STANDARD_JAR_LABEL} · {FIXED_TEXTURE} Slime
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#4A3F33]">
          Create Your Own Slime
        </h1>
        <p className="text-sm sm:text-base text-[#6B5B4A] leading-relaxed">
          Every {STANDARD_JAR_LABEL} jar is {formatCad(BASE_CUSTOM_SLIME_PRICE_CAD)} without
          charms, made in our signature whipped fluffy texture. Add up to{' '}
          {MAX_CHARM_SCOOPS_PER_SLIME} scoops of fruit clay charms at{' '}
          {formatCad(CHARM_SCOOP_PRICE_CAD)} per scoop.
        </p>
      </div>

      {/* TOP OVER EVERYTHING: Slime Quantity Selector */}
      <div className="bg-[#FBF7F0] border border-[#E8DCC8] rounded-3xl p-6 sm:p-8 mb-10 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h2 className="font-display text-xl sm:text-2xl font-medium text-[#4A3F33]">
              1. How many slimes would you like to create?
            </h2>
            <p className="text-sm text-[#6B5B4A]">
              Pick the number of jars you want—each slime gets its own form below so you
              can customize every jar individually.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  aria-pressed={slimeCount === num}
                  onClick={() => handleCountChange(num)}
                  className={`w-10 h-10 rounded-full text-sm font-semibold tabular-nums border transition-colors cursor-pointer ${
                    slimeCount === num
                      ? 'bg-[#4A3F33] text-[#FBF7F0] border-[#4A3F33]'
                      : 'bg-[#F7F1E6] text-[#4A3F33] border-[#D8CBB8] hover:bg-[#EFE6D8]'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center rounded-full border border-[#D8CBB8] bg-[#F7F1E6] px-1">
              <button
                type="button"
                onClick={() => handleCountChange(slimeCount - 1)}
                disabled={slimeCount <= 1}
                aria-label="Decrease number of slimes"
                className="w-9 h-9 inline-flex items-center justify-center rounded-full text-[#4A3F33] hover:bg-[#EFE6D8] disabled:opacity-40 cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <label htmlFor="custom-slime-count" className="sr-only">
                Number of slimes
              </label>
              <input
                id="custom-slime-count"
                type="number"
                min={1}
                inputMode="numeric"
                value={countInput}
                onChange={(e) => {
                  const raw = e.target.value;
                  setCountInput(raw);
                  const parsed = parseInt(raw, 10);
                  if (!Number.isNaN(parsed) && parsed >= 1) {
                    applySlimeCount(parsed);
                  }
                }}
                onBlur={() => setCountInput(String(slimeCount))}
                className="w-12 text-center bg-transparent text-sm font-semibold tabular-nums text-[#4A3F33] focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
              <span className="pr-2 text-sm text-[#6B5B4A]">
                {slimeCount === 1 ? 'slime' : 'slimes'}
              </span>
              <button
                type="button"
                onClick={() => handleCountChange(slimeCount + 1)}
                aria-label="Increase number of slimes"
                className="w-9 h-9 inline-flex items-center justify-center rounded-full text-[#4A3F33] hover:bg-[#EFE6D8] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* N Individual Custom Slime Forms */}
      <form onSubmit={handleAddAllToCart} noValidate className="space-y-12">
        {drafts.map((draft, idx) => {
          const slimeNumber = idx + 1;
          const selectedColor =
            SLIME_COLORS.find((c) => c.id === draft.colorId) ?? null;
          const totalScoops = getTotalScoops(draft.charmScoops);
          const distinctKinds = getDistinctKindCount(draft.charmScoops);
          const selectedCharms: SelectedCharmScoop[] = FRUIT_CHARMS.filter(
            (c) => (draft.charmScoops[c.id] ?? 0) > 0
          ).map((c) => ({
            charmId: c.id,
            number: c.number,
            name: c.name,
            scoops: draft.charmScoops[c.id],
          }));
          const jarPriceCad =
            BASE_CUSTOM_SLIME_PRICE_CAD + totalScoops * CHARM_SCOOP_PRICE_CAD;
          const errorMsg = formErrors[draft.uid];

          return (
            <div
              key={draft.uid}
              ref={(el) => {
                formRefs.current[draft.uid] = el;
              }}
              className={`bg-[#FBF7F0] border rounded-3xl p-6 sm:p-8 lg:p-10 space-y-10 transition-colors ${
                errorMsg ? 'border-[#9D4946]' : 'border-[#E8DCC8]'
              }`}
            >
              {/* Form Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 border-b border-[#E8DCC8]">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-[#6B5B4A]">
                    Form {slimeNumber} of {slimeCount} · {STANDARD_JAR_LABEL} ·{' '}
                    {FIXED_TEXTURE}
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#4A3F33]">
                    Slime #{slimeNumber}
                    {selectedColor ? ` — ${selectedColor.name}` : ''}
                  </h3>
                </div>

                <span className="text-xs font-medium text-[#6B5B4A]">
                  {selectedColor ? (
                    <span className="text-[#5B705D] inline-flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      Colour chosen
                    </span>
                  ) : (
                    <span className="text-[#9D4946]">Select a colour to complete</span>
                  )}
                </span>
              </div>

              {/* Top Split: Live Jar Preview + Colour + Mix-ins */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-4">
                  <SlimeJarPreview
                    color={selectedColor}
                    charms={selectedCharms}
                    slimeIndex={slimeNumber}
                  />
                </div>

                <div className="lg:col-span-8 space-y-8">
                  {/* Fixed specs confirmation */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="bg-[#EFE6D8]/70 border border-[#E8DCC8] rounded-2xl p-3.5">
                      <p className="text-xs text-[#6B5B4A]">Texture</p>
                      <p className="text-sm font-semibold text-[#4A3F33] mt-0.5">
                        Fluffy
                      </p>
                    </div>
                    <div className="bg-[#EFE6D8]/70 border border-[#E8DCC8] rounded-2xl p-3.5">
                      <p className="text-xs text-[#6B5B4A]">Container Size</p>
                      <p className="text-sm font-semibold text-[#4A3F33] mt-0.5 tabular-nums">
                        {STANDARD_JAR_LABEL}
                      </p>
                    </div>
                  </div>

                  {/* Colour Picker (7 colours only) */}
                  <fieldset className="space-y-3">
                    <legend className="text-sm font-semibold text-[#4A3F33]">
                      Choose a Colour <span className="text-[#9D4946]">*</span>
                      {selectedColor && (
                        <span className="font-normal text-[#6B5B4A] ml-2">
                          {selectedColor.name}
                        </span>
                      )}
                    </legend>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {SLIME_COLORS.map((color) => {
                        const isSelected = draft.colorId === color.id;
                        return (
                          <button
                            key={color.id}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => selectColor(draft.uid, color.id)}
                            className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-[#F7F1E6] border-[#4A3F33] shadow-xs'
                                : 'bg-[#F7F1E6]/60 border-[#E8DCC8] hover:border-[#CBBBA4]'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className="w-6 h-6 rounded-full shrink-0 border border-[#4A3F33]/15 flex items-center justify-center"
                              style={{ backgroundColor: color.hex }}
                            >
                              {isSelected && (
                                <Check
                                  className={`w-3.5 h-3.5 ${
                                    color.textContrastDark
                                      ? 'text-[#4A3F33]'
                                      : 'text-[#FBF7F0]'
                                  }`}
                                />
                              )}
                            </span>
                            <span className="text-sm font-medium text-[#4A3F33]">
                              {color.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {errorMsg && (
                      <p className="text-xs font-medium text-[#9D4946]" role="alert">
                        {errorMsg}
                      </p>
                    )}
                  </fieldset>

                  {/* Mix-ins Section (kept intentionally empty until mix-ins launch) */}
                  <div className="space-y-2.5">
                    <h4 className="text-sm font-semibold text-[#4A3F33]">Mix-ins</h4>
                    <div className="rounded-2xl bg-[#EFE6D8]/55 border border-dashed border-[#D3C4AE] p-5 flex items-center gap-3.5">
                      <div className="w-9 h-9 rounded-xl bg-[#FBF7F0] border border-[#E8DCC8] flex items-center justify-center text-[#6B5B4A] shrink-0">
                        <Sparkles className="w-4 h-4" strokeWidth={1.6} />
                      </div>
                      {SLIME_MIXINS.length === 0 && (
                        <p className="text-sm text-[#6B5B4A]">Coming soon</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* CHARMS SECTION — Full-width photo, big letters underneath, 20-charm selector */}
              <div className="pt-8 border-t border-[#E8DCC8] space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <h4 className="font-display text-xl sm:text-2xl font-medium text-[#4A3F33]">
                      Fruit Clay Charms (Optional)
                    </h4>
                    <p className="text-sm text-[#6B5B4A] mt-1">
                      {formatCad(CHARM_SCOOP_PRICE_CAD)} per scoop · Pick up to{' '}
                      {MAX_CHARM_KINDS_PER_SLIME} kinds and up to{' '}
                      {MAX_CHARM_SCOOPS_PER_SLIME} scoops total (e.g., 3 scoops of one or
                      3 different kinds).
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-medium text-[#4A3F33] tabular-nums bg-[#EFE6D8] px-4 py-2 rounded-full">
                      {totalScoops} / {MAX_CHARM_SCOOPS_PER_SLIME} scoops ·{' '}
                      {distinctKinds} / {MAX_CHARM_KINDS_PER_SLIME} kinds
                    </span>
                    {totalScoops > 0 && (
                      <button
                        type="button"
                        onClick={() => clearCharms(draft.uid)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#6B5B4A] hover:text-[#9D4946] cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                {/* Wide Photo Across the Charm Section (uncropped so all 20 styles are visible) */}
                <div className="w-full rounded-3xl overflow-hidden bg-[#EFE6D8] border border-[#E8DCC8]">
                  {!charmImgErr ? (
                    <img
                      src={FRUIT_CHARMS_PHOTO}
                      alt="20 styles of miniature polymer clay fruit charms arranged in 4 rows of 5 starting from the top left corner with Dragon Fruit Dots and ending bottom right with Electric Lime"
                      referrerPolicy="no-referrer"
                      onError={() => setCharmImgErr(true)}
                      className="w-full h-auto max-h-[760px] object-contain mx-auto block"
                    />
                  ) : (
                    <div className="w-full py-20 flex items-center justify-center p-8 text-center text-sm text-[#6B5B4A]">
                      20 Fruit Clay Charms Organizer Tray (4 Rows × 5 Columns)
                    </div>
                  )}
                </div>

                {/* Big Letters Directly Under the Photo */}
                <div className="space-y-1">
                  <p className="font-display text-2xl sm:text-4xl font-semibold text-[#4A3F33] tracking-tight">
                    Starting from the top left corner
                  </p>
                  <p className="text-sm text-[#6B5B4A]">
                    Charms 1–20 read left to right across each row in the photo above.
                  </p>
                </div>

                {/* 20-Charm Selection Grid (4 rows × 5 columns on desktop) */}
                <div className="space-y-5">
                  {([1, 2, 3, 4] as const).map((rowNum) => {
                    const rowCharms = FRUIT_CHARMS.filter((c) => c.row === rowNum);
                    return (
                      <div key={rowNum} className="space-y-2.5">
                        <p className="text-xs font-semibold text-[#6B5B4A]">
                          Row {rowNum}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                          {rowCharms.map((charm) => {
                            const scoops = draft.charmScoops[charm.id] ?? 0;
                            const isSelected = scoops > 0;
                            const atMaxTotal =
                              totalScoops >= MAX_CHARM_SCOOPS_PER_SLIME;
                            const atMaxKinds =
                              scoops === 0 &&
                              distinctKinds >= MAX_CHARM_KINDS_PER_SLIME;
                            const disableAdd = atMaxTotal || atMaxKinds;

                            return (
                              <div
                                key={charm.id}
                                className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-3 transition-colors ${
                                  isSelected
                                    ? 'bg-[#EFE6D8]/75 border-[#5B705D]'
                                    : 'bg-[#F7F1E6]/70 border-[#E8DCC8]'
                                }`}
                              >
                                <div className="space-y-1">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-semibold text-[#6B5B4A] tabular-nums">
                                      {charm.number}.
                                    </span>
                                    <span
                                      aria-hidden="true"
                                      className="w-3 h-3 rounded-full border border-[#4A3F33]/15 shrink-0"
                                      style={{ backgroundColor: charm.accentHex }}
                                    />
                                  </div>
                                  <p className="text-sm font-semibold text-[#4A3F33] leading-snug">
                                    {charm.name}
                                  </p>
                                  <p className="text-xs text-[#6B5B4A] leading-snug">
                                    {charm.description}
                                  </p>
                                </div>

                                <div className="flex items-center justify-between gap-2 pt-1">
                                  <span className="text-[11px] text-[#6B5B4A] tabular-nums">
                                    +$0.75 / scoop
                                  </span>

                                  <div className="inline-flex items-center rounded-full border border-[#D8CBB8] bg-[#FBF7F0]">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        adjustCharmScoop(draft.uid, charm.id, -1)
                                      }
                                      disabled={scoops === 0}
                                      aria-label={`Remove scoop of ${charm.name} for Slime #${slimeNumber}`}
                                      className="w-7 h-7 inline-flex items-center justify-center rounded-l-full text-[#4A3F33] hover:bg-[#EFE6D8] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                                    >
                                      <Minus className="w-3 h-3" />
                                    </button>
                                    <span className="w-6 text-center text-xs font-semibold tabular-nums text-[#4A3F33]">
                                      {scoops}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        adjustCharmScoop(draft.uid, charm.id, 1)
                                      }
                                      disabled={disableAdd}
                                      aria-label={`Add scoop of ${charm.name} for Slime #${slimeNumber}`}
                                      className="w-7 h-7 inline-flex items-center justify-center rounded-r-full text-[#4A3F33] hover:bg-[#EFE6D8] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                                    >
                                      <Plus className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Per-Slime Cost Line at Bottom of Form */}
              <div className="pt-5 border-t border-[#E8DCC8] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm text-[#6B5B4A]">
                <span>
                  Slime #{slimeNumber} breakdown: {formatCad(BASE_CUSTOM_SLIME_PRICE_CAD)}{' '}
                  base
                  {totalScoops > 0
                    ? ` + ${totalScoops} charm ${totalScoops === 1 ? 'scoop' : 'scoops'} (${formatCad(
                        totalScoops * CHARM_SCOOP_PRICE_CAD
                      )})`
                    : ' · no charms'}
                </span>
                <span className="font-semibold text-[#4A3F33] tabular-nums">
                  Slime #{slimeNumber} subtotal: {formatCad(jarPriceCad)}
                </span>
              </div>
            </div>
          );
        })}

        {/* Bottom Costs & Total Summary Card */}
        <div className="bg-[#EFE6D8] border border-[#D8CBB8] rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-medium text-[#4A3F33]">
              Custom Order Cost &amp; Total
            </h2>
            <p className="text-xs sm:text-sm text-[#6B5B4A]">
              {STANDARD_JAR_LABEL} · {FIXED_TEXTURE} Slime ·{' '}
              {formatCad(BASE_CUSTOM_SLIME_PRICE_CAD)} per jar +{' '}
              {formatCad(CHARM_SCOOP_PRICE_CAD)} per charm scoop
            </p>
          </div>

          <div className="bg-[#FBF7F0] border border-[#E8DCC8] rounded-2xl p-5 space-y-3">
            {drafts.map((draft, idx) => {
              const color =
                SLIME_COLORS.find((c) => c.id === draft.colorId) ?? null;
              const scoops = getTotalScoops(draft.charmScoops);
              const charmCost = scoops * CHARM_SCOOP_PRICE_CAD;
              const lineTotal = BASE_CUSTOM_SLIME_PRICE_CAD + charmCost;
              const selectedNames = FRUIT_CHARMS.filter(
                (c) => (draft.charmScoops[c.id] ?? 0) > 0
              ).map((c) => `${draft.charmScoops[c.id]}× ${c.name}`);

              return (
                <div
                  key={draft.uid}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 last:pb-0 border-b last:border-b-0 border-[#E8DCC8] text-sm"
                >
                  <div className="space-y-0.5">
                    <p className="font-medium text-[#4A3F33]">
                      Slime #{idx + 1}
                      {color ? ` — ${color.name}` : ' — Colour not selected yet'}
                    </p>
                    <p className="text-xs text-[#6B5B4A]">
                      Base jar: {formatCad(BASE_CUSTOM_SLIME_PRICE_CAD)}
                      {scoops > 0
                        ? ` + ${scoops} ${scoops === 1 ? 'scoop' : 'scoops'} (${formatCad(
                            charmCost
                          )}): ${selectedNames.join(', ')}`
                        : ' · No charms (+$0.00 CAD)'}
                    </p>
                  </div>
                  <span className="font-semibold text-[#4A3F33] tabular-nums shrink-0">
                    {formatCad(lineTotal)}
                  </span>
                </div>
              );
            })}

            <div className="pt-3 border-t border-[#D8CBB8] space-y-1.5 text-sm text-[#6B5B4A]">
              <div className="flex justify-between">
                <span>
                  Base slimes ({slimeCount} × {formatCad(BASE_CUSTOM_SLIME_PRICE_CAD)})
                </span>
                <span className="tabular-nums text-[#4A3F33]">
                  {formatCad(slimeCount * BASE_CUSTOM_SLIME_PRICE_CAD)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>
                  Charm scoops (
                  {drafts.reduce((s, d) => s + getTotalScoops(d.charmScoops), 0)} ×{' '}
                  {formatCad(CHARM_SCOOP_PRICE_CAD)})
                </span>
                <span className="tabular-nums text-[#4A3F33]">
                  {formatCad(
                    drafts.reduce(
                      (s, d) => s + getTotalScoops(d.charmScoops) * CHARM_SCOOP_PRICE_CAD,
                      0
                    )
                  )}
                </span>
              </div>
              <div className="flex justify-between text-xs text-[#6B5B4A]">
                <span>Shipping &amp; 5% GST</span>
                <span>Calculated at checkout</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
            <div>
              <p className="text-xs font-medium text-[#6B5B4A]">Custom Slimes Total</p>
              <p className="font-display text-3xl font-medium text-[#4A3F33] tabular-nums">
                {formatCad(grandTotalCad)}
              </p>
            </div>

            <button
              type="submit"
              className="px-8 py-4 rounded-full bg-[#5B705D] hover:bg-[#4C5F4E] text-[#FBF7F0] text-sm sm:text-base font-medium transition-colors inline-flex items-center justify-center gap-2.5 whitespace-nowrap cursor-pointer shadow-xs"
            >
              <ShoppingBag className="w-4 h-4" />
              {slimeCount === 1
                ? `Add Custom Slime to Cart — ${formatCad(grandTotalCad)}`
                : `Add All ${slimeCount} Slimes to Cart — ${formatCad(grandTotalCad)}`}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
};
