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
exports.ConversationsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../common/prisma.service");
const email_service_1 = require("../email/email.service");
let ConversationsService = class ConversationsService {
    prisma;
    emailService;
    constructor(prisma, emailService) {
        this.prisma = prisma;
        this.emailService = emailService;
    }
    async findAll(filters) {
        const { stage, channel, page = 1, limit = 50 } = filters;
        const skip = (page - 1) * limit;
        const where = {};
        if (stage)
            where.stage = stage;
        if (channel)
            where.channel = channel;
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
                        take: 1,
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
                last_message_at: conv.messages[0]?.createdAt || conv.createdAt,
                is_human_takeover: conv.isHumanTakeover,
                current_agent_role: conv.currentAgentRole,
            })),
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }
    async findOne(id) {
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
                    take: 10,
                },
            },
        });
        if (!conversation) {
            throw new common_1.HttpException('Conversation not found', common_1.HttpStatus.NOT_FOUND);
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
    async handoff(conversationId, reason) {
        const conversation = await this.prisma.conversation.findUnique({
            where: { id: conversationId },
        });
        if (!conversation) {
            throw new common_1.HttpException('Conversation not found', common_1.HttpStatus.NOT_FOUND);
        }
        if (conversation.isHumanTakeover) {
            return {
                conversation_id: conversationId,
                is_human_takeover: true,
                message: 'Conversation is already under human control',
            };
        }
        await this.prisma.conversation.update({
            where: { id: conversationId },
            data: {
                isHumanTakeover: true,
                currentAgentRole: 'human_takeover',
            },
        });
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
    async sendMessage(conversationId, content, sendVia) {
        const conversation = await this.prisma.conversation.findUnique({
            where: { id: conversationId },
            include: {
                prospect: true,
            },
        });
        if (!conversation) {
            throw new common_1.HttpException('Conversation not found', common_1.HttpStatus.NOT_FOUND);
        }
        const message = await this.prisma.message.create({
            data: {
                conversationId,
                from: 'user',
                content,
            },
        });
        let sendResult = { success: false };
        if (sendVia === 'email') {
            if (!conversation.prospect.email) {
                throw new common_1.HttpException('Prospect email not found', common_1.HttpStatus.BAD_REQUEST);
            }
            sendResult = await this.emailService.send({
                to: conversation.prospect.email,
                subject: `Re: Your inquiry`,
                text: content,
                html: content.replace(/\n/g, '<br>'),
            });
        }
        else if (sendVia === 'whatsapp') {
            console.log(`[WhatsApp] Message to send to ${conversation.prospect.phone}: ${content}`);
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
};
exports.ConversationsService = ConversationsService;
exports.ConversationsService = ConversationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        email_service_1.EmailService])
], ConversationsService);
//# sourceMappingURL=conversations.service.js.map