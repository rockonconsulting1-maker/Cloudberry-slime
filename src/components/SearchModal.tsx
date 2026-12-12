import React, { useMemo, useState, useEffect, useRef } from 'react';
import { Search, X, ArrowRight } from 'lucide-react';
import { FRUIT_CHARMS, SLIME_COLORS } from '../data/slimeOptions';
import { SLIME_CHOICES } from '../data/slimeChoices';
import { PRODUCTS } from '../data/products';
import { PageRoute } from '../types';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (route: PageRoute) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;

    const matchingChoices = SLIME_CHOICES.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.charmName.toLowerCase().includes(q) ||
        s.charmDescription.toLowerCase().includes(q)
    );

    const matchingProducts = PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.colorTag.toLowerCase().includes(q)
    );

    const matchingColors = SLIME_COLORS.filter((c) => c.name.toLowerCase().includes(q));
    const matchingCharms = FRUIT_CHARMS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
    );

    return {
      matchingChoices,
      matchingProducts,
      matchingColors,
      matchingCharms,
    };
  }, [query]);

  if (!isOpen) return null;

  const hasMatches =
    results &&
    (results.matchingChoices.length > 0 ||
      results.matchingProducts.length > 0 ||
      results.matchingColors.length > 0 ||
      results.matchingCharms.length > 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search Cloudberry Slime Studio"
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-[#4A3F33]/25 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#FBF7F0] border border-[#E8DCC8] rounded-3xl shadow-xl overflow-hidden animate-calm-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[#E8DCC8]">
          <Search className="w-4 h-4 text-[#6B5B4A] shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search slime choices, colours, or fruit charms..."
            className="w-full bg-transparent text-sm text-[#4A3F33] placeholder-[#877664] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1.5 rounded-full text-[#6B5B4A] hover:text-[#4A3F33] hover:bg-[#EFE6D8] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 max-h-[60vh] overflow-y-auto space-y-5">
          {!query.trim() ? (
            <div className="space-y-3">
              <p className="text-xs font-medium text-[#6B5B4A]">Quick shortcuts</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('home');
                    onClose();
                  }}
                  className="flex items-center justify-between px-4 py-3 rounded-2xl bg-[#F7F1E6] hover:bg-[#EFE6D8] text-left text-sm text-[#4A3F33] transition-colors cursor-pointer"
                >
                  <span>Browse Slime Choices</span>
                  <ArrowRight className="w-4 h-4 text-[#6B5B4A]" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('create');
                    onClose();
                  }}
                  className="flex items-center justify-between px-4 py-3 rounded-2xl bg-[#F7F1E6] hover:bg-[#EFE6D8] text-left text-sm text-[#4A3F33] transition-colors cursor-pointer"
                >
                  <span>Build Custom Fluffy Slime</span>
                  <ArrowRight className="w-4 h-4 text-[#6B5B4A]" />
                </button>
              </div>
            </div>
          ) : !hasMatches ? (
            <div className="py-8 text-center space-y-2">
              <p className="text-sm font-medium text-[#4A3F33]">
                No matches found for &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs text-[#6B5B4A]">
                Try searching for &ldquo;dragon fruit&rdquo;, &ldquo;strawberry&rdquo;, &ldquo;kiwi&rdquo;, or &ldquo;grape&rdquo;.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {results.matchingChoices.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-[#6B5B4A]">Slime Choices</p>
                  <div className="space-y-2">
                    {results.matchingChoices.slice(0, 5).map((choice) => (
                      <button
                        key={choice.id}
                        type="button"
                        onClick={() => {
                          onNavigate('home');
                          onClose();
                        }}
                        className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-[#F7F1E6] hover:bg-[#EFE6D8] text-left transition-colors cursor-pointer"
                      >
                        <div>
                          <p className="text-sm font-medium text-[#4A3F33]">
                            {choice.name}
                          </p>
                          <p className="text-xs text-[#6B5B4A]">
                            Includes 1 scoop {choice.charmName} · $9.75 CAD
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#6B5B4A] shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(results.matchingColors.length > 0 ||
                results.matchingCharms.length > 0) && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-[#6B5B4A]">
                    Custom Slime Builder Options
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('create');
                      onClose();
                    }}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-[#F7F1E6] hover:bg-[#EFE6D8] text-left transition-colors cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#4A3F33]">
                        Create Your Own Fluffy Slime
                      </p>
                      <p className="text-xs text-[#6B5B4A]">
                        Matches:{' '}
                        {[
                          ...results.matchingColors.map((c) => c.name),
                          ...results.matchingCharms.slice(0, 4).map((m) => m.name),
                        ].join(' · ')}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#6B5B4A] shrink-0" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
