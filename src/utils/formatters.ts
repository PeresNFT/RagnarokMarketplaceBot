import { EmbedBuilder } from 'discord.js';
import { ListingType, PriceData, AuctionData } from '../types';

export function createListingEmbed(
  type: ListingType,
  userId: string,
  itemName: string,
  quantity: number,
  priceData: PriceData,
  auctionData?: Partial<AuctionData>
): EmbedBuilder {
  const colors = {
    sell: 0x4CAF50, // Green
    buy: 0x2196F3, // Blue
    auction: 0xFF9800, // Orange
  };

  const titles = {
    sell: '💰 SELL',
    buy: '🛒 BUY',
    auction: '🔨 AUCTION',
  };

  const embed = new EmbedBuilder()
    .setTitle(titles[type])
    .setColor(colors[type])
    .addFields(
      { name: 'Item', value: itemName, inline: true },
      { name: 'Quantity', value: quantity.toString(), inline: true },
      { name: 'Seller/Buyer', value: `<@${userId}>`, inline: true }
    );

  // Add price information
  const priceFields: string[] = [];
  if (priceData.priceCash) {
    priceFields.push(`💳 Cash: ${priceData.priceCash.toLocaleString()}`);
  }
  if (priceData.priceZeny) {
    priceFields.push(`💰 Zeny: ${priceData.priceZeny.toLocaleString()}`);
  }
  if (priceFields.length > 0) {
    const priceLabel = type === 'auction' ? 'Starting Bid' : 'Price';
    embed.addFields({ name: priceLabel, value: priceFields.join('\n'), inline: false });
  }

  // Add auction-specific information
  if (type === 'auction' && auctionData) {
    // Calculate end time from current time + duration
    const endsAt = new Date();
    endsAt.setHours(endsAt.getHours() + (auctionData.duration || 0));
    
    embed.addFields(
      { name: 'Duration', value: `${auctionData.duration} hours`, inline: true },
      { name: 'Ends At', value: `<t:${Math.floor(endsAt.getTime() / 1000)}:F>`, inline: true }
    );

    if (auctionData.buyoutCash || auctionData.buyoutZeny) {
      const buyoutFields: string[] = [];
      if (auctionData.buyoutCash) {
        buyoutFields.push(`💳 Cash: ${auctionData.buyoutCash.toLocaleString()}`);
      }
      if (auctionData.buyoutZeny) {
        buyoutFields.push(`💰 Zeny: ${auctionData.buyoutZeny.toLocaleString()}`);
      }
      embed.addFields({ name: 'Buyout Price', value: buyoutFields.join('\n'), inline: false });
    }
  }

  embed.setTimestamp();

  return embed;
}

export function createAuctionEmbed(
  itemName: string,
  quantity: number,
  sellerId: string,
  startingBidCash: number | null,
  startingBidZeny: number | null,
  currentBidCash: number | null,
  currentBidZeny: number | null,
  currentBidderId: string | null,
  endsAt: Date,
  duration: number,
  buyoutCash: number | null,
  buyoutZeny: number | null
): EmbedBuilder {
  const embed = new EmbedBuilder()
    .setTitle('🔨 AUCTION')
    .setColor(0xFF9800) // Orange
    .addFields(
      { name: 'Item', value: itemName, inline: true },
      { name: 'Quantity', value: quantity.toString(), inline: true },
      { name: 'Seller', value: `<@${sellerId}>`, inline: true }
    );

  // Starting bid
  const startingBidFields: string[] = [];
  if (startingBidCash) {
    startingBidFields.push(`💳 Cash: ${startingBidCash.toLocaleString()}`);
  }
  if (startingBidZeny) {
    startingBidFields.push(`💰 Zeny: ${startingBidZeny.toLocaleString()}`);
  }
  if (startingBidFields.length > 0) {
    embed.addFields({ name: 'Starting Bid', value: startingBidFields.join('\n'), inline: false });
  }

  // Current bid
  const currentBidFields: string[] = [];
  if (currentBidCash !== null && currentBidCash !== undefined) {
    currentBidFields.push(`💳 Cash: ${currentBidCash.toLocaleString()}`);
  }
  if (currentBidZeny !== null && currentBidZeny !== undefined) {
    currentBidFields.push(`💰 Zeny: ${currentBidZeny.toLocaleString()}`);
  }
  
  if (currentBidFields.length > 0 && currentBidderId) {
    embed.addFields({ 
      name: 'Current Bid', 
      value: `${currentBidFields.join('\n')}\n**Bidder:** <@${currentBidderId}>`, 
      inline: false 
    });
  } else {
    embed.addFields({ 
      name: 'Current Bid', 
      value: 'No bids yet', 
      inline: false 
    });
  }

  // Auction info
  embed.addFields(
    { name: 'Duration', value: `${duration} hours`, inline: true },
    { name: 'Ends At', value: `<t:${Math.floor(endsAt.getTime() / 1000)}:F>`, inline: true }
  );

  // Buyout price
  if (buyoutCash || buyoutZeny) {
    const buyoutFields: string[] = [];
    if (buyoutCash) {
      buyoutFields.push(`💳 Cash: ${buyoutCash.toLocaleString()}`);
    }
    if (buyoutZeny) {
      buyoutFields.push(`💰 Zeny: ${buyoutZeny.toLocaleString()}`);
    }
    embed.addFields({ name: 'Buyout Price', value: buyoutFields.join('\n'), inline: false });
  }

  embed.setTimestamp();

  return embed;
}

