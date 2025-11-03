export type ListingType = 'sell' | 'buy' | 'auction';

export type CurrencyType = 'cash' | 'zeny' | 'both';

export interface ItemData {
  itemName: string;
  quantity: number;
}

export interface PriceData {
  priceCash?: number;
  priceZeny?: number;
}

export interface AuctionData extends ItemData, PriceData {
  duration: number; // in hours
  buyoutCash?: number;
  buyoutZeny?: number;
}

