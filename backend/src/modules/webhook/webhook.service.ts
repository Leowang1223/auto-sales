import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { AgentsService } from '../agents/agents.service';
import { EmailService } from '../email/email.service';

@Injectable()
export class WebhookService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly agentsService: AgentsService,
    private readonly emailService: EmailService,
  ) {}

  /**
   * Handle incoming email webhook
   * 處理收到的 Email 回覆
   */
  async handleEmailWebhook(emailData: any) {
    console.log('Received email webhook:', emailData);

    // Parse email data (format varies by provider: SendGrid vs Mailgun)
    const { from, to, subject, text, message_id, headers } = emailData;

    if (!from || !text) {
      return {
        status: 'error',
        message: 'Invalid email data',
      };
    }

    try {
      // 1. Find prospect by email
      let prospect = await this.prisma.prospect.findFirst({
        where: { email: from },
      });

      if (!prospect) {
        // Create new prospect if doesn't exist
        prospect = await this.prisma.prospect.create({
          data: {
            email: from,
            contactName: from.split('@')[0],
            source: 'inbound_email',
            status: 'contacted',
            ownerUserId: 'system', // TODO: Get from system user
          },
        });
      }

      // 2. Find or create conversation
      let conversation = await this.prisma.conversation.findFirst({
        where: {
          prospectId: prospect.id,
          channel: 'email',
        },
      });

      if (!conversation) {
        conversation = await this.prisma.conversation.create({
          data: {
            prospectId: prospect.id,
            ownerUserId: prospect.ownerUserId,
            channel: 'email',
            stage: 'intro',
          },
        });
      }

      // 3. Save incoming message
      const incomingMessage = await this.prisma.message.create({
        data: {
          conversationId: conversation.id,
          from: 'prospect',
          channelMessageId: message_id,
          content: text,
          rawPayload: emailData,
        },
      });

      // 4. If NOT human takeover, trigger AI agent
      if (!conversation.isHumanTakeover) {
        console.log(
          `Triggering AI agent for conversation: ${conversation.id}`,
        );

        // Call AI agent with new handleIncomingMessage method
        // This method internally handles agent selection, VAPI calling, and response saving
        const aiResponse = await this.agentsService.handleIncomingMessage(
          incomingMessage.id,
        );

        // 5. Send AI response back via email
        const emailResult = await this.emailService.sendAIResponse({
          to: from,
          prospectName: prospect.contactName || 'Customer',
          aiResponse: aiResponse.response,
          conversationId: conversation.id,
          subject: `Re: ${subject || 'Your inquiry'}`,
        });

        if (emailResult.success) {
          console.log(`✅ AI response sent to ${from} via email`);
        } else {
          console.error(
            `❌ Failed to send email: ${(emailResult as any).error || 'Unknown error'}`,
          );
        }

        return {
          status: 'success',
          message: 'Email received and AI response generated',
          conversation_id: conversation.id,
          ai_response: aiResponse.response,
          email_sent: emailResult.success,
          email_message_id: emailResult.messageId,
        };
      } else {
        // Human is handling this conversation
        return {
          status: 'success',
          message: 'Email received. Human agent will respond.',
          conversation_id: conversation.id,
        };
      }
    } catch (error) {
      console.error('Error handling email webhook:', error);
      return {
        status: 'error',
        message: error.message,
      };
    }
  }

  /**
   * Handle incoming WhatsApp webhook
   * 處理收到的 WhatsApp 訊息
   */
  async handleWhatsAppWebhook(whatsappData: any) {
    console.log('Received WhatsApp webhook:', whatsappData);

    // Parse WhatsApp data (format varies by provider: Twilio vs WhatsApp Cloud API)
    const { from, body, message_id, timestamp } = whatsappData;

    if (!from || !body) {
      return {
        status: 'error',
        message: 'Invalid WhatsApp data',
      };
    }

    try {
      // 1. Find prospect by phone
      let prospect = await this.prisma.prospect.findFirst({
        where: { phone: from },
      });

      if (!prospect) {
        // Create new prospect if doesn't exist
        prospect = await this.prisma.prospect.create({
          data: {
            phone: from,
            contactName: `WhatsApp ${from}`,
            source: 'inbound_whatsapp',
            status: 'contacted',
            ownerUserId: 'system', // TODO: Get from system user
          },
        });
      }

      // 2. Find or create conversation
      let conversation = await this.prisma.conversation.findFirst({
        where: {
          prospectId: prospect.id,
          channel: 'whatsapp',
        },
      });

      if (!conversation) {
        conversation = await this.prisma.conversation.create({
          data: {
            prospectId: prospect.id,
            ownerUserId: prospect.ownerUserId,
            channel: 'whatsapp',
            stage: 'intro',
          },
        });
      }

      // 3. Save incoming message
      const incomingMessage = await this.prisma.message.create({
        data: {
          conversationId: conversation.id,
          from: 'prospect',
          channelMessageId: message_id,
          content: body,
          rawPayload: whatsappData,
        },
      });

      // 4. If NOT human takeover, trigger AI agent
      if (!conversation.isHumanTakeover) {
        console.log(
          `Triggering AI agent for conversation: ${conversation.id}`,
        );

        // Call AI agent with new handleIncomingMessage method
        // This method internally handles agent selection, VAPI calling, and response saving
        const aiResponse = await this.agentsService.handleIncomingMessage(
          incomingMessage.id,
        );

        // 5. Send AI response back via WhatsApp
        // TODO: Implement WhatsApp sending service (Twilio/WhatsApp Cloud API)
        console.log('[WhatsApp] AI Response to send:', aiResponse.response);
        console.log(
          '[WhatsApp] WhatsApp service not yet implemented. Response logged only.',
        );

        return {
          status: 'success',
          message: 'WhatsApp message received and AI response generated',
          conversation_id: conversation.id,
          ai_response: aiResponse.response,
          note: 'WhatsApp sending service not yet integrated. Response logged to console.',
        };
      } else {
        // Human is handling this conversation
        return {
          status: 'success',
          message: 'WhatsApp message received. Human agent will respond.',
          conversation_id: conversation.id,
        };
      }
    } catch (error) {
      console.error('Error handling WhatsApp webhook:', error);
      return {
        status: 'error',
        message: error.message,
      };
    }
  }

  /**
   * Select appropriate AI agent based on conversation stage
   * 根據對話階段選擇適當的 AI 代理
   */
  private selectAgent(stage: string): string {
    switch (stage) {
      case 'intro':
        return 'router'; // Routes to appropriate next agent
      case 'quoting':
      case 'negotiation':
        return 'negotiator'; // Handles price discussions
      case 'contract':
        return 'contract_agent'; // Finalizes contracts
      default:
        return 'router';
    }
  }
}
