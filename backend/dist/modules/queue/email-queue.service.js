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
var EmailQueueService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailQueueService = void 0;
const common_1 = require("@nestjs/common");
const bullmq_1 = require("bullmq");
const config_1 = require("@nestjs/config");
let EmailQueueService = EmailQueueService_1 = class EmailQueueService {
    configService;
    logger = new common_1.Logger(EmailQueueService_1.name);
    queue;
    constructor(configService) {
        this.configService = configService;
        const redisUrl = this.configService.get('REDIS_URL') ||
            'redis://localhost:6379';
        const url = new URL(redisUrl);
        this.queue = new bullmq_1.Queue('email-campaigns', {
            connection: {
                host: url.hostname,
                port: parseInt(url.port) || 6379,
            },
        });
        this.logger.log('✅ Email Queue initialized');
    }
    async addEmailJob(data) {
        const job = await this.queue.add('send-campaign-email', data, {
            delay: 2000,
            attempts: 3,
            backoff: {
                type: 'exponential',
                delay: 5000,
            },
        });
        this.logger.log(`Email job added for ${data.email} - Job ID: ${job.id}`);
        return job;
    }
    async getQueueStats() {
        const [waiting, active, completed, failed] = await Promise.all([
            this.queue.getWaitingCount(),
            this.queue.getActiveCount(),
            this.queue.getCompletedCount(),
            this.queue.getFailedCount(),
        ]);
        return {
            waiting,
            active,
            completed,
            failed,
            total: waiting + active + completed + failed,
        };
    }
    async getFailedJobs(limit = 10) {
        return this.queue.getFailed(0, limit);
    }
    async retryFailedJobs() {
        const failed = await this.queue.getFailed();
        let retried = 0;
        for (const job of failed) {
            await job.retry();
            retried++;
        }
        this.logger.log(`Retried ${retried} failed jobs`);
        return { retried };
    }
    async cleanQueue(olderThanMs = 24 * 60 * 60 * 1000) {
        const cleaned = await this.queue.clean(olderThanMs, 100, 'completed');
        this.logger.log(`Cleaned ${cleaned.length} old jobs`);
        return { cleaned: cleaned.length };
    }
};
exports.EmailQueueService = EmailQueueService;
exports.EmailQueueService = EmailQueueService = EmailQueueService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], EmailQueueService);
//# sourceMappingURL=email-queue.service.js.map