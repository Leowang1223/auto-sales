import { Module } from '@nestjs/common';
import { CampaignsController } from './campaigns.controller';
import { CampaignsService } from './campaigns.service';
import { PrismaService } from '../../common/prisma.service';
import { AgentsModule } from '../agents/agents.module';
import { QueueModule } from '../queue/queue.module';

@Module({
  imports: [AgentsModule, QueueModule], // Import AgentsModule and QueueModule
  controllers: [CampaignsController],
  providers: [CampaignsService, PrismaService],
  exports: [CampaignsService],
})
export class CampaignsModule {}
