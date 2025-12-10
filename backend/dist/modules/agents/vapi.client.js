"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VapiClient = void 0;
const axios_1 = __importDefault(require("axios"));
class VapiClient {
    apiKey;
    baseUrl;
    client;
    constructor(apiKey, baseUrl) {
        this.apiKey = apiKey;
        this.baseUrl = baseUrl;
        this.client = axios_1.default.create({
            baseURL: this.baseUrl,
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${this.apiKey}`,
            },
            timeout: 30000,
        });
    }
    async runAgent(params) {
        try {
            const response = await this.client.post('/v1/agents/run', {
                agent_id: params.agentId,
                messages: params.messages,
                context: params.context,
            });
            return {
                reply: response.data.reply || response.data.response || '',
                metadata: response.data.metadata,
                suggestedActions: response.data.suggested_actions || [],
            };
        }
        catch (error) {
            if (axios_1.default.isAxiosError(error)) {
                throw new Error(`VAPI API Error: ${error.response?.status} - ${error.response?.data?.message || error.message}`);
            }
            throw error;
        }
    }
    async healthCheck() {
        try {
            await this.client.get('/health');
            return true;
        }
        catch {
            return false;
        }
    }
}
exports.VapiClient = VapiClient;
//# sourceMappingURL=vapi.client.js.map