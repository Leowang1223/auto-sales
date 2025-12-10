import axios, { AxiosInstance } from 'axios';

/**
 * VAPI Client - HTTP API wrapper for VAPI AI Platform
 * 負責實際呼叫 VAPI 的 HTTP API
 */
export class VapiClient {
  private client: AxiosInstance;

  constructor(
    private readonly apiKey: string,
    private readonly baseUrl: string,
  ) {
    this.client = axios.create({
      baseURL: this.baseUrl,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      timeout: 30000, // 30 seconds
    });
  }

  /**
   * Run an AI agent with conversation context
   * 執行 AI Agent 並取得回覆
   */
  async runAgent(params: {
    agentId: string;
    messages: { role: 'user' | 'assistant' | 'system'; content: string }[];
    context?: any;
  }): Promise<{
    reply: string;
    metadata?: any;
    suggestedActions?: string[];
  }> {
    try {
      const response = await this.client.post('/v1/agents/run', {
        agent_id: params.agentId,
        messages: params.messages,
        context: params.context,
      });

      return {
        reply: response.data.reply || response.data.response || '',
        metadata: response.data.metadata,
        suggestedActions: response.data.suggested_actions || [],
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(
          `VAPI API Error: ${error.response?.status} - ${error.response?.data?.message || error.message}`,
        );
      }
      throw error;
    }
  }

  /**
   * Health check - verify VAPI API is accessible
   */
  async healthCheck(): Promise<boolean> {
    try {
      await this.client.get('/health');
      return true;
    } catch {
      return false;
    }
  }
}
