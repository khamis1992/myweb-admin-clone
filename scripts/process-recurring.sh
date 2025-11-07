#!/bin/bash

# Recurring Invoice Processing Script
# This script calls the API endpoint to process recurring invoices

# Configuration
API_URL="${API_URL:-http://localhost:3000/api/trpc/invoices.processRecurring}"
LOG_FILE="${LOG_FILE:-/home/ubuntu/myweb-admin-clone/logs/recurring-invoices.log}"
SESSION_COOKIE="${SESSION_COOKIE:-}"

# Create log directory if it doesn't exist
mkdir -p "$(dirname "$LOG_FILE")"

# Log timestamp
echo "[$(date '+%Y-%m-%d %H:%M:%S')] Starting recurring invoice processing..." >> "$LOG_FILE"

# Check if session cookie is set
if [ -z "$SESSION_COOKIE" ]; then
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] ERROR: SESSION_COOKIE environment variable not set" >> "$LOG_FILE"
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] Please set SESSION_COOKIE before running this script" >> "$LOG_FILE"
  echo "---" >> "$LOG_FILE"
  exit 1
fi

# Call the API endpoint
RESPONSE=$(curl -s -X POST "$API_URL" \
  -H "Content-Type: application/json" \
  -H "Cookie: $SESSION_COOKIE" \
  -w "\nHTTP_CODE:%{http_code}")

# Extract HTTP code
HTTP_CODE=$(echo "$RESPONSE" | grep "HTTP_CODE" | cut -d: -f2)

# Log response
if [ "$HTTP_CODE" = "200" ]; then
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] Success: $RESPONSE" >> "$LOG_FILE"
else
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] Error (HTTP $HTTP_CODE): $RESPONSE" >> "$LOG_FILE"
fi

echo "[$(date '+%Y-%m-%d %H:%M:%S')] Completed recurring invoice processing" >> "$LOG_FILE"
echo "---" >> "$LOG_FILE"
