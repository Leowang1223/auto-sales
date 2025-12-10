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
exports.AgentsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../../common/prisma.service");
const vapi_client_1 = require("./vapi.client");
const agent_config_1 = require("./agent.config");
let AgentsService = class AgentsService {
    prisma;
    configService;
    vapiClient = null;
    constructor(prisma, configService) {
        this.prisma = prisma;
        this.configService = configService;
        const apiKey = this.configService.get('VAPI_API_KEY');
        const apiUrl = this.configService.get('VAPI_API_URL');
        if (apiKey && apiUrl) {
            this.vapiClient = new vapi_client_1.VapiClient(apiKey, apiUrl);
        }
    }
    async handleIncomingMessage(messageId) {
        const startTime = Date.now();
        const message = await this.prisma.message.findUnique({
            where: { id: messageId },
            include: {
                conversation: {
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
                },
            },
        });
        if (!message || !message.conversation) {
            throw new common_1.HttpException('Message or conversation not found', common_1.HttpStatus.NOT_FOUND);
        }
        const conversation = message.conversation;
        const agentToUse = this.decideAgent(conversation.stage, message.content);
        const vapiMessages = conversation.messages.map((m) => ({
            role: (m.from === 'prospect' ? 'user' : 'assistant'),
            content: m.content,
        }));
        const context = {
            conversationStage: conversation.stage,
            prospect: {
                company: conversation.prospect.companyName,
                contact: conversation.prospect.contactName,
                country: conversation.prospect.country,
                tags: conversation.prospect.tags,
            },
            companyRules: agent_config_1.COMPANY_RULES,
            latestDeal: conversation.deals[0] || null,
        };
        const inputSummary = `Agent: ${agentToUse}, Stage: ${conversation.stage}, Message: ${message.content.substring(0, 100)}`;
        let responseText = '';
        let suggestedActions = [];
        let vapiResponse = null;
        try {
            if (this.vapiClient) {
                const result = await this.vapiClient.runAgent({
                    agentId: agent_config_1.AGENTS[agentToUse].id,
                    messages: vapiMessages,
                    context,
                });
                responseText = result.reply;
                suggestedActions = result.suggestedActions || [];
                vapiResponse = result;
            }
            else {
                responseText = this.generateMockResponse(agentToUse, conversation.stage);
                suggestedActions = ['send_quote', 'schedule_call'];
            }
        }
        catch (error) {
            console.error('VAPI API Error:', error);
            responseText = this.generateMockResponse(agentToUse, conversation.stage);
            suggestedActions = ['manual_review'];
        }
        const executionTimeMs = Date.now() - startTime;
        const aiMessage = await this.prisma.message.create({
            data: {
                conversationId: conversation.id,
                from: 'ai',
                content: responseText,
            },
        });
        const aiRun = await this.prisma.aiRun.create({
            data: {
                conversationId: conversation.id,
                agentName: agentToUse,
                inputSummary,
                outputSummary: responseText.substring(0, 500),
                rawRequest: {
                    agentId: agent_config_1.AGENTS[agentToUse].id,
                    messagesCount: vapiMessages.length,
                    context,
                },
                rawResponse: vapiResponse,
                executionTimeMs,
            },
        });
        await this.updateConversationStage(conversation.id, conversation.stage, responseText);
        return {
            aiRunId: aiRun.id,
            response: responseText,
            suggestedActions,
        };
    }
    async runAgent(conversationId, agentName, context) {
        const startTime = Date.now();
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
            throw new common_1.HttpException('Conversation not found', common_1.HttpStatus.NOT_FOUND);
        }
        const vapiMessages = conversation.messages.map((m) => ({
            role: (m.from === 'prospect' ? 'user' : 'assistant'),
            content: m.content,
        }));
        const vapiContext = {
            conversationStage: conversation.stage,
            prospect: {
                company: conversation.prospect.companyName,
                contact: conversation.prospect.contactName,
                country: conversation.prospect.country,
            },
            companyRules: agent_config_1.COMPANY_RULES,
            ...context,
        };
        const inputSummary = `Manual run - Agent: ${agentName}, Conversation: ${conversationId}`;
        let responseText = '';
        let suggestedActions = [];
        let vapiResponse = null;
        try {
            if (this.vapiClient) {
                const result = await this.vapiClient.runAgent({
                    agentId: agent_config_1.AGENTS[agentName]?.id || agentName,
                    messages: vapiMessages,
                    context: vapiContext,
                });
                responseText = result.reply;
                suggestedActions = result.suggestedActions || [];
                vapiResponse = result;
            }
            else {
                responseText = this.generateMockResponse(agentName, conversation.stage);
                suggestedActions = ['send_quote', 'schedule_call'];
            }
        }
        catch (error) {
            console.error('VAPI Error:', error);
            throw new common_1.HttpException(`VAPI Error: ${error.message}`, common_1.HttpStatus.BAD_GATEWAY);
        }
        const executionTimeMs = Date.now() - startTime;
        const aiRun = await this.prisma.aiRun.create({
            data: {
                conversationId,
                agentName,
                inputSummary,
                outputSummary: responseText.substring(0, 500),
                rawRequest: { agentId: agentName, context: vapiContext },
                rawResponse: vapiResponse,
                executionTimeMs,
            },
        });
        return {
            aiRunId: aiRun.id,
            response: responseText,
            suggestedActions,
        };
    }
    decideAgent(stage, messageContent) {
        const lowerContent = messageContent.toLowerCase();
        if (lowerContent.includes('price') ||
            lowerContent.includes('cost') ||
            lowerContent.includes('discount') ||
            lowerContent.includes('moq') ||
            lowerContent.includes('quantity')) {
            return 'negotiator';
        }
        if (lowerContent.includes('contract') ||
            lowerContent.includes('po') ||
            lowerContent.includes('purchase order') ||
            lowerContent.includes('proforma invoice')) {
            return 'contract';
        }
        switch (stage) {
            case 'quoting':
            case 'negotiation':
                return 'negotiator';
            case 'contract':
                return 'contract';
            case 'intro':
                return 'followup';
            default:
                return 'router';
        }
    }
    async updateConversationStage(conversationId, currentStage, aiResponse) {
        let newStage = currentStage;
        if (aiResponse.includes('quote') || aiResponse.includes('price')) {
            newStage = 'quoting';
        }
        else if (aiResponse.includes('contract') || aiResponse.includes('purchase order')) {
            newStage = 'contract';
        }
        else if (aiResponse.includes('thank you for your order')) {
            newStage = 'closed_won';
        }
        if (newStage !== currentStage) {
            await this.prisma.conversation.update({
                where: { id: conversationId },
                data: { stage: newStage },
            });
        }
    }
    generateMockResponse(agentType, stage) {
        const responses = {
            router: `[Mock Router Agent] I'll help you with your inquiry about ${stage}. Let me connect you with the right specialist.`,
            negotiator: `[Mock Negotiator Agent] Thank you for your interest. Our standard pricing is $${agent_config_1.COMPANY_RULES.minPrice} USD per unit with MOQ of ${agent_config_1.COMPANY_RULES.moq} units. Volume discounts are available for larger orders.`,
            contract: `[Mock Contract Agent] I'll prepare the proforma invoice based on the terms we discussed. Payment terms: ${agent_config_1.COMPANY_RULES.paymentTerms}, Lead time: ${agent_config_1.COMPANY_RULES.leadTime}.`,
            followup: `[Mock Followup Agent] Thank you for reaching out! I'd be happy to provide more information about our products. Could you tell me more about your requirements?`,
        };
        return responses[agentType] || responses.router;
    }
};
exports.AgentsService = AgentsService;
exports.AgentsService = AgentsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        config_1.ConfigService])
], AgentsService);
//# sourceMappingURL=agents.service.js.map