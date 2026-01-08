#!/bin/bash

# TicketPulse Setup Script
# This script sets up both the MCP server and the webapp

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Get the directory where this script is located
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo -e "${PURPLE}"
echo "╔═══════════════════════════════════════════════════════════╗"
echo "║                                                           ║"
echo "║   ████████╗██╗ ██████╗██╗  ██╗███████╗████████╗           ║"
echo "║   ╚══██╔══╝██║██╔════╝██║ ██╔╝██╔════╝╚══██╔══╝           ║"
echo "║      ██║   ██║██║     █████╔╝ █████╗     ██║              ║"
echo "║      ██║   ██║██║     ██╔═██╗ ██╔══╝     ██║              ║"
echo "║      ██║   ██║╚██████╗██║  ██╗███████╗   ██║              ║"
echo "║      ╚═╝   ╚═╝ ╚═════╝╚═╝  ╚═╝╚══════╝   ╚═╝              ║"
echo "║                                                           ║"
echo "║   ██████╗ ██╗   ██╗██╗     ███████╗███████╗               ║"
echo "║   ██╔══██╗██║   ██║██║     ██╔════╝██╔════╝               ║"
echo "║   ██████╔╝██║   ██║██║     ███████╗█████╗                 ║"
echo "║   ██╔═══╝ ██║   ██║██║     ╚════██║██╔══╝                 ║"
echo "║   ██║     ╚██████╔╝███████╗███████║███████╗               ║"
echo "║   ╚═╝      ╚═════╝ ╚══════╝╚══════╝╚══════╝               ║"
echo "║                                                           ║"
echo "║              Setup & Configuration Script                 ║"
echo "╚═══════════════════════════════════════════════════════════╝"
echo -e "${NC}"

# Check for Node.js
echo -e "${CYAN}Checking prerequisites...${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${RED}✗ Node.js is not installed${NC}"
    echo "  Please install Node.js 18+ from https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo -e "${RED}✗ Node.js version must be 18 or higher (found v$NODE_VERSION)${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Node.js $(node -v) installed${NC}"

# Check for npm
if ! command -v npm &> /dev/null; then
    echo -e "${RED}✗ npm is not installed${NC}"
    exit 1
fi
echo -e "${GREEN}✓ npm $(npm -v) installed${NC}"

echo ""

# Check for existing API key
if [ -f "$SCRIPT_DIR/.env" ]; then
    source "$SCRIPT_DIR/.env"
    if [ -n "$TICKETMASTER_API_KEY" ] && [ "$TICKETMASTER_API_KEY" != "your-api-key-here" ]; then
        echo -e "${GREEN}✓ Found existing Ticketmaster API key${NC}"
        USE_EXISTING="y"
        read -p "  Use existing key? [Y/n]: " USE_EXISTING
        USE_EXISTING=${USE_EXISTING:-y}
    fi
fi

# Get API key if needed
if [ "$USE_EXISTING" != "y" ] && [ "$USE_EXISTING" != "Y" ]; then
    echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${YELLOW}  Ticketmaster API Key Required${NC}"
    echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo ""
    echo "  To get a free API key:"
    echo "  1. Go to https://developer.ticketmaster.com/"
    echo "  2. Create an account and sign in"
    echo "  3. Go to 'My Apps' → 'Add a new App'"
    echo "  4. Copy your 'Consumer Key'"
    echo ""
    read -p "  Enter your Ticketmaster API Key: " API_KEY

    if [ -z "$API_KEY" ]; then
        echo -e "${RED}✗ API key is required${NC}"
        exit 1
    fi

    # Save API key to .env
    echo "TICKETMASTER_API_KEY=$API_KEY" > "$SCRIPT_DIR/.env"
    echo "PORT=3001" >> "$SCRIPT_DIR/.env"
    echo -e "${GREEN}✓ API key saved to .env${NC}"
fi

echo ""

# Install MCP server dependencies
echo -e "${CYAN}Installing MCP server dependencies...${NC}"
cd "$SCRIPT_DIR"
npm install --silent
echo -e "${GREEN}✓ MCP server dependencies installed${NC}"

# Install webapp dependencies
echo -e "${CYAN}Installing webapp dependencies...${NC}"
cd "$SCRIPT_DIR/webapp"
npm install --silent
echo -e "${GREEN}✓ Webapp dependencies installed${NC}"

# Create webapp .env.local
echo "NEXT_PUBLIC_API_URL=http://localhost:3001" > "$SCRIPT_DIR/webapp/.env.local"
echo -e "${GREEN}✓ Webapp environment configured${NC}"

echo ""
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}  Setup Complete! 🎉${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo -e "  To start TicketPulse, run:"
echo ""
echo -e "    ${CYAN}./start.sh${NC}"
echo ""
echo -e "  Or manually:"
echo ""
echo -e "    Terminal 1: ${BLUE}npm start${NC}              (MCP Server on :3001)"
echo -e "    Terminal 2: ${BLUE}cd webapp && npm run dev${NC} (Webapp on :3000)"
echo ""
echo -e "  Then open ${PURPLE}http://localhost:3000${NC} in your browser"
echo ""
