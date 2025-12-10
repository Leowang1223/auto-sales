import { Module } from '@nestjs/common';
import { WebhookController } from './webhook.controller';
import { WebhookService } from './webhook.service';
import { PrismaService } from '../../common/prisma.service';
import { AgentsModule } from '../agents/agents.module';
import { EmailModule } from '../email/email.module';

@Module({
  imports: [AgentsModule, EmailModule], // Import AgentsModule and EmailModule
  controllers: [WebhookController],
  providers: [WebhookService, PrismaService],
})
export class WebhookModule {}
