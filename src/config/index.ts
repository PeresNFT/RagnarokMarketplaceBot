import dotenv from 'dotenv';

dotenv.config();

export const config = {
  discord: {
    token: process.env.DISCORD_TOKEN || '',
    clientId: process.env.DISCORD_CLIENT_ID || '',
  },
  marketplace: {
    channelId: process.env.MARKETPLACE_CHANNEL_ID || '',
  },
  database: {
    url: process.env.DATABASE_URL || 'file:./dev.db',
  },
};

// Validate required environment variables
if (!config.discord.token) {
  throw new Error('DISCORD_TOKEN is required');
}

if (!config.discord.clientId) {
  throw new Error('DISCORD_CLIENT_ID is required');
}

if (!config.marketplace.channelId) {
  throw new Error('MARKETPLACE_CHANNEL_ID is required');
}

