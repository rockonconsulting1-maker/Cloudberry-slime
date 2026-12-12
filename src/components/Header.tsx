import React, { useState } from 'react';
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { PageRoute, UserAccount } from '../types';

interface HeaderProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenSearch: () => void;
  currentUser: UserAccount | null;
}

const NAV_LINKS: { route: PageRoute; label: string }[] = [
  { route: 'home', label: 'Home / Shop' },
  { route: 'create', label: 'Create Your Own' },
];

export const Header: React.FC<HeaderProps> = ({
  currentRoute,
  onNavigate,
  cartCount,
  onOpenCart,
  onOpenSearch,
  currentUser,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (route: PageRoute) => {
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-6 z-40 bg-[#F7F1E6]/95 backdrop-blur-sm border-b border-[#E8DCC8]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="font-display text-lg sm:text-xl font-medium tracking-tight text-[#4A3F33] hover:text-[#6B5B4A] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5B705D] rounded-md"
        >
          Cloudberry Slime Studio
        </button>

        {/* Zone 2: Desktop Navigation */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map((item) => {
            const active = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNavClick(item.route)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5B705D] rounded-sm ${
                  active
                    ? 'text-[#4A3F33]'
                    : 'text-[#6B5B4A] hover:text-[#4A3F33]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#5B705D] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Utility icons & Cart */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search store"
            className="w-10 h-10 inline-flex items-center justify-center rounded-full text-[#6B5B4A] hover:text-[#4A3F33] hover:bg-[#EFE6D8] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5B705D]"
          >
            <Search className="w-[18px] h-[18px]" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('account')}
            aria-label={currentUser ? `Account for ${currentUser.name}` : 'Sign in or create account'}
            className={`w-10 h-10 inline-flex items-center justify-center rounded-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5B705D] ${
              currentRoute === 'account'
                ? 'bg-[#EFE6D8] text-[#4A3F33]'
                : 'text-[#6B5B4A] hover:text-[#4A3F33] hover:bg-[#EFE6D8]'
            }`}
          >
            {currentUser ? (
              <span className="text-xs font-semibold tracking-tight text-[#4A3F33]">
                {currentUser.name
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </span>
            ) : (
              <User className="w-[18px] h-[18px]" strokeWidth={1.75} />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Shopping cart with ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
            className="relative h-10 px-2.5 inline-flex items-center gap-1.5 rounded-full text-[#4A3F33] hover:bg-[#EFE6D8] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5B705D]"
          >
            <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.75} />
            <span className="text-xs font-semibold tabular-nums min-w-[1.25rem] h-5 px-1 inline-flex items-center justify-center rounded-full bg-[#EFE6D8] text-[#4A3F33]">
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden w-10 h-10 inline-flex items-center justify-center rounded-full text-[#4A3F33] hover:bg-[#EFE6D8] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5B705D]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#E8DCC8] bg-[#F7F1E6] px-4 py-4 space-y-1 animate-calm-in"
        >
          {NAV_LINKS.map((item) => {
            const active = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNavClick(item.route)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#EFE6D8] text-[#4A3F33]'
                    : 'text-[#6B5B4A] hover:bg-[#EFE6D8]/60 hover:text-[#4A3F33]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handleNavClick('cart')}
            className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium text-[#6B5B4A] hover:bg-[#EFE6D8]/60 hover:text-[#4A3F33] cursor-pointer"
          >
            View Cart ({cartCount})
          </button>
        </nav>
      )}
    </header>
  );
};
