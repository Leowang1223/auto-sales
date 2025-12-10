import { PrismaService } from '../../common/prisma.service';
import { AgentsService } from '../agents/agents.service';
import { EmailQueueService } from '../queue/email-queue.service';
export declare class CampaignsService {
    private readonly prisma;
    private readonly agentsService;
    private readonly emailQueue;
    constructor(prisma: PrismaService, agentsService: AgentsService, emailQueue: EmailQueueService);
    create(dto: {
        name: string;
        ownerUserId: string;
        productInfo?: any;
        targetMarket?: string;
        targetIndustry?: string;
        useAiTemplate?: boolean;
        customTemplate?: string;
    }): Promise<{
        campaign: {
            id: string;
            name: string;
            status: string;
            email_template: string;
            created_at: Date;
        };
    }>;
    addProspects(campaignId: string, prospectIds: string[]): Promise<{
        campaign_id: string;
        prospects_added: number;
    }>;
    start(campaignId: string): Promise<{
        campaign_id: string;
        status: string;
        prospects_count: number;
        message: string;
    }>;
    getStats(campaignId: string): Promise<{
        campaign_id: string;
        name: string;
        status: string;
        total_prospects: number;
        sent: number;
        pending: number;
        failed: number;
        replied: number;
        created_at: Date;
        scheduled_at: Date | null;
    }>;
    findAll(filters: {
        status?: string;
        page?: number;
        limit?: number;
    }): Promise<{
        campaigns: {
            id: string;
            name: string;
            status: string;
            prospects_count: number;
            created_at: Date;
            scheduled_at: Date | null;
        }[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    private getDefaultTemplate;
}
