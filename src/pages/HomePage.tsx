import React, { useState } from 'react';
import { ArrowRight, Check, Heart, Leaf, MapPin, Sparkles, Truck } from 'lucide-react';
import { CartItem, PageRoute, SlimeChoice } from '../types';
import { SLIME_CHOICES } from '../data/slimeChoices';
import { SlimeChoiceCard } from '../components/SlimeChoiceCard';
import { newsletterService } from '../services/storage';

interface HomePageProps {
  cart: CartItem[];
  onNavigate: (route: PageRoute) => void;
  onAddChoice: (choice: SlimeChoice, extraScoops: number, quantity: number) => void;
  onUpdateChoiceQuantity: (
    choiceId: string,
    extraScoops: number,
    delta: number
  ) => void;
  onOpenCart: () => void;
}

const HERO_IMAGE = '/src/assets/images/hero_cloudberry_slime_1796762646601.jpg';

export const HomePage: React.FC<HomePageProps> = ({
  cart,
  onNavigate,
  onAddChoice,
  onUpdateChoiceQuantity,
  onOpenCart,
}) => {
  const getCartQuantity = (choiceId: string, extraScoops: number) => {
    const key = `choice_${choiceId}_extra_${extraScoops}`;
    return cart.find((item) => item.id === key)?.quantity ?? 0;
  };
  const [heroImgErr, setHeroImgErr] = useState(false);

  const [email, setEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState('');
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterError('');
    const result = newsletterService.subscribe(email);
    if (!result.ok) {
      setNewsletterError(result.error);
      return;
    }
    setNewsletterSuccess(true);
    setEmail('');
  };

  return (
    <div className="animate-calm-in">
      {/* 1. Calm Hero Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-16 pb-16 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-sm text-[#6B5B4A]">
              Handmade slime • Made with care
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] leading-[1.1] tracking-tight font-medium text-[#4A3F33]">
              Handmade slime, made with care
            </h1>
            <p className="text-base sm:text-lg text-[#6B5B4A] leading-relaxed max-w-xl">
              Fluffy Slime made by hand, Pick a jar or make your own!
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('create')}
                className="px-6 py-3 rounded-full bg-[#5B705D] hover:bg-[#4C5F4E] text-[#FBF7F0] text-sm font-medium transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5B705D]"
              >
                Create Your Own
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById('slime-choices')
                    ?.scrollIntoView({ behavior: 'smooth' })
                }
                className="px-6 py-3 rounded-full bg-[#EFE6D8] hover:bg-[#E8DCC8] text-[#4A3F33] text-sm font-medium border border-[#D8CBB8] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5B705D]"
              >
                Shop Slimes
              </button>
            </div>
            <p className="inline-flex items-center gap-2 text-sm font-medium text-[#5B705D] pt-1">
              <Truck className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span>Free shipping on orders $40+ CAD</span>
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[300px] sm:min-h-[380px] rounded-3xl overflow-hidden bg-[#EFE6D8] border border-[#E8DCC8] shadow-sm">
              {!heroImgErr ? (
                <img
                  src={HERO_IMAGE}
                  alt="A frosted glass jar of Cloudberry fluffy cloud slime with a maple lid beside a winter pine sprig"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgErr(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center bg-gradient-to-br from-[#F7F1E6] to-[#E8DCC8]">
                  <Sparkles className="w-8 h-8 text-[#5B705D] mb-3" strokeWidth={1.5} />
                  <p className="font-display text-xl text-[#4A3F33]">
                    Cloudberry Slime Studio
                  </p>
                  <p className="text-sm text-[#6B5B4A] mt-1">
                    Whipped fluffy slime in 125 ml / 4 oz apothecary jars
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Signature Slime Choices */}
      <section
        id="slime-choices"
        className="max-w-6xl mx-auto px-4 sm:px-6 pb-16 sm:pb-24 space-y-8 scroll-mt-24"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#4A3F33]">
              Slime Choices
            </h2>
            <p className="text-sm sm:text-base text-[#6B5B4A]">
              Each 125 ml / 4 oz fluffy slime is $9.75 CAD and includes 1 scoop of its
              matching fruit charm. Add up to 2 extra scoops for $0.75 CAD each.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('create')}
            className="text-sm font-medium text-[#4A3F33] underline decoration-[#5B705D] underline-offset-4 hover:text-[#5B705D] transition-colors self-start sm:self-auto cursor-pointer whitespace-nowrap"
          >
            Or build your own custom slime
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {SLIME_CHOICES.map((choice) => (
            <SlimeChoiceCard
              key={choice.id}
              choice={choice}
              getCartQuantity={getCartQuantity}
              onAddChoice={onAddChoice}
              onUpdateChoiceQuantity={onUpdateChoiceQuantity}
              onOpenCart={onOpenCart}
            />
          ))}
        </div>
      </section>

      {/* 3. Why Cloudberry */}
      <section className="bg-[#EFE6D8]/65 border-y border-[#E8DCC8] py-16 sm:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#4A3F33]">
              Why Cloudberry
            </h2>
            <p className="text-sm sm:text-base text-[#6B5B4A]">
              Thoughtful ingredients, unhurried batches, and one comforting texture done well.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Heart,
                title: 'Small-batch handmade',
                body: 'Every jar is mixed, shaped, and jarred by hand in tiny runs — never mass-produced.',
              },
              {
                icon: Sparkles,
                title: 'Signature fluffy texture',
                body: 'We make only whipped fluffy slime: soft, airy, cushiony, and gentle on tired hands.',
              },
              {
                icon: MapPin,
                title: 'Made with Care',
                body: 'Crafted in small batches with careful packing for chilly winters and safe delivery.',
              },
              {
                icon: Leaf,
                title: 'Kid-safe ingredients',
                body: 'Crafted with non-toxic ingredients, gentle pigments, and mild activator.',
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="bg-[#FBF7F0] border border-[#E8DCC8] rounded-3xl p-6 space-y-3 hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200"
                >
                  <div className="w-10 h-10 rounded-2xl bg-[#EFE6D8] text-[#5B705D] inline-flex items-center justify-center">
                    <Icon className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <h3 className="font-display text-lg font-medium text-[#4A3F33]">
                    {card.title}
                  </h3>
                  <p className="text-sm text-[#6B5B4A] leading-relaxed">{card.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. How it works */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 space-y-10">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#4A3F33]">
            How it works
          </h2>
          <p className="text-sm sm:text-base text-[#6B5B4A]">
            From your imagination to a quiet moment at your desk.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            {
              step: '01.',
              title: 'Pick or create your slime',
              body: 'Choose how many jars you want, pick your colours, and add up to 3 scoops of fruit charms.',
            },
            {
              step: '02.',
              title: 'We make it fresh',
              body: 'Your fluffy batch is whipped to order in our studio and left to rest.',
            },
            {
              step: '03.',
              title: 'It ships to you',
              body: 'Packed snugly and shipped straight to your doorstep in Canada or the United States — free on orders $40+ CAD.',
            },
            {
              step: '04.',
              title: 'Squish and relax',
              body: 'Twist open your 125 ml / 4 oz jar, press in your fruit charms, and unwind.',
            },
          ].map((item) => (
            <div key={item.step} className="space-y-2.5 pt-4 border-t border-[#E8DCC8]">
              <span className="text-xs font-semibold text-[#9D4946] tabular-nums">
                {item.step}
              </span>
              <h3 className="font-display text-lg font-medium text-[#4A3F33]">
                {item.title}
              </h3>
              <p className="text-sm text-[#6B5B4A] leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Newsletter */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-8">
        {/* Newsletter box */}
        <div className="bg-[#FBF7F0] border border-[#E8DCC8] rounded-3xl p-8 sm:p-12 text-center max-w-3xl mx-auto space-y-5 shadow-xs">
          <div className="space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#4A3F33]">
              Join the Cloudberry list
            </h2>
            <p className="text-sm sm:text-base text-[#6B5B4A] max-w-md mx-auto">
              Be the first to know when our very first shop collection drops and seasonal
              batches restock.
            </p>
          </div>

          {newsletterSuccess ? (
            <div className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#EFE6D8] text-sm font-medium text-[#4A3F33]">
              <Check className="w-4 h-4 text-[#5B705D]" />
              <span>You are on the list. We will write gently when batches are ready.</span>
            </div>
          ) : (
            <form
              onSubmit={handleNewsletterSubmit}
              noValidate
              className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 max-w-md mx-auto"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="flex-1 px-4 py-3 rounded-full bg-[#F7F1E6] border border-[#D8CBB8] text-sm text-[#4A3F33] placeholder-[#877664] focus:outline-none focus:border-[#5B705D]"
              />
              <button
                type="submit"
                className="px-6 py-3 rounded-full bg-[#4A3F33] hover:bg-[#3A3127] text-[#FBF7F0] text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
              >
                Join List
              </button>
            </form>
          )}
          {newsletterError && (
            <p className="text-xs text-[#9D4946]" role="alert">
              {newsletterError}
            </p>
          )}
        </div>
      </section>
    </div>
  );
};
