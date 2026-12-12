import React, { useState } from 'react';
import { Mail, MapPin, Check } from 'lucide-react';
import { isValidEmail } from '../services/storage';

export const ShippingReturnsPage: React.FC = () => (
  <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8 animate-calm-in">
    <div className="space-y-2">
      <p className="text-xs font-medium text-[#6B5B4A]">Studio Policies</p>
      <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#4A3F33]">
        Shipping &amp; Returns
      </h1>
    </div>

    <div className="bg-[#FBF7F0] border border-[#E8DCC8] rounded-3xl p-6 sm:p-8 space-y-6 text-sm sm:text-base text-[#6B5B4A] leading-relaxed">
      <div className="space-y-2">
        <h2 className="font-display text-xl font-medium text-[#4A3F33]">
          Processing &amp; Shipping
        </h2>
        <p>
          Every jar is handmade fresh in small batches. Please allow 2–4 business days
          for mixing and resting before dispatch. Orders of $40.00 CAD or more receive
          free shipping across Canada and the United States. For orders under $40.00 CAD,
          shipping is $4.00 CAD in Lethbridge, Coalhurst, and Calgary, and a $12.00 CAD
          flat rate for all other cities in Canada and the United States (3–10 business
          days after shipping).
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="font-display text-xl font-medium text-[#4A3F33]">
          Returns &amp; Damaged Jars
        </h2>
        <p>
          Due to the handmade sensory nature of slime, all sales on opened jars are final.
          If your parcel arrives damaged or an item is missing, please email{' '}
          <a
            href="mailto:cloudberryslime.online@gmail.com"
            className="underline text-[#4A3F33]"
          >
            cloudberryslime.online@gmail.com
          </a>{' '}
          within 7 days of delivery with a photo so we can make it right.
        </p>
      </div>
    </div>
  </section>
);

export const PrivacyPolicyPage: React.FC = () => (
  <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8 animate-calm-in">
    <div className="space-y-2">
      <p className="text-xs font-medium text-[#6B5B4A]">Studio Policies</p>
      <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#4A3F33]">
        Privacy Policy
      </h1>
    </div>

    <div className="bg-[#FBF7F0] border border-[#E8DCC8] rounded-3xl p-6 sm:p-8 space-y-6 text-sm sm:text-base text-[#6B5B4A] leading-relaxed">
      <p>
        Cloudberry Slime Studio respects your privacy. We collect only the contact and
        shipping information needed to mix, pack, and deliver your slime orders, or send
        occasional restock updates if you subscribe.
      </p>
      <div className="space-y-2">
        <h2 className="font-display text-xl font-medium text-[#4A3F33]">
          Payment Security
        </h2>
        <p>
          Card payments are designed to pass through a secure hosted payment processor
          (Square or Stripe). Cloudberry Slime Studio never stores raw credit card numbers
          or CVC security codes.
        </p>
      </div>
      <div className="space-y-2">
        <h2 className="font-display text-xl font-medium text-[#4A3F33]">
          Questions or Data Requests
        </h2>
        <p>
          You may update or remove your account information at any time, or email us at{' '}
          <a
            href="mailto:cloudberryslime.online@gmail.com"
            className="underline text-[#4A3F33]"
          >
            cloudberryslime.online@gmail.com
          </a>{' '}
          with any privacy questions.
        </p>
      </div>
    </div>
  </section>
);

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !isValidEmail(email) || !message.trim()) {
      setError('Please enter your name, a valid email address, and a message.');
      return;
    }
    setError('');
    setSent(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-10 animate-calm-in">
      <div className="space-y-2 max-w-xl">
        <p className="text-xs font-medium text-[#6B5B4A]">Say Hello</p>
        <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#4A3F33]">
          Contact Cloudberry
        </h1>
        <p className="text-sm sm:text-base text-[#6B5B4A]">
          Questions about custom orders, party jars, or shipping to Canada &amp; the USA?
          Write to us anytime.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-5 bg-[#EFE6D8]/70 border border-[#E8DCC8] rounded-3xl p-6 space-y-5">
          <div className="flex items-start gap-3">
            <Mail className="w-5 h-5 text-[#5B705D] mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-medium text-[#6B5B4A]">Email</p>
              <a
                href="mailto:cloudberryslime.online@gmail.com"
                className="text-sm font-medium text-[#4A3F33] underline decoration-[#D8CBB8] underline-offset-4 break-all"
              >
                cloudberryslime.online@gmail.com
              </a>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-[#5B705D] mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-medium text-[#6B5B4A]">Studio Location</p>
              <p className="text-sm font-medium text-[#4A3F33]">
                Canada
              </p>
            </div>
          </div>
        </div>

        <div className="md:col-span-7 bg-[#FBF7F0] border border-[#E8DCC8] rounded-3xl p-6 sm:p-8">
          {sent ? (
            <div className="py-8 text-center space-y-3">
              <div className="w-10 h-10 rounded-full bg-[#5B705D] text-[#FBF7F0] mx-auto flex items-center justify-center">
                <Check className="w-5 h-5" />
              </div>
              <p className="font-display text-xl text-[#4A3F33]">Message received</p>
              <p className="text-sm text-[#6B5B4A]">
                Thank you for reaching out. We typically reply within 1–2 business days.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="text-xs font-medium text-[#4A3F33] underline cursor-pointer"
              >
                Send another note
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="c-name" className="block text-xs font-medium text-[#4A3F33]">
                  Name
                </label>
                <input
                  id="c-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm text-[#4A3F33] focus:outline-none focus:border-[#5B705D]"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="c-email" className="block text-xs font-medium text-[#4A3F33]">
                  Email
                </label>
                <input
                  id="c-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm text-[#4A3F33] focus:outline-none focus:border-[#5B705D]"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="c-msg" className="block text-xs font-medium text-[#4A3F33]">
                  Message
                </label>
                <textarea
                  id="c-msg"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#F7F1E6] border border-[#D8CBB8] text-sm text-[#4A3F33] focus:outline-none focus:border-[#5B705D]"
                />
              </div>
              {error && (
                <p className="text-xs text-[#9D4946]" role="alert">
                  {error}
                </p>
              )}
              <button
                type="submit"
                className="px-6 py-3 rounded-full bg-[#5B705D] hover:bg-[#4C5F4E] text-[#FBF7F0] text-sm font-medium transition-colors cursor-pointer"
              >
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
