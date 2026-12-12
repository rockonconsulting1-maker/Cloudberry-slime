import {
  CartItem,
  DeliveryMethod,
  Order,
  SavedPaymentSummary,
  ShippingAddress,
  UserAccount,
} from '../types';
import {
  FREE_SHIPPING_THRESHOLD_CAD,
  GST_RATE,
  REGIONAL_SHIPPING_CITIES,
  REGIONAL_SHIPPING_RATE_CAD,
  SHIPPING_FLAT_RATE_CAD,
} from '../data/slimeOptions';

const STORAGE_KEYS = {
  CART: 'cloudberry_cart_v1',
  USERS: 'cloudberry_users_v1',
  SESSION_USER_ID: 'cloudberry_session_user_id_v1',
  ORDERS: 'cloudberry_orders_v1',
  NEWSLETTER: 'cloudberry_newsletter_v1',
} as const;

export function formatCad(amount: number): string {
  return `$${amount.toFixed(2)} CAD`;
}

export function formatCadShort(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function calculateShippingCad(
  subtotalCad: number,
  hasItems: boolean,
  location?: { city?: string; country?: string }
): number {
  if (!hasItems) return 0;
  if (subtotalCad >= FREE_SHIPPING_THRESHOLD_CAD) return 0;

  const cityNorm = (location?.city ?? '').trim().toLowerCase();
  const countryNorm = (location?.country ?? '').trim().toLowerCase();
  const isRegionalCity =
    (!countryNorm || countryNorm === 'canada') &&
    (REGIONAL_SHIPPING_CITIES as readonly string[]).includes(cityNorm);

  return isRegionalCity ? REGIONAL_SHIPPING_RATE_CAD : SHIPPING_FLAT_RATE_CAD;
}

export function calculateTotals(
  items: CartItem[],
  location?: { city?: string; country?: string }
) {
  const subtotalCad = Number(
    items.reduce((sum, item) => sum + item.unitPriceCad * item.quantity, 0).toFixed(2)
  );
  const shippingCad = calculateShippingCad(subtotalCad, items.length > 0, location);
  const gstCad = Number(((subtotalCad + shippingCad) * GST_RATE).toFixed(2));
  const totalCad = Number((subtotalCad + shippingCad + gstCad).toFixed(2));

  return { subtotalCad, shippingCad, gstCad, totalCad };
}

function hashPassword(raw: string): string {
  // Lightweight deterministic client-side digest for prototype localStorage isolation.
  let hash = 5381;
  for (let i = 0; i < raw.length; i++) {
    hash = (hash * 33) ^ raw.charCodeAt(i);
  }
  return `cb_${(hash >>> 0).toString(16)}`;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export const cartStorage = {
  load(): CartItem[] {
    return readJson<CartItem[]>(STORAGE_KEYS.CART, []);
  },
  save(items: CartItem[]): void {
    writeJson(STORAGE_KEYS.CART, items);
  },
  clear(): void {
    localStorage.removeItem(STORAGE_KEYS.CART);
  },
};

export const authService = {
  getAllUsers(): UserAccount[] {
    return readJson<UserAccount[]>(STORAGE_KEYS.USERS, []);
  },

  getCurrentUser(): UserAccount | null {
    const userId = localStorage.getItem(STORAGE_KEYS.SESSION_USER_ID);
    if (!userId) return null;
    const users = this.getAllUsers();
    return users.find((u) => u.id === userId) ?? null;
  },

  signUp(input: {
    name: string;
    email: string;
    password: string;
  }): { ok: true; user: UserAccount } | { ok: false; error: string } {
    const emailNorm = input.email.trim().toLowerCase();
    const nameTrim = input.name.trim();
    if (!nameTrim) {
      return { ok: false, error: 'Please enter your name.' };
    }
    if (!isValidEmail(emailNorm)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (input.password.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters.' };
    }

    const users = this.getAllUsers();
    if (users.some((u) => u.email.toLowerCase() === emailNorm)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }

    const newUser: UserAccount = {
      id: `usr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: nameTrim,
      email: emailNorm,
      passwordHash: hashPassword(input.password),
      createdAt: new Date().toISOString(),
    };

    writeJson(STORAGE_KEYS.USERS, [...users, newUser]);
    localStorage.setItem(STORAGE_KEYS.SESSION_USER_ID, newUser.id);
    return { ok: true, user: newUser };
  },

  logIn(input: {
    email: string;
    password: string;
  }): { ok: true; user: UserAccount } | { ok: false; error: string } {
    const emailNorm = input.email.trim().toLowerCase();
    const users = this.getAllUsers();
    const found = users.find((u) => u.email.toLowerCase() === emailNorm);
    if (!found || found.passwordHash !== hashPassword(input.password)) {
      return { ok: false, error: 'Invalid email or password.' };
    }
    localStorage.setItem(STORAGE_KEYS.SESSION_USER_ID, found.id);
    return { ok: true, user: found };
  },

  logOut(): void {
    localStorage.removeItem(STORAGE_KEYS.SESSION_USER_ID);
  },

  updateProfile(
    userId: string,
    updates: {
      name: string;
      phone?: string;
      savedAddress?: Partial<ShippingAddress>;
    }
  ): UserAccount | null {
    const users = this.getAllUsers();
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) return null;
    const updated: UserAccount = {
      ...users[idx],
      name: updates.name.trim() || users[idx].name,
      phone: updates.phone?.trim() || '',
      savedAddress: updates.savedAddress,
    };
    const next = [...users];
    next[idx] = updated;
    writeJson(STORAGE_KEYS.USERS, next);
    return updated;
  },

  saveCheckoutSnapshot(
    userId: string,
    shippingAddress: ShippingAddress,
    paymentSummary: SavedPaymentSummary
  ): UserAccount | null {
    const users = this.getAllUsers();
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) return null;
    const updated: UserAccount = {
      ...users[idx],
      phone: shippingAddress.phone || users[idx].phone,
      savedAddress: shippingAddress,
      savedPayment: paymentSummary,
    };
    const next = [...users];
    next[idx] = updated;
    writeJson(STORAGE_KEYS.USERS, next);
    return updated;
  },
};

export const orderService = {
  getAllOrders(): Order[] {
    return readJson<Order[]>(STORAGE_KEYS.ORDERS, []);
  },

  getOrdersForUser(userId: string, email?: string): Order[] {
    const all = this.getAllOrders();
    return all
      .filter(
        (order) =>
          order.userId === userId ||
          (email && order.shippingAddress.email.toLowerCase() === email.toLowerCase())
      )
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  createOrder(input: {
    userId?: string;
    deliveryMethod: DeliveryMethod;
    shippingAddress: ShippingAddress;
    items: CartItem[];
    paymentBrand: string;
    paymentLast4: string;
  }): Order {
    const all = this.getAllOrders();
    const { subtotalCad, shippingCad, gstCad, totalCad } = calculateTotals(input.items, {
      city: input.shippingAddress.city,
      country: input.shippingAddress.country,
    });

    const nextSeq = 1001 + all.length;
    const order: Order = {
      orderNumber: `CB-${nextSeq}`,
      userId: input.userId,
      createdAt: new Date().toISOString(),
      status: 'Processing',
      deliveryMethod: input.deliveryMethod,
      shippingAddress: input.shippingAddress,
      items: input.items,
      subtotalCad,
      shippingCad,
      gstCad,
      totalCad,
      paymentSummary: {
        method: 'card',
        brand: input.paymentBrand,
        last4: input.paymentLast4,
        processorToken: `tok_hosted_${Date.now().toString(36)}`,
      },
    };

    writeJson(STORAGE_KEYS.ORDERS, [order, ...all]);
    return order;
  },
};

export const newsletterService = {
  subscribe(email: string): { ok: true } | { ok: false; error: string } {
    const norm = email.trim().toLowerCase();
    if (!isValidEmail(norm)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    const existing = readJson<string[]>(STORAGE_KEYS.NEWSLETTER, []);
    if (!existing.includes(norm)) {
      writeJson(STORAGE_KEYS.NEWSLETTER, [...existing, norm]);
    }
    return { ok: true };
  },
};

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidPostalCode(code: string): boolean {
  const trimmed = code.trim();
  return trimmed.length >= 2 && /[A-Za-z0-9]/.test(trimmed);
}

export function formatPostalCode(code: string): string {
  return code.trim().toUpperCase();
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}
