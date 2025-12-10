# Sales Agent System / 銷售代理系統

## Project Overview / 專案概述

An intelligent sales automation system that handles lead generation, email campaigns, WhatsApp conversations, and AI-powered customer interactions. The system automates outbound sales processes while allowing human agents to take over conversations when needed.

智能銷售自動化系統，處理潛在客戶開發、電子郵件活動、WhatsApp 對話和 AI 驅動的客戶互動。系統自動化外部銷售流程，同時允許人工客服在需要時接管對話。

### Key Capabilities / 核心功能

- Lead generation and management / 潛在客戶開發與管理
- Automated email campaign sending / 自動化郵件活動發送
- Multi-channel communication (Email, WhatsApp) / 多渠道溝通（郵件、WhatsApp）
- AI agent conversation orchestration / AI 代理對話編排
- Human-in-the-loop conversation takeover / 人工介入對話接管
- Quote and proposal management / 報價與提案管理

---

## Tech Stack / 技術棧

### Frontend / 前端
- **Next.js** - React framework with SSR/SSG
- **React** - UI component library
- **Tailwind CSS** - Utility-first CSS framework

### Backend / 後端
**Options (choose one) / 選項（三選一）:**
- **Fastify** - High-performance web framework (recommended for speed)
- **NestJS** - Enterprise-grade framework with TypeScript and DI
- **Express** - Minimal and flexible web framework

**Stack:**
- Node.js
- TypeScript

### Database / 資料庫
- **PostgreSQL** - Primary database
- **Prisma ORM** - Type-safe database client

### Queue System / 排程系統
**Options (choose one) / 選項（二選一）:**
- **BullMQ** (Redis) - Self-hosted queue for scheduled tasks and batch email sending
- **Google Cloud Tasks** - Managed serverless queue service

### External Services / 外部服務

#### Lead Generation / 獲客
**Options / 選項:**
- **Apollo.io** - B2B lead database and outreach platform
- **Custom Leads Provider API** - Custom integration (interface-ready)

#### Email Service / 郵件服務
**Options / 選項:**
- **SendGrid** - Email delivery platform with analytics
- **Mailgun** - Developer-friendly email API

#### WhatsApp Messaging / WhatsApp 訊息
**Options / 選項:**
- **Twilio** - WhatsApp Business API via Twilio
- **WhatsApp Cloud API** - Direct Meta WhatsApp integration

#### AI Platform / AI 平台
- **VAPI** - Multi-agent AI orchestration platform (HTTP API)

---

## System Architecture / 系統架構

### High-Level Architecture / 整體架構

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (Next.js)                      │
│                                                             │
│  - Dashboard / 儀表板                                        │
│  - Prospect Management / 客戶管理                            │
│  - Campaign Creator / 活動建立                               │
│  - Conversation Viewer / 對話檢視                            │
│  - Manual Agent Trigger / 手動觸發 AI                        │
└─────────────────────┬───────────────────────────────────────┘
                      │ HTTP/HTTPS
                      ↓
┌─────────────────────────────────────────────────────────────┐
│              Backend API (REST/GraphQL)                     │
│                                                             │
│  API Endpoints:                                            │
│  ├─ POST /api/prospects      (找客戶)                       │
│  ├─ POST /api/campaigns      (發開發信)                     │
│  ├─ GET  /api/conversations  (看對話、人工接手)              │
│  └─ POST /api/agents/run     (手動觸發 AI Agent 回覆)       │
│                                                             │
└────┬─────────────┬─────────────┬─────────────┬─────────────┘
     │             │             │             │
     ↓             ↓             ↓             ↓
┌─────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐
│ Leads   │  │  Email   │  │ WhatsApp │  │   VAPI   │
│Provider │  │ Service  │  │   API    │  │ (AI Bot) │
│  API    │  │          │  │          │  │          │
└─────────┘  └──────────┘  └──────────┘  └──────────┘
     │             │             │             │
     └─────────────┴─────────────┴─────────────┘
                      │
                      ↓
          ┌─────────────────────┐
          │   PostgreSQL DB     │
          │                     │
          │  - Prospects        │
          │  - Campaigns        │
          │  - Conversations    │
          │  - Messages         │
          │  - Quotes           │
          └─────────────────────┘
```

### Component Flow / 模組流程

1. **User Interaction** → Frontend (Next.js)
2. **API Requests** → Backend (Fastify/NestJS/Express)
3. **Backend orchestrates:**
   - Lead retrieval from Leads Provider
   - Email sending via SendGrid/Mailgun
   - WhatsApp messaging via Twilio/WhatsApp API
   - AI agent responses via VAPI
4. **Data Persistence** → PostgreSQL
5. **Async Operations** → Queue (BullMQ/Cloud Tasks)

---

## API Endpoints / API 端點

Backend exposes RESTful API endpoints organized by feature modules.

### 1. ProspectsModule / 客戶模組

#### `GET /api/prospects`
List all prospects for the authenticated user.

**Response:**
```json
{
  "prospects": [...],
  "total": 150,
  "page": 1
}
```

---

#### `POST /api/prospects/search`
Search and import prospects from Apollo.io or custom leads provider.

**Request Body:**
```json
{
  "query": {
    "industry": "footwear",
    "country": "USA",
    "company_size": "50-200",
    "role": "buyer"
  },
  "limit": 100
}
```

**Response:**
```json
{
  "results": [
    {
      "company_name": "ABC Footwear",
      "contact_name": "John Doe",
      "email": "john@abcfootwear.com",
      "country": "USA"
    }
  ],
  "imported": 45
}
```

**Purpose:** Fetch lead lists from external providers and save to database.

**用途:** 從外部服務抓取名單並存入資料庫。

---

#### `POST /api/prospects`
Manually add a new prospect.

**Request Body:**
```json
{
  "company_name": "XYZ Corp",
  "contact_name": "Jane Smith",
  "email": "jane@xyzcorp.com",
  "phone": "+1234567890",
  "country": "Canada",
  "tags": ["distributor", "B2B"]
}
```

---

#### `PUT /api/prospects/:id`
Update prospect information.

---

#### `DELETE /api/prospects/:id`
Remove a prospect from the database.

---

### 2. CampaignsModule / 活動模組

#### `GET /api/campaigns`
List all campaigns.

**Response:**
```json
{
  "campaigns": [
    {
      "id": "uuid",
      "name": "Q1 Footwear Outreach",
      "channel": "email",
      "status": "running",
      "stats": {
        "sent": 150,
        "opened": 45,
        "replied": 12
      }
    }
  ]
}
```

---

#### `POST /api/campaigns`
Create a new campaign (draft status).

**Request Body:**
```json
{
  "name": "Spring Promotion 2025",
  "channel": "email",
  "template_id": "uuid",
  "prospect_ids": ["uuid1", "uuid2"],
  "scheduled_at": "2025-03-01T09:00:00Z"
}
```

---

#### `POST /api/campaigns/:id/start`
Start a campaign and queue emails/messages for sending.

**Response:**
```json
{
  "campaign_id": "uuid",
  "status": "running",
  "queued_count": 150,
  "message": "Campaign started. Emails are being sent via queue."
}
```

**Purpose:** Trigger the queue (BullMQ/Cloud Tasks) to start batch sending.

**用途:** 觸發排程系統批量寄信。

---

#### `GET /api/campaigns/:id`
Get campaign details and statistics.

---

#### `GET /api/campaigns/:id/stats`
Get detailed analytics for a campaign.

**Response:**
```json
{
  "sent": 150,
  "delivered": 145,
  "bounced": 5,
  "opened": 67,
  "clicked": 23,
  "replied": 15,
  "conversion_rate": 10.0
}
```

---

### 3. ConversationsModule / 對話模組

#### `GET /api/conversations`
List all active conversations.

**Query Params:**
- `stage` - Filter by stage (intro, quoting, negotiation, etc.)
- `channel` - Filter by channel (email, whatsapp)

**Response:**
```json
{
  "conversations": [
    {
      "id": "uuid",
      "prospect": {...},
      "stage": "negotiation",
      "channel": "email",
      "last_message_at": "2025-01-15T10:30:00Z",
      "is_human_takeover": false
    }
  ]
}
```

---

#### `GET /api/conversations/:id`
Get full conversation history with all messages.

**Response:**
```json
{
  "conversation": {
    "id": "uuid",
    "prospect": {...},
    "stage": "quoting",
    "messages": [
      {
        "from": "prospect",
        "content": "I'm interested in ordering 5000 units...",
        "created_at": "2025-01-10T14:20:00Z"
      },
      {
        "from": "ai",
        "content": "Thank you for your interest! I'd be happy to provide a quote...",
        "created_at": "2025-01-10T14:22:00Z"
      }
    ]
  }
}
```

---

#### `POST /api/conversations/:id/handoff`
Human agent takes over the conversation. AI stops auto-responding.

**Request Body:**
```json
{
  "reason": "Complex pricing negotiation"
}
```

**Response:**
```json
{
  "conversation_id": "uuid",
  "is_human_takeover": true,
  "message": "Conversation handed off to human agent"
}
```

**Purpose:** Disable AI auto-reply and let human handle sensitive negotiations.

**用途:** 人工接手，停止 AI 自動回覆。

---

#### `POST /api/conversations/:id/messages`
Send a message in the conversation (human or manual).

**Request Body:**
```json
{
  "content": "Thank you for your patience. Let me send you a revised quote.",
  "send_via": "email"  // or "whatsapp"
}
```

---

### 4. WebhookModule / Webhook 模組

#### `POST /api/webhooks/email`
Receive incoming email replies (from SendGrid/Mailgun webhook).

**Request Body:** (from email service)
```json
{
  "from": "buyer@example.com",
  "to": "sales@yourdomain.com",
  "subject": "Re: Your proposal",
  "text": "Thanks for the quote. Can you do 4500 units?",
  "message_id": "external-id-123",
  "headers": {...}
}
```

**Process:**
1. Parse incoming email
2. Find or create conversation
3. Save message to database
4. If not human takeover → trigger AI agent via VAPI
5. Send AI response back via email

---

#### `POST /api/webhooks/whatsapp`
Receive incoming WhatsApp messages (from Twilio/WhatsApp Cloud API).

**Request Body:** (from WhatsApp service)
```json
{
  "from": "+1234567890",
  "body": "Hi, I want to order shoes",
  "message_id": "wamid.xxx",
  "timestamp": "2025-01-15T10:00:00Z"
}
```

**Process:**
1. Parse WhatsApp message
2. Find or create conversation
3. Save message to database
4. If not human takeover → trigger AI agent
5. Send AI response back via WhatsApp

---

### 5. AgentsModule / AI 代理模組

#### `POST /api/agents/run`
Manually trigger AI agent to generate a response for testing or manual intervention.

**Request Body:**
```json
{
  "conversation_id": "uuid",
  "agent_name": "negotiator",  // router, negotiator, contract_agent, followup_agent
  "context": {
    "additional_instructions": "Focus on bulk discounts"
  }
}
```

**Response:**
```json
{
  "agent_run_id": "uuid",
  "agent_name": "negotiator",
  "generated_response": "Based on your volume of 5000 units, I can offer a 15% discount...",
  "suggested_actions": ["send_quote", "schedule_call"],
  "execution_time_ms": 1250
}
```

**Purpose:** Test AI responses or manually invoke AI when needed.

**用途:** 測試 AI 回答或手動觸發 AI 代理。

**AgentsService Integration:**
- Wraps calls to VAPI API
- Logs all interactions to `ai_runs` table
- Handles error retry logic

---

## External Service Integrations / 外部服務整合

### Leads Provider / 獲客服務
**Purpose:** Retrieve prospect/lead data
**Data Flow:**
- IN: Search criteria (industry, location, company size)
- OUT: Contact list (name, email, company, role)

**Implementation Note:** Design a provider interface to support both Apollo.io and custom APIs.

**實作注意:** 設計一個提供者介面以支援 Apollo.io 和自定義 API。

---

### Email Service / 郵件服務
**Purpose:** Send marketing and follow-up emails
**Data Flow:**
- IN: Recipient email, subject, body (HTML/text), attachments
- OUT: Delivery status, open/click tracking

**Providers:** SendGrid or Mailgun

---

### WhatsApp API / WhatsApp 訊息
**Purpose:** Send and receive WhatsApp messages
**Data Flow:**
- IN: Recipient phone, message body, media
- OUT: Message status, delivery receipt, incoming messages (webhook)

**Providers:** Twilio or WhatsApp Cloud API

---

### VAPI (AI Platform) / AI 平台
**Purpose:** Multi-agent AI conversation orchestration
**Data Flow:**
- IN: Conversation context, user message, agent configuration
- OUT: AI-generated response, suggested actions

**Integration:** HTTP REST API

---

## Database Schema Overview / 資料庫架構概述

PostgreSQL stores all system data via Prisma ORM. The database design supports:
- Multi-user system (you and your team)
- Complete conversation history tracking
- AI agent interaction logging
- Deal/quote management

**資料庫關係:** 一條對話 ↔ 所有訊息 ↔ 對應的 AI Agent 回覆 ↔ 成交金額

### Core Tables / 核心資料表

#### 1. **users** / 系統使用者
System users who manage prospects and campaigns.

```sql
id                UUID PRIMARY KEY
email             VARCHAR(255) UNIQUE NOT NULL
password_hash     VARCHAR(255) NOT NULL
company_name      VARCHAR(255)
role              VARCHAR(50)  -- admin, sales_rep, manager
created_at        TIMESTAMP
updated_at        TIMESTAMP
```

**Purpose:** Authenticate users and track ownership of prospects/campaigns.

---

#### 2. **prospects** / 潛在客戶
Foreign potential customers (leads) from Apollo.io or custom sources.

```sql
id                UUID PRIMARY KEY
owner_user_id     UUID REFERENCES users(id)
company_name      VARCHAR(255)
contact_name      VARCHAR(255)
email             VARCHAR(255)
phone             VARCHAR(50)
country           VARCHAR(100)
tags              JSONB            -- ["shoes", "distributor", "B2B"]
source            VARCHAR(100)     -- "apollo", "manual", "referral"
status            VARCHAR(50)      -- "new", "contacted", "qualified", "lost"
created_at        TIMESTAMP
updated_at        TIMESTAMP
```

**Purpose:** Store all lead information and track which user owns each prospect.

**Tags Example:** `["footwear", "distributor", "Europe", "wholesale"]`

---

#### 3. **campaigns** / 行銷活動
Email or WhatsApp marketing campaigns.

```sql
id                UUID PRIMARY KEY
owner_user_id     UUID REFERENCES users(id)
name              VARCHAR(255) NOT NULL
channel           VARCHAR(50)      -- "email", "whatsapp"
template_id       UUID             -- Reference to email/message template
status            VARCHAR(50)      -- "draft", "running", "finished", "paused"
scheduled_at      TIMESTAMP
created_at        TIMESTAMP
updated_at        TIMESTAMP
```

**Purpose:** Organize outbound marketing efforts and track campaign lifecycle.

---

#### 4. **campaign_prospects** / 活動客戶關聯
Many-to-many relationship between campaigns and prospects.

```sql
id                UUID PRIMARY KEY
campaign_id       UUID REFERENCES campaigns(id)
prospect_id       UUID REFERENCES prospects(id)
status            VARCHAR(50)      -- "queued", "sent", "delivered", "opened", "replied", "bounced", "failed"
sent_at           TIMESTAMP
opened_at         TIMESTAMP
replied_at        TIMESTAMP
created_at        TIMESTAMP
updated_at        TIMESTAMP
```

**Purpose:** Track which prospects are in which campaigns and their individual status.

---

#### 5. **conversations** / 對話線程
Long-running negotiation thread with a single prospect.

```sql
id                UUID PRIMARY KEY
prospect_id       UUID REFERENCES prospects(id)
owner_user_id     UUID REFERENCES users(id)
channel           VARCHAR(50)      -- "email", "whatsapp"
stage             VARCHAR(50)      -- "intro", "quoting", "negotiation", "contract", "closed_won", "closed_lost"
current_agent_role VARCHAR(100)    -- "router", "negotiator", "contract", "human_takeover"
is_human_takeover BOOLEAN DEFAULT FALSE
created_at        TIMESTAMP
updated_at        TIMESTAMP
```

**Purpose:** Track the full lifecycle of a sales conversation from first contact to close.

**Stages:**
- `intro` - Initial outreach
- `quoting` - Sending quotes/proposals
- `negotiation` - Price and terms discussion
- `contract` - Finalizing agreement
- `closed_won` - Deal closed successfully
- `closed_lost` - Deal lost

---

#### 6. **messages** / 訊息記錄
Individual messages within a conversation.

```sql
id                UUID PRIMARY KEY
conversation_id   UUID REFERENCES conversations(id)
from              VARCHAR(50)      -- "user", "prospect", "ai"
channel_message_id VARCHAR(255)    -- External Email/WhatsApp message ID
content           TEXT NOT NULL
raw_payload       JSONB            -- Full webhook/API payload
created_at        TIMESTAMP
```

**Purpose:** Store complete message history for audit and context.

**Raw Payload Example:**
```json
{
  "subject": "Re: Wholesale inquiry",
  "from": "buyer@example.com",
  "headers": {...},
  "attachments": [...]
}
```

---

#### 7. **deals** / 成交/報價記錄
Quotes and closed deals.

```sql
id                UUID PRIMARY KEY
conversation_id   UUID REFERENCES conversations(id)
status            VARCHAR(50)      -- "negotiating", "won", "lost"
amount            DECIMAL(12, 2)
currency          VARCHAR(10)      -- "USD", "EUR", "TWD"
quantity          INTEGER
product_info      JSONB            -- Product details, SKUs, specifications
valid_until       DATE
created_at        TIMESTAMP
updated_at        TIMESTAMP
```

**Purpose:** Track quotes sent and deals closed with financial details.

**Product Info Example:**
```json
{
  "sku": "SHOE-001",
  "product": "Running Shoes",
  "unit_price": 45.00,
  "moq": 1000,
  "lead_time": "45 days"
}
```

---

#### 8. **ai_runs** / AI 執行記錄
Log of every VAPI AI agent invocation.

```sql
id                UUID PRIMARY KEY
conversation_id   UUID REFERENCES conversations(id)
agent_name        VARCHAR(100)     -- "router", "negotiator", "contract_agent"
input_summary     TEXT
output_summary    TEXT
raw_request       JSONB            -- Full request sent to VAPI
raw_response      JSONB            -- Full response from VAPI
execution_time_ms INTEGER
created_at        TIMESTAMP
```

**Purpose:** Audit trail for AI decisions and debugging conversation flow.

**Agent Names:**
- `router` - Determines conversation intent
- `negotiator` - Handles price/terms discussion
- `contract_agent` - Finalizes contracts
- `followup_agent` - Sends follow-up messages

---

## Data Flow / 資料流程

### Example: Email Campaign Flow / 範例：郵件活動流程

```
1. User creates campaign in Frontend
   │
   ↓
2. POST /api/campaigns
   │
   ↓
3. Backend validates and saves to DB
   │
   ↓
4. Queue job created (BullMQ/Cloud Tasks)
   │
   ↓
5. Queue worker processes:
   - Fetches prospects from DB
   - Sends emails via SendGrid/Mailgun
   - Updates campaign stats
   │
   ↓
6. Email service webhooks:
   - Delivery confirmations
   - Open/click tracking
   │
   ↓
7. Backend updates DB with analytics
   │
   ↓
8. Frontend displays real-time stats
```

### Example: AI Conversation Flow / 範例：AI 對話流程

```
1. Prospect replies to email/WhatsApp
   │
   ↓
2. Webhook received by Backend
   │
   ↓
3. Backend saves message to DB
   │
   ↓
4. Backend calls VAPI with context
   │
   ↓
5. VAPI returns AI-generated response
   │
   ↓
6. Backend sends response via Email/WhatsApp API
   │
   ↓
7. Response saved to DB
   │
   ↓
8. Frontend updates conversation view
```

---

## Project Structure / 專案結構

```
sales-agent/
├── frontend/                  # Next.js application
│   ├── src/
│   │   ├── app/              # App router pages
│   │   ├── components/       # React components
│   │   ├── lib/              # Utilities and API clients
│   │   └── styles/           # Tailwind styles
│   ├── public/               # Static assets
│   └── package.json
│
├── backend/                   # API server
│   ├── src/
│   │   ├── modules/          # Feature modules
│   │   │   ├── prospects/
│   │   │   ├── campaigns/
│   │   │   ├── conversations/
│   │   │   └── agents/
│   │   ├── integrations/     # External service clients
│   │   │   ├── leads/
│   │   │   ├── email/
│   │   │   ├── whatsapp/
│   │   │   └── vapi/
│   │   ├── queue/            # Queue workers
│   │   └── main.ts           # Entry point
│   └── package.json
│
├── database/                  # Database management
│   ├── prisma/
│   │   ├── schema.prisma     # Prisma schema
│   │   └── migrations/       # DB migrations
│   └── seeds/                # Seed data
│
├── shared/                    # Shared code
│   ├── types/                # TypeScript types
│   └── utils/                # Common utilities
│
├── .env.example              # Environment variables template
├── docker-compose.yml        # Local dev environment
└── README.md                 # This file
```

---

## Getting Started / 開始使用

### Prerequisites / 前置需求

- Node.js 18+ and npm/yarn/pnpm
- PostgreSQL 14+
- Redis (if using BullMQ)
- Docker (optional, for local development)

### Environment Variables / 環境變數

Create a `.env` file in the root directory:

```bash
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/sales_agent"

# Queue (if using BullMQ)
REDIS_URL="redis://localhost:6379"

# Leads Provider
APOLLO_API_KEY="your_apollo_key"
# OR
CUSTOM_LEADS_API_URL="https://api.yourleadsprovider.com"
CUSTOM_LEADS_API_KEY="your_key"

# Email Service
SENDGRID_API_KEY="your_sendgrid_key"
# OR
MAILGUN_API_KEY="your_mailgun_key"
MAILGUN_DOMAIN="mg.yourdomain.com"

# WhatsApp
TWILIO_ACCOUNT_SID="your_twilio_sid"
TWILIO_AUTH_TOKEN="your_twilio_token"
TWILIO_WHATSAPP_NUMBER="whatsapp:+1234567890"
# OR
WHATSAPP_CLOUD_API_TOKEN="your_meta_token"
WHATSAPP_PHONE_NUMBER_ID="your_phone_id"

# VAPI AI Platform
VAPI_API_KEY="your_vapi_key"
VAPI_API_URL="https://api.vapi.ai"

# Application
FRONTEND_URL="http://localhost:3000"
BACKEND_URL="http://localhost:4000"
JWT_SECRET="your_jwt_secret"
```

### Installation / 安裝

*(To be added during implementation phase)*

```bash
# Install dependencies
npm install

# Set up database
npm run db:migrate

# Seed database (optional)
npm run db:seed

# Start development servers
npm run dev
```

### External Service Setup / 外部服務設定

#### Apollo.io Setup
1. Sign up at [apollo.io](https://www.apollo.io/)
2. Generate API key from Settings
3. Add to `.env` file

#### SendGrid/Mailgun Setup
1. Create account and verify domain
2. Generate API credentials
3. Configure webhook endpoints for tracking

#### Twilio/WhatsApp Setup
1. Set up WhatsApp Business account
2. Configure Twilio WhatsApp sandbox or production number
3. Set up webhook URLs for incoming messages

#### VAPI Setup
1. Create VAPI account
2. Configure AI agents and workflows
3. Obtain API credentials

---

## Development Roadmap / 開發路線圖

### Phase 1: Foundation / 基礎階段
- [ ] Set up project structure
- [ ] Initialize Next.js frontend
- [ ] Set up backend framework (choose: Fastify/NestJS/Express)
- [ ] Configure PostgreSQL + Prisma
- [ ] Set up queue system (choose: BullMQ/Cloud Tasks)

### Phase 2: Core Features / 核心功能
- [ ] Implement Prospects API
- [ ] Implement Campaigns API
- [ ] Implement Conversations API
- [ ] Implement Agents API

### Phase 3: Integrations / 整合
- [ ] Integrate Leads Provider
- [ ] Integrate Email Service
- [ ] Integrate WhatsApp API
- [ ] Integrate VAPI

### Phase 4: Frontend UI / 前端介面
- [ ] Dashboard
- [ ] Prospect management UI
- [ ] Campaign creator
- [ ] Conversation viewer
- [ ] Agent control panel

### Phase 5: Testing & Deployment / 測試與部署
- [ ] Unit tests
- [ ] Integration tests
- [ ] CI/CD pipeline
- [ ] Production deployment

---

## License / 授權

*(To be determined)*

---

## Contact / 聯絡方式

*(To be added)*
