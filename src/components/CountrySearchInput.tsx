import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { searchCountries } from '../data/countries';

interface CountrySearchInputProps {
  id: string;
  value: string;
  onChange: (country: string) => void;
  hasError?: boolean;
  placeholder?: string;
}

export const CountrySearchInput: React.FC<CountrySearchInputProps> = ({
  id,
  value,
  onChange,
  hasError,
  placeholder = 'Search Canada or United States...',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const matches = useMemo(() => searchCountries(value), [value]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [value]);

  const handleSelect = (country: string) => {
    onChange(country);
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setIsOpen(true);
      return;
    }
    if (!isOpen) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((i) => Math.min(matches.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && matches[highlightedIndex]) {
      e.preventDefault();
      handleSelect(matches[highlightedIndex]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Search className="w-4 h-4 text-[#877664] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          aria-controls={`${id}-listbox`}
          autoComplete="country-name"
          placeholder={placeholder}
          value={value}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          className={`w-full pl-10 pr-9 py-2.5 rounded-2xl bg-[#FBF7F0] border text-sm text-[#4A3F33] placeholder-[#877664] focus:outline-none ${
            hasError ? 'border-[#9D4946]' : 'border-[#D8CBB8] focus:border-[#5B705D]'
          }`}
        />
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange('');
              setIsOpen(true);
            }}
            aria-label="Clear country search"
            className="w-7 h-7 rounded-full inline-flex items-center justify-center text-[#877664] hover:text-[#4A3F33] hover:bg-[#EFE6D8] absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {isOpen && (
        <ul
          id={`${id}-listbox`}
          role="listbox"
          className="absolute z-30 mt-1.5 w-full max-h-56 overflow-y-auto rounded-2xl bg-[#FBF7F0] border border-[#D8CBB8] shadow-lg py-1.5"
        >
          {matches.length === 0 ? (
            <li className="px-4 py-2.5 text-xs text-[#6B5B4A]">
              We currently ship to Canada and the United States only.
            </li>
          ) : (
            matches.map((country, idx) => {
              const isSelected = value.trim().toLowerCase() === country.toLowerCase();
              const isHighlighted = idx === highlightedIndex;
              return (
                <li
                  key={country}
                  role="option"
                  aria-selected={isSelected}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelect(country);
                  }}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  className={`px-4 py-2 text-sm flex items-center justify-between cursor-pointer transition-colors ${
                    isHighlighted
                      ? 'bg-[#EFE6D8] text-[#4A3F33]'
                      : 'text-[#4A3F33] hover:bg-[#EFE6D8]/70'
                  }`}
                >
                  <span>{country}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#5B705D]" />}
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
};
