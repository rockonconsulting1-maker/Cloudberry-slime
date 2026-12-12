import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check, CreditCard, Lock, MapPin, User } from 'lucide-react';
import { COUNTRIES } from '../data/countries';
import { FREE_SHIPPING_THRESHOLD_CAD } from '../data/slimeOptions';
import {
  CartItem,
  Order,
  PageRoute,
  SavedPaymentSummary,
  ShippingAddress,
  UserAccount,
} from '../types';
import {
  calculateTotals,
  formatCad,
  formatPostalCode,
  isValidEmail,
  isValidPhone,
  isValidPostalCode,
  orderService,
} from '../services/storage';
import { CountrySearchInput } from '../components/CountrySearchInput';

interface CheckoutPageProps {
  items: CartItem[];
  currentUser: UserAccount | null;
  onNavigate: (route: PageRoute) => void;
  onOrderComplete: (order: Order) => void;
}

type FieldErrors = Partial<
  Record<
    | 'firstName'
    | 'lastName'
    | 'email'
    | 'phone'
    | 'country'
    | 'city'
    | 'street'
    | 'postalCode'
    | 'cardNumber'
    | 'cardExpiry'
    | 'cardCvc',
    string
  >
>;

function detectCardBrand(digits: string): string {
  if (digits.startsWith('4')) return 'Visa';
  if (/^5[1-5]/.test(digits) || /^2[2-7]/.test(digits)) return 'Mastercard';
  if (/^3[47]/.test(digits)) return 'Amex';
  return 'Card';
}

function formatCardNumberDisplay(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiryDisplay(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return digits;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  items,
  currentUser,
  onNavigate,
  onOrderComplete,
}) => {
  const previousOrder = useMemo(() => {
    if (!currentUser) return null;
    const orders = orderService.getOrdersForUser(currentUser.id, currentUser.email);
    return orders[0] ?? null;
  }, [currentUser]);

  const savedAddressSource = useMemo<ShippingAddress | null>(() => {
    if (!currentUser) return null;
    const nameParts = currentUser.name.trim().split(' ');
    const fallbackFirst = nameParts[0] ?? '';
    const fallbackLast = nameParts.slice(1).join(' ') || fallbackFirst;

    const fromProfile = currentUser.savedAddress;
    if (
      fromProfile?.country?.trim() &&
      fromProfile?.city?.trim() &&
      fromProfile?.street?.trim() &&
      fromProfile?.postalCode?.trim()
    ) {
      return {
        firstName: fromProfile.firstName?.trim() || fallbackFirst,
        lastName: fromProfile.lastName?.trim() || fallbackLast,
        email: fromProfile.email?.trim() || currentUser.email,
        phone: fromProfile.phone?.trim() || currentUser.phone || '',
        country: fromProfile.country.trim(),
        city: fromProfile.city.trim(),
        street: fromProfile.street.trim(),
        postalCode: fromProfile.postalCode.trim(),
        boxNumber: fromProfile.boxNumber?.trim() || fromProfile.apartment?.trim() || undefined,
      };
    }

    if (previousOrder?.shippingAddress) {
      return previousOrder.shippingAddress;
    }

    return null;
  }, [currentUser, previousOrder]);

  const savedCardSource = useMemo<SavedPaymentSummary | null>(() => {
    if (!currentUser) return null;
    if (currentUser.savedPayment) return currentUser.savedPayment;
    if (previousOrder?.paymentSummary) {
      return {
        brand: previousOrder.paymentSummary.brand,
        last4: previousOrder.paymentSummary.last4,
        processorToken: previousOrder.paymentSummary.processorToken,
      };
    }
    return null;
  }, [currentUser, previousOrder]);

  const hasSavedCheckout = Boolean(currentUser && savedAddressSource && savedCardSource);

  const [checkoutMode, setCheckoutMode] = useState<'saved' | 'new'>(() =>
    hasSavedCheckout ? 'saved' : 'new'
  );

  const saved = currentUser?.savedAddress;
  const nameParts = (currentUser?.name ?? '').trim().split(' ');

  const [form, setForm] = useState<ShippingAddress>({
    firstName: saved?.firstName ?? nameParts[0] ?? '',
    lastName: saved?.lastName ?? nameParts.slice(1).join(' ') ?? '',
    email: saved?.email ?? currentUser?.email ?? '',
    phone: saved?.phone ?? currentUser?.phone ?? '',
    country: saved?.country ?? '',
    city: saved?.city ?? '',
    street: saved?.street ?? '',
    postalCode: saved?.postalCode ?? '',
    boxNumber: saved?.boxNumber ?? saved?.apartment ?? '',
  });

  // Ephemeral hosted payment fields — never persisted to localStorage or order records
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');

  const [errors, setErrors] = useState<FieldErrors>({});
  const [isProcessing, setIsProcessing] = useState(false);

  if (items.length === 0) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-5 animate-calm-in">
        <h1 className="font-display text-3xl font-medium text-[#4A3F33]">
          Your cart is empty
        </h1>
        <p className="text-sm sm:text-base text-[#6B5B4A]">
          Add a custom slime jar before checking out.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('create')}
          className="px-6 py-3 rounded-full bg-[#5B705D] hover:bg-[#4C5F4E] text-[#FBF7F0] text-sm font-medium transition-colors cursor-pointer"
        >
          Create Your Own Slime
        </button>
      </section>
    );
  }

  const usingSavedCheckout = hasSavedCheckout && checkoutMode === 'saved';

  const activeCity = usingSavedCheckout
    ? savedAddressSource?.city ?? ''
    : form.city;
  const activeCountry = usingSavedCheckout
    ? savedAddressSource?.country ?? ''
    : form.country;

  const hasAddressEntered = usingSavedCheckout
    ? true
    : Boolean(
        form.country.trim() &&
          form.city.trim() &&
          form.street.trim() &&
          form.postalCode.trim()
      );

  const { subtotalCad, shippingCad, gstCad, totalCad } = calculateTotals(items, {
    city: activeCity,
    country: activeCountry,
  });
  const amountToFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD_CAD - subtotalCad);

  const updateField = (key: keyof ShippingAddress, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key as keyof FieldErrors]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const validate = (): boolean => {
    if (usingSavedCheckout) {
      return true;
    }

    const next: FieldErrors = {};

    if (!form.firstName.trim()) next.firstName = 'Please enter your first name.';
    if (!form.lastName.trim()) next.lastName = 'Please enter your last name.';
    if (!isValidEmail(form.email)) next.email = 'Please enter a valid email address.';
    if (!isValidPhone(form.phone)) next.phone = 'Please enter a valid phone number.';

    const matchedCountry = COUNTRIES.find(
      (c) => c.toLowerCase() === form.country.trim().toLowerCase()
    );
    if (!form.country.trim()) {
      next.country = 'Please search and select Canada or United States.';
    } else if (!matchedCountry) {
      next.country = 'We currently only ship to Canada and the United States.';
    }

    if (!form.city.trim()) next.city = 'Please enter your city.';
    if (!form.street.trim()) next.street = 'Please enter your address.';
    if (!isValidPostalCode(form.postalCode)) {
      next.postalCode = 'Please enter your postal or ZIP code.';
    }

    const cardDigits = cardNumber.replace(/\D/g, '');
    if (cardDigits.length < 13 || cardDigits.length > 16) {
      next.cardNumber = 'Please enter a valid card number.';
    }

    const expMatch = cardExpiry.match(/^(\d{2})\/(\d{2})$/);
    if (!expMatch) {
      next.cardExpiry = 'Use MM/YY format.';
    } else {
      const month = Number(expMatch[1]);
      if (month < 1 || month > 12) {
        next.cardExpiry = 'Enter a valid month (01–12).';
      }
    }

    const cvcDigits = cardCvc.replace(/\D/g, '');
    if (cvcDigits.length < 3 || cvcDigits.length > 4) {
      next.cardCvc = 'Enter a 3 or 4 digit CVC.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handlePayNow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsProcessing(true);

    if (usingSavedCheckout && savedAddressSource && savedCardSource) {
      setTimeout(() => {
        const order = orderService.createOrder({
          userId: currentUser?.id,
          deliveryMethod: 'shipping',
          shippingAddress: savedAddressSource,
          items,
          paymentBrand: savedCardSource.brand,
          paymentLast4: savedCardSource.last4,
        });
        setIsProcessing(false);
        onOrderComplete(order);
      }, 500);
      return;
    }

    const digitsOnly = cardNumber.replace(/\D/g, '');
    const brand = detectCardBrand(digitsOnly);
    const last4 = digitsOnly.slice(-4);

    // Clear sensitive card inputs immediately from React state
    setCardNumber('');
    setCardExpiry('');
    setCardCvc('');

    const matchedCountry =
      COUNTRIES.find((c) => c.toLowerCase() === form.country.trim().toLowerCase()) ??
      form.country.trim();

    const normalizedAddress: ShippingAddress = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      country: matchedCountry,
      city: form.city.trim(),
      street: form.street.trim(),
      postalCode: formatPostalCode(form.postalCode),
      boxNumber: form.boxNumber?.trim() || undefined,
    };

    // Simulate brief hosted payment processor round-trip
    setTimeout(() => {
      const order = orderService.createOrder({
        userId: currentUser?.id,
        deliveryMethod: 'shipping',
        shippingAddress: normalizedAddress,
        items,
        paymentBrand: brand,
        paymentLast4: last4,
      });
      setIsProcessing(false);
      onOrderComplete(order);
    }, 650);
  };

  const inputClass = (hasErr?: string) =>
    `w-full px-4 py-2.5 rounded-2xl bg-[#FBF7F0] border text-sm text-[#4A3F33] placeholder-[#877664] focus:outline-none ${
      hasErr ? 'border-[#9D4946]' : 'border-[#D8CBB8] focus:border-[#5B705D]'
    }`;

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16 animate-calm-in">
      <button
        type="button"
        onClick={() => onNavigate('cart')}
        className="inline-flex items-center gap-1.5 text-sm text-[#6B5B4A] hover:text-[#4A3F33] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Cart
      </button>

      <div className="mb-8 space-y-1.5">
        <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#4A3F33]">
          Checkout
        </h1>
        <p className="text-sm text-[#6B5B4A]">
          Calm, secure checkout · All prices in Canadian dollars (CAD)
        </p>
      </div>

      <form
        onSubmit={handlePayNow}
        noValidate
        className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
      >
        {/* Left column: Saved repeat-checkout boxes OR manual form */}
        <div className="lg:col-span-7 space-y-6">
          {hasSavedCheckout && savedAddressSource && savedCardSource && (
            <div className="space-y-4">
              {/* Box 1: Use same address and card as last time */}
              <button
                type="button"
                aria-pressed={checkoutMode === 'saved'}
                onClick={() => {
                  setCheckoutMode('saved');
                  setErrors({});
                }}
                className={`w-full text-left rounded-3xl border p-6 sm:p-7 transition-all cursor-pointer space-y-4 ${
                  checkoutMode === 'saved'
                    ? 'bg-[#FBF7F0] border-[#5B705D] shadow-xs'
                    : 'bg-[#FBF7F0]/70 border-[#E8DCC8] hover:border-[#CBBBA4]'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-display text-lg sm:text-xl font-medium text-[#4A3F33]">
                    Use same address and card as last time
                  </span>
                  <span
                    className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                      checkoutMode === 'saved'
                        ? 'bg-[#5B705D] border-[#5B705D] text-[#FBF7F0]'
                        : 'border-[#CBBBA4] bg-[#F7F1E6]'
                    }`}
                  >
                    {checkoutMode === 'saved' && <Check className="w-3.5 h-3.5" />}
                  </span>
                </div>

                {/* Nested info box with Name, Card, and Address */}
                <div className="rounded-2xl bg-[#EFE6D8]/75 border border-[#E8DCC8] p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[#6B5B4A] flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-[#5B705D]" />
                      Name
                    </p>
                    <p className="font-medium text-[#4A3F33]">
                      {savedAddressSource.firstName} {savedAddressSource.lastName}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[#6B5B4A] flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5 text-[#5B705D]" />
                      Card
                    </p>
                    <p className="font-medium text-[#4A3F33] tabular-nums">
                      {savedCardSource.brand} •••• {savedCardSource.last4}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[#6B5B4A] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#5B705D]" />
                      Address
                    </p>
                    <p className="text-[#4A3F33] leading-snug">
                      {savedAddressSource.street}
                      {savedAddressSource.boxNumber
                        ? `, Box ${savedAddressSource.boxNumber}`
                        : ''}
                      , {savedAddressSource.city}, {savedAddressSource.postalCode},{' '}
                      {savedAddressSource.country}
                    </p>
                  </div>
                </div>
              </button>

              {/* Box 2: Different address and card number */}
              <button
                type="button"
                aria-pressed={checkoutMode === 'new'}
                onClick={() => setCheckoutMode('new')}
                className={`w-full text-left rounded-3xl border p-5 sm:p-6 transition-all cursor-pointer flex items-center justify-between gap-3 ${
                  checkoutMode === 'new'
                    ? 'bg-[#FBF7F0] border-[#5B705D] shadow-xs'
                    : 'bg-[#FBF7F0]/70 border-[#E8DCC8] hover:border-[#CBBBA4]'
                }`}
              >
                <div>
                  <span className="font-display text-lg font-medium text-[#4A3F33] block">
                    Different address and card number
                  </span>
                  <span className="text-xs text-[#6B5B4A]">
                    Enter a new shipping address and payment card below
                  </span>
                </div>
                <span
                  className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                    checkoutMode === 'new'
                      ? 'bg-[#5B705D] border-[#5B705D] text-[#FBF7F0]'
                      : 'border-[#CBBBA4] bg-[#F7F1E6]'
                  }`}
                >
                  {checkoutMode === 'new' && <Check className="w-3.5 h-3.5" />}
                </span>
              </button>
            </div>
          )}

          {(!hasSavedCheckout || checkoutMode === 'new') && (
            <>
              {/* Contact & Shipping Address Form */}
              <div className="bg-[#FBF7F0] border border-[#E8DCC8] rounded-3xl p-6 sm:p-8 space-y-6 animate-calm-in">
                <h2 className="font-display text-xl font-medium text-[#4A3F33]">
                  1. Contact &amp; Shipping Details
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="firstName"
                      className="block text-xs font-medium text-[#4A3F33]"
                    >
                      First name
                    </label>
                    <input
                      id="firstName"
                      type="text"
                      autoComplete="given-name"
                      value={form.firstName}
                      onChange={(e) => updateField('firstName', e.target.value)}
                      className={inputClass(errors.firstName)}
                    />
                    {errors.firstName && (
                      <p className="text-xs text-[#9D4946]" role="alert">
                        {errors.firstName}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="lastName"
                      className="block text-xs font-medium text-[#4A3F33]"
                    >
                      Last name
                    </label>
                    <input
                      id="lastName"
                      type="text"
                      autoComplete="family-name"
                      value={form.lastName}
                      onChange={(e) => updateField('lastName', e.target.value)}
                      className={inputClass(errors.lastName)}
                    />
                    {errors.lastName && (
                      <p className="text-xs text-[#9D4946]" role="alert">
                        {errors.lastName}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="email"
                      className="block text-xs font-medium text-[#4A3F33]"
                    >
                      Email address
                    </label>
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      className={inputClass(errors.email)}
                    />
                    {errors.email && (
                      <p className="text-xs text-[#9D4946]" role="alert">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="phone"
                      className="block text-xs font-medium text-[#4A3F33]"
                    >
                      Phone number
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="+1 (555) 234-5678"
                      value={form.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      className={inputClass(errors.phone)}
                    />
                    {errors.phone && (
                      <p className="text-xs text-[#9D4946]" role="alert">
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E8DCC8] space-y-4">
                  <h3 className="text-sm font-semibold text-[#4A3F33]">
                    Shipping Address
                  </h3>

                  {/* Country Search */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="country"
                      className="block text-xs font-medium text-[#4A3F33]"
                    >
                      Country
                    </label>
                    <CountrySearchInput
                      id="country"
                      value={form.country}
                      onChange={(country) => updateField('country', country)}
                      hasError={Boolean(errors.country)}
                      placeholder="Search Canada or United States..."
                    />
                    {errors.country && (
                      <p className="text-xs text-[#9D4946]" role="alert">
                        {errors.country}
                      </p>
                    )}
                  </div>

                  {/* City */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="city"
                      className="block text-xs font-medium text-[#4A3F33]"
                    >
                      City
                    </label>
                    <input
                      id="city"
                      type="text"
                      autoComplete="address-level2"
                      value={form.city}
                      onChange={(e) => updateField('city', e.target.value)}
                      className={inputClass(errors.city)}
                    />
                    {errors.city && (
                      <p className="text-xs text-[#9D4946]" role="alert">
                        {errors.city}
                      </p>
                    )}
                  </div>

                  {/* Address */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="street"
                      className="block text-xs font-medium text-[#4A3F33]"
                    >
                      Address
                    </label>
                    <input
                      id="street"
                      type="text"
                      autoComplete="street-address"
                      value={form.street}
                      onChange={(e) => updateField('street', e.target.value)}
                      className={inputClass(errors.street)}
                    />
                    {errors.street && (
                      <p className="text-xs text-[#9D4946]" role="alert">
                        {errors.street}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Postal code */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="postalCode"
                        className="block text-xs font-medium text-[#4A3F33]"
                      >
                        Postal code
                      </label>
                      <input
                        id="postalCode"
                        type="text"
                        autoComplete="postal-code"
                        value={form.postalCode}
                        onChange={(e) => updateField('postalCode', e.target.value)}
                        className={inputClass(errors.postalCode)}
                      />
                      {errors.postalCode && (
                        <p className="text-xs text-[#9D4946]" role="alert">
                          {errors.postalCode}
                        </p>
                      )}
                    </div>

                    {/* Box number (optional) */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="boxNumber"
                        className="block text-xs font-medium text-[#4A3F33]"
                      >
                        Box number (optional)
                      </label>
                      <input
                        id="boxNumber"
                        type="text"
                        autoComplete="address-line2"
                        placeholder="PO Box, suite, or unit"
                        value={form.boxNumber ?? ''}
                        onChange={(e) => updateField('boxNumber', e.target.value)}
                        className={inputClass()}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Hosted Card Payment Section (Square / Stripe ready) */}
              <div className="bg-[#FBF7F0] border border-[#E8DCC8] rounded-3xl p-6 sm:p-8 space-y-5 animate-calm-in">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <h2 className="font-display text-xl font-medium text-[#4A3F33]">
                      2. Secure Payment
                    </h2>
                    <p className="text-xs text-[#6B5B4A] flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-[#5B705D]" />
                      <span>
                        Payments are processed securely — we never store your card details.
                      </span>
                    </p>
                  </div>
                  <CreditCard className="w-5 h-5 text-[#6B5B4A] shrink-0" />
                </div>

                {/* Styled as hosted Square / Stripe embedded payment container */}
                <div className="rounded-2xl bg-[#F7F1E6] border border-[#D8CBB8] p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between text-xs text-[#6B5B4A]">
                    <span>Hosted Card Checkout (Square / Stripe compatible)</span>
                    <span className="font-medium text-[#4A3F33]">CAD</span>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="cardNumber"
                      className="block text-xs font-medium text-[#4A3F33]"
                    >
                      Card number
                    </label>
                    <input
                      id="cardNumber"
                      type="text"
                      inputMode="numeric"
                      autoComplete="cc-number"
                      placeholder="1234 5678 9012 3456"
                      value={cardNumber}
                      onChange={(e) => {
                        setCardNumber(formatCardNumberDisplay(e.target.value));
                        if (errors.cardNumber) {
                          setErrors((p) => ({ ...p, cardNumber: undefined }));
                        }
                      }}
                      className={inputClass(errors.cardNumber)}
                    />
                    {errors.cardNumber && (
                      <p className="text-xs text-[#9D4946]" role="alert">
                        {errors.cardNumber}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="cardExpiry"
                        className="block text-xs font-medium text-[#4A3F33]"
                      >
                        Expiry (MM/YY)
                      </label>
                      <input
                        id="cardExpiry"
                        type="text"
                        inputMode="numeric"
                        autoComplete="cc-exp"
                        placeholder="08/29"
                        value={cardExpiry}
                        onChange={(e) => {
                          setCardExpiry(formatExpiryDisplay(e.target.value));
                          if (errors.cardExpiry) {
                            setErrors((p) => ({ ...p, cardExpiry: undefined }));
                          }
                        }}
                        className={inputClass(errors.cardExpiry)}
                      />
                      {errors.cardExpiry && (
                        <p className="text-xs text-[#9D4946]" role="alert">
                          {errors.cardExpiry}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="cardCvc"
                        className="block text-xs font-medium text-[#4A3F33]"
                      >
                        CVC
                      </label>
                      <input
                        id="cardCvc"
                        type="text"
                        inputMode="numeric"
                        autoComplete="cc-csc"
                        placeholder="123"
                        maxLength={4}
                        value={cardCvc}
                        onChange={(e) => {
                          setCardCvc(e.target.value.replace(/\D/g, '').slice(0, 4));
                          if (errors.cardCvc) {
                            setErrors((p) => ({ ...p, cardCvc: undefined }));
                          }
                        }}
                        className={inputClass(errors.cardCvc)}
                      />
                      {errors.cardCvc && (
                        <p className="text-xs text-[#9D4946]" role="alert">
                          {errors.cardCvc}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Right column: Order Summary */}
        <aside className="lg:col-span-5 bg-[#FBF7F0] border border-[#E8DCC8] rounded-3xl p-6 sm:p-8 space-y-5 lg:sticky lg:top-24">
          <h2 className="font-display text-xl font-medium text-[#4A3F33]">
            Order Summary
          </h2>

          <div className="divide-y divide-[#E8DCC8] max-h-72 overflow-y-auto pr-1">
            {items.map((item) => (
              <div
                key={item.id}
                className="py-3 first:pt-0 flex items-start justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <p className="text-sm font-medium text-[#4A3F33]">
                    {item.name}{' '}
                    <span className="text-[#6B5B4A] font-normal">× {item.quantity}</span>
                  </p>
                  {item.customConfig ? (
                    <p className="text-xs text-[#6B5B4A]">
                      {item.customConfig.colorName} · {item.customConfig.sizeMl} ml /{' '}
                      {item.customConfig.sizeOz ?? 4} oz
                      {item.customConfig.charms && item.customConfig.charms.length > 0
                        ? ` · ${item.customConfig.charms
                            .map((c) => `${c.scoops}× ${c.name}`)
                            .join(', ')}`
                        : ' · No charms'}
                    </p>
                  ) : item.detailsText ? (
                    <p className="text-xs text-[#6B5B4A]">{item.detailsText}</p>
                  ) : null}
                </div>
                <span className="text-sm font-medium text-[#4A3F33] tabular-nums shrink-0">
                  {formatCad(item.unitPriceCad * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2 pt-3 border-t border-[#E8DCC8] text-sm text-[#6B5B4A]">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="tabular-nums text-[#4A3F33]">{formatCad(subtotalCad)}</span>
            </div>

            {hasAddressEntered ? (
              <>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="tabular-nums text-[#4A3F33]">
                    {shippingCad === 0 ? 'Free ($0.00 CAD)' : formatCad(shippingCad)}
                  </span>
                </div>
                <p className="text-xs text-[#5B705D]">
                  {shippingCad === 0
                    ? 'Free shipping applied on orders $40.00 CAD or more.'
                    : shippingCad === 4
                    ? `$4.00 CAD regional shipping for ${activeCity.trim()} (orders $40+ ship free).`
                    : `Flat rate $12.00 CAD — add ${formatCad(amountToFreeShipping)} more for free shipping ($40+ CAD).`}
                </p>
                <div className="flex justify-between">
                  <span>GST (5%)</span>
                  <span className="tabular-nums text-[#4A3F33]">{formatCad(gstCad)}</span>
                </div>
                <div className="pt-3 border-t border-[#E8DCC8] flex justify-between text-base font-semibold text-[#4A3F33]">
                  <span>Total</span>
                  <span className="tabular-nums">{formatCad(totalCad)}</span>
                </div>
              </>
            ) : (
              <div className="pt-2 border-t border-[#E8DCC8] text-xs text-[#6B5B4A] leading-relaxed">
                Enter your shipping address (country, city, address, and postal code) to
                calculate shipping and total.
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isProcessing}
            className="w-full py-3.5 px-6 rounded-full bg-[#5B705D] hover:bg-[#4C5F4E] disabled:opacity-60 text-[#FBF7F0] text-sm font-medium transition-colors cursor-pointer"
          >
            {isProcessing
              ? 'Processing payment...'
              : hasAddressEntered
              ? `Pay Now — ${formatCad(totalCad)}`
              : 'Pay Now'}
          </button>
        </aside>
      </form>
    </section>
  );
};
