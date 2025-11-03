import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} from 'discord.js';

export function createContinueButton(customId: string, label: string = 'Continue'): ActionRowBuilder<ButtonBuilder> {
  const row = new ActionRowBuilder<ButtonBuilder>()
    .addComponents(
      new ButtonBuilder()
        .setCustomId(customId)
        .setLabel(label)
        .setStyle(ButtonStyle.Success)
    );
  return row;
}

export function createAuctionButtons(auctionId: string, hasBuyout: boolean): ActionRowBuilder<ButtonBuilder>[] {
  const bidRow = new ActionRowBuilder<ButtonBuilder>()
    .addComponents(
      new ButtonBuilder()
        .setCustomId(`auction_bid_${auctionId}`)
        .setLabel('💰 Place Bid')
        .setStyle(ButtonStyle.Primary),
    );

  const buttons: ActionRowBuilder<ButtonBuilder>[] = [bidRow];

  if (hasBuyout) {
    const buyoutRow = new ActionRowBuilder<ButtonBuilder>()
      .addComponents(
        new ButtonBuilder()
          .setCustomId(`auction_buyout_${auctionId}`)
          .setLabel('⚡ Buyout Now')
          .setStyle(ButtonStyle.Success),
      );
    buttons.push(buyoutRow);
  }

  return buttons;
}

