import { Client, GatewayIntentBits } from 'discord.js';
import { config } from './config';
import { handleReady } from './handlers/ready';
import { handleInteraction } from './handlers/interactionCreate';
import { prisma } from './database';

// Create Discord client
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

// Event handlers
client.once('ready', () => handleReady(client));
client.on('interactionCreate', (interaction) => handleInteraction(interaction));

// Error handling
client.on('error', (error) => {
  console.error('Discord client error:', error);
});

process.on('SIGINT', async () => {
  console.log('Shutting down...');
  await prisma.$disconnect();
  client.destroy();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('Shutting down...');
  await prisma.$disconnect();
  client.destroy();
  process.exit(0);
});

// Login
client.login(config.discord.token).catch((error) => {
  console.error('Failed to login:', error);
  process.exit(1);
});

