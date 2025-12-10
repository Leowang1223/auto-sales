import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../common/prisma.service';
import { VapiClient } from './vapi.client';
import { AGENTS, COMPANY_RULES, AgentType } from './agent.config';

@Injectable()
export class AgentsService {
  private vapiClient: VapiClient | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {
    const apiKey = this.configService.get<string>('VAPI_API_KEY');
    const apiUrl = this.configService.get<string>('VAPI_API_URL');

    if (apiKey && apiUrl) {
      this.vapiClient = new VapiClient(apiKey, apiUrl);
    }
  }

  /**
   * Handle incoming message - 核心方法！
   * Webhook 收到訊息後呼叫這個方法
   *
   * 流程:
   * 1. 取得對話歷史
   * 2. 決定用哪個 agent
   * 3. 呼叫 VAPI
   * 4. 記錄 AI 回覆
   * 5. 更新對話階段
   */
  async handleIncomingMessage(messageId: string): Promise<{
    aiRunId: string;
    response: string;
    suggestedActions?: string[];
  }> {
    const startTime = Date.now();

    // 1. 取得訊息與對話歷史
    const message = await this.prisma.message.findUnique({
      where: { id: messageId },
      include: {
        conversation: {
          include: {
            prospect: true,
            messages: {
              orderBy: { createdAt: 'asc' },
              take: 20, // Last 20 messages
            },
            deals: {
              orderBy: { createdAt: 'desc' },
              take: 1,
            },
          },
        },
      },
    });

    if (!message || !message.conversation) {
      throw new HttpException('Message or conversation not found', HttpStatus.NOT_FOUND);
    }

    const conversation = message.conversation;

    // 2. 決定要用哪個 agent
    const agentToUse = this.decideAgent(conversation.stage, message.content);

    // 3. 轉換訊息歷史為 VAPI 格式
    const vapiMessages = conversation.messages.map((m) => ({
      role: (m.from === 'prospect' ? 'user' : 'assistant') as 'user' | 'assistant',
      content: m.content,
    }));

    // 4. 準備 context (公司規則 + 客戶資訊)
    const context = {
      conversationStage: conversation.stage,
      prospect: {
        company: conversation.prospect.companyName,
        contact: conversation.prospect.contactName,
        country: conversation.prospect.country,
        tags: conversation.prospect.tags,
      },
      companyRules: COMPANY_RULES,
      latestDeal: conversation.deals[0] || null,
    };

    const inputSummary = `Agent: ${agentToUse}, Stage: ${conversation.stage}, Message: ${message.content.substring(0, 100)}`;

    // 5. 呼叫 VAPI
    let responseText: string = '';
    let suggestedActions: string[] = [];
    let vapiResponse: any = null;

    try {
      if (this.vapiClient) {
        const result = await this.vapiClient.runAgent({
          agentId: AGENTS[agentToUse].id,
          messages: vapiMessages,
          context,
        });

        responseText = result.reply;
        suggestedActions = result.suggestedActions || [];
        vapiResponse = result;
      } else {
        // Fallback to mock if VAPI not configured
        responseText = this.generateMockResponse(agentToUse, conversation.stage);
        suggestedActions = ['send_quote', 'schedule_call'];
      }
    } catch (error) {
      console.error('VAPI API Error:', error);

      // Fallback to mock response on error
      responseText = this.generateMockResponse(agentToUse, conversation.stage);
      suggestedActions = ['manual_review'];
    }

    const executionTimeMs = Date.now() - startTime;

    // 6. 記錄 AI 回覆到 messages table
    const aiMessage = await this.prisma.message.create({
      data: {
        conversationId: conversation.id,
        from: 'ai',
        content: responseText,
      },
    });

    // 7. 記錄到 ai_runs table (審計追蹤)
    const aiRun = await this.prisma.aiRun.create({
      data: {
        conversationId: conversation.id,
        agentName: agentToUse,
        inputSummary,
        outputSummary: responseText.substring(0, 500),
        rawRequest: {
          agentId: AGENTS[agentToUse].id,
          messagesCount: vapiMessages.length,
          context,
        } as any,
        rawResponse: vapiResponse as any,
        executionTimeMs,
      },
    });

    // 8. 更新對話階段 (根據 AI 回覆內容判斷)
    await this.updateConversationStage(conversation.id, conversation.stage, responseText);

    return {
      aiRunId: aiRun.id,
      response: responseText,
      suggestedActions,
    };
  }

  /**
   * Run agent manually (for testing or manual trigger)
   * 手動觸發 AI Agent
   */
  async runAgent(
    conversationId: string,
    agentName: string,
    context?: any,
  ): Promise<{
    aiRunId: string;
    response: string;
    suggestedActions?: string[];
  }> {
    const startTime = Date.now();

    // Get conversation context
    const conversation = await this.prisma.conversation.findUnique({
      where: { id: conversationId },
      include: {
        prospect: true,
        messages: {
          orderBy: { createdAt: 'asc' },
          take: 20,
        },
        deals: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    if (!conversation) {
      throw new HttpException('Conversation not found', HttpStatus.NOT_FOUND);
    }

    // Convert messages to VAPI format
    const vapiMessages = conversation.messages.map((m) => ({
      role: (m.from === 'prospect' ? 'user' : 'assistant') as 'user' | 'assistant',
      content: m.content,
    }));

    const vapiContext = {
      conversationStage: conversation.stage,
      prospect: {
        company: conversation.prospect.companyName,
        contact: conversation.prospect.contactName,
        country: conversation.prospect.country,
      },
      companyRules: COMPANY_RULES,
      ...context,
    };

    const inputSummary = `Manual run - Agent: ${agentName}, Conversation: ${conversationId}`;

    let responseText = '';
    let suggestedActions: string[] = [];
    let vapiResponse: any = null;

    try {
      if (this.vapiClient) {
        const result = await this.vapiClient.runAgent({
          agentId: AGENTS[agentName as AgentType]?.id || agentName,
          messages: vapiMessages,
          context: vapiContext,
        });

        responseText = result.reply;
        suggestedActions = result.suggestedActions || [];
        vapiResponse = result;
      } else {
        responseText = this.generateMockResponse(agentName as AgentType, conversation.stage);
        suggestedActions = ['send_quote', 'schedule_call'];
      }
    } catch (error) {
      console.error('VAPI Error:', error);
      throw new HttpException(`VAPI Error: ${error.message}`, HttpStatus.BAD_GATEWAY);
    }

    const executionTimeMs = Date.now() - startTime;

    // Log to ai_runs
    const aiRun = await this.prisma.aiRun.create({
      data: {
        conversationId,
        agentName,
        inputSummary,
        outputSummary: responseText.substring(0, 500),
        rawRequest: { agentId: agentName, context: vapiContext } as any,
        rawResponse: vapiResponse as any,
        executionTimeMs,
      },
    });

    return {
      aiRunId: aiRun.id,
      response: responseText,
      suggestedActions,
    };
  }

  /**
   * Decide which agent to use based on conversation stage and message content
   * 根據對話階段和訊息內容決定用哪個 agent
   */
  private decideAgent(stage: string, messageContent: string): AgentType {
    // Keywords-based routing (可以改成更複雜的邏輯或用 router agent)
    const lowerContent = messageContent.toLowerCase();

    // Price/MOQ related → negotiator
    if (
      lowerContent.includes('price') ||
      lowerContent.includes('cost') ||
      lowerContent.includes('discount') ||
      lowerContent.includes('moq') ||
      lowerContent.includes('quantity')
    ) {
      return 'negotiator';
    }

    // Contract/PO/PI related → contract agent
    if (
      lowerContent.includes('contract') ||
      lowerContent.includes('po') ||
      lowerContent.includes('purchase order') ||
      lowerContent.includes('proforma invoice')
    ) {
      return 'contract';
    }

    // Stage-based routing
    switch (stage) {
      case 'quoting':
      case 'negotiation':
        return 'negotiator';
      case 'contract':
        return 'contract';
      case 'intro':
        return 'followup';
      default:
        return 'router'; // Let router decide
    }
  }

  /**
   * Update conversation stage based on AI response content
   * 根據 AI 回覆內容更新對話階段
   */
  private async updateConversationStage(
    conversationId: string,
    currentStage: string,
    aiResponse: string,
  ): Promise<void> {
    let newStage = currentStage;

    // Simple rule-based stage progression
    if (aiResponse.includes('quote') || aiResponse.includes('price')) {
      newStage = 'quoting';
    } else if (aiResponse.includes('contract') || aiResponse.includes('purchase order')) {
      newStage = 'contract';
    } else if (aiResponse.includes('thank you for your order')) {
      newStage = 'closed_won';
    }

    if (newStage !== currentStage) {
      await this.prisma.conversation.update({
        where: { id: conversationId },
        data: { stage: newStage },
      });
    }
  }

  /**
   * Generate mock response when VAPI is not configured
   * 當 VAPI 未設定時的 mock 回覆
   */
  private generateMockResponse(agentType: AgentType, stage: string): string {
    const responses = {
      router: `[Mock Router Agent] I'll help you with your inquiry about ${stage}. Let me connect you with the right specialist.`,
      negotiator: `[Mock Negotiator Agent] Thank you for your interest. Our standard pricing is $${COMPANY_RULES.minPrice} USD per unit with MOQ of ${COMPANY_RULES.moq} units. Volume discounts are available for larger orders.`,
      contract: `[Mock Contract Agent] I'll prepare the proforma invoice based on the terms we discussed. Payment terms: ${COMPANY_RULES.paymentTerms}, Lead time: ${COMPANY_RULES.leadTime}.`,
      followup: `[Mock Followup Agent] Thank you for reaching out! I'd be happy to provide more information about our products. Could you tell me more about your requirements?`,
    };

    return responses[agentType] || responses.router;
  }
}
