import React from 'react';
import { PageRoute } from '../types';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="border-t border-[#E8DCC8] bg-[#EFE6D8]/70 mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Studio identity */}
          <div className="md:col-span-5 space-y-3">
            <p className="font-display text-xl font-medium text-[#4A3F33]">
              Cloudberry Slime Studio
            </p>
            <p className="text-sm text-[#6B5B4A] leading-relaxed max-w-sm">
              Handmade slime • Made with care. Small-batch whipped fluffy slime mixed fresh to
              order in our quiet home studio.
            </p>
            <div className="pt-2 text-sm text-[#6B5B4A] space-y-1">
              <p>Canada</p>
              <p>
                <a
                  href="mailto:cloudberryslime.online@gmail.com"
                  className="underline decoration-[#D3C4AE] underline-offset-4 hover:text-[#4A3F33] transition-colors"
                >
                  cloudberryslime.online@gmail.com
                </a>
              </p>
            </div>
          </div>

          {/* Studio Links */}
          <div className="md:col-span-3 space-y-3">
            <h2 className="text-xs font-semibold tracking-wider text-[#6B5B4A] uppercase">
              Studio
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="text-[#4A3F33] hover:text-[#5B705D] transition-colors cursor-pointer"
                >
                  Home / Shop
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('create')}
                  className="text-[#4A3F33] hover:text-[#5B705D] transition-colors cursor-pointer"
                >
                  Create Your Own
                </button>
              </li>
            </ul>
          </div>

          {/* Care & Policies */}
          <div className="md:col-span-4 space-y-3">
            <h2 className="text-xs font-semibold tracking-wider text-[#6B5B4A] uppercase">
              Help &amp; Policies
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('shipping')}
                  className="text-[#4A3F33] hover:text-[#5B705D] transition-colors cursor-pointer"
                >
                  Shipping &amp; Returns
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('privacy')}
                  className="text-[#4A3F33] hover:text-[#5B705D] transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="text-[#4A3F33] hover:text-[#5B705D] transition-colors cursor-pointer"
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#E8DCC8] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6B5B4A]">
          <p>© {new Date().getFullYear()} Cloudberry Slime Studio. All rights reserved.</p>
          <p>All prices in Canadian dollars (CAD).</p>
        </div>
      </div>
    </footer>
  );
};
