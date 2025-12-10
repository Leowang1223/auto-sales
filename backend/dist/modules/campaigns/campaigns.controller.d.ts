import { CampaignsService } from './campaigns.service';
export declare class CampaignsController {
    private readonly campaignsService;
    constructor(campaignsService: CampaignsService);
    create(createCampaignDto: any): Promise<{
        campaign: {
            id: string;
            name: string;
            status: string;
            email_template: string;
            created_at: Date;
        };
    }>;
    findAll(status?: string, page?: string, limit?: string): Promise<{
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
    addProspects(campaignId: string, body: {
        prospectIds: string[];
    }): Promise<{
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
}
