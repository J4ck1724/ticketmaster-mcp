#!/bin/bash

# TicketPulse Start Script
# Starts both the MCP server and webapp

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m'

# Get the directory where this script is located
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo -e "${PURPLE}"
echo "╔═══════════════════════════════════════════════════════╗"
echo "║          TicketPulse - Starting Services              ║"
echo "╚═══════════════════════════════════════════════════════╝"
echo -e "${NC}"

# Check if .env exists
if [ ! -f "$SCRIPT_DIR/.env" ]; then
    echo -e "${RED}✗ .env file not found. Please run ./setup.sh first${NC}"
    exit 1
fi

# Check if node_modules exist
if [ ! -d "$SCRIPT_DIR/node_modules" ]; then
    echo -e "${RED}✗ Dependencies not installed. Please run ./setup.sh first${NC}"
    exit 1
fi

if [ ! -d "$SCRIPT_DIR/webapp/node_modules" ]; then
    echo -e "${RED}✗ Webapp dependencies not installed. Please run ./setup.sh first${NC}"
    exit 1
fi

# Function to cleanup on exit
cleanup() {
    echo ""
    echo -e "${YELLOW}Shutting down services...${NC}"
    kill $MCP_PID 2>/dev/null || true
    kill $WEBAPP_PID 2>/dev/null || true
    echo -e "${GREEN}Services stopped${NC}"
    exit 0
}

trap cleanup SIGINT SIGTERM

# Start MCP server in background
echo -e "${CYAN}Starting MCP Server on port 3001...${NC}"
cd "$SCRIPT_DIR"
npm start > /tmp/mcp-server.log 2>&1 &
MCP_PID=$!

# Wait for MCP server to start
sleep 2

if ! kill -0 $MCP_PID 2>/dev/null; then
    echo -e "${RED}✗ MCP Server failed to start${NC}"
    cat /tmp/mcp-server.log
    exit 1
fi
echo -e "${GREEN}✓ MCP Server running (PID: $MCP_PID)${NC}"

# Start webapp in background
echo -e "${CYAN}Starting Webapp on port 3000...${NC}"
cd "$SCRIPT_DIR/webapp"
npm run dev > /tmp/webapp.log 2>&1 &
WEBAPP_PID=$!

# Wait for webapp to start
sleep 3

if ! kill -0 $WEBAPP_PID 2>/dev/null; then
    echo -e "${RED}✗ Webapp failed to start${NC}"
    cat /tmp/webapp.log
    kill $MCP_PID 2>/dev/null || true
    exit 1
fi
echo -e "${GREEN}✓ Webapp running (PID: $WEBAPP_PID)${NC}"

echo ""
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}  All services are running! 🚀${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo -e "  ${PURPLE}Webapp:${NC}      http://localhost:3000"
echo -e "  ${BLUE}MCP Server:${NC}  http://localhost:3001"
echo ""
echo -e "  ${YELLOW}Press Ctrl+C to stop all services${NC}"
echo ""
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${CYAN}  Logs:${NC}"
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Tail both logs
tail -f /tmp/mcp-server.log /tmp/webapp.log &
TAIL_PID=$!

# Wait for either process to exit
wait $MCP_PID $WEBAPP_PID

# If we get here, one of the processes died
echo -e "${RED}A service has stopped unexpectedly${NC}"
cleanup
