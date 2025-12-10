import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { EmailService } from '../email/email.service';

@Injectable()
export class ConversationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly emailService: EmailService,
  ) {}

  /**
   * List all conversations with optional filtering
   */
  async findAll(filters: {
    stage?: string;
    channel?: string;
    page?: number;
    limit?: number;
  }) {
    const { stage, channel, page = 1, limit = 50 } = filters;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (stage) where.stage = stage;
    if (channel) where.channel = channel;

    const [conversations, total] = await Promise.all([
      this.prisma.conversation.findMany({
        where,
        skip,
        take: limit,
        include: {
          prospect: {
            select: {
              id: true,
              companyName: true,
              contactName: true,
              email: true,
              country: true,
            },
          },
          messages: {
            orderBy: { createdAt: 'desc' },
            take: 1, // Latest message only for list view
          },
        },
        orderBy: {
          updatedAt: 'desc',
        },
      }),
      this.prisma.conversation.count({ where }),
    ]);

    return {
      conversations: conversations.map((conv) => ({
        id: conv.id,
        prospect: conv.prospect,
        stage: conv.stage,
        channel: conv.channel,
        last_message_at:
          conv.messages[0]?.createdAt || conv.createdAt,
        is_human_takeover: conv.isHumanTakeover,
        current_agent_role: conv.currentAgentRole,
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get full conversation details with all messages
   */
  async findOne(id: string) {
    const conversation = await this.prisma.conversation.findUnique({
      where: { id },
      include: {
        prospect: true,
        messages: {
          orderBy: { createdAt: 'asc' },
        },
        deals: {
          orderBy: { createdAt: 'desc' },
        },
        aiRuns: {
          orderBy: { createdAt: 'desc' },
          take: 10, // Last 10 AI runs
        },
      },
    });

    if (!conversation) {
      throw new HttpException('Conversation not found', HttpStatus.NOT_FOUND);
    }

    return {
      conversation: {
        id: conversation.id,
        prospect: conversation.prospect,
        stage: conversation.stage,
        channel: conversation.channel,
        is_human_takeover: conversation.isHumanTakeover,
        current_agent_role: conversation.currentAgentRole,
        created_at: conversation.createdAt,
        updated_at: conversation.updatedAt,
        messages: conversation.messages.map((m) => ({
          id: m.id,
          from: m.from,
          content: m.content,
          created_at: m.createdAt,
          channel_message_id: m.channelMessageId,
        })),
        deals: conversation.deals,
        ai_runs: conversation.aiRuns.map((run) => ({
          id: run.id,
          agent_name: run.agentName,
          input_summary: run.inputSummary,
          output_summary: run.outputSummary,
          execution_time_ms: run.executionTimeMs,
          created_at: run.createdAt,
        })),
      },
    };
  }

  /**
   * Human agent takes over conversation
   * Sets is_human_takeover = true and current_agent_role = 'human_takeover'
   * AI will stop auto-responding to this conversation
   */
  async handoff(conversationId: string, reason?: string) {
    const conversation = await this.prisma.conversation.findUnique({
      where: { id: conversationId },
    });

    if (!conversation) {
      throw new HttpException('Conversation not found', HttpStatus.NOT_FOUND);
    }

    if (conversation.isHumanTakeover) {
      return {
        conversation_id: conversationId,
        is_human_takeover: true,
        message: 'Conversation is already under human control',
      };
    }

    // Update conversation to human takeover
    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: {
        isHumanTakeover: true,
        currentAgentRole: 'human_takeover',
      },
    });

    // Log the handoff event as a system message
    await this.prisma.message.create({
      data: {
        conversationId,
        from: 'user',
        content: `[System] Human agent took over the conversation. Reason: ${reason || 'Manual takeover'}`,
      },
    });

    return {
      conversation_id: conversationId,
      is_human_takeover: true,
      message: 'Conversation handed off to human agent. AI auto-reply disabled.',
      reason,
    };
  }

  /**
   * Send a message in the conversation
   * TODO: Integrate with Email/WhatsApp sending services
   */
  async sendMessage(
    conversationId: string,
    content: string,
    sendVia: 'email' | 'whatsapp',
  ) {
    const conversation = await this.prisma.conversation.findUnique({
      where: { id: conversationId },
      include: {
        prospect: true,
      },
    });

    if (!conversation) {
      throw new HttpException('Conversation not found', HttpStatus.NOT_FOUND);
    }

    // Save message to database
    const message = await this.prisma.message.create({
      data: {
        conversationId,
        from: 'user',
        content,
      },
    });

    // Send via Email or WhatsApp service
    let sendResult: {
      success: boolean;
      messageId?: string;
      error?: string;
    } = { success: false };

    if (sendVia === 'email') {
      if (!conversation.prospect.email) {
        throw new HttpException(
          'Prospect email not found',
          HttpStatus.BAD_REQUEST,
        );
      }

      sendResult = await this.emailService.send({
        to: conversation.prospect.email,
        subject: `Re: Your inquiry`,
        text: content,
        html: content.replace(/\n/g, '<br>'),
      });
    } else if (sendVia === 'whatsapp') {
      // TODO: Implement WhatsApp sending service (Twilio/WhatsApp Cloud API)
      console.log(
        `[WhatsApp] Message to send to ${conversation.prospect.phone}: ${content}`,
      );
      console.log('[WhatsApp] WhatsApp service not yet implemented.');
    }

    return {
      message: {
        id: message.id,
        conversation_id: conversationId,
        from: 'user',
        content: message.content,
        created_at: message.createdAt,
      },
      sent_via: sendVia,
      status: sendResult.success ? 'sent' : 'failed',
      email_message_id: sendResult.messageId,
      error: sendResult.error,
    };
  }
}
