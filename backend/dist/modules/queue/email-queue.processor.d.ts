import { WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { EmailService } from '../email/email.service';
import { PrismaService } from '../../common/prisma.service';
export declare class EmailQueueProcessor extends WorkerHost {
    private readonly emailService;
    private readonly prisma;
    private readonly logger;
    constructor(emailService: EmailService, prisma: PrismaService);
    process(job: Job): Promise<{
        success: boolean;
        email: any;
        messageId: string | undefined;
    }>;
}
