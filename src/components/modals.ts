import {
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
} from 'discord.js';

export function createItemModal(customId: string): ModalBuilder {
  const modal = new ModalBuilder()
    .setCustomId(customId)
    .setTitle('Item Information');

  const itemNameInput = new TextInputBuilder()
    .setCustomId('item_name')
    .setLabel('Item Name')
    .setStyle(TextInputStyle.Short)
    .setPlaceholder('Ex: Muramasa, Orcish Axe, etc.')
    .setRequired(true)
    .setMaxLength(100);

  const quantityInput = new TextInputBuilder()
    .setCustomId('quantity')
    .setLabel('Quantity')
    .setStyle(TextInputStyle.Short)
    .setPlaceholder('Ex: 1, 10, 100')
    .setRequired(true);

  const firstRow = new ActionRowBuilder<TextInputBuilder>().addComponents(itemNameInput);
  const secondRow = new ActionRowBuilder<TextInputBuilder>().addComponents(quantityInput);

  modal.addComponents(firstRow, secondRow);

  return modal;
}

export function createPriceModal(customId: string): ModalBuilder {
  const modal = new ModalBuilder()
    .setCustomId(customId)
    .setTitle('Price Information');

  const cashInput = new TextInputBuilder()
    .setCustomId('price_cash')
    .setLabel('Price (Cash) - Optional')
    .setStyle(TextInputStyle.Short)
    .setPlaceholder('Ex: 1000 (leave empty if not using cash)')
    .setRequired(false);

  const zenyInput = new TextInputBuilder()
    .setCustomId('price_zeny')
    .setLabel('Price (Zeny) - Optional')
    .setStyle(TextInputStyle.Short)
    .setPlaceholder('Ex: 1000000 (leave empty if not using zeny)')
    .setRequired(false);

  const firstRow = new ActionRowBuilder<TextInputBuilder>().addComponents(cashInput);
  const secondRow = new ActionRowBuilder<TextInputBuilder>().addComponents(zenyInput);

  modal.addComponents(firstRow, secondRow);

  return modal;
}

export function createAuctionModal(customId: string): ModalBuilder {
  const modal = new ModalBuilder()
    .setCustomId(customId)
    .setTitle('Auction Configuration');

  const durationInput = new TextInputBuilder()
    .setCustomId('duration')
    .setLabel('Duration (hours)')
    .setStyle(TextInputStyle.Short)
    .setPlaceholder('Ex: 24 (for 1 day) or 48 (for 2 days)')
    .setRequired(true);

  const buyoutCashInput = new TextInputBuilder()
    .setCustomId('buyout_cash')
    .setLabel('Buyout Price (Cash) - Optional')
    .setStyle(TextInputStyle.Short)
    .setPlaceholder('Ex: 5000 (leave empty if not using)')
    .setRequired(false);

  const buyoutZenyInput = new TextInputBuilder()
    .setCustomId('buyout_zeny')
    .setLabel('Buyout Price (Zeny) - Optional')
    .setStyle(TextInputStyle.Short)
    .setPlaceholder('Ex: 5000000 (leave empty if not using)')
    .setRequired(false);

  const firstRow = new ActionRowBuilder<TextInputBuilder>().addComponents(durationInput);
  const secondRow = new ActionRowBuilder<TextInputBuilder>().addComponents(buyoutCashInput);
  const thirdRow = new ActionRowBuilder<TextInputBuilder>().addComponents(buyoutZenyInput);

  modal.addComponents(firstRow, secondRow, thirdRow);

  return modal;
}

export function createBidModal(customId: string, currentBidCash?: number, currentBidZeny?: number): ModalBuilder {
  const modal = new ModalBuilder()
    .setCustomId(customId)
    .setTitle('Place Bid');

  const cashInput = new TextInputBuilder()
    .setCustomId('bid_cash')
    .setLabel('Bid Amount (Cash) - Optional')
    .setStyle(TextInputStyle.Short)
    .setPlaceholder(currentBidCash ? `Current: ${currentBidCash.toLocaleString()}` : 'Ex: 1000')
    .setRequired(false);

  const zenyInput = new TextInputBuilder()
    .setCustomId('bid_zeny')
    .setLabel('Bid Amount (Zeny) - Optional')
    .setStyle(TextInputStyle.Short)
    .setPlaceholder(currentBidZeny ? `Current: ${currentBidZeny.toLocaleString()}` : 'Ex: 1000000')
    .setRequired(false);

  const firstRow = new ActionRowBuilder<TextInputBuilder>().addComponents(cashInput);
  const secondRow = new ActionRowBuilder<TextInputBuilder>().addComponents(zenyInput);

  modal.addComponents(firstRow, secondRow);

  return modal;
}

