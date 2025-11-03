# Deployment Guide - OppBOT Linux

## Step by Step Deployment on Linux Server

### 1. Transfer Files to Server

```bash
# On your Windows computer, use SCP or SFTP
scp -r OppBOT user@your-server:/destination/path/

# Or use an FTP client like FileZilla, WinSCP, etc.
```

### 2. Connect via SSH

```bash
ssh user@your-server
cd /destination/path/OppBOT
```

### 3. Install Node.js (if needed)

```bash
# Ubuntu/Debian
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Or use nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install 20
nvm use 20
```

### 4. Configure the Project

```bash
# Give execution permission to scripts
chmod +x start-bot.sh
chmod +x start-bot-production.sh
chmod +x start-bot-background.sh
chmod +x stop-bot.sh

# Configure environment variables
nano .env
# Or
vim .env

# Add your credentials:
# DISCORD_TOKEN=your_token
# DISCORD_CLIENT_ID=your_client_id
# MARKETPLACE_CHANNEL_ID=channel_id
# DATABASE_URL="file:./dev.db"
```

### 5. Initial Setup (First Time)

```bash
# Installs dependencies, generates Prisma Client and builds
npm run setup

# Or manually:
npm install
npm run prisma:generate
npm run prisma:migrate
npm run build
```

### 6. Start the Bot

#### Option A: Development Mode (with auto-reload)
```bash
./start-bot.sh
```

#### Option B: Production Mode (foreground)
```bash
./start-bot-production.sh
```

#### Option C: Production Mode (background - RECOMMENDED)
```bash
./start-bot-background.sh
```

### 7. Verify it's Running

```bash
# View logs in real time
tail -f bot.log

# Check process
ps aux | grep node

# Check PID
cat bot.pid
```

### 8. Stop the Bot

```bash
./stop-bot.sh
```

## Using Systemd (Optional - For Auto-start)

Create a systemd service to start the bot automatically:

```bash
sudo nano /etc/systemd/system/oppbot.service
```

Add:

```ini
[Unit]
Description=OppBOT Discord Bot
After=network.target

[Service]
Type=simple
User=your-user
WorkingDirectory=/path/to/OppBOT
ExecStart=/usr/bin/npm start
Restart=always
RestartSec=10
StandardOutput=append:/path/to/OppBOT/bot.log
StandardError=append:/path/to/OppBOT/bot.log

[Install]
WantedBy=multi-user.target
```

Enable the service:

```bash
sudo systemctl daemon-reload
sudo systemctl enable oppbot
sudo systemctl start oppbot
sudo systemctl status oppbot
```

## Useful Commands

```bash
# View logs
tail -f bot.log

# Restart bot
./stop-bot.sh && ./start-bot-background.sh

# Rebuild project
npm run build

# Update dependencies
npm install

# Check Node version
node -v
npm -v
```

## Troubleshooting

### Bot doesn't start
- Check if the `.env` file exists and has correct credentials
- Check logs: `cat bot.log`
- Check if Node.js is installed: `node -v`

### Prisma error
```bash
npm run prisma:generate
npm run prisma:migrate
```

### Port or permissions
- Make sure the user has permission to write in the directory
- Check if there's no other process using the same port

### Bot stops by itself
- Use `start-bot-background.sh` or configure a systemd service
- Use `pm2` or `forever` to manage the process

## PM2 Installation (Recommended Alternative)

```bash
# Install PM2 globally
npm install -g pm2

# Start bot with PM2
pm2 start npm --name "oppbot" -- start

# View status
pm2 status

# View logs
pm2 logs oppbot

# Restart
pm2 restart oppbot

# Stop
pm2 stop oppbot

# Configure to start on boot
pm2 startup
pm2 save
```

