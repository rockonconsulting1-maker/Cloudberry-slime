import { Product } from '../types';

/**
 * Product catalog for Cloudberry Slime Studio.
 *
 * Intentionally empty at launch — new small-batch slimes can be added here later
 * using the Product interface:
 *
 * {
 *   id: 'winter-cloudberry',
 *   slug: 'winter-cloudberry',
 *   name: 'Winter Cloudberry',
 *   shortDescription: 'Soft whipped fluffy slime in a warm red tint.',
 *   description: '...',
 *   priceCad: 9.00,
 *   colorTag: 'Red',
 *   sizeMl: 125,
 *   sizeOz: 4,
 *   texture: 'Fluffy',
 *   imageUrl: '/src/assets/images/...',
 *   inStock: true,
 *   featuredOrder: 1,
 * }
 */
export const PRODUCTS: Product[] = [];
