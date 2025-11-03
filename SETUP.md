# Setup Instructions - OppBOT

## Prerequisites

1. Node.js 18+ installed
2. Discord account and bot created at [Discord Developer Portal](https://discord.com/developers/applications)

## Step 1: Create Bot on Discord

1. Go to https://discord.com/developers/applications
2. Click "New Application" and give it a name
3. Go to "Bot" in the side menu
4. Click "Add Bot"
5. Copy the **Token** (you'll need it)
6. In "Privileged Gateway Intents", enable:
   - ✅ MESSAGE CONTENT INTENT (required to read messages)
7. Go to "OAuth2" > "URL Generator"
8. Select:
   - Scopes: `bot`, `applications.commands`
   - Bot Permissions: `Send Messages`, `Read Message History`, `Embed Links`, `Use External Emojis`
9. Copy the generated URL and open it in your browser to add the bot to your server

## Step 2: Get IDs

1. In Discord, enable "Developer Mode" in Settings > Advanced
2. Right-click on the channel where posts will be created
3. Select "Copy ID" - this is the `MARKETPLACE_CHANNEL_ID`
4. Right-click on your server and copy the ID - this is the `GUILD_ID` (optional, for server commands)

## Step 3: Configure the Project

1. Install dependencies:
```bash
npm install
```

2. Copy the environment variables example file:
```bash
cp .env.example .env
```

3. Edit the `.env` file with your credentials:
```env
DISCORD_TOKEN=your_token_here
DISCORD_CLIENT_ID=your_client_id_here
MARKETPLACE_CHANNEL_ID=channel_id_here
DATABASE_URL="file:./dev.db"
```

## Step 4: Configure Database

```bash
npm run prisma:generate
npm run prisma:migrate
```

## Step 5: Start the Bot

```bash
npm run dev
```

The bot should appear online on Discord!

## Step 6: Create the Template

1. In Discord, go to the channel where you want the template
2. Type `/template`
3. The bot will create a message with Sell/Buy/Auction buttons

## How to Use

1. **Users click** on one of the buttons (💰 Sell, 🛒 Buy, 🔨 Auction)
2. **Fill in** the form with:
   - Item name
   - Quantity
3. **Click "Continue"** to fill in prices
4. **Fill in**:
   - Cash price (optional)
   - Zeny price (optional)
   - At least one of the two is required
5. **For auctions**, also fill in:
   - Duration (in hours)
   - Instant buyout in Cash (optional)
   - Instant buyout in Zeny (optional)
6. **The post is created automatically** in the channel configured in `MARKETPLACE_CHANNEL_ID`

## Project Structure

```
src/
├── commands/       # Slash commands (/template)
├── components/     # Modals and buttons
├── handlers/       # Event handlers
├── services/       # Business logic
├── database/       # Prisma configuration
├── utils/          # Utilities (validation, formatting)
└── config/         # Configuration
```

## Troubleshooting

### Bot doesn't respond
- Check if the token is correct in `.env`
- Check if the bot is online
- Check if the bot has permissions on the server

### Error creating post
- Check if `MARKETPLACE_CHANNEL_ID` is correct
- Check if the bot has permission to send messages in the channel

### Database error
- Run `npm run prisma:migrate` again
- Check if the `dev.db` file exists

