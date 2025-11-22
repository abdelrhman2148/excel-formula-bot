# API Documentation

## Overview

The Excel Formula Bot API provides endpoints for generating Excel and Google Sheets formulas using AI.

**Base URL:** `https://your-domain.com/api`

**Authentication:** Some endpoints require authentication via Supabase.

---

## Endpoints

### POST /api/generate

Generate a formula from a natural language description.

#### Request

```json
{
  "input": "How to sum column A?",
  "platform": "excel"
}
```

#### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `input` | string | Yes | Description of the spreadsheet problem (1-2000 characters) |
| `platform` | "excel" \| "google-sheets" | No | Target platform (defaults to "excel") |

#### Response

**Success (200 OK):**
```json
{
  "formula": "=SUM(A:A)",
  "explanation": "Sums all values in column A",
  "complexity": "Basic"
}
```

**Error Responses:**

- **400 Bad Request** - Invalid input
  ```json
  {
    "error": "Please provide a description of your spreadsheet problem",
    "requestId": "abc123"
  }
  ```

- **429 Too Many Requests** - Rate limit exceeded
  ```json
  {
    "error": "Daily limit reached. Sign up to get 5 more formulas per day!",
    "limit": 3,
    "remaining": 0
  }
  ```

- **402 Payment Required** - Free user limit reached
  ```json
  {
    "error": "Daily limit reached. Upgrade to premium for unlimited formulas!",
    "usage_count": 5,
    "limit": 5
  }
  ```

#### Rate Limits

- **Guest users:** 3 requests per day
- **Free users:** 5 requests per day
- **Premium users:** Unlimited

#### Caching

Responses are cached for 24 hours. Cache status is indicated in the `x-cache` header:
- `x-cache: HIT` - Served from cache
- `x-cache: MISS` - Generated fresh

---

### GET /api/usage

Get current usage information for authenticated users.

#### Authentication

Required: Supabase session

#### Response

**Success (200 OK):**
```json
{
  "usage_count": 3,
  "limit": 5,
  "remaining": 2,
  "is_premium": false,
  "last_reset": "2024-01-01T00:00:00Z"
}
```

**401 Unauthorized:**
```json
{
  "error": "Authentication required"
}
```

---

### POST /api/create-checkout

Create a Stripe checkout session for premium upgrade.

#### Authentication

Required: Supabase session

#### Response

**Success (200 OK):**
```json
{
  "url": "https://checkout.stripe.com/pay/cs_..."
}
```

**Error Responses:**

- **401 Unauthorized** - Not authenticated
- **429 Too Many Requests** - Too many checkout attempts

---

### POST /api/webhooks/stripe

Stripe webhook endpoint for payment events.

**Note:** This endpoint is called by Stripe, not by clients.

#### Events Handled

- `checkout.session.completed` - Upgrades user to premium

---

### GET /api/health

Health check endpoint for monitoring.

#### Response

**Success (200 OK):**
```json
{
  "status": "healthy",
  "services": {
    "openai": "up",
    "supabase": "up",
    "redis": "up"
  },
  "timestamp": "2024-01-01T00:00:00Z"
}
```

**Degraded (200 OK):**
```json
{
  "status": "degraded",
  "services": {
    "openai": "up",
    "supabase": "down",
    "redis": "up"
  },
  "timestamp": "2024-01-01T00:00:00Z"
}
```

---

### GET /api/ready

Readiness check endpoint.

#### Response

**Success (200 OK):**
```json
{
  "ready": true
}
```

---

## Error Handling

All error responses include:
- `error` - Human-readable error message
- `requestId` - Unique request identifier for debugging

### Error Types

| Status Code | Error Type | Description |
|-------------|------------|-------------|
| 400 | ValidationError | Invalid input format |
| 401 | UnauthorizedError | Authentication required |
| 402 | PaymentRequiredError | Premium upgrade required |
| 429 | RateLimitError | Rate limit exceeded |
| 500 | InternalServerError | Server error |

---

## Rate Limiting

Rate limits are enforced per IP (guest users) or per user (authenticated users).

**Headers:**
- `X-RateLimit-Limit` - Request limit
- `X-RateLimit-Remaining` - Remaining requests
- `X-RateLimit-Reset` - Reset timestamp

---

## Request Deduplication

Duplicate requests (same input + platform) within 30 seconds are deduplicated. The second request will either:
- Return cached result immediately
- Wait for first request to complete
- Return 409 Conflict if still processing

---

## Best Practices

1. **Cache results** - Same inputs return cached results
2. **Handle rate limits** - Check `429` responses and wait
3. **Use request IDs** - Include in error reports for debugging
4. **Validate input** - Check length and format before sending
5. **Handle errors gracefully** - Show user-friendly messages

---

## Examples

### JavaScript/TypeScript

```typescript
async function generateFormula(input: string, platform: 'excel' | 'google-sheets') {
  const response = await fetch('/api/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ input, platform }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error)
  }

  return await response.json()
}
```

### cURL

```bash
curl -X POST https://your-domain.com/api/generate \
  -H "Content-Type: application/json" \
  -d '{"input":"How to sum column A?","platform":"excel"}'
```

---

## Support

For API support, contact: support@your-domain.com


