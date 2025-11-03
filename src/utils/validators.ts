import { z } from 'zod';

export const itemSchema = z.object({
  itemName: z.string().min(1, 'Item name is required').max(100, 'Item name too long'),
  quantity: z.number().int().positive('Quantity must be positive'),
});

export const priceSchema = z.object({
  priceCash: z.number().positive().optional(),
  priceZeny: z.number().int().positive().optional(),
}).refine(
  (data) => data.priceCash || data.priceZeny,
  'At least one price (cash or zeny) is required'
);

export const auctionSchema = z.object({
  duration: z.number().int().positive('Duration must be positive'),
  buyoutCash: z.number().positive().optional(),
  buyoutZeny: z.number().int().positive().optional(),
});

export const bidSchema = z.object({
  bidCash: z.number().positive().optional(),
  bidZeny: z.number().int().positive().optional(),
}).refine(
  (data) => data.bidCash || data.bidZeny,
  'At least one bid amount (cash or zeny) is required'
);

