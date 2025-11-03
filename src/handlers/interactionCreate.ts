import {
  Interaction,
  ButtonInteraction,
  ModalSubmitInteraction,
  ChatInputCommandInteraction,
} from 'discord.js';
import { handleTemplateCommand } from '../commands/template';
import { createItemModal, createPriceModal, createAuctionModal } from '../components/modals';
import { handleItemModal, handlePriceModal, handleAuctionModal, handleContinueButton, handleAuctionBidButton, handleAuctionBuyoutButton, handleBidModal } from '../services/marketplace';

export async function handleInteraction(interaction: Interaction) {
  if (interaction.isChatInputCommand()) {
    if (interaction.commandName === 'template') {
      await handleTemplateCommand(interaction as ChatInputCommandInteraction);
    }
    return;
  }

  if (interaction.isButton()) {
    const buttonInteraction = interaction as ButtonInteraction;
    const customId = buttonInteraction.customId;

    if (customId.startsWith('marketplace_')) {
      const type = customId.replace('marketplace_', '');
      
      if (type === 'sell' || type === 'buy') {
        // For sell/buy: show item modal first
        const modal = createItemModal(`item_modal_${type}`);
        await buttonInteraction.showModal(modal);
      } else if (type === 'auction') {
        // For auction: show item modal first
        const modal = createItemModal(`item_modal_auction`);
        await buttonInteraction.showModal(modal);
      }
    } else if (customId.startsWith('continue_')) {
      // Handle continue buttons
      await handleContinueButton(buttonInteraction);
    } else if (customId.startsWith('auction_bid_')) {
      // Handle auction bid button
      await handleAuctionBidButton(buttonInteraction);
    } else if (customId.startsWith('auction_buyout_')) {
      // Handle auction buyout button
      await handleAuctionBuyoutButton(buttonInteraction);
    }
    return;
  }

  if (interaction.isModalSubmit()) {
    const modalInteraction = interaction as ModalSubmitInteraction;
    const customId = modalInteraction.customId;

    if (customId.startsWith('item_modal_')) {
      await handleItemModal(modalInteraction);
    } else if (customId.startsWith('price_modal_')) {
      await handlePriceModal(modalInteraction);
    } else if (customId.startsWith('auction_modal_')) {
      await handleAuctionModal(modalInteraction);
    } else if (customId.startsWith('bid_modal_')) {
      await handleBidModal(modalInteraction);
    }
    return;
  }
}

