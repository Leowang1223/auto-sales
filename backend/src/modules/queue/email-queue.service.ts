import { Injectable, Logger } from '@nestjs/common';
import { Queue } from 'bullmq';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class EmailQueueService {
  private readonly logger = new Logger(EmailQueueService.name);
  private queue: Queue;

  constructor(private readonly configService: ConfigService) {
    const redisUrl =
      this.configService.get<string>('REDIS_URL') ||
      'redis://localhost:6379';

    // Parse Redis URL
    const url = new URL(redisUrl);

    this.queue = new Queue('email-campaigns', {
      connection: {
        host: url.hostname,
        port: parseInt(url.port) || 6379,
      },
    });

    this.logger.log('✅ Email Queue initialized');
  }

  /**
   * Add email sending job to queue
   * 將郵件發送任務加入佇列
   */
  async addEmailJob(data: {
    campaignId: string;
    prospectId: string;
    email: string;
    template: string;
    prospectName: string;
    companyName: string;
    subject: string;
  }) {
    const job = await this.queue.add('send-campaign-email', data, {
      delay: 2000, // 2 second delay between emails (rate limiting)
      attempts: 3, // Retry 3 times if failed
      backoff: {
        type: 'exponential',
        delay: 5000,
      },
    });

    this.logger.log(`Email job added for ${data.email} - Job ID: ${job.id}`);

    return job;
  }

  /**
   * Get queue statistics
   * 取得佇列統計資料
   */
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

  /**
   * Get failed jobs for debugging
   * 取得失敗的任務
   */
  async getFailedJobs(limit = 10) {
    return this.queue.getFailed(0, limit);
  }

  /**
   * Retry all failed jobs
   * 重試所有失敗的任務
   */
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

  /**
   * Clean old completed/failed jobs
   * 清理舊的已完成/失敗任務
   */
  async cleanQueue(olderThanMs = 24 * 60 * 60 * 1000) {
    // Clean jobs older than 24 hours by default
    const cleaned = await this.queue.clean(olderThanMs, 100, 'completed');

    this.logger.log(`Cleaned ${cleaned.length} old jobs`);

    return { cleaned: cleaned.length };
  }
}
