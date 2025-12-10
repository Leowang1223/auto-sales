import { ConfigService } from '@nestjs/config';
export declare class EmailQueueService {
    private readonly configService;
    private readonly logger;
    private queue;
    constructor(configService: ConfigService);
    addEmailJob(data: {
        campaignId: string;
        prospectId: string;
        email: string;
        template: string;
        prospectName: string;
        companyName: string;
        subject: string;
    }): Promise<import("bullmq").Job<any, any, string>>;
    getQueueStats(): Promise<{
        waiting: number;
        active: number;
        completed: number;
        failed: number;
        total: number;
    }>;
    getFailedJobs(limit?: number): Promise<import("bullmq").Job<any, any, string>[]>;
    retryFailedJobs(): Promise<{
        retried: number;
    }>;
    cleanQueue(olderThanMs?: number): Promise<{
        cleaned: number;
    }>;
}
