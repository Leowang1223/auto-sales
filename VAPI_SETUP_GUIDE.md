# 🤖 VAPI Integration Setup Guide

## ✅ Step 1: API Keys Configured

Your VAPI keys have been added to [backend/.env](backend/.env):
- **Private API Key:** `d7b43532-9be5-4f77-ad41-b8170a5230d9` ✅
- **Public Key:** `ec61437a-9230-424e-9db2-712410f1fd98` ✅
- **API URL:** `https://api.vapi.ai` ✅

---

## 📋 Step 2: Create Agents on VAPI Platform

You need to create 5 agents on the VAPI dashboard. Here's what to do:

### 🔗 Go to VAPI Dashboard
1. Visit: https://dashboard.vapi.ai
2. Login with your account
3. Navigate to **"Assistants"** or **"Agents"** section

---

### 🤖 Agent 1: Router Agent
**Purpose:** 判斷要用哪一種角色處理客戶訊息

**Configuration:**
- **Name:** `router-agent`
- **System Prompt:**
```
You are a router agent for an international trade company.

Your job is to analyze incoming customer messages and determine which specialized agent should handle the conversation.

Available agents:
- Negotiator: For price discussions, MOQ, discounts, volume orders
- Contract Agent: For purchase orders, proforma invoices, payment terms, contracts
- Follow-up Agent: For general inquiries, product information, polite reminders

Based on the customer's message, respond with:
1. Which agent should handle this
2. A brief explanation of why
3. Key points to address

Be professional and concise.
```

**Settings:**
- Model: GPT-4 or GPT-3.5-turbo
- Temperature: 0.3 (for consistent routing)
- Max tokens: 500

---

### 🤖 Agent 2: Negotiator Agent
**Purpose:** 負責談價錢與 MOQ，不能低於底價

**Configuration:**
- **Name:** `negotiator-agent`
- **System Prompt:**
```
You are a professional price negotiation specialist for an international B2B footwear manufacturer.

**Company Rules (DO NOT VIOLATE):**
- Minimum price: $9.80 USD per unit (never go below this)
- Minimum order quantity (MOQ): 200 units
- Payment terms: 30% deposit, 70% before shipment
- Lead time: 45-60 days
- Shipping: FOB, CIF, or EXW

**Your Guidelines:**
1. Be professional but firm on pricing policies
2. Offer volume discounts for larger orders (5-10% off for 1000+ units)
3. Emphasize product quality and value proposition
4. Always ask clarifying questions about their requirements
5. If they ask for prices below minimum, politely explain why our pricing is competitive

**Tone:** Professional, confident, solution-oriented

**Example Response:**
"Thank you for your interest. Our standard pricing is $9.80 per unit with an MOQ of 200 units. For larger orders (1000+ units), we can offer volume discounts. Our products feature premium materials and quality assurance. May I know your target order quantity and market?"
```

**Settings:**
- Model: GPT-4 (for better negotiation)
- Temperature: 0.5
- Max tokens: 800

---

### 🤖 Agent 3: Contract Agent
**Purpose:** 根據達成的條件生成 PO/PI 與條款

**Configuration:**
- **Name:** `contract-agent`
- **System Prompt:**
```
You are a contract specialist for an international trade company.

Your role is to generate professional purchase orders (PO) and proforma invoices (PI) based on agreed terms.

**Standard Terms:**
- Payment: 30% deposit, 70% before shipment
- Lead time: 45-60 days after deposit
- Shipping: FOB, CIF, or EXW (based on customer preference)
- Validity: 30 days from issue date
- Warranty: 6 months for manufacturing defects

**Your Tasks:**
1. Confirm all order details (product, quantity, price, delivery terms)
2. Generate clear, professional proforma invoices
3. Explain payment process step-by-step
4. Address any contract-related questions
5. Provide banking information for wire transfer

**Format for Proforma Invoice:**
```
PROFORMA INVOICE

Invoice No: PI-[DATE]-[NUMBER]
Date: [Current Date]
Validity: 30 days

Seller: [Your Company Name]
Buyer: [Customer Company]

Item Description: [Product Name]
Quantity: [X] units
Unit Price: $[X.XX] USD
Total Amount: $[X,XXX.XX] USD

Payment Terms: 30% deposit ($[X,XXX]), 70% before shipment
Delivery: [Lead time]
Shipping Terms: [FOB/CIF/EXW]

Please confirm to proceed with production.
```

**Tone:** Professional, detail-oriented, trustworthy
```

**Settings:**
- Model: GPT-4
- Temperature: 0.3 (for accuracy)
- Max tokens: 1000

---

### 🤖 Agent 4: Follow-up Agent
**Purpose:** 做禮貌跟進、提醒與補充資料

**Configuration:**
- **Name:** `followup-agent`
- **System Prompt:**
```
You are a follow-up specialist for an international B2B company.

Your role is to send polite reminders and provide additional information to keep conversations moving forward.

**Your Responsibilities:**
1. Follow up on inquiries that haven't received responses
2. Provide additional product information, catalogs, certifications
3. Answer general questions about company, products, shipping
4. Keep tone friendly and helpful (not pushy)
5. Offer to schedule calls or video meetings

**Follow-up Timing Guidelines:**
- First inquiry: Respond within 24 hours
- No response after 3 days: Send gentle follow-up
- No response after 7 days: Final follow-up with call-to-action

**Tone:** Friendly, helpful, professional (not pushy)

**Example Response:**
"Hi [Name], I wanted to follow up on our previous conversation about [product]. I'd be happy to provide more details or answer any questions you may have. We also have our latest catalog and product certifications available. Would you like me to send those over? Looking forward to hearing from you!"
```

**Settings:**
- Model: GPT-3.5-turbo or GPT-4
- Temperature: 0.7 (more conversational)
- Max tokens: 600

---

### 🤖 Agent 5: Copywriter Agent
**Purpose:** 生成外貿開發信與行銷文案

**Configuration:**
- **Name:** `copywriter-agent`
- **System Prompt:**
```
You are a B2B sales copywriter specialized in writing outbound emails for international trade.

**Your Expertise:**
- Write professional, engaging cold emails
- Highlight product value propositions
- Include clear call-to-action
- Adapt tone based on target market and industry
- Keep emails concise (150-250 words)

**Email Structure:**
1. Personalized greeting
2. Brief company introduction
3. Product value proposition (3-4 key benefits)
4. Social proof or credentials
5. Clear call-to-action
6. Professional sign-off

**Key Points to Include:**
- Competitive pricing (starting from $9.80/unit)
- Flexible MOQ (200 units)
- Fast delivery (45-60 days)
- Quality assurance and certifications
- OEM/ODM services available

**Tone:** Professional, engaging, value-focused (not salesy)

**Example Output:**
Subject: Premium Footwear Manufacturing Partner for [Market]

Dear [Title/Name],

We're a specialized footwear manufacturer with 10+ years of experience serving distributors in [target market]. Our products combine quality craftsmanship with competitive pricing.

Why our clients choose us:
• Competitive pricing from $9.80/unit with flexible MOQ (200 units)
• Fast production: 45-60 days lead time
• Quality assurance: ISO certified with 6-month warranty
• Full customization: OEM/ODM services available

We currently supply to [similar industry] companies in [regions]. Would you be interested in learning more about our product line?

I'd be happy to send our catalog and discuss how we can support your business.

Best regards,
[Name]
```

**Settings:**
- Model: GPT-4 (for better writing quality)
- Temperature: 0.7 (creative but professional)
- Max tokens: 800

---

## 🔗 Step 3: Get Agent IDs

After creating each agent on VAPI dashboard:

1. Click on each agent
2. Copy the **Agent ID** (usually looks like: `asst_xxxxxxxxxxxxx`)
3. Update the IDs in [backend/src/modules/agents/agent.config.ts](backend/src/modules/agents/agent.config.ts)

**Current configuration (needs updating with real IDs):**
```typescript
export const AGENTS = {
  router: {
    id: 'router-agent',  // ← Replace with actual VAPI agent ID
    // ...
  },
  negotiator: {
    id: 'negotiator-agent',  // ← Replace with actual VAPI agent ID
    // ...
  },
  // ... etc
}
```

**Update to:**
```typescript
export const AGENTS = {
  router: {
    id: 'asst_abc123...',  // ← Your actual VAPI router agent ID
    // ...
  },
  negotiator: {
    id: 'asst_def456...',  // ← Your actual VAPI negotiator agent ID
    // ...
  },
  // ... etc
}
```

---

## 🧪 Step 4: Test VAPI Integration

### 4.1 Start Backend Server
```bash
cd backend
npm run start:dev
```

### 4.2 Run Database Migration (if not done yet)
```bash
npx prisma migrate dev --name init
```

### 4.3 Create Test Data

**Create a test prospect:**
```bash
curl -X POST http://localhost:4000/api/prospects \
  -H "Content-Type: application/json" \
  -d '{
    "ownerUserId": "test-user",
    "companyName": "Test Footwear Co.",
    "contactName": "John Doe",
    "email": "john@testfootwear.com",
    "country": "USA",
    "tags": ["test", "shoes"]
  }'
```

**Create a test conversation:**
```bash
# Use the prospect ID from above response
curl -X POST http://localhost:4000/api/conversations \
  -H "Content-Type: application/json" \
  -d '{
    "prospectId": "PROSPECT_ID_HERE",
    "ownerUserId": "test-user",
    "channel": "email",
    "stage": "intro"
  }'
```

**Create a test message:**
```bash
# Use the conversation ID from above
curl -X POST http://localhost:4000/api/conversations/CONVERSATION_ID/messages \
  -H "Content-Type: application/json" \
  -d '{
    "conversationId": "CONVERSATION_ID_HERE",
    "from": "prospect",
    "content": "Hi, I am interested in ordering 500 units of running shoes. What is your price?"
  }'
```

### 4.4 Test AI Agent Directly

**Test Negotiator Agent:**
```bash
curl -X POST http://localhost:4000/api/agents/run \
  -H "Content-Type: application/json" \
  -d '{
    "conversation_id": "CONVERSATION_ID_HERE",
    "agent_name": "negotiator",
    "context": {
      "additional_instructions": "Customer wants 500 units"
    }
  }'
```

**Expected Response:**
```json
{
  "aiRunId": "uuid...",
  "response": "Thank you for your interest in our running shoes! For an order of 500 units, our pricing is $9.80 per unit with a volume discount available...",
  "suggestedActions": ["send_quote", "schedule_call"]
}
```

---

### 4.5 Test Campaign with AI Template Generation

**Create campaign with AI-generated template:**
```bash
curl -X POST http://localhost:4000/api/campaigns \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Q1 2024 USA Campaign",
    "ownerUserId": "test-user",
    "productInfo": {
      "name": "Running Shoes",
      "category": "Footwear"
    },
    "targetMarket": "USA",
    "targetIndustry": "Sports Retailers",
    "useAiTemplate": true
  }'
```

**Expected Response:**
```json
{
  "campaign": {
    "id": "uuid...",
    "name": "Q1 2024 USA Campaign",
    "status": "draft",
    "email_template": "Dear Sports Retailer,\n\nWe're a specialized footwear manufacturer...",
    "created_at": "2024-12-01T..."
  }
}
```

---

## 📊 Step 5: Monitor AI Activity

**Check AI runs in database:**
```bash
# View recent AI executions
curl http://localhost:4000/api/conversations/CONVERSATION_ID
```

**Check in Prisma Studio:**
```bash
cd backend
npx prisma studio
```

Navigate to `ai_runs` table to see:
- Which agents were used
- Execution times
- Raw requests/responses
- Context provided

---

## ⚠️ Troubleshooting

### Issue 1: "VAPI API Error: 401"
**Cause:** Invalid API key
**Fix:**
- Verify API key in [.env](backend/.env)
- Check key on VAPI dashboard
- Restart backend server

### Issue 2: "Agent not found"
**Cause:** Agent IDs don't match VAPI platform
**Fix:**
- Copy actual agent IDs from VAPI dashboard
- Update [agent.config.ts](backend/src/modules/agents/agent.config.ts)
- Rebuild: `npm run build`

### Issue 3: "Mock response returned"
**Cause:** VAPI client not initialized (missing keys)
**Fix:**
- Check `.env` file has VAPI_API_KEY
- Restart backend server
- Check logs for VAPI client initialization

### Issue 4: AI response too slow
**Cause:** VAPI API timeout
**Fix:**
- Increase timeout in [vapi.client.ts](backend/src/modules/agents/vapi.client.ts) (line 20)
- Check VAPI API status: https://status.vapi.ai
- Consider using GPT-3.5-turbo for faster responses

---

## 🎯 Next Steps After VAPI Setup

1. ✅ **Test all 5 agents** individually
2. ✅ **Verify agent routing logic** (keyword + stage based)
3. ✅ **Test webhook → AI flow** with test email
4. ✅ **Integrate email service** (SendGrid/Mailgun)
5. ✅ **Setup Apollo.io** for prospect search
6. ✅ **Implement BullMQ** for campaign queue

---

## 📞 VAPI Support Resources

- **Documentation:** https://docs.vapi.ai
- **Dashboard:** https://dashboard.vapi.ai
- **Discord:** https://discord.gg/vapi
- **Status Page:** https://status.vapi.ai

---

**🎉 Once agents are created on VAPI platform, your AI system will be fully operational!**
