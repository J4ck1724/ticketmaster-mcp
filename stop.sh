#!/bin/bash

# TicketPulse Stop Script
# Stops all running services

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${YELLOW}Stopping TicketPulse services...${NC}"

# Find and kill processes on ports 3000 and 3001
kill_port() {
    local port=$1
    local pid=$(lsof -ti:$port 2>/dev/null)
    if [ -n "$pid" ]; then
        kill $pid 2>/dev/null
        echo -e "${GREEN}✓ Stopped service on port $port (PID: $pid)${NC}"
    else
        echo -e "${YELLOW}• No service running on port $port${NC}"
    fi
}

kill_port 3000
kill_port 3001

echo ""
echo -e "${GREEN}All services stopped${NC}"
