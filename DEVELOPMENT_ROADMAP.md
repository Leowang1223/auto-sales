# 🗺️ Sales Agent System - Development Roadmap

## ✅ 已完成 (Completed)

### Backend Core Infrastructure
- ✅ NestJS + TypeScript + Prisma setup
- ✅ PostgreSQL database schema (8 tables)
- ✅ 5 AI Agents configured (router, negotiator, contract, followup, copywriter)
- ✅ VAPI HTTP client integration
- ✅ Complete API modules:
  - ProspectsModule (客戶管理)
  - ConversationsModule (對話管理)
  - WebhookModule (Email/WhatsApp webhook 接收)
  - AgentsModule (AI Agent 核心邏輯)
  - CampaignsModule (活動管理 with AI template generation)

### Key Features Working
- ✅ Webhook → AI 自動回覆流程
- ✅ 人工接手機制 (Human takeover)
- ✅ AI 執行追蹤與審計 (ai_runs table)
- ✅ 對話階段自動推進
- ✅ AI 生成郵件模板 (copywriter agent)
- ✅ 關鍵字 + 階段雙重路由策略

---

## 📋 Phase 1: 核心功能整合與測試 (2-3 weeks)

### 1.1 Database Setup & Migration
**優先級: 🔴 Critical**

```bash
# 安裝 PostgreSQL (如果還沒有)
# Windows: https://www.postgresql.org/download/windows/
# Mac: brew install postgresql

# 建立 database
createdb sales_agent

# 執行 migration
cd backend
npx prisma migrate dev --name init

# 驗證
npx prisma studio  # 打開 Prisma Studio 檢查資料庫
```

**Deliverables:**
- ✅ PostgreSQL installed and running
- ✅ Database created with all 8 tables
- ✅ Prisma Studio accessible

---

### 1.2 VAPI Integration Testing
**優先級: 🔴 Critical**

**Steps:**
1. 申請 VAPI API Key (https://vapi.ai)
2. 在 VAPI 平台建立 5 個 agents:
   - `router-agent`
   - `negotiator-agent`
   - `contract-agent`
   - `followup-agent`
   - `copywriter-agent`
3. 更新 `.env` 檔案:
```bash
VAPI_API_KEY="your_actual_vapi_key"
VAPI_API_URL="https://api.vapi.ai"
```
4. 測試 AI Agent 回覆:
```bash
POST http://localhost:4000/api/agents/run
{
  "conversation_id": "test-conv-id",
  "agent_name": "negotiator",
  "context": {
    "additional_instructions": "Be professional"
  }
}
```

**Deliverables:**
- ✅ VAPI agents created
- ✅ API key configured
- ✅ Test conversation with real AI response
- ✅ Verify ai_runs table logging

---

### 1.3 Email Service Integration
**優先級: 🟠 High**

**選項 A: SendGrid**
```bash
npm install @sendgrid/mail
```

**選項 B: Mailgun**
```bash
npm install mailgun.js
```

**Implementation:**
1. 建立 `src/modules/email/email.service.ts`:
```typescript
@Injectable()
export class EmailService {
  async send(params: {
    to: string;
    subject: string;
    body: string;
    from?: string;
  }) {
    // SendGrid or Mailgun implementation
  }
}
```

2. 在 `WebhookModule` 和 `ConversationsModule` 中使用:
```typescript
// After AI generates response
await this.emailService.send({
  to: prospect.email,
  subject: 'Re: Your inquiry',
  body: aiResponse.response,
});
```

3. 設定 Inbound Email Webhook:
   - SendGrid: Inbound Parse → `https://yourdomain.com/api/webhooks/email`
   - Mailgun: Routes → forward to webhook URL

**Deliverables:**
- ✅ Email sending service working
- ✅ Inbound webhook receiving emails
- ✅ AI auto-reply triggered on email receipt
- ✅ Full round-trip test (receive → AI → send)

---

### 1.4 WhatsApp Integration (Optional)
**優先級: 🟡 Medium**

**選項 A: Twilio**
```bash
npm install twilio
```

**選項 B: WhatsApp Cloud API**
(直接使用 Meta 的官方 API)

**Implementation:**
Similar to Email Service, create `WhatsAppService`

**Deliverables:**
- ✅ WhatsApp sending working
- ✅ Inbound webhook receiving messages
- ✅ AI auto-reply on WhatsApp

---

## 📋 Phase 2: Apollo.io & Prospect Search (1-2 weeks)

### 2.1 Apollo.io Integration
**優先級: 🟠 High**

**Steps:**
1. 申請 Apollo.io API key
2. 實作 `src/modules/prospects/apollo.client.ts`:
```typescript
export class ApolloClient {
  async searchPeople(params: {
    keywords?: string;
    country?: string;
    industry?: string;
    limit?: number;
  }) {
    // Call Apollo.io API
    const response = await axios.post('https://api.apollo.io/v1/mixed_people/search', {
      // Search parameters
    });

    return response.data.people;
  }
}
```

3. 更新 `ProspectsService.searchAndImport()`:
```typescript
async searchAndImport(filters: any) {
  // 1. Call Apollo.io
  const results = await this.apolloClient.searchPeople(filters);

  // 2. Create prospects in database
  const prospects = await Promise.all(
    results.map(person => this.prisma.prospect.create({
      data: {
        companyName: person.organization.name,
        contactName: person.name,
        email: person.email,
        country: person.country,
        source: 'apollo',
        ownerUserId: filters.userId,
      }
    }))
  );

  return prospects;
}
```

**Deliverables:**
- ✅ Apollo.io integration working
- ✅ Search by country/industry/keywords
- ✅ Bulk import prospects to database

---

## 📋 Phase 3: Campaign Queue System (1-2 weeks)

### 3.1 BullMQ Setup
**優先級: 🟠 High**

**Steps:**
1. 安裝 Redis:
```bash
# Windows: https://redis.io/download
# Mac: brew install redis

# Start Redis
redis-server
```

2. 安裝 BullMQ:
```bash
cd backend
npm install bullmq ioredis
npm install --save-dev @types/ioredis
```

3. 建立 Queue module:
```typescript
// src/modules/queue/email-queue.service.ts
import { Queue, Worker } from 'bullmq';

@Injectable()
export class EmailQueueService {
  private queue: Queue;
  private worker: Worker;

  constructor(
    private readonly emailService: EmailService,
    private readonly prisma: PrismaService,
  ) {
    // Initialize queue
    this.queue = new Queue('email-campaigns', {
      connection: { host: 'localhost', port: 6379 }
    });

    // Initialize worker
    this.worker = new Worker('email-campaigns', async (job) => {
      const { campaignId, prospectId, emailTemplate } = job.data;

      // 1. Get prospect
      const prospect = await this.prisma.prospect.findUnique({
        where: { id: prospectId }
      });

      // 2. Send email
      await this.emailService.send({
        to: prospect.email,
        subject: 'Product Inquiry',
        body: emailTemplate.replace('{{name}}', prospect.contactName),
      });

      // 3. Update campaign_prospect status
      await this.prisma.campaignProspect.updateMany({
        where: { campaignId, prospectId },
        data: { status: 'sent', sentAt: new Date() }
      });

      // 4. Create conversation for tracking
      await this.prisma.conversation.create({
        data: {
          prospectId,
          ownerUserId: prospect.ownerUserId,
          channel: 'email',
          stage: 'intro',
        }
      });
    });
  }

  async addEmailJob(data: any) {
    return this.queue.add('send-campaign-email', data, {
      delay: 2000, // 2 second delay between emails
    });
  }
}
```

4. 更新 `CampaignsService.start()`:
```typescript
async start(campaignId: string) {
  // ... existing code ...

  // Add emails to queue
  for (const cp of campaign.campaignProspects) {
    await this.emailQueue.addEmailJob({
      campaignId,
      prospectId: cp.prospectId,
      emailTemplate: campaign.productInfo.emailTemplate,
    });
  }

  return { status: 'active', prospects_count: campaign.campaignProspects.length };
}
```

**Deliverables:**
- ✅ Redis installed and running
- ✅ BullMQ queue system working
- ✅ Emails sent with rate limiting (避免被封鎖)
- ✅ Campaign progress tracking

---

## 📋 Phase 4: Frontend Development (3-4 weeks)

### 4.1 Next.js Setup
**優先級: 🟠 High**

```bash
cd "c:/Users/wls09/Desktop/sales agent"
npx create-next-app@latest frontend --typescript --tailwind --app
cd frontend
npm install axios swr @tanstack/react-query
```

**Project Structure:**
```
frontend/
├── app/
│   ├── dashboard/
│   │   └── page.tsx          # 儀表板首頁
│   ├── prospects/
│   │   ├── page.tsx           # 客戶列表
│   │   └── [id]/page.tsx      # 客戶詳情
│   ├── campaigns/
│   │   ├── page.tsx           # 活動列表
│   │   ├── new/page.tsx       # 建立活動
│   │   └── [id]/page.tsx      # 活動詳情 & stats
│   ├── conversations/
│   │   ├── page.tsx           # 對話 inbox
│   │   └── [id]/page.tsx      # 對話詳情
│   └── agents/
│       └── test/page.tsx      # Agent 測試頁面
├── components/
│   ├── ProspectCard.tsx
│   ├── ConversationThread.tsx
│   ├── CampaignStats.tsx
│   └── AgentSelector.tsx
└── lib/
    ├── api.ts                 # API client wrapper
    └── types.ts               # TypeScript types
```

---

### 4.2 Key Frontend Pages Implementation

#### **Page 1: Dashboard (首頁)**
**路徑:** `/dashboard`

**Features:**
- 顯示統計數字:
  - Total prospects
  - Active campaigns
  - Open conversations
  - Conversion rate
- Recent conversations (latest 10)
- Quick actions (New campaign, Search prospects)

**API Calls:**
```typescript
// GET /api/prospects?page=1&limit=10
// GET /api/campaigns?status=active
// GET /api/conversations?page=1&limit=10
```

---

#### **Page 2: Prospect Search & Management**
**路徑:** `/prospects`

**Features:**
- 搜尋表單:
  - Country dropdown
  - Industry keywords
  - Company size filter
- Search results with checkbox selection
- "Add to Campaign" button
- Prospect list with pagination

**API Calls:**
```typescript
// POST /api/prospects/search
// POST /api/campaigns/:id/prospects (add selected)
// GET /api/prospects?page=1&limit=50
```

**UI Example:**
```tsx
<form onSubmit={handleSearch}>
  <input name="country" placeholder="Country (e.g., USA)" />
  <input name="industry" placeholder="Industry (e.g., footwear)" />
  <input name="keywords" placeholder="Keywords" />
  <button>Search Apollo.io</button>
</form>

<div className="results">
  {prospects.map(p => (
    <ProspectCard
      key={p.id}
      prospect={p}
      onSelect={(id) => setSelected([...selected, id])}
    />
  ))}
</div>

<button onClick={() => addToCampaign(selected)}>
  Add {selected.length} to Campaign
</button>
```

---

#### **Page 3: Campaign Creation**
**路徑:** `/campaigns/new`

**Features:**
- Campaign name input
- Product information form:
  - Product name
  - Target market
  - Target industry
- Template selection:
  - ☑️ Use AI to generate template (default)
  - ☐ Custom template (textarea)
- Preview generated email
- "Create Campaign" button

**API Calls:**
```typescript
// POST /api/campaigns
{
  "name": "Q1 2024 Campaign",
  "ownerUserId": "current-user-id",
  "productInfo": {
    "name": "Running Shoes",
    "category": "Footwear"
  },
  "targetMarket": "USA",
  "targetIndustry": "Sports Retailers",
  "useAiTemplate": true
}

// Response includes AI-generated email template
```

**UI Flow:**
1. User fills form
2. Clicks "Generate Template with AI"
3. Shows loading spinner
4. Displays generated template in preview
5. User can edit or approve
6. Click "Create Campaign"

---

#### **Page 4: Campaign Management**
**路徑:** `/campaigns/[id]`

**Features:**
- Campaign status badge (draft/active/completed)
- Email template display
- Prospect list (who's in this campaign)
- Stats dashboard:
  - Total prospects: 500
  - Sent: 450
  - Pending: 50
  - Replied: 23 (5.1%)
- "Start Campaign" button (if draft)
- "Pause/Resume" button (if active)

**API Calls:**
```typescript
// GET /api/campaigns/:id/stats
// POST /api/campaigns/:id/start
```

---

#### **Page 5: Conversation Inbox**
**路徑:** `/conversations`

**Features:**
- Filter by:
  - Stage (intro/quoting/negotiation/contract)
  - Channel (email/whatsapp)
  - Human takeover status
- Conversation list (like email inbox):
  - Prospect name + company
  - Last message preview
  - Timestamp
  - Badge: AI or Human handling
- Click → go to conversation detail page

**API Calls:**
```typescript
// GET /api/conversations?stage=quoting&page=1
```

---

#### **Page 6: Conversation Detail**
**路徑:** `/conversations/[id]`

**Features:**
- Message thread (like chat UI):
  - Customer messages (left)
  - AI messages (right, with "AI" badge)
  - Human messages (right, with "You" badge)
- "Take Over" button → stops AI auto-reply
- Message input + send button (for human response)
- Right sidebar:
  - Prospect info (company, country, email)
  - Current stage
  - AI runs history (which agent was used)
  - Deal info (if any)

**API Calls:**
```typescript
// GET /api/conversations/:id  (full history)
// POST /api/conversations/:id/handoff  (take over)
// POST /api/conversations/:id/messages  (send manual reply)
```

**UI Example:**
```tsx
<div className="conversation-thread">
  {messages.map(msg => (
    <MessageBubble
      key={msg.id}
      from={msg.from}
      content={msg.content}
      timestamp={msg.created_at}
      isAi={msg.from === 'ai'}
    />
  ))}
</div>

<div className="actions">
  {!conversation.is_human_takeover && (
    <button onClick={handleTakeover}>
      🤚 Take Over (Stop AI)
    </button>
  )}

  <textarea
    placeholder="Type your reply..."
    value={replyText}
    onChange={(e) => setReplyText(e.target.value)}
  />
  <button onClick={handleSendReply}>Send</button>
</div>
```

---

#### **Page 7: Agent Testing (內部工具)**
**路徑:** `/agents/test`

**Features:**
- Agent selector dropdown
- Context input (JSON)
- Message history textarea
- "Run Agent" button
- Response display with:
  - AI reply
  - Execution time
  - Suggested actions
  - Raw request/response (collapsible)

**API Calls:**
```typescript
// POST /api/agents/run
{
  "conversation_id": "test-conv-id",
  "agent_name": "negotiator",
  "context": { "additional_instructions": "..." }
}
```

**Use Cases:**
- Test different agents before deploying
- Debug AI responses
- Tune prompts

---

### 4.3 API Client Setup

**lib/api.ts:**
```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const prospectsApi = {
  search: (filters: any) => api.post('/api/prospects/search', filters),
  list: (params: any) => api.get('/api/prospects', { params }),
  create: (data: any) => api.post('/api/prospects', data),
};

export const campaignsApi = {
  create: (data: any) => api.post('/api/campaigns', data),
  list: (params: any) => api.get('/api/campaigns', { params }),
  addProspects: (id: string, prospectIds: string[]) =>
    api.post(`/api/campaigns/${id}/prospects`, { prospectIds }),
  start: (id: string) => api.post(`/api/campaigns/${id}/start`),
  getStats: (id: string) => api.get(`/api/campaigns/${id}/stats`),
};

export const conversationsApi = {
  list: (params: any) => api.get('/api/conversations', { params }),
  getOne: (id: string) => api.get(`/api/conversations/${id}`),
  handoff: (id: string, reason?: string) =>
    api.post(`/api/conversations/${id}/handoff`, { reason }),
  sendMessage: (id: string, content: string, sendVia: string) =>
    api.post(`/api/conversations/${id}/messages`, { content, sendVia }),
};

export const agentsApi = {
  run: (data: any) => api.post('/api/agents/run', data),
};

export default api;
```

---

## 📋 Phase 5: Advanced Features (2-3 weeks)

### 5.1 Authentication & User Management
**優先級: 🟡 Medium**

- Implement JWT authentication
- Login/Register pages
- User roles (admin, sales rep)
- Multi-tenant support (每個 user 只看自己的 prospects)

---

### 5.2 Analytics Dashboard
**優先級: 🟡 Medium**

**Features:**
- Response rate by country/industry
- AI agent performance metrics
- Conversion funnel visualization
- Revenue tracking (from deals table)

**Tech:**
- Chart.js or Recharts
- API endpoints for analytics data

---

### 5.3 Email Template Management
**優先級: 🟢 Low**

- Template library (save reusable templates)
- Variable substitution system (`{{name}}`, `{{company}}`)
- A/B testing different templates

---

## 🎯 Implementation Priority Summary

### Must Have (Phase 1-2) - 3-4 weeks
1. ✅ Database setup & migration
2. ✅ VAPI integration
3. ✅ Email service (SendGrid/Mailgun)
4. ✅ Apollo.io integration
5. ✅ Basic frontend (Dashboard + Conversations)

### Should Have (Phase 3-4) - 4-5 weeks
6. ✅ Campaign queue system (BullMQ)
7. ✅ WhatsApp integration
8. ✅ Complete frontend (all 7 pages)
9. ✅ Mobile responsive UI

### Nice to Have (Phase 5) - 2-3 weeks
10. ✅ Authentication system
11. ✅ Analytics dashboard
12. ✅ Template management

---

## 🚀 Quick Start Checklist

**Week 1:**
- [ ] Setup PostgreSQL and run migrations
- [ ] Configure VAPI API key
- [ ] Test webhook → AI → response flow
- [ ] Deploy backend to staging server

**Week 2:**
- [ ] Integrate SendGrid/Mailgun
- [ ] Setup inbound email webhook
- [ ] Test full email round-trip
- [ ] Integrate Apollo.io

**Week 3:**
- [ ] Setup Redis + BullMQ
- [ ] Implement campaign queue
- [ ] Test bulk email sending
- [ ] Start frontend development

**Week 4-6:**
- [ ] Build all 7 frontend pages
- [ ] Connect frontend to backend APIs
- [ ] E2E testing
- [ ] Deploy to production

---

## 📊 Success Metrics

**Technical:**
- ✅ API response time < 500ms
- ✅ Email delivery rate > 95%
- ✅ AI response accuracy > 80%
- ✅ Zero downtime deployment

**Business:**
- ✅ Reduce manual reply time by 80%
- ✅ Handle 10x more prospect conversations
- ✅ Increase response rate by 2-3x
- ✅ Generate qualified leads automatically

---

## 🛠️ Tech Stack Summary

**Backend:**
- NestJS + TypeScript
- PostgreSQL + Prisma ORM
- VAPI (AI platform)
- SendGrid/Mailgun (Email)
- Twilio/WhatsApp Cloud API
- BullMQ + Redis (Queue)

**Frontend:**
- Next.js 14 (App Router)
- React + TypeScript
- Tailwind CSS
- SWR or TanStack Query (data fetching)
- Axios (HTTP client)

**Infrastructure:**
- Docker (containerization)
- PM2 or systemd (process management)
- Nginx (reverse proxy)
- PostgreSQL (database)
- Redis (queue & cache)

---

## 📞 Need Help?

**Common Issues:**

1. **VAPI not responding?**
   - Check API key is correct
   - Verify agent IDs match VAPI platform
   - Check logs: `tail -f backend/logs/app.log`

2. **Emails not sending?**
   - Verify SendGrid/Mailgun API key
   - Check domain verification
   - Test with curl first

3. **Queue not processing?**
   - Ensure Redis is running: `redis-cli ping`
   - Check worker logs
   - Verify queue name matches

4. **Database migration failed?**
   - Check DATABASE_URL in .env
   - Ensure PostgreSQL is running
   - Try: `npx prisma migrate reset` (⚠️ deletes data)

---

**🎉 You now have a complete roadmap to build your Sales Agent System!**

Next steps: Choose Phase 1 or 2 to start implementation.
