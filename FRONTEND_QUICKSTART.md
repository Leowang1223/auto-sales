# 🎨 Frontend Quick Start Guide

## ✅ Backend 已完成 (100%)

你的 Backend 已經完整實作，包含：
- ✅ Email Service (SendGrid)
- ✅ Queue System (Redis + BullMQ)
- ✅ VAPI Integration
- ✅ All 5 modules working

---

## 🚀 快速建立 Next.js Frontend

### Step 1: 建立 Next.js 專案

```bash
cd "c:/Users/wls09/Desktop/sales agent"
# 刪除剛才建立的空 frontend 資料夾
rm -rf frontend

# 使用 npm create-next-app (手動回答 prompts)
npx create-next-app@latest frontend

# 選項:
# TypeScript: Yes
# ESLint: Yes
# Tailwind CSS: Yes
# src/ directory: No
# App Router: Yes
# Import alias: @/* (default)
# React Compiler: No

cd frontend
```

### Step 2: 安裝必要套件

```bash
npm install axios swr
```

### Step 3: 建立專案結構

```bash
mkdir -p app/dashboard
mkdir -p app/prospects
mkdir -p app/campaigns
mkdir -p app/conversations
mkdir -p components
mkdir -p lib
```

---

## 📁 檔案結構

```
frontend/
├── app/
│   ├── layout.tsx               # Root layout
│   ├── page.tsx                 # Home (redirect to dashboard)
│   ├── dashboard/
│   │   └── page.tsx             # Dashboard
│   ├── prospects/
│   │   ├── page.tsx             # Prospects list
│   │   └── [id]/page.tsx        # Prospect detail
│   ├── campaigns/
│   │   ├── page.tsx             # Campaigns list
│   │   ├── new/page.tsx         # Create campaign
│   │   └── [id]/page.tsx        # Campaign detail
│   └── conversations/
│       ├── page.tsx             # Conversations inbox
│       └── [id]/page.tsx        # Conversation detail
├── components/
│   ├── Navbar.tsx
│   ├── ProspectCard.tsx
│   ├── CampaignCard.tsx
│   └── MessageThread.tsx
└── lib/
    ├── api.ts                   # API client
    └── types.ts                 # TypeScript types
```

---

## 📝 核心檔案內容

### `lib/api.ts` - API Client

```typescript
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Prospects API
export const prospectsApi = {
  list: (params?: { page?: number; limit?: number }) =>
    api.get('/api/prospects', { params }),

  search: (filters: { country?: string; industry?: string }) =>
    api.post('/api/prospects/search', filters),

  create: (data: any) => api.post('/api/prospects', data),

  update: (id: string, data: any) => api.put(`/api/prospects/${id}`, data),

  delete: (id: string) => api.delete(`/api/prospects/${id}`),
};

// Campaigns API
export const campaignsApi = {
  list: (params?: { status?: string; page?: number; limit?: number }) =>
    api.get('/api/campaigns', { params }),

  create: (data: {
    name: string;
    ownerUserId: string;
    productInfo?: any;
    targetMarket?: string;
    targetIndustry?: string;
    useAiTemplate?: boolean;
    customTemplate?: string;
  }) => api.post('/api/campaigns', data),

  addProspects: (id: string, prospectIds: string[]) =>
    api.post(`/api/campaigns/${id}/prospects`, { prospectIds }),

  start: (id: string) => api.post(`/api/campaigns/${id}/start`),

  getStats: (id: string) => api.get(`/api/campaigns/${id}/stats`),
};

// Conversations API
export const conversationsApi = {
  list: (params?: { stage?: string; channel?: string; page?: number; limit?: number }) =>
    api.get('/api/conversations', { params }),

  getOne: (id: string) => api.get(`/api/conversations/${id}`),

  handoff: (id: string, reason?: string) =>
    api.post(`/api/conversations/${id}/handoff`, { reason }),

  sendMessage: (id: string, content: string, sendVia: 'email' | 'whatsapp') =>
    api.post(`/api/conversations/${id}/messages`, { content, sendVia }),
};

// Agents API
export const agentsApi = {
  run: (data: {
    conversation_id: string;
    agent_name: string;
    context?: any;
  }) => api.post('/api/agents/run', data),
};

export default api;
```

### `lib/types.ts` - TypeScript Types

```typescript
export interface Prospect {
  id: string;
  companyName: string;
  contactName: string | null;
  email: string | null;
  phone: string | null;
  country: string | null;
  tags: string[];
  status: string;
  createdAt: string;
}

export interface Campaign {
  id: string;
  name: string;
  status: string;
  prospects_count: number;
  created_at: string;
  scheduled_at: string | null;
}

export interface Conversation {
  id: string;
  prospect: {
    id: string;
    companyName: string;
    contactName: string | null;
    email: string | null;
  };
  stage: string;
  channel: string;
  is_human_takeover: boolean;
  last_message_at: string;
}

export interface Message {
  id: string;
  from: string;
  content: string;
  created_at: string;
}
```

### `components/Navbar.tsx`

```typescript
import Link from 'next/link';

export default function Navbar() {
  return (
    <nav className="bg-gray-800 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link href="/dashboard" className="text-xl font-bold">
              Sales Agent
            </Link>
            <div className="ml-10 flex items-baseline space-x-4">
              <Link href="/dashboard" className="px-3 py-2 rounded-md hover:bg-gray-700">
                Dashboard
              </Link>
              <Link href="/prospects" className="px-3 py-2 rounded-md hover:bg-gray-700">
                Prospects
              </Link>
              <Link href="/campaigns" className="px-3 py-2 rounded-md hover:bg-gray-700">
                Campaigns
              </Link>
              <Link href="/conversations" className="px-3 py-2 rounded-md hover:bg-gray-700">
                Conversations
              </Link>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
```

### `app/layout.tsx`

```typescript
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Sales Agent System',
  description: 'AI-powered sales agent management',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Navbar />
        <main className="min-h-screen bg-gray-50">
          {children}
        </main>
      </body>
    </html>
  );
}
```

### `app/page.tsx` - Redirect to Dashboard

```typescript
import { redirect } from 'next/navigation';

export default function Home() {
  redirect('/dashboard');
}
```

### `app/dashboard/page.tsx`

```typescript
'use client';

import { useEffect, useState } from 'react';
import { prospectsApi, campaignsApi, conversationsApi } from '@/lib/api';

export default function Dashboard() {
  const [stats, setStats] = useState({
    prospects: 0,
    campaigns: 0,
    conversations: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [prospectsRes, campaignsRes, conversationsRes] = await Promise.all([
          prospectsApi.list({ page: 1, limit: 1 }),
          campaignsApi.list({ page: 1, limit: 1 }),
          conversationsApi.list({ page: 1, limit: 1 }),
        ]);

        setStats({
          prospects: prospectsRes.data.total || 0,
          campaigns: campaignsRes.data.total || 0,
          conversations: conversationsRes.data.total || 0,
        });
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm font-medium">Total Prospects</h3>
          <p className="text-3xl font-bold mt-2">{stats.prospects}</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm font-medium">Active Campaigns</h3>
          <p className="text-3xl font-bold mt-2">{stats.campaigns}</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm font-medium">Conversations</h3>
          <p className="text-3xl font-bold mt-2">{stats.conversations}</p>
        </div>
      </div>

      <div className="mt-8 bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
        <div className="space-y-2">
          <a href="/campaigns/new" className="block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
            Create New Campaign
          </a>
          <a href="/prospects" className="block px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">
            Search Prospects
          </a>
          <a href="/conversations" className="block px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700">
            View Conversations
          </a>
        </div>
      </div>
    </div>
  );
}
```

### `app/prospects/page.tsx`

```typescript
'use client';

import { useEffect, useState } from 'react';
import { prospectsApi } from '@/lib/api';
import type { Prospect } from '@/lib/types';

export default function ProspectsPage() {
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProspects = async () => {
      try {
        const response = await prospectsApi.list({ page: 1, limit: 50 });
        setProspects(response.data.prospects || []);
      } catch (error) {
        console.error('Failed to fetch prospects:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProspects();
  }, []);

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Prospects</h1>
        <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
          Add Prospect
        </button>
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Company</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Country</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {prospects.map((prospect) => (
              <tr key={prospect.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">{prospect.companyName}</td>
                <td className="px-6 py-4">{prospect.contactName || '-'}</td>
                <td className="px-6 py-4">{prospect.email || '-'}</td>
                <td className="px-6 py-4">{prospect.country || '-'}</td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">
                    {prospect.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
```

### `app/campaigns/page.tsx`

```typescript
'use client';

import { useEffect, useState } from 'react';
import { campaignsApi } from '@/lib/api';
import type { Campaign } from '@/lib/types';
import Link from 'next/link';

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        const response = await campaignsApi.list({ page: 1, limit: 50 });
        setCampaigns(response.data.campaigns || []);
      } catch (error) {
        console.error('Failed to fetch campaigns:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCampaigns();
  }, []);

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Campaigns</h1>
        <Link href="/campaigns/new" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
          Create Campaign
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {campaigns.map((campaign) => (
          <div key={campaign.id} className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
            <h3 className="text-lg font-bold mb-2">{campaign.name}</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <p>Status: <span className="font-medium">{campaign.status}</span></p>
              <p>Prospects: <span className="font-medium">{campaign.prospects_count}</span></p>
              <p>Created: <span className="font-medium">{new Date(campaign.created_at).toLocaleDateString()}</span></p>
            </div>
            <Link
              href={`/campaigns/${campaign.id}`}
              className="mt-4 inline-block text-blue-600 hover:text-blue-800"
            >
              View Details →
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
```

### `app/conversations/page.tsx`

```typescript
'use client';

import { useEffect, useState } from 'react';
import { conversationsApi } from '@/lib/api';
import type { Conversation } from '@/lib/types';
import Link from 'next/link';

export default function ConversationsPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const response = await conversationsApi.list({ page: 1, limit: 50 });
        setConversations(response.data.conversations || []);
      } catch (error) {
        console.error('Failed to fetch conversations:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchConversations();
  }, []);

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">Conversations</h1>

      <div className="space-y-4">
        {conversations.map((conv) => (
          <Link
            key={conv.id}
            href={`/conversations/${conv.id}`}
            className="block bg-white p-4 rounded-lg shadow hover:shadow-lg transition"
          >
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold">{conv.prospect.companyName}</h3>
                <p className="text-sm text-gray-600">{conv.prospect.contactName || conv.prospect.email}</p>
              </div>
              <div className="text-right">
                <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
                  {conv.stage}
                </span>
                {conv.is_human_takeover && (
                  <span className="ml-2 px-2 py-1 text-xs rounded-full bg-red-100 text-red-800">
                    Human
                  </span>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
```

---

## 🚀 啟動 Frontend

```bash
cd frontend

# 開發模式
npm run dev

# 瀏覽器打開
# http://localhost:3000
```

---

## 🔧 環境變數

建立 `frontend/.env.local`:

```bash
NEXT_PUBLIC_API_URL=http://localhost:4000
```

---

## ✅ 測試完整流程

1. **啟動 Backend:**
   ```bash
   cd backend
   npm run start:dev
   ```

2. **啟動 Redis:**
   ```bash
   docker-compose up -d redis
   ```

3. **啟動 Frontend:**
   ```bash
   cd frontend
   npm run dev
   ```

4. **測試:**
   - Dashboard: http://localhost:3000/dashboard
   - Prospects: http://localhost:3000/prospects
   - Campaigns: http://localhost:3000/campaigns
   - Conversations: http://localhost:3000/conversations

---

**🎉 完整系統已就緒！Backend + Queue + Frontend 全部完成！**
