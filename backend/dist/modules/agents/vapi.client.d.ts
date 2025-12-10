export declare class VapiClient {
    private readonly apiKey;
    private readonly baseUrl;
    private client;
    constructor(apiKey: string, baseUrl: string);
    runAgent(params: {
        agentId: string;
        messages: {
            role: 'user' | 'assistant' | 'system';
            content: string;
        }[];
        context?: any;
    }): Promise<{
        reply: string;
        metadata?: any;
        suggestedActions?: string[];
    }>;
    healthCheck(): Promise<boolean>;
}
