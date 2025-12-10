"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebhookService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../common/prisma.service");
const agents_service_1 = require("../agents/agents.service");
const email_service_1 = require("../email/email.service");
let WebhookService = class WebhookService {
    prisma;
    agentsService;
    emailService;
    constructor(prisma, agentsService, emailService) {
        this.prisma = prisma;
        this.agentsService = agentsService;
        this.emailService = emailService;
    }
    async handleEmailWebhook(emailData) {
        console.log('Received email webhook:', emailData);
        const { from, to, subject, text, message_id, headers } = emailData;
        if (!from || !text) {
            return {
                status: 'error',
                message: 'Invalid email data',
            };
        }
        try {
            let prospect = await this.prisma.prospect.findFirst({
                where: { email: from },
            });
            if (!prospect) {
                prospect = await this.prisma.prospect.create({
                    data: {
                        email: from,
                        contactName: from.split('@')[0],
                        source: 'inbound_email',
                        status: 'contacted',
                        ownerUserId: 'system',
                    },
                });
            }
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
            const incomingMessage = await this.prisma.message.create({
                data: {
                    conversationId: conversation.id,
                    from: 'prospect',
                    channelMessageId: message_id,
                    content: text,
                    rawPayload: emailData,
                },
            });
            if (!conversation.isHumanTakeover) {
                console.log(`Triggering AI agent for conversation: ${conversation.id}`);
                const aiResponse = await this.agentsService.handleIncomingMessage(incomingMessage.id);
                const emailResult = await this.emailService.sendAIResponse({
                    to: from,
                    prospectName: prospect.contactName || 'Customer',
                    aiResponse: aiResponse.response,
                    conversationId: conversation.id,
                    subject: `Re: ${subject || 'Your inquiry'}`,
                });
                if (emailResult.success) {
                    console.log(`✅ AI response sent to ${from} via email`);
                }
                else {
                    console.error(`❌ Failed to send email: ${emailResult.error || 'Unknown error'}`);
                }
                return {
                    status: 'success',
                    message: 'Email received and AI response generated',
                    conversation_id: conversation.id,
                    ai_response: aiResponse.response,
                    email_sent: emailResult.success,
                    email_message_id: emailResult.messageId,
                };
            }
            else {
                return {
                    status: 'success',
                    message: 'Email received. Human agent will respond.',
                    conversation_id: conversation.id,
                };
            }
        }
        catch (error) {
            console.error('Error handling email webhook:', error);
            return {
                status: 'error',
                message: error.message,
            };
        }
    }
    async handleWhatsAppWebhook(whatsappData) {
        console.log('Received WhatsApp webhook:', whatsappData);
        const { from, body, message_id, timestamp } = whatsappData;
        if (!from || !body) {
            return {
                status: 'error',
                message: 'Invalid WhatsApp data',
            };
        }
        try {
            let prospect = await this.prisma.prospect.findFirst({
                where: { phone: from },
            });
            if (!prospect) {
                prospect = await this.prisma.prospect.create({
                    data: {
                        phone: from,
                        contactName: `WhatsApp ${from}`,
                        source: 'inbound_whatsapp',
                        status: 'contacted',
                        ownerUserId: 'system',
                    },
                });
            }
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
            const incomingMessage = await this.prisma.message.create({
                data: {
                    conversationId: conversation.id,
                    from: 'prospect',
                    channelMessageId: message_id,
                    content: body,
                    rawPayload: whatsappData,
                },
            });
            if (!conversation.isHumanTakeover) {
                console.log(`Triggering AI agent for conversation: ${conversation.id}`);
                const aiResponse = await this.agentsService.handleIncomingMessage(incomingMessage.id);
                console.log('[WhatsApp] AI Response to send:', aiResponse.response);
                console.log('[WhatsApp] WhatsApp service not yet implemented. Response logged only.');
                return {
                    status: 'success',
                    message: 'WhatsApp message received and AI response generated',
                    conversation_id: conversation.id,
                    ai_response: aiResponse.response,
                    note: 'WhatsApp sending service not yet integrated. Response logged to console.',
                };
            }
            else {
                return {
                    status: 'success',
                    message: 'WhatsApp message received. Human agent will respond.',
                    conversation_id: conversation.id,
                };
            }
        }
        catch (error) {
            console.error('Error handling WhatsApp webhook:', error);
            return {
                status: 'error',
                message: error.message,
            };
        }
    }
    selectAgent(stage) {
        switch (stage) {
            case 'intro':
                return 'router';
            case 'quoting':
            case 'negotiation':
                return 'negotiator';
            case 'contract':
                return 'contract_agent';
            default:
                return 'router';
        }
    }
};
exports.WebhookService = WebhookService;
exports.WebhookService = WebhookService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        agents_service_1.AgentsService,
        email_service_1.EmailService])
], WebhookService);
//# sourceMappingURL=webhook.service.js.map