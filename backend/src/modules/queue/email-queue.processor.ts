import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { EmailService } from '../email/email.service';
import { PrismaService } from '../../common/prisma.service';

@Processor('email-campaigns')
@Injectable()
export class EmailQueueProcessor extends WorkerHost {
  private readonly logger = new Logger(EmailQueueProcessor.name);

  constructor(
    private readonly emailService: EmailService,
    private readonly prisma: PrismaService,
  ) {
    super();
    this.logger.log('✅ Email Queue Processor initialized');
  }

  async process(job: Job) {
    const { campaignId, prospectId, email, template, prospectName, companyName, subject } =
      job.data;

    this.logger.log(
      `Processing email job ${job.id} for ${email} (${job.attemptsMade + 1}/${job.opts.attempts})`,
    );

    try {
      // Send campaign email
      const result = await this.emailService.sendCampaignEmail({
        to: email,
        prospectName,
        companyName,
        template,
        subject,
      });

      if (result.success) {
        // Update campaign_prospect status to 'sent'
        await this.prisma.campaignProspect.updateMany({
          where: { campaignId, prospectId },
          data: {
            status: 'sent',
            sentAt: new Date(),
          },
        });

        // Create conversation for tracking replies
        await this.prisma.conversation.upsert({
          where: {
            prospectId_channel: {
              prospectId,
              channel: 'email',
            },
          },
          create: {
            prospectId,
            ownerUserId: 'system', // TODO: Get from campaign owner
            channel: 'email',
            stage: 'intro',
          },
          update: {
            // Don't overwrite if conversation already exists
          },
        });

        this.logger.log(`✅ Email sent successfully to ${email}`);

        return {
          success: true,
          email,
          messageId: result.messageId,
        };
      } else {
        // Update status to 'failed'
        await this.prisma.campaignProspect.updateMany({
          where: { campaignId, prospectId },
          data: { status: 'failed' },
        });

        const error = (result as any).error || 'Unknown error';
        this.logger.error(`❌ Failed to send email to ${email}: ${error}`);

        throw new Error(`Failed to send email: ${error}`);
      }
    } catch (error) {
      this.logger.error(
        `❌ Error processing email job ${job.id}: ${error.message}`,
      );

      // Update status to 'failed' if all retries exhausted
      if (job.attemptsMade >= (job.opts.attempts || 3) - 1) {
        await this.prisma.campaignProspect.updateMany({
          where: { campaignId, prospectId },
          data: { status: 'failed' },
        });

        this.logger.error(
          `❌ Max retries reached for ${email}. Marking as failed.`,
        );
      }

      throw error; // Re-throw to trigger retry mechanism
    }
  }
}
