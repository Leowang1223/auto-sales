import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { AgentsService } from '../agents/agents.service';
import { EmailQueueService } from '../queue/email-queue.service';

@Injectable()
export class CampaignsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly agentsService: AgentsService,
    private readonly emailQueue: EmailQueueService,
  ) {}

  /**
   * Create a new campaign with optional AI-generated email template
   * 建立新活動，可選用 AI 自動生成郵件模板
   */
  async create(dto: {
    name: string;
    ownerUserId: string;
    productInfo?: any;
    targetMarket?: string;
    targetIndustry?: string;
    useAiTemplate?: boolean;
    customTemplate?: string;
  }) {
    // 1. Create campaign in database
    const campaign = await this.prisma.campaign.create({
      data: {
        name: dto.name,
        ownerUserId: dto.ownerUserId,
        status: 'draft',
        productInfo: dto.productInfo || {},
        scheduledAt: null,
      },
    });

    // 2. If useAiTemplate is true, generate email template with AI
    let emailTemplate = dto.customTemplate || '';

    if (dto.useAiTemplate && !dto.customTemplate) {
      try {
        console.log('Generating AI email template for campaign:', campaign.id);

        // Use copywriter agent to generate template
        const aiResponse = await this.agentsService.runAgent(
          campaign.id, // Use campaign ID as conversation context
          'copywriter',
          {
            product: dto.productInfo?.name || 'our products',
            targetMarket: dto.targetMarket || 'international buyers',
            targetIndustry: dto.targetIndustry || 'wholesale/distribution',
            companyInfo: {
              minPrice: 9.8,
              moq: 200,
              leadTime: '45-60 days',
            },
          },
        );

        emailTemplate = aiResponse.response;

        console.log('AI-generated template:', emailTemplate);
      } catch (error) {
        console.error('Failed to generate AI template:', error);
        // Fallback to default template
        emailTemplate = this.getDefaultTemplate(dto);
      }
    }

    // 3. Update campaign with email template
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

  /**
   * Add prospects to campaign
   * 將客戶加入活動
   */
  async addProspects(campaignId: string, prospectIds: string[]) {
    const campaign = await this.prisma.campaign.findUnique({
      where: { id: campaignId },
    });

    if (!campaign) {
      throw new HttpException('Campaign not found', HttpStatus.NOT_FOUND);
    }

    // Create campaign_prospect relationships
    const campaignProspects = await Promise.all(
      prospectIds.map((prospectId) =>
        this.prisma.campaignProspect.create({
          data: {
            campaignId,
            prospectId,
            status: 'pending',
          },
        }),
      ),
    );

    return {
      campaign_id: campaignId,
      prospects_added: campaignProspects.length,
    };
  }

  /**
   * Start campaign (trigger sending)
   * 啟動活動（觸發批量發送）
   */
  async start(campaignId: string) {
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
      throw new HttpException('Campaign not found', HttpStatus.NOT_FOUND);
    }

    if (campaign.status === 'active') {
      throw new HttpException(
        'Campaign is already active',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Update campaign status to active
    await this.prisma.campaign.update({
      where: { id: campaignId },
      data: {
        status: 'active',
        scheduledAt: new Date(),
      },
    });

    // Add prospects to email sending queue
    const productInfo = campaign.productInfo as any;
    const emailTemplate = productInfo?.emailTemplate || 'Default template';
    const subject = campaign.name || 'Product Inquiry';

    console.log(
      `Campaign ${campaignId} started. Adding ${campaign.campaignProspects.length} prospects to email queue.`,
    );

    // Add each prospect to the queue
    for (const cp of campaign.campaignProspects) {
      // Skip if prospect has no email
      if (!cp.prospect.email) {
        console.warn(
          `Skipping prospect ${cp.prospectId}: no email address`,
        );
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

  /**
   * Get campaign statistics
   * 取得活動統計資料
   */
  async getStats(campaignId: string) {
    const campaign = await this.prisma.campaign.findUnique({
      where: { id: campaignId },
      include: {
        campaignProspects: true,
      },
    });

    if (!campaign) {
      throw new HttpException('Campaign not found', HttpStatus.NOT_FOUND);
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

  /**
   * List all campaigns
   * 列出所有活動
   */
  async findAll(filters: { status?: string; page?: number; limit?: number }) {
    const { status, page = 1, limit = 20 } = filters;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (status) where.status = status;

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

  /**
   * Get default email template (fallback)
   * 預設郵件模板（備用）
   */
  private getDefaultTemplate(dto: any): string {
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
}
