import { CharmOption, SlimeColorOption, SlimeMixInOption } from '../types';

export const BASE_CUSTOM_SLIME_PRICE_CAD = 9.0;
export const CHARM_SCOOP_PRICE_CAD = 0.75;
export const MAX_CHARM_SCOOPS_PER_SLIME = 3;
export const MAX_CHARM_KINDS_PER_SLIME = 3;

export const STANDARD_JAR_ML = 125 as const;
export const STANDARD_JAR_OZ = 4 as const;
export const STANDARD_JAR_LABEL = '125 ml / 4 oz';
export const FIXED_TEXTURE = 'Fluffy' as const;

export const FREE_SHIPPING_THRESHOLD_CAD = 40.0;
export const REGIONAL_SHIPPING_RATE_CAD = 4.0;
export const SHIPPING_FLAT_RATE_CAD = 12.0;
export const REGIONAL_SHIPPING_CITIES = ['lethbridge', 'coalhurst', 'calgary'] as const;
export const GST_RATE = 0.05;

export const SLIME_COLORS: SlimeColorOption[] = [
  {
    id: 'red',
    name: 'Red',
    hex: '#C95854',
    shadowHex: '#A7413D',
    textContrastDark: false,
  },
  {
    id: 'orange',
    name: 'Orange',
    hex: '#E28F5A',
    shadowHex: '#C6733E',
    textContrastDark: true,
  },
  {
    id: 'yellow',
    name: 'Yellow',
    hex: '#ECD178',
    shadowHex: '#CFB359',
    textContrastDark: true,
  },
  {
    id: 'green',
    name: 'Green',
    hex: '#6E9872',
    shadowHex: '#547B58',
    textContrastDark: false,
  },
  {
    id: 'blue',
    name: 'Blue',
    hex: '#749EC2',
    shadowHex: '#5880A4',
    textContrastDark: false,
  },
  {
    id: 'purple',
    name: 'Purple',
    hex: '#9D84B7',
    shadowHex: '#7F6699',
    textContrastDark: false,
  },
  {
    id: 'pink',
    name: 'Pink',
    hex: '#E8A6B2',
    shadowHex: '#CC8794',
    textContrastDark: true,
  },
  {
    id: 'white',
    name: 'White',
    hex: '#FFFFFF',
    shadowHex: '#E8E0D4',
    textContrastDark: true,
  },
];

// Mix-ins section is kept in the builder UI, with zero active mix-ins at launch.
export const SLIME_MIXINS: SlimeMixInOption[] = [];

export const FRUIT_CHARMS_PHOTO =
  '/assets/aistudio/media-generation-fruit-slices-20-styles-0-d609ed9e-0022-4495-82b3-ccecd3d987c1_01f86ccd.webp';

export const FRUIT_CHARMS: CharmOption[] = [
  // Row 1
  {
    id: 'dragon-fruit-dots',
    number: 1,
    row: 1,
    name: 'Dragon Fruit Dots',
    description: 'White slices with black seeds',
    accentHex: '#D85E90',
  },
  {
    id: 'strawberry-patch',
    number: 2,
    row: 1,
    name: 'Strawberry Patch',
    description: 'Classic red strawberries',
    accentHex: '#C94A46',
  },
  {
    id: 'orange-zest',
    number: 3,
    row: 1,
    name: 'Orange Zest',
    description: 'Bright orange slices',
    accentHex: '#E08338',
  },
  {
    id: 'pink-grapefruit-pop',
    number: 4,
    row: 1,
    name: 'Pink Grapefruit Pop',
    description: 'Hot pink citrus slices',
    accentHex: '#DF558D',
  },
  {
    id: 'lemon-drop',
    number: 5,
    row: 1,
    name: 'Lemon Drop',
    description: 'Sunny yellow lemon slices',
    accentHex: '#E8C94D',
  },

  // Row 2
  {
    id: 'lime-twist',
    number: 6,
    row: 2,
    name: 'Lime Twist',
    description: 'Deep green lime slices',
    accentHex: '#2F7D56',
  },
  {
    id: 'grapefruit-glow',
    number: 7,
    row: 2,
    name: 'Grapefruit Glow',
    description: 'Pink slices with yellow rind',
    accentHex: '#E57C87',
  },
  {
    id: 'watermelon-wedges',
    number: 8,
    row: 2,
    name: 'Watermelon Wedges',
    description: 'Little watermelon triangles',
    accentHex: '#C94D4D',
  },
  {
    id: 'kiwi-kisses',
    number: 9,
    row: 2,
    name: 'Kiwi Kisses',
    description: 'Bright green kiwi slices',
    accentHex: '#76B34F',
  },
  {
    id: 'coral-strawberries',
    number: 10,
    row: 2,
    name: 'Coral Strawberries',
    description: 'Soft red strawberries with white dots',
    accentHex: '#E06E63',
  },

  // Row 3
  {
    id: 'bubblegum-berries',
    number: 11,
    row: 3,
    name: 'Bubblegum Berries',
    description: 'Hot pink strawberries',
    accentHex: '#DF488D',
  },
  {
    id: 'citrus-splash',
    number: 12,
    row: 3,
    name: 'Citrus Splash',
    description: 'Green-and-yellow lime slices',
    accentHex: '#93BA45',
  },
  {
    id: 'apple-orchard',
    number: 13,
    row: 3,
    name: 'Apple Orchard',
    description: 'Tiny apple slices',
    accentHex: '#C84F4A',
  },
  {
    id: 'strawberry-swirl',
    number: 14,
    row: 3,
    name: 'Strawberry Swirl',
    description: 'Pink-and-red strawberry slices',
    accentHex: '#D85E67',
  },
  {
    id: 'blue-raspberry-citrus',
    number: 15,
    row: 3,
    name: 'Blue Raspberry Citrus',
    description: 'Blue citrus slices',
    accentHex: '#4384BC',
  },

  // Row 4
  {
    id: 'peachy-orange',
    number: 16,
    row: 4,
    name: 'Peachy Orange',
    description: 'Pale orange slices',
    accentHex: '#ECAB76',
  },
  {
    id: 'watermelon-wheels',
    number: 17,
    row: 4,
    name: 'Watermelon Wheels',
    description: 'Round watermelon slices',
    accentHex: '#D34D4D',
  },
  {
    id: 'grape-soda',
    number: 18,
    row: 4,
    name: 'Grape Soda',
    description: 'Purple dotted berries',
    accentHex: '#8459AC',
  },
  {
    id: 'cherry-on-top',
    number: 19,
    row: 4,
    name: 'Cherry on Top',
    description: 'Red cherries with green stems',
    accentHex: '#BD3D3B',
  },
  {
    id: 'electric-lime',
    number: 20,
    row: 4,
    name: 'Electric Lime',
    description: 'Neon green lime slices',
    accentHex: '#8DCE47',
  },
];

export const CANADIAN_PROVINCES: { code: string; name: string }[] = [
  { code: 'AB', name: 'Alberta' },
  { code: 'BC', name: 'British Columbia' },
  { code: 'MB', name: 'Manitoba' },
  { code: 'NB', name: 'New Brunswick' },
  { code: 'NL', name: 'Newfoundland and Labrador' },
  { code: 'NS', name: 'Nova Scotia' },
  { code: 'NT', name: 'Northwest Territories' },
  { code: 'NU', name: 'Nunavut' },
  { code: 'ON', name: 'Ontario' },
  { code: 'PE', name: 'Prince Edward Island' },
  { code: 'QC', name: 'Quebec' },
  { code: 'SK', name: 'Saskatchewan' },
  { code: 'YT', name: 'Yukon' },
];
