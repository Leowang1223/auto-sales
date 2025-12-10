import { PrismaService } from '../../common/prisma.service';
import { EmailService } from '../email/email.service';
export declare class ConversationsService {
    private readonly prisma;
    private readonly emailService;
    constructor(prisma: PrismaService, emailService: EmailService);
    findAll(filters: {
        stage?: string;
        channel?: string;
        page?: number;
        limit?: number;
    }): Promise<{
        conversations: {
            id: string;
            prospect: {
                id: string;
                companyName: string | null;
                contactName: string | null;
                email: string | null;
                country: string | null;
            };
            stage: string;
            channel: string;
            last_message_at: Date;
            is_human_takeover: boolean;
            current_agent_role: string | null;
        }[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    findOne(id: string): Promise<{
        conversation: {
            id: string;
            prospect: {
                id: string;
                ownerUserId: string;
                companyName: string | null;
                contactName: string | null;
                email: string | null;
                phone: string | null;
                country: string | null;
                tags: import("@prisma/client/runtime/library").JsonValue | null;
                source: string | null;
                status: string;
                createdAt: Date;
                updatedAt: Date;
            };
            stage: string;
            channel: string;
            is_human_takeover: boolean;
            current_agent_role: string | null;
            created_at: Date;
            updated_at: Date;
            messages: {
                id: string;
                from: string;
                content: string;
                created_at: Date;
                channel_message_id: string | null;
            }[];
            deals: {
                id: string;
                status: string;
                createdAt: Date;
                updatedAt: Date;
                conversationId: string;
                amount: import("@prisma/client/runtime/library").Decimal | null;
                currency: string | null;
                quantity: number | null;
                productInfo: import("@prisma/client/runtime/library").JsonValue | null;
                validUntil: Date | null;
            }[];
            ai_runs: {
                id: string;
                agent_name: string;
                input_summary: string | null;
                output_summary: string | null;
                execution_time_ms: number | null;
                created_at: Date;
            }[];
        };
    }>;
    handoff(conversationId: string, reason?: string): Promise<{
        conversation_id: string;
        is_human_takeover: boolean;
        message: string;
        reason?: undefined;
    } | {
        conversation_id: string;
        is_human_takeover: boolean;
        message: string;
        reason: string | undefined;
    }>;
    sendMessage(conversationId: string, content: string, sendVia: 'email' | 'whatsapp'): Promise<{
        message: {
            id: string;
            conversation_id: string;
            from: string;
            content: string;
            created_at: Date;
        };
        sent_via: "email" | "whatsapp";
        status: string;
        email_message_id: string | undefined;
        error: string | undefined;
    }>;
}
