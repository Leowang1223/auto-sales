import axios, { AxiosInstance } from 'axios';
import {
  Prospect,
  CreateProspectDto,
  Campaign,
  CreateCampaignDto,
  Conversation,
  Message,
  CreateMessageDto,
  Deal,
  AIRun,
  TestAgentDto,
  TestAgentResponse,
  QueueStats,
  PaginatedResponse,
} from './types';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api',
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  // Prospects API
  async getProspects(params?: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<PaginatedResponse<Prospect>> {
    const response = await this.client.get<PaginatedResponse<Prospect>>('/prospects', { params });
    return response.data;
  }

  async getProspect(id: string): Promise<Prospect> {
    const response = await this.client.get<Prospect>(`/prospects/${id}`);
    return response.data;
  }

  async createProspect(data: CreateProspectDto): Promise<Prospect> {
    const response = await this.client.post<Prospect>('/prospects', data);
    return response.data;
  }

  async updateProspect(id: string, data: Partial<CreateProspectDto>): Promise<Prospect> {
    const response = await this.client.patch<Prospect>(`/prospects/${id}`, data);
    return response.data;
  }

  async deleteProspect(id: string): Promise<void> {
    await this.client.delete(`/prospects/${id}`);
  }

  async searchProspects(query: string): Promise<Prospect[]> {
    const response = await this.client.get<Prospect[]>(`/prospects/search?q=${query}`);
    return response.data;
  }

  // Campaigns API
  async getCampaigns(): Promise<Campaign[]> {
    const response = await this.client.get<Campaign[]>('/campaigns');
    return response.data;
  }

  async getCampaign(id: string): Promise<Campaign> {
    const response = await this.client.get<Campaign>(`/campaigns/${id}`);
    return response.data;
  }

  async createCampaign(data: CreateCampaignDto): Promise<Campaign> {
    const response = await this.client.post<Campaign>('/campaigns', data);
    return response.data;
  }

  async startCampaign(id: string): Promise<{ status: string; prospects_count: number; message: string }> {
    const response = await this.client.post(`/campaigns/${id}/start`);
    return response.data;
  }

  async pauseCampaign(id: string): Promise<Campaign> {
    const response = await this.client.post<Campaign>(`/campaigns/${id}/pause`);
    return response.data;
  }

  async getQueueStats(): Promise<QueueStats> {
    const response = await this.client.get<QueueStats>('/queue/stats');
    return response.data;
  }

  // Conversations API
  async getConversations(params?: {
    prospectId?: string;
    stage?: string;
    channel?: string;
  }): Promise<Conversation[]> {
    const response = await this.client.get<Conversation[]>('/conversations', { params });
    return response.data;
  }

  async getConversation(id: string): Promise<Conversation> {
    const response = await this.client.get<Conversation>(`/conversations/${id}`);
    return response.data;
  }

  async sendMessage(conversationId: string, data: CreateMessageDto): Promise<Message> {
    const response = await this.client.post<Message>(
      `/conversations/${conversationId}/messages`,
      data
    );
    return response.data;
  }

  async toggleHumanTakeover(conversationId: string): Promise<Conversation> {
    const response = await this.client.post<Conversation>(
      `/conversations/${conversationId}/toggle-takeover`
    );
    return response.data;
  }

  async updateStage(conversationId: string, stage: string): Promise<Conversation> {
    const response = await this.client.patch<Conversation>(
      `/conversations/${conversationId}/stage`,
      { stage }
    );
    return response.data;
  }

  // Deals API
  async getDeals(conversationId?: string): Promise<Deal[]> {
    const params = conversationId ? { conversationId } : {};
    const response = await this.client.get<Deal[]>('/deals', { params });
    return response.data;
  }

  async createDeal(data: {
    conversationId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
  }): Promise<Deal> {
    const response = await this.client.post<Deal>('/deals', data);
    return response.data;
  }

  async updateDealStatus(dealId: string, status: 'pending' | 'accepted' | 'rejected'): Promise<Deal> {
    const response = await this.client.patch<Deal>(`/deals/${dealId}/status`, { status });
    return response.data;
  }

  // AI Runs API
  async getAIRuns(conversationId?: string): Promise<AIRun[]> {
    const params = conversationId ? { conversationId } : {};
    const response = await this.client.get<AIRun[]>('/ai-runs', { params });
    return response.data;
  }

  // Agent Testing API
  async testAgent(data: TestAgentDto): Promise<TestAgentResponse> {
    const response = await this.client.post<TestAgentResponse>('/agents/test', data);
    return response.data;
  }

  // Webhook API (for testing)
  async simulateEmailWebhook(data: {
    from: string;
    to: string;
    subject: string;
    text: string;
  }): Promise<{ status: string; message: string }> {
    const response = await this.client.post('/webhook/email', data);
    return response.data;
  }
}

// Export singleton instance
export const api = new ApiClient();
