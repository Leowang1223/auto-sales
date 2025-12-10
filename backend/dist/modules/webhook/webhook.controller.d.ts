import { WebhookService } from './webhook.service';
export declare class WebhookController {
    private readonly webhookService;
    constructor(webhookService: WebhookService);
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
}
