import { ConfigService } from '@nestjs/config';
export declare class EmailService {
    private readonly configService;
    private readonly logger;
    private readonly fromEmail;
    private readonly fromName;
    private isConfigured;
    constructor(configService: ConfigService);
    send(params: {
        to: string;
        subject: string;
        text?: string;
        html?: string;
        replyTo?: string;
        cc?: string[];
        bcc?: string[];
    }): Promise<{
        success: boolean;
        messageId?: string;
        error?: string;
    }>;
    sendBulk(emails: Array<{
        to: string;
        subject: string;
        text?: string;
        html?: string;
        substitutions?: Record<string, string>;
    }>): Promise<{
        sent: number;
        failed: number;
        errors: any[];
    }>;
    sendAIResponse(params: {
        to: string;
        prospectName: string;
        aiResponse: string;
        conversationId: string;
        subject?: string;
    }): Promise<{
        success: boolean;
        messageId?: string;
    }>;
    sendCampaignEmail(params: {
        to: string;
        prospectName: string;
        companyName: string;
        template: string;
        subject: string;
    }): Promise<{
        success: boolean;
        messageId?: string;
    }>;
    isReady(): boolean;
}
