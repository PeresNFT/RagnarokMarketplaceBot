import { 
  ChatInputCommandInteraction, 
  EmbedBuilder, 
  ActionRowBuilder, 
  ButtonBuilder, 
  ButtonStyle 
} from 'discord.js';

export async function handleTemplateCommand(interaction: ChatInputCommandInteraction) {
  const embed = new EmbedBuilder()
    .setTitle('🎮 Ragnarok Marketplace')
    .setDescription(
      '**How to use the bot:**\n\n' +
      '1️⃣ Click on one of the buttons below to create your listing\n' +
      '2️⃣ Fill in the requested data in the forms\n' +
      '3️⃣ Your listing will be automatically published in the marketplace channel\n\n' +
      '**Listing types:**\n' +
      '💰 **Sell**: Sell your items for Cash or Zeny\n' +
      '🛒 **Buy**: Search for items you need\n' +
      '🔨 **Auction**: Create an auction with timer and instant buyout'
    )
    .setColor(0x795548) // Brown from palette
    .setFooter({ text: 'Select an option below to get started' })
    .setTimestamp();

  const row = new ActionRowBuilder<ButtonBuilder>()
    .addComponents(
      new ButtonBuilder()
        .setCustomId('marketplace_sell')
        .setLabel('💰 Sell')
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId('marketplace_buy')
        .setLabel('🛒 Buy')
        .setStyle(ButtonStyle.Primary),
      new ButtonBuilder()
        .setCustomId('marketplace_auction')
        .setLabel('🔨 Auction')
        .setStyle(ButtonStyle.Danger)
    );

  await interaction.reply({
    embeds: [embed],
    components: [row],
  });
}

