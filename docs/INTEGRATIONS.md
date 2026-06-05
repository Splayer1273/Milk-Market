# Third-Party Integrations

## Razorpay (Payments)

### Setup
1. Create account at [razorpay.com](https://razorpay.com)
2. Get API keys from Dashboard → Settings → API Keys
3. Set environment variables:
   ```env
   RAZORPAY_KEY_ID=rzp_live_xxxxx
   RAZORPAY_KEY_SECRET=xxxxx
   RAZORPAY_WEBHOOK_SECRET=xxxxx
   ```

### Webhook
Configure webhook URL: `https://your-api.com/api/v1/payments/webhook`
Events: `payment.captured`, `payment.failed`

### Frontend Integration
```javascript
const order = await api.post('/payments/create-order', { billId });
const options = {
  key: order.data.keyId,
  amount: order.data.amount,
  order_id: order.data.orderId,
  handler: async (response) => {
    await api.post('/payments/verify', response);
  }
};
new Razorpay(options).open();
```

---

## WhatsApp Cloud API

### Setup
1. Create Meta Business account
2. Set up WhatsApp Business API
3. Get permanent access token and Phone Number ID
4. Set environment variables:
   ```env
   WHATSAPP_API_TOKEN=xxxxx
   WHATSAPP_PHONE_NUMBER_ID=xxxxx
   ```

### Message Types
- Monthly bill notifications
- Payment reminders
- Delivery status updates

---

## Twilio (SMS Fallback)

### Setup
1. Create account at [twilio.com](https://twilio.com)
2. Get Account SID, Auth Token, and phone number
3. Set environment variables:
   ```env
   TWILIO_ACCOUNT_SID=ACxxxxx
   TWILIO_AUTH_TOKEN=xxxxx
   TWILIO_PHONE_NUMBER=+1xxxxx
   ```

---

## AWS S3 (File Storage)

### Setup
1. Create S3 bucket
2. Configure IAM user with S3 permissions
3. Set environment variables:
   ```env
   AWS_ACCESS_KEY_ID=xxxxx
   AWS_SECRET_ACCESS_KEY=xxxxx
   AWS_REGION=ap-south-1
   AWS_S3_BUCKET=milk-app-uploads
   ```

### Use Cases
- Vendor bill uploads
- Invoice PDF storage
- Expense receipt uploads

---

## Resend (Email)

### Setup
```env
SMTP_HOST=smtp.resend.com
SMTP_PORT=465
SMTP_USER=resend
SMTP_PASS=re_xxxxx
EMAIL_FROM=noreply@yourdomain.com
```

---

## Sentry (Monitoring)

```env
SENTRY_DSN=https://xxxxx@sentry.io/xxxxx
```

---

## PostHog (Analytics)

```env
POSTHOG_API_KEY=phc_xxxxx
```

Add to frontend `index.html` or init in `main.jsx`.
