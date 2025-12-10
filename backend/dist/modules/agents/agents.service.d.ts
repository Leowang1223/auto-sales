import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../common/prisma.service';
export declare class AgentsService {
    private readonly prisma;
    private readonly configService;
    private vapiClient;
    constructor(prisma: PrismaService, configService: ConfigService);
    handleIncomingMessage(messageId: string): Promise<{
        aiRunId: string;
        response: string;
        suggestedActions?: string[];
    }>;
    runAgent(conversationId: string, agentName: string, context?: any): Promise<{
        aiRunId: string;
        response: string;
        suggestedActions?: string[];
    }>;
    private decideAgent;
    private updateConversationStage;
    private generateMockResponse;
}
