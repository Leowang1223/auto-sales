"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var EmailService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const mail_1 = __importDefault(require("@sendgrid/mail"));
let EmailService = EmailService_1 = class EmailService {
    configService;
    logger = new common_1.Logger(EmailService_1.name);
    fromEmail;
    fromName;
    isConfigured = false;
    constructor(configService) {
        this.configService = configService;
        const apiKey = this.configService.get('SENDGRID_API_KEY');
        this.fromEmail =
            this.configService.get('FROM_EMAIL') || 'sales@yourcompany.com';
        this.fromName =
            this.configService.get('FROM_NAME') || 'Sales Team';
        if (apiKey) {
            mail_1.default.setApiKey(apiKey);
            this.isConfigured = true;
            this.logger.log('✅ SendGrid configured successfully');
        }
        else {
            this.logger.warn('⚠️ SendGrid API key not found. Email sending will be mocked.');
        }
    }
    async send(params) {
        try {
            if (!this.isConfigured) {
                this.logger.log(`[MOCK] Email would be sent to: ${params.to}`);
                this.logger.log(`[MOCK] Subject: ${params.subject}`);
                this.logger.log(`[MOCK] Body: ${params.text || params.html}`);
                return {
                    success: true,
                    messageId: `mock-${Date.now()}`,
                };
            }
            const msg = {
                to: params.to,
                from: {
                    email: this.fromEmail,
                    name: this.fromName,
                },
                subject: params.subject,
                text: params.text,
                html: params.html || params.text,
                replyTo: params.replyTo,
                cc: params.cc,
                bcc: params.bcc,
            };
            const response = await mail_1.default.send(msg);
            this.logger.log(`✅ Email sent successfully to ${params.to}`);
            return {
                success: true,
                messageId: response[0].headers['x-message-id'],
            };
        }
        catch (error) {
            this.logger.error(`❌ Failed to send email: ${error.message}`, error);
            return {
                success: false,
                error: error.message,
            };
        }
    }
    async sendBulk(emails) {
        const results = {
            sent: 0,
            failed: 0,
            errors: [],
        };
        for (const email of emails) {
            let content = email.html || email.text || '';
            if (email.substitutions) {
                Object.entries(email.substitutions).forEach(([key, value]) => {
                    const regex = new RegExp(`{{${key}}}`, 'g');
                    content = content.replace(regex, value);
                });
            }
            const result = await this.send({
                to: email.to,
                subject: email.subject,
                html: content,
                text: content,
            });
            if (result.success) {
                results.sent++;
            }
            else {
                results.failed++;
                results.errors.push({
                    to: email.to,
                    error: result.error,
                });
            }
            await new Promise((resolve) => setTimeout(resolve, 100));
        }
        this.logger.log(`Bulk send complete: ${results.sent} sent, ${results.failed} failed`);
        return results;
    }
    async sendAIResponse(params) {
        const subject = params.subject || `Re: Your inquiry - ${params.prospectName}`;
        const emailBody = `
Dear ${params.prospectName},

${params.aiResponse}

Best regards,
Sales Team

---
Conversation ID: ${params.conversationId}
    `.trim();
        return this.send({
            to: params.to,
            subject,
            text: emailBody,
            html: emailBody.replace(/\n/g, '<br>'),
        });
    }
    async sendCampaignEmail(params) {
        let emailContent = params.template;
        emailContent = emailContent.replace(/{{name}}/g, params.prospectName);
        emailContent = emailContent.replace(/{{company}}/g, params.companyName);
        return this.send({
            to: params.to,
            subject: params.subject,
            text: emailContent,
            html: emailContent.replace(/\n/g, '<br>'),
        });
    }
    isReady() {
        return this.isConfigured;
    }
};
exports.EmailService = EmailService;
exports.EmailService = EmailService = EmailService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], EmailService);
//# sourceMappingURL=email.service.js.map