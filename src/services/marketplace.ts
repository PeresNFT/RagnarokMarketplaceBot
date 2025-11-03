import {
  ModalSubmitInteraction,
  TextChannel,
  Client,
  ButtonInteraction,
} from 'discord.js';
import { config } from '../config';
import { prisma } from '../database';
import { createListingEmbed, createAuctionEmbed } from '../utils/formatters';
import { itemSchema, priceSchema, auctionSchema, bidSchema } from '../utils/validators';
import { createPriceModal, createAuctionModal, createBidModal } from '../components/modals';
import { createContinueButton, createAuctionButtons } from '../components/buttons';
import { ItemData, PriceData, AuctionData } from '../types';

// Store temporary data while user fills modals
const userDataCache = new Map<string, { itemData?: ItemData; priceData?: PriceData }>();

export async function handleItemModal(interaction: ModalSubmitInteraction) {
  const itemName = interaction.fields.getTextInputValue('item_name');
  const quantityStr = interaction.fields.getTextInputValue('quantity');
  
  const quantity = parseInt(quantityStr, 10);

  // Validate
  const validation = itemSchema.safeParse({ itemName, quantity });
  if (!validation.success) {
    await interaction.reply({
      content: `❌ Error: ${validation.error.errors[0].message}`,
      ephemeral: true,
    });
    return;
  }

  // Extract type from customId (item_modal_sell, item_modal_buy, item_modal_auction)
  const type = interaction.customId.replace('item_modal_', '');
  
  // Store item data
  if (!userDataCache.has(interaction.user.id)) {
    userDataCache.set(interaction.user.id, {});
  }
  const cache = userDataCache.get(interaction.user.id)!;
  cache.itemData = { itemName, quantity };

  // Reply to modal and show continue button
  await interaction.reply({
    content: '✅ Item information saved! Click continue to set the price.',
    ephemeral: true,
    components: type === 'auction' 
      ? [createContinueButton(`continue_price_auction_${interaction.user.id}`, 'Continue to Price')]
      : [createContinueButton(`continue_price_${type}_${interaction.user.id}`, 'Continue to Price')],
  });
}

export async function handlePriceModal(interaction: ModalSubmitInteraction) {
  const cashStr = interaction.fields.getTextInputValue('price_cash');
  const zenyStr = interaction.fields.getTextInputValue('price_zeny');

  const priceCash = cashStr ? parseFloat(cashStr) : undefined;
  const priceZeny = zenyStr ? parseInt(zenyStr, 10) : undefined;

  // Validate
  const validation = priceSchema.safeParse({ priceCash, priceZeny });
  if (!validation.success) {
    await interaction.reply({
      content: `❌ Error: ${validation.error.errors[0].message}`,
      ephemeral: true,
    });
    return;
  }

  const priceData: PriceData = { priceCash, priceZeny };

  // Extract type from customId
  const type = interaction.customId.replace('price_modal_', '');

  // Get cached item data
  const cache = userDataCache.get(interaction.user.id);
  if (!cache || !cache.itemData) {
    await interaction.reply({
      content: '❌ Error: Item data not found. Please start over.',
      ephemeral: true,
    });
    return;
  }

  if (type === 'auction') {
    // Store price data and show continue button
    cache.priceData = priceData;
    await interaction.reply({
      content: '✅ Starting bid saved! Click continue to configure auction settings.',
      ephemeral: true,
      components: [createContinueButton(`continue_auction_${interaction.user.id}`, 'Continue to Auction Settings')],
    });
  } else if (type === 'sell' || type === 'buy') {
    // For sell/buy, create the listing
    await interaction.deferReply({ ephemeral: true });
    await createListing(interaction, type as 'sell' | 'buy', cache.itemData, priceData);
    userDataCache.delete(interaction.user.id);
  } else {
    await interaction.reply({
      content: '❌ Error: Invalid listing type. Please try again.',
      ephemeral: true,
    });
  }
}

export async function handleAuctionModal(interaction: ModalSubmitInteraction) {
  const durationStr = interaction.fields.getTextInputValue('duration');
  const buyoutCashStr = interaction.fields.getTextInputValue('buyout_cash');
  const buyoutZenyStr = interaction.fields.getTextInputValue('buyout_zeny');

  const duration = parseInt(durationStr, 10);
  const buyoutCash = buyoutCashStr ? parseFloat(buyoutCashStr) : undefined;
  const buyoutZeny = buyoutZenyStr ? parseInt(buyoutZenyStr, 10) : undefined;

  // Validate
  const validation = auctionSchema.safeParse({ duration, buyoutCash, buyoutZeny });
  if (!validation.success) {
    await interaction.reply({
      content: `❌ Error: ${validation.error.errors[0].message}`,
      ephemeral: true,
    });
    return;
  }

  // Get cached data
  const cache = userDataCache.get(interaction.user.id);
  if (!cache || !cache.itemData || !cache.priceData) {
    await interaction.reply({
      content: '❌ Error: Missing data. Please start over.',
      ephemeral: true,
    });
    return;
  }

  const auctionData: AuctionData = {
    ...cache.itemData,
    ...cache.priceData,
    duration,
    buyoutCash,
    buyoutZeny,
  };

  await interaction.deferReply({ ephemeral: true });
  await createAuction(interaction, auctionData);
  userDataCache.delete(interaction.user.id);
}

export async function handleContinueButton(interaction: ButtonInteraction) {
  const customId = interaction.customId;
  
  // Extract type and step from customId: continue_price_sell_USERID, continue_auction_USERID
  // Format: continue_price_{type}_{userId} or continue_auction_{userId}
  if (customId.startsWith('continue_price_')) {
    const remaining = customId.replace('continue_price_', '');
    
    // Check if it's auction format: continue_price_auction_USERID
    if (remaining.startsWith('auction_')) {
      const userId = remaining.replace('auction_', '');
      
      if (interaction.user.id !== userId) {
        await interaction.reply({
          content: '❌ This button is not for you.',
          ephemeral: true,
        });
        return;
      }
      
      const priceModal = createPriceModal('price_modal_auction');
      await interaction.showModal(priceModal);
    } else {
      // Format: continue_price_sell_USERID or continue_price_buy_USERID
      const type = remaining.startsWith('sell_') ? 'sell' : 'buy';
      const userId = remaining.replace(`${type}_`, '');
      
      if (interaction.user.id !== userId) {
        await interaction.reply({
          content: '❌ This button is not for you.',
          ephemeral: true,
        });
        return;
      }
      
      const priceModal = createPriceModal(`price_modal_${type}`);
      await interaction.showModal(priceModal);
    }
  } else if (customId.startsWith('continue_auction_')) {
    const userId = customId.replace('continue_auction_', '');
    
    if (interaction.user.id !== userId) {
      await interaction.reply({
        content: '❌ This button is not for you.',
        ephemeral: true,
      });
      return;
    }
    
    const auctionModal = createAuctionModal('auction_modal_final');
    await interaction.showModal(auctionModal);
  }
}

async function createListing(
  interaction: ModalSubmitInteraction,
  type: 'sell' | 'buy',
  itemData: ItemData,
  priceData: PriceData
) {
  try {
    const client = interaction.client;
    const channel = await client.channels.fetch(config.marketplace.channelId) as TextChannel;

    if (!channel) {
      await interaction.editReply({
        content: '❌ Error: Marketplace channel not found. Please contact an administrator.',
      });
      return;
    }

    // Create embed
    const embed = createListingEmbed(
      type,
      interaction.user.id,
      itemData.itemName,
      itemData.quantity,
      priceData
    );

    // Send message to marketplace channel
    const message = await channel.send({ embeds: [embed] });

    // Save to database
    await prisma.listing.create({
      data: {
        userId: interaction.user.id,
        itemName: itemData.itemName,
        quantity: itemData.quantity,
        priceCash: priceData.priceCash,
        priceZeny: priceData.priceZeny,
        type: type,
        messageId: message.id,
      },
    });

    await interaction.editReply({
      content: `✅ Your ${type} listing has been created! Check <#${config.marketplace.channelId}>`,
    });
  } catch (error) {
    console.error('Error creating listing:', error);
    await interaction.editReply({
      content: '❌ An error occurred while creating your listing. Please try again.',
    });
  }
}

async function createAuction(
  interaction: ModalSubmitInteraction,
  auctionData: AuctionData
) {
  try {
    const client = interaction.client;
    const channel = await client.channels.fetch(config.marketplace.channelId) as TextChannel;

    if (!channel) {
      await interaction.editReply({
        content: '❌ Error: Marketplace channel not found. Please contact an administrator.',
      });
      return;
    }

    // Calculate end time
    const endsAt = new Date();
    endsAt.setHours(endsAt.getHours() + auctionData.duration);

    // Save to database first to get auction ID
    const auction = await prisma.auction.create({
      data: {
        userId: interaction.user.id,
        itemName: auctionData.itemName,
        quantity: auctionData.quantity,
        startingBidCash: auctionData.priceCash,
        startingBidZeny: auctionData.priceZeny,
        buyoutCash: auctionData.buyoutCash,
        buyoutZeny: auctionData.buyoutZeny,
        duration: auctionData.duration,
        endsAt: endsAt,
        currentBidCash: auctionData.priceCash,
        currentBidZeny: auctionData.priceZeny,
      },
    });

    // Create embed with auction data
    const embed = createAuctionEmbed(
      auction.itemName,
      auction.quantity,
      auction.userId,
      auction.startingBidCash,
      auction.startingBidZeny,
      auction.currentBidCash,
      auction.currentBidZeny,
      auction.currentBidderId,
      auction.endsAt,
      auction.duration,
      auction.buyoutCash,
      auction.buyoutZeny
    );

    // Create buttons
    const hasBuyout = !!(auction.buyoutCash || auction.buyoutZeny);
    const buttons = createAuctionButtons(auction.id, hasBuyout);

    // Send message to marketplace channel
    const message = await channel.send({ 
      embeds: [embed],
      components: buttons
    });

    // Update auction with message ID
    await prisma.auction.update({
      where: { id: auction.id },
      data: { messageId: message.id },
    });

    await interaction.editReply({
      content: `✅ Your auction has been created! Check <#${config.marketplace.channelId}>\n` +
               `The auction will end <t:${Math.floor(endsAt.getTime() / 1000)}:R>`,
    });
  } catch (error) {
    console.error('Error creating auction:', error);
    await interaction.editReply({
      content: '❌ An error occurred while creating your auction. Please try again.',
    });
  }
}

export async function handleAuctionBidButton(interaction: ButtonInteraction) {
  const customId = interaction.customId;
  const auctionId = customId.replace('auction_bid_', '');

  try {
    // Fetch auction from database
    const auction = await prisma.auction.findUnique({
      where: { id: auctionId },
    });

    if (!auction) {
      await interaction.reply({
        content: '❌ Auction not found.',
        ephemeral: true,
      });
      return;
    }

    // Check if auction is still active
    if (!auction.isActive) {
      await interaction.reply({
        content: '❌ This auction has ended.',
        ephemeral: true,
      });
      return;
    }

    // Check if auction has ended
    if (new Date() > auction.endsAt) {
      await interaction.reply({
        content: '❌ This auction has ended.',
        ephemeral: true,
      });
      return;
    }

    // Check if user is trying to bid on their own auction
    if (auction.userId === interaction.user.id) {
      await interaction.reply({
        content: '❌ You cannot bid on your own auction.',
        ephemeral: true,
      });
      return;
    }

    // Show bid modal
    const modal = createBidModal(
      `bid_modal_${auctionId}`,
      auction.currentBidCash || undefined,
      auction.currentBidZeny || undefined
    );
    await interaction.showModal(modal);
  } catch (error) {
    console.error('Error handling bid button:', error);
    await interaction.reply({
      content: '❌ An error occurred. Please try again.',
      ephemeral: true,
    });
  }
}

export async function handleAuctionBuyoutButton(interaction: ButtonInteraction) {
  const customId = interaction.customId;
  const auctionId = customId.replace('auction_buyout_', '');

  try {
    // Fetch auction from database
    const auction = await prisma.auction.findUnique({
      where: { id: auctionId },
    });

    if (!auction) {
      await interaction.reply({
        content: '❌ Auction not found.',
        ephemeral: true,
      });
      return;
    }

    // Check if auction is still active
    if (!auction.isActive) {
      await interaction.reply({
        content: '❌ This auction has ended.',
        ephemeral: true,
      });
      return;
    }

    // Check if auction has ended
    if (new Date() > auction.endsAt) {
      await interaction.reply({
        content: '❌ This auction has ended.',
        ephemeral: true,
      });
      return;
    }

    // Check if buyout is available
    if (!auction.buyoutCash && !auction.buyoutZeny) {
      await interaction.reply({
        content: '❌ Buyout is not available for this auction.',
        ephemeral: true,
      });
      return;
    }

    // Check if user is trying to buyout their own auction
    if (auction.userId === interaction.user.id) {
      await interaction.reply({
        content: '❌ You cannot buyout your own auction.',
        ephemeral: true,
      });
      return;
    }

    await interaction.deferReply({ ephemeral: true });

    // Update auction as completed
    const updatedAuction = await prisma.auction.update({
      where: { id: auctionId },
      data: {
        isActive: false,
        currentBidderId: interaction.user.id,
        currentBidCash: auction.buyoutCash,
        currentBidZeny: auction.buyoutZeny,
      },
    });

    // Update the message
    await updateAuctionMessage(interaction.client, updatedAuction);

    await interaction.editReply({
      content: `✅ You have successfully bought out this auction!\n` +
               `**Item:** ${auction.itemName}\n` +
               `**Quantity:** ${auction.quantity}\n` +
               `**Price:** ${auction.buyoutCash ? `💳 ${auction.buyoutCash.toLocaleString()} Cash` : ''}${auction.buyoutCash && auction.buyoutZeny ? ' + ' : ''}${auction.buyoutZeny ? `💰 ${auction.buyoutZeny.toLocaleString()} Zeny` : ''}`,
    });
  } catch (error) {
    console.error('Error handling buyout button:', error);
    await interaction.editReply({
      content: '❌ An error occurred. Please try again.',
    });
  }
}

export async function handleBidModal(interaction: ModalSubmitInteraction) {
  const customId = interaction.customId;
  const auctionId = customId.replace('bid_modal_', '');

  try {
    const bidCashStr = interaction.fields.getTextInputValue('bid_cash');
    const bidZenyStr = interaction.fields.getTextInputValue('bid_zeny');

    const bidCash = bidCashStr ? parseFloat(bidCashStr) : undefined;
    const bidZeny = bidZenyStr ? parseInt(bidZenyStr, 10) : undefined;

    // Validate bid
    const validation = bidSchema.safeParse({ bidCash, bidZeny });
    if (!validation.success) {
      await interaction.reply({
        content: `❌ Error: ${validation.error.errors[0].message}`,
        ephemeral: true,
      });
      return;
    }

    await interaction.deferReply({ ephemeral: true });

    // Fetch auction
    const auction = await prisma.auction.findUnique({
      where: { id: auctionId },
    });

    if (!auction) {
      await interaction.editReply({
        content: '❌ Auction not found.',
      });
      return;
    }

    // Check if auction is still active
    if (!auction.isActive || new Date() > auction.endsAt) {
      await interaction.editReply({
        content: '❌ This auction has ended.',
      });
      return;
    }

    // Validate bid is higher than current bid
    let isValidBid = false;
    
    // Check if user is bidding with only one currency
    if (bidCash && !bidZeny) {
      // Cash only bid
      if (auction.currentBidCash === null) {
        isValidBid = true; // First cash bid
      } else {
        isValidBid = bidCash > auction.currentBidCash;
      }
    } else if (bidZeny && !bidCash) {
      // Zeny only bid
      if (auction.currentBidZeny === null) {
        isValidBid = true; // First zeny bid
      } else {
        isValidBid = bidZeny > auction.currentBidZeny;
      }
    } else if (bidCash && bidZeny) {
      // Both currencies bid
      const currentHasCash = auction.currentBidCash !== null;
      const currentHasZeny = auction.currentBidZeny !== null;
      
      if (!currentHasCash && !currentHasZeny) {
        isValidBid = true; // First bid ever
      } else if (currentHasCash && currentHasZeny) {
        // Both currencies must be higher
        isValidBid = bidCash > auction.currentBidCash! && bidZeny > auction.currentBidZeny!;
      } else if (currentHasCash && !currentHasZeny) {
        // Current only has cash, new bid must have cash higher
        isValidBid = bidCash > auction.currentBidCash!;
      } else if (!currentHasCash && currentHasZeny) {
        // Current only has zeny, new bid must have zeny higher
        isValidBid = bidZeny > auction.currentBidZeny!;
      }
    }

    if (!isValidBid) {
      await interaction.editReply({
        content: `❌ Your bid must be higher than the current bid.\n` +
                 `Current bid: ${auction.currentBidCash ? `💳 ${auction.currentBidCash.toLocaleString()} Cash` : ''}${auction.currentBidCash && auction.currentBidZeny ? ' + ' : ''}${auction.currentBidZeny ? `💰 ${auction.currentBidZeny.toLocaleString()} Zeny` : ''}`,
      });
      return;
    }

    // Update auction with new bid
    await prisma.auction.update({
      where: { id: auctionId },
      data: {
        currentBidCash: bidCash ?? auction.currentBidCash,
        currentBidZeny: bidZeny ?? auction.currentBidZeny,
        currentBidderId: interaction.user.id,
      },
    });

    // Fetch updated auction
    const updatedAuction = await prisma.auction.findUnique({
      where: { id: auctionId },
    });

    if (!updatedAuction) {
      await interaction.editReply({
        content: '❌ Error updating auction.',
      });
      return;
    }

    // Update the message
    await updateAuctionMessage(interaction.client, updatedAuction);

    await interaction.editReply({
      content: `✅ Your bid has been placed!\n` +
               `**Your bid:** ${bidCash ? `💳 ${bidCash.toLocaleString()} Cash` : ''}${bidCash && bidZeny ? ' + ' : ''}${bidZeny ? `💰 ${bidZeny.toLocaleString()} Zeny` : ''}`,
    });
  } catch (error) {
    console.error('Error handling bid modal:', error);
    await interaction.editReply({
      content: '❌ An error occurred. Please try again.',
    });
  }
}

async function updateAuctionMessage(client: Client, auction: { id: string; messageId: string | null; itemName: string; quantity: number; userId: string; startingBidCash: number | null; startingBidZeny: number | null; currentBidCash: number | null; currentBidZeny: number | null; currentBidderId: string | null; endsAt: Date; duration: number; buyoutCash: number | null; buyoutZeny: number | null; isActive: boolean }) {
  if (!auction.messageId) return;

  try {
    const channel = await client.channels.fetch(config.marketplace.channelId) as TextChannel;
    if (!channel) return;

    const message = await channel.messages.fetch(auction.messageId);
    if (!message) return;

    // Create updated embed
    const embed = createAuctionEmbed(
      auction.itemName,
      auction.quantity,
      auction.userId,
      auction.startingBidCash,
      auction.startingBidZeny,
      auction.currentBidCash,
      auction.currentBidZeny,
      auction.currentBidderId,
      auction.endsAt,
      auction.duration,
      auction.buyoutCash,
      auction.buyoutZeny
    );

    // Create buttons (disable if auction ended)
    const hasBuyout = !!(auction.buyoutCash || auction.buyoutZeny);
    const buttons = createAuctionButtons(auction.id, hasBuyout && auction.isActive);

    await message.edit({
      embeds: [embed],
      components: auction.isActive ? buttons : [],
    });
  } catch (error) {
    console.error('Error updating auction message:', error);
  }
}

