export type PageRoute =
  | 'home'
  | 'create'
  | 'cart'
  | 'checkout'
  | 'confirmation'
  | 'account'
  | 'shipping'
  | 'privacy'
  | 'contact';

export interface Product {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  priceCad: number;
  colorTag: string;
  sizeMl: number;
  sizeOz?: number;
  texture: 'Fluffy';
  imageUrl: string;
  inStock: boolean;
  featuredOrder?: number;
}

export interface SlimeChoice {
  id: string;
  number: number;
  name: string;
  charmName: string;
  charmDescription: string;
  accentHex: string;
  basePriceCad: number;
  imageUrl: string;
}

export interface SlimeColorOption {
  id: string;
  name: string;
  hex: string;
  shadowHex: string;
  textContrastDark: boolean;
}

export interface SlimeMixInOption {
  id: string;
  name: string;
  description: string;
  priceCad: number;
}

export interface CharmOption {
  id: string;
  number: number;
  row: 1 | 2 | 3 | 4;
  name: string;
  description: string;
  accentHex: string;
}

export interface SelectedCharmScoop {
  charmId: string;
  number: number;
  name: string;
  scoops: number;
}

export interface CustomSlimeConfig {
  colorId: string;
  colorName: string;
  colorHex: string;
  charms: SelectedCharmScoop[];
  totalCharmScoops: number;
  texture: 'Fluffy';
  sizeMl: 125;
  sizeOz: 4;
}

export interface CartItem {
  id: string;
  type: 'product' | 'custom';
  productId?: string;
  name: string;
  unitPriceCad: number;
  quantity: number;
  imageUrl?: string;
  swatchHex?: string;
  detailsText?: string;
  customConfig?: CustomSlimeConfig;
}

export interface ShippingAddress {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  street: string;
  postalCode: string;
  boxNumber?: string;
  apartment?: string;
  province?: string;
}

export type DeliveryMethod = 'shipping';

export type OrderStatus = 'Processing' | 'Shipped' | 'Delivered';

export interface Order {
  orderNumber: string;
  userId?: string;
  createdAt: string;
  status: OrderStatus;
  deliveryMethod: 'shipping' | 'pickup';
  shippingAddress: ShippingAddress;
  items: CartItem[];
  subtotalCad: number;
  shippingCad: number;
  gstCad: number;
  totalCad: number;
  paymentSummary: {
    method: 'card';
    brand: string;
    last4: string;
    processorToken: string;
  };
}

export interface SavedPaymentSummary {
  brand: string;
  last4: string;
  processorToken: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  phone?: string;
  savedAddress?: Partial<ShippingAddress>;
  savedPayment?: SavedPaymentSummary;
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  tone?: 'calm' | 'error';
}
