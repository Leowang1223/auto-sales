import { PrismaService } from '../../common/prisma.service';
import { AgentsService } from '../agents/agents.service';
import { EmailService } from '../email/email.service';
export declare class WebhookService {
    private readonly prisma;
    private readonly agentsService;
    private readonly emailService;
    constructor(prisma: PrismaService, agentsService: AgentsService, emailService: EmailService);
    handleEmailWebhook(emailData: any): Promise<{
        status: string;
        message: string;
        conversation_id: string;
        ai_response: string;
        email_sent: boolean;
        email_message_id: string | undefined;
    } | {
        status: string;
        message: string;
        conversation_id: string;
        ai_response?: undefined;
        email_sent?: undefined;
        email_message_id?: undefined;
    } | {
        status: string;
        message: any;
        conversation_id?: undefined;
        ai_response?: undefined;
        email_sent?: undefined;
        email_message_id?: undefined;
    }>;
    handleWhatsAppWebhook(whatsappData: any): Promise<{
        status: string;
        message: string;
        conversation_id: string;
        ai_response: string;
        note: string;
    } | {
        status: string;
        message: string;
        conversation_id: string;
        ai_response?: undefined;
        note?: undefined;
    } | {
        status: string;
        message: any;
        conversation_id?: undefined;
        ai_response?: undefined;
        note?: undefined;
    }>;
    private selectAgent;
}
