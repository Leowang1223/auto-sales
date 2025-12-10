// Prospect Types
export interface Prospect {
  id: string;
  contactName: string;
  companyName: string;
  email: string;
  phone?: string;
  country: string;
  leadSource: string;
  tags?: string[];
  metadata?: any;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProspectDto {
  contactName: string;
  companyName: string;
  email: string;
  phone?: string;
  country: string;
  leadSource: string;
  tags?: string[];
  metadata?: any;
}

// Campaign Types
export interface Campaign {
  id: string;
  name: string;
  status: 'draft' | 'active' | 'paused' | 'completed';
  scheduledAt?: string;
  productInfo?: any;
  createdAt: string;
  updatedAt: string;
  campaignProspects?: CampaignProspect[];
}

export interface CampaignProspect {
  id: string;
  campaignId: string;
  prospectId: string;
  status: 'pending' | 'sent' | 'opened' | 'replied' | 'failed';
  sentAt?: string;
  openedAt?: string;
  repliedAt?: string;
  prospect?: Prospect;
}

export interface CreateCampaignDto {
  name: string;
  prospectIds: string[];
  productInfo?: {
    emailTemplate?: string;
    subject?: string;
    [key: string]: any;
  };
}

// Conversation Types
export interface Conversation {
  id: string;
  prospectId: string;
  ownerUserId: string;
  stage: 'intro' | 'quoting' | 'negotiating' | 'contract' | 'followup' | 'closed';
  channel: 'email' | 'whatsapp';
  isHumanTakeover: boolean;
  createdAt: string;
  updatedAt: string;
  prospect?: Prospect;
  messages?: Message[];
  deals?: Deal[];
}

export interface Message {
  id: string;
  conversationId: string;
  from: 'prospect' | 'ai' | 'user';
  content: string;
  metadata?: any;
  createdAt: string;
}

export interface CreateMessageDto {
  content: string;
  sendVia?: 'email' | 'whatsapp';
}

// Deal Types
export interface Deal {
  id: string;
  conversationId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
  updatedAt: string;
}

// AI Run Types
export interface AIRun {
  id: string;
  conversationId: string;
  messageId: string;
  agentUsed: string;
  inputData: any;
  outputData: any;
  executionTimeMs: number;
  createdAt: string;
}

// Agent Testing Types
export interface TestAgentDto {
  agentType: 'router' | 'negotiator' | 'contract' | 'followup' | 'copywriter';
  messages: {
    role: 'user' | 'assistant' | 'system';
    content: string;
  }[];
  context?: any;
}

export interface TestAgentResponse {
  reply: string;
  metadata?: any;
  suggestedActions?: string[];
  executionTimeMs: number;
}

// API Response Types
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

// Queue Stats Types
export interface QueueStats {
  waiting: number;
  active: number;
  completed: number;
  failed: number;
}
