# OppBOT - Ragnarok Marketplace Discord Bot

A Discord bot for managing Ragnarok Online item marketplace with support for selling, buying, and auctioning items.

![Discord.js](https://img.shields.io/badge/Discord.js-14.14.1-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3.3-blue)
![Prisma](https://img.shields.io/badge/Prisma-5.7.1-green)

## ✨ Features

- 🎯 **Interactive Template**: `/template` command creates a marketplace interface with buttons
- 💰 **Sell Listings**: Create item sale listings with Cash or Zeny pricing
- 🛒 **Buy Listings**: Create item purchase requests
- 🔨 **Auction System**: Create timed auctions with:
  - Real-time bidding system
  - Instant buyout option
  - Automatic bid validation
  - Live auction updates

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- Discord Bot Token (from [Discord Developer Portal](https://discord.com/developers/applications))
- Discord Server with bot permissions

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/YOUR_USERNAME/OppBOT.git
cd OppBOT
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
```bash
cp .env.example .env
# Edit .env with your Discord credentials
```

4. **Setup database**
```bash
npm run prisma:generate
npm run prisma:migrate
```

5. **Start the bot**
```bash
npm run dev
```

## 📖 Usage

### Creating the Marketplace Template

1. Use `/template` command in any Discord channel
2. The bot will create an interactive message with three buttons:
   - 💰 **Sell** - Create a sale listing
   - 🛒 **Buy** - Create a buy request
   - 🔨 **Auction** - Create an auction

### Creating a Listing

1. Click on one of the buttons (Sell/Buy/Auction)
2. Fill in the item information:
   - Item name
   - Quantity
3. Set the price (Cash and/or Zeny)
4. For auctions, configure:
   - Duration (in hours)
   - Starting bid
   - Buyout price (optional)
5. Your listing will be automatically posted in the marketplace channel

### Auction Bidding

1. Click **"💰 Place Bid"** on an auction post
2. Enter your bid amount (must be higher than current bid)
3. The auction post updates automatically with your bid
4. Use **"⚡ Buyout Now"** for instant purchase (if available)

## 🛠️ Development

### Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start bot in development mode (with auto-reload) |
| `npm run build` | Build TypeScript to JavaScript |
| `npm start` | Start bot in production mode |
| `npm run setup` | Complete setup (install + generate + build) |
| `npm run prisma:generate` | Generate Prisma Client |
| `npm run prisma:migrate` | Run database migrations |
| `npm run prisma:studio` | Open Prisma Studio (database GUI) |

### Project Structure

```
src/
├── commands/       # Slash commands (/template)
├── components/     # Discord components (modals, buttons)
├── handlers/       # Event handlers (ready, interactions)
├── services/       # Business logic (marketplace, auctions)
├── database/       # Prisma schema and migrations
├── utils/          # Utilities (validators, formatters)
└── config/         # Configuration management
```

## 🐧 Linux Deployment

### Quick Start Scripts

```bash
# Development mode
chmod +x start-bot.sh
./start-bot.sh

# Production mode (foreground)
chmod +x start-bot-production.sh
./start-bot-production.sh

# Production mode (background)
chmod +x start-bot-background.sh
./start-bot-background.sh

# Stop bot
chmod +x stop-bot.sh
./stop-bot.sh
```

For detailed deployment instructions, see [DEPLOY.md](./DEPLOY.md)

## 📚 Documentation

- [SETUP.md](./SETUP.md) - Detailed setup instructions
- [DEPLOY.md](./DEPLOY.md) - Linux deployment guide

## 🔧 Configuration

### Environment Variables

Create a `.env` file with:

```env
DISCORD_TOKEN=your_bot_token
DISCORD_CLIENT_ID=your_client_id
MARKETPLACE_CHANNEL_ID=channel_id_where_posts_will_appear
DATABASE_URL="file:./dev.db"
```

### Required Bot Permissions

- Send Messages
- Read Message History
- Embed Links
- Use External Emojis
- Use Slash Commands

### Required Intents

- MESSAGE CONTENT INTENT (for reading messages)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

ISC License

## 🙏 Acknowledgments

Built with:
- [Discord.js](https://discord.js.org/)
- [Prisma](https://www.prisma.io/)
- [TypeScript](https://www.typescriptlang.org/)
- [Zod](https://zod.dev/)

