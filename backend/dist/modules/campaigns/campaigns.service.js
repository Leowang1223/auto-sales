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
exports.CampaignsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../common/prisma.service");
const agents_service_1 = require("../agents/agents.service");
const email_queue_service_1 = require("../queue/email-queue.service");
let CampaignsService = class CampaignsService {
    prisma;
    agentsService;
    emailQueue;
    constructor(prisma, agentsService, emailQueue) {
        this.prisma = prisma;
        this.agentsService = agentsService;
        this.emailQueue = emailQueue;
    }
    async create(dto) {
        const campaign = await this.prisma.campaign.create({
            data: {
                name: dto.name,
                ownerUserId: dto.ownerUserId,
                status: 'draft',
                productInfo: dto.productInfo || {},
                scheduledAt: null,
            },
        });
        let emailTemplate = dto.customTemplate || '';
        if (dto.useAiTemplate && !dto.customTemplate) {
            try {
                console.log('Generating AI email template for campaign:', campaign.id);
                const aiResponse = await this.agentsService.runAgent(campaign.id, 'copywriter', {
                    product: dto.productInfo?.name || 'our products',
                    targetMarket: dto.targetMarket || 'international buyers',
                    targetIndustry: dto.targetIndustry || 'wholesale/distribution',
                    companyInfo: {
                        minPrice: 9.8,
                        moq: 200,
                        leadTime: '45-60 days',
                    },
                });
                emailTemplate = aiResponse.response;
                console.log('AI-generated template:', emailTemplate);
            }
            catch (error) {
                console.error('Failed to generate AI template:', error);
                emailTemplate = this.getDefaultTemplate(dto);
            }
        }
        if (emailTemplate) {
            await this.prisma.campaign.update({
                where: { id: campaign.id },
                data: {
                    productInfo: {
                        ...(dto.productInfo || {}),
                        emailTemplate,
                    },
                },
            });
        }
        return {
            campaign: {
                id: campaign.id,
                name: campaign.name,
                status: campaign.status,
                email_template: emailTemplate,
                created_at: campaign.createdAt,
            },
        };
    }
    async addProspects(campaignId, prospectIds) {
        const campaign = await this.prisma.campaign.findUnique({
            where: { id: campaignId },
        });
        if (!campaign) {
            throw new common_1.HttpException('Campaign not found', common_1.HttpStatus.NOT_FOUND);
        }
        const campaignProspects = await Promise.all(prospectIds.map((prospectId) => this.prisma.campaignProspect.create({
            data: {
                campaignId,
                prospectId,
                status: 'pending',
            },
        })));
        return {
            campaign_id: campaignId,
            prospects_added: campaignProspects.length,
        };
    }
    async start(campaignId) {
        const campaign = await this.prisma.campaign.findUnique({
            where: { id: campaignId },
            include: {
                campaignProspects: {
                    include: {
                        prospect: true,
                    },
                    where: {
                        status: 'pending',
                    },
                },
            },
        });
        if (!campaign) {
            throw new common_1.HttpException('Campaign not found', common_1.HttpStatus.NOT_FOUND);
        }
        if (campaign.status === 'active') {
            throw new common_1.HttpException('Campaign is already active', common_1.HttpStatus.BAD_REQUEST);
        }
        await this.prisma.campaign.update({
            where: { id: campaignId },
            data: {
                status: 'active',
                scheduledAt: new Date(),
            },
        });
        const productInfo = campaign.productInfo;
        const emailTemplate = productInfo?.emailTemplate || 'Default template';
        const subject = campaign.name || 'Product Inquiry';
        console.log(`Campaign ${campaignId} started. Adding ${campaign.campaignProspects.length} prospects to email queue.`);
        for (const cp of campaign.campaignProspects) {
            if (!cp.prospect.email) {
                console.warn(`Skipping prospect ${cp.prospectId}: no email address`);
                continue;
            }
            await this.emailQueue.addEmailJob({
                campaignId,
                prospectId: cp.prospectId,
                email: cp.prospect.email,
                template: emailTemplate,
                prospectName: cp.prospect.contactName || 'Customer',
                companyName: cp.prospect.companyName || 'Your Company',
                subject,
            });
        }
        return {
            campaign_id: campaignId,
            status: 'active',
            prospects_count: campaign.campaignProspects.length,
            message: `${campaign.campaignProspects.length} emails added to sending queue`,
        };
    }
    async getStats(campaignId) {
        const campaign = await this.prisma.campaign.findUnique({
            where: { id: campaignId },
            include: {
                campaignProspects: true,
            },
        });
        if (!campaign) {
            throw new common_1.HttpException('Campaign not found', common_1.HttpStatus.NOT_FOUND);
        }
        const stats = {
            campaign_id: campaignId,
            name: campaign.name,
            status: campaign.status,
            total_prospects: campaign.campaignProspects.length,
            sent: campaign.campaignProspects.filter((cp) => cp.status === 'sent')
                .length,
            pending: campaign.campaignProspects.filter((cp) => cp.status === 'pending')
                .length,
            failed: campaign.campaignProspects.filter((cp) => cp.status === 'failed')
                .length,
            replied: campaign.campaignProspects.filter((cp) => cp.sentAt !== null)
                .length,
            created_at: campaign.createdAt,
            scheduled_at: campaign.scheduledAt,
        };
        return stats;
    }
    async findAll(filters) {
        const { status, page = 1, limit = 20 } = filters;
        const skip = (page - 1) * limit;
        const where = {};
        if (status)
            where.status = status;
        const [campaigns, total] = await Promise.all([
            this.prisma.campaign.findMany({
                where,
                skip,
                take: limit,
                include: {
                    _count: {
                        select: {
                            campaignProspects: true,
                        },
                    },
                },
                orderBy: {
                    createdAt: 'desc',
                },
            }),
            this.prisma.campaign.count({ where }),
        ]);
        return {
            campaigns: campaigns.map((c) => ({
                id: c.id,
                name: c.name,
                status: c.status,
                prospects_count: c._count.campaignProspects,
                created_at: c.createdAt,
                scheduled_at: c.scheduledAt,
            })),
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }
    getDefaultTemplate(dto) {
        return `Dear ${dto.targetIndustry || 'Wholesale Buyer'},

We are a professional manufacturer specializing in ${dto.productInfo?.name || 'quality products'} with extensive experience in ${dto.targetMarket || 'international markets'}.

Our products feature:
- Competitive pricing starting from $9.80/unit
- Flexible MOQ: 200 units
- Fast delivery: 45-60 days lead time
- Quality assurance and OEM/ODM services available

Would you be interested in learning more about our product line? I'd be happy to send you our catalog and discuss pricing details.

Looking forward to your reply.

Best regards,
Sales Team`;
    }
};
exports.CampaignsService = CampaignsService;
exports.CampaignsService = CampaignsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        agents_service_1.AgentsService,
        email_queue_service_1.EmailQueueService])
], CampaignsService);
//# sourceMappingURL=campaigns.service.js.map