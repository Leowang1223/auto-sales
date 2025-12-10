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
var EmailQueueProcessor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailQueueProcessor = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const email_service_1 = require("../email/email.service");
const prisma_service_1 = require("../../common/prisma.service");
let EmailQueueProcessor = EmailQueueProcessor_1 = class EmailQueueProcessor extends bullmq_1.WorkerHost {
    emailService;
    prisma;
    logger = new common_1.Logger(EmailQueueProcessor_1.name);
    constructor(emailService, prisma) {
        super();
        this.emailService = emailService;
        this.prisma = prisma;
        this.logger.log('✅ Email Queue Processor initialized');
    }
    async process(job) {
        const { campaignId, prospectId, email, template, prospectName, companyName, subject } = job.data;
        this.logger.log(`Processing email job ${job.id} for ${email} (${job.attemptsMade + 1}/${job.opts.attempts})`);
        try {
            const result = await this.emailService.sendCampaignEmail({
                to: email,
                prospectName,
                companyName,
                template,
                subject,
            });
            if (result.success) {
                await this.prisma.campaignProspect.updateMany({
                    where: { campaignId, prospectId },
                    data: {
                        status: 'sent',
                        sentAt: new Date(),
                    },
                });
                await this.prisma.conversation.upsert({
                    where: {
                        prospectId_channel: {
                            prospectId,
                            channel: 'email',
                        },
                    },
                    create: {
                        prospectId,
                        ownerUserId: 'system',
                        channel: 'email',
                        stage: 'intro',
                    },
                    update: {},
                });
                this.logger.log(`✅ Email sent successfully to ${email}`);
                return {
                    success: true,
                    email,
                    messageId: result.messageId,
                };
            }
            else {
                await this.prisma.campaignProspect.updateMany({
                    where: { campaignId, prospectId },
                    data: { status: 'failed' },
                });
                const error = result.error || 'Unknown error';
                this.logger.error(`❌ Failed to send email to ${email}: ${error}`);
                throw new Error(`Failed to send email: ${error}`);
            }
        }
        catch (error) {
            this.logger.error(`❌ Error processing email job ${job.id}: ${error.message}`);
            if (job.attemptsMade >= (job.opts.attempts || 3) - 1) {
                await this.prisma.campaignProspect.updateMany({
                    where: { campaignId, prospectId },
                    data: { status: 'failed' },
                });
                this.logger.error(`❌ Max retries reached for ${email}. Marking as failed.`);
            }
            throw error;
        }
    }
};
exports.EmailQueueProcessor = EmailQueueProcessor;
exports.EmailQueueProcessor = EmailQueueProcessor = EmailQueueProcessor_1 = __decorate([
    (0, bullmq_1.Processor)('email-campaigns'),
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [email_service_1.EmailService,
        prisma_service_1.PrismaService])
], EmailQueueProcessor);
//# sourceMappingURL=email-queue.processor.js.map