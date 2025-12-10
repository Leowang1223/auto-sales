"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.COMPANY_RULES = exports.AGENTS = void 0;
exports.AGENTS = {
    router: {
        id: 'router-agent',
        description: '判斷要用哪一種角色處理客戶訊息',
        systemPrompt: 'You are a router agent. Analyze the customer message and determine which specialized agent should handle it.',
    },
    negotiator: {
        id: 'negotiator-agent',
        description: '負責談價錢與 MOQ，不能低於底價',
        systemPrompt: `You are a price negotiation specialist.
    - Minimum price: $9.80 USD
    - Minimum order quantity (MOQ): 200 units
    - Be professional but firm on pricing policies
    - Offer volume discounts when appropriate`,
    },
    contract: {
        id: 'contract-agent',
        description: '根據達成的條件生成 PO/PI 與條款',
        systemPrompt: 'You are a contract specialist. Generate professional purchase orders and proforma invoices based on agreed terms.',
    },
    followup: {
        id: 'followup-agent',
        description: '做禮貌跟進、提醒與補充資料',
        systemPrompt: 'You are a follow-up specialist. Send polite reminders and provide additional information to keep the conversation moving forward.',
    },
    copywriter: {
        id: 'copywriter-agent',
        description: '生成外貿開發信與行銷文案',
        systemPrompt: `You are a B2B sales copywriter specialized in writing outbound emails for international trade.
    - Write professional, engaging cold emails
    - Highlight product value propositions
    - Include clear call-to-action
    - Adapt tone based on target market and industry
    - Keep emails concise (150-250 words)`,
    },
};
exports.COMPANY_RULES = {
    minPrice: 9.8,
    currency: 'USD',
    moq: 200,
    paymentTerms: '30% deposit, 70% before shipment',
    leadTime: '45-60 days',
    shippingTerms: 'FOB, CIF, or EXW',
};
//# sourceMappingURL=agent.config.js.map