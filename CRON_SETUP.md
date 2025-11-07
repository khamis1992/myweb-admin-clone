# Recurring Invoices Cron Job Setup

This document explains how to set up automated processing of recurring invoices using cron jobs.

## Overview

The MyWeb Admin Clone system includes a recurring invoice feature that automatically generates new invoices based on predefined schedules (daily, weekly, monthly, yearly). To enable automatic generation, you need to set up a cron job that calls the processing endpoint regularly.

## API Endpoint

The system provides a protected endpoint for processing recurring invoices:

**Endpoint:** `POST /api/trpc/invoices.processRecurring`

**Authentication:** Requires valid session cookie (user must be authenticated)

**Response:**
```json
{
  "result": {
    "data": {
      "total": 10,
      "generated": 5,
      "failed": 0,
      "skipped": 5
    }
  }
}
```

## Cron Job Setup Options

### Option 1: External Cron Service (Recommended for Production)

Use an external cron service like:
- **Cron-job.org** - Free tier available
- **EasyCron** - Reliable paid service
- **AWS EventBridge** - For AWS deployments
- **Google Cloud Scheduler** - For GCP deployments

**Configuration:**
- URL: `https://your-domain.com/api/trpc/invoices.processRecurring`
- Method: POST
- Schedule: Daily at 00:00 (midnight)
- Headers:
  ```
  Content-Type: application/json
  Cookie: your-session-cookie
  ```

**Important:** You'll need to obtain a valid session cookie by logging in as an admin user and copying the session cookie from your browser's developer tools.

### Option 2: Server-Side Cron Job

If you have SSH access to your server, you can set up a traditional cron job.

#### Step 1: Create a cron script

Create a file `/home/ubuntu/myweb-admin-clone/scripts/process-recurring.sh`:

```bash
#!/bin/bash

# Configuration
API_URL="http://localhost:3000/api/trpc/invoices.processRecurring"
LOG_FILE="/home/ubuntu/myweb-admin-clone/logs/recurring-invoices.log"
SESSION_COOKIE="your-session-cookie-here"

# Create log directory if it doesn't exist
mkdir -p "$(dirname "$LOG_FILE")"

# Log timestamp
echo "[$(date '+%Y-%m-%d %H:%M:%S')] Starting recurring invoice processing..." >> "$LOG_FILE"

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
```

#### Step 2: Make the script executable

```bash
chmod +x /home/ubuntu/myweb-admin-clone/scripts/process-recurring.sh
```

#### Step 3: Add to crontab

```bash
crontab -e
```

Add this line to run daily at midnight:

```cron
0 0 * * * /home/ubuntu/myweb-admin-clone/scripts/process-recurring.sh
```

**Other scheduling examples:**
```cron
# Every hour
0 * * * * /home/ubuntu/myweb-admin-clone/scripts/process-recurring.sh

# Every day at 2 AM
0 2 * * * /home/ubuntu/myweb-admin-clone/scripts/process-recurring.sh

# Every Monday at 9 AM
0 9 * * 1 /home/ubuntu/myweb-admin-clone/scripts/process-recurring.sh

# First day of every month at midnight
0 0 1 * * /home/ubuntu/myweb-admin-clone/scripts/process-recurring.sh
```

### Option 3: Node.js Scheduler (For Development)

For development or testing, you can use node-cron to schedule tasks within the application.

#### Step 1: Install node-cron

```bash
pnpm add node-cron
pnpm add -D @types/node-cron
```

#### Step 2: Create scheduler file

Create `/home/ubuntu/myweb-admin-clone/server/scheduler.ts`:

```typescript
import cron from 'node-cron';
import { processRecurringInvoices } from './recurring';

export function startScheduler() {
  // Run every day at midnight
  cron.schedule('0 0 * * *', async () => {
    console.log('[Scheduler] Processing recurring invoices...');
    try {
      const results = await processRecurringInvoices();
      console.log('[Scheduler] Recurring invoices processed:', results);
    } catch (error) {
      console.error('[Scheduler] Error processing recurring invoices:', error);
    }
  });

  console.log('[Scheduler] Recurring invoice scheduler started');
}
```

#### Step 3: Initialize in server

Add to `/home/ubuntu/myweb-admin-clone/server/_core/index.ts`:

```typescript
import { startScheduler } from '../scheduler';

// After server starts
startScheduler();
```

**Note:** This option only works when the server is running. For production, use Option 1 or 2.

## Manual Processing

You can also manually trigger recurring invoice processing from the Recurring Invoices page:

1. Navigate to **Sales > Recurring Invoices**
2. Click the **Process All Now** button
3. The system will generate all due invoices immediately

## Monitoring

### Check Logs

View the recurring invoice processing logs:

```bash
tail -f /home/ubuntu/myweb-admin-clone/logs/recurring-invoices.log
```

### Database Monitoring

Check the `recurring_invoice_history` table to see generation history:

```sql
SELECT * FROM recurring_invoice_history 
ORDER BY generatedAt DESC 
LIMIT 20;
```

### Failed Generations

Find failed invoice generations:

```sql
SELECT * FROM recurring_invoice_history 
WHERE status = 'Failed' 
ORDER BY generatedAt DESC;
```

## Troubleshooting

### Issue: Cron job not running

**Solution:**
1. Check crontab is configured: `crontab -l`
2. Verify script permissions: `ls -l /path/to/script.sh`
3. Check cron service status: `systemctl status cron`
4. Review system logs: `grep CRON /var/log/syslog`

### Issue: Authentication errors

**Solution:**
1. Ensure session cookie is valid and not expired
2. Generate a new session cookie by logging in
3. Update the cookie in your cron script
4. Consider creating a dedicated API key for cron jobs

### Issue: No invoices generated

**Solution:**
1. Verify there are active recurring invoices: Check `recurring = true` in invoices table
2. Check if invoices have reached their cycle limit
3. Verify the `date` field is in the past or today
4. Review the `recurring_invoice_history` table for errors

### Issue: Duplicate invoices

**Solution:**
1. Ensure cron job runs only once per day
2. Check for multiple cron jobs configured
3. Review the generation logic in `server/recurring.ts`

## Security Considerations

1. **Session Cookies:** Store session cookies securely, use environment variables
2. **API Access:** Consider implementing API key authentication for cron endpoints
3. **Rate Limiting:** Implement rate limiting to prevent abuse
4. **Logging:** Ensure logs don't contain sensitive information
5. **Permissions:** Restrict cron script file permissions to owner only

## Best Practices

1. **Timing:** Run cron jobs during low-traffic hours (e.g., midnight)
2. **Monitoring:** Set up alerts for failed cron jobs
3. **Logging:** Keep detailed logs for troubleshooting
4. **Testing:** Test cron jobs in staging before production
5. **Backup:** Always backup before making cron changes
6. **Documentation:** Keep this document updated with any changes

## Support

For issues or questions about recurring invoice processing:
1. Check the application logs
2. Review the `recurring_invoice_history` table
3. Contact the development team
4. Submit an issue on GitHub

---

**Last Updated:** January 2025
**Version:** 1.0.0
