-- CreateTable
CREATE TABLE "Listing" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "itemName" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "priceCash" REAL,
    "priceZeny" INTEGER,
    "type" TEXT NOT NULL,
    "messageId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Auction" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "itemName" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "startingBidCash" REAL,
    "startingBidZeny" INTEGER,
    "buyoutCash" REAL,
    "buyoutZeny" INTEGER,
    "duration" INTEGER NOT NULL,
    "endsAt" DATETIME NOT NULL,
    "currentBidCash" REAL,
    "currentBidZeny" INTEGER,
    "currentBidderId" TEXT,
    "messageId" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
