import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './common/prisma.service';
import { ProspectsModule } from './modules/prospects/prospects.module';
import { CampaignsModule } from './modules/campaigns/campaigns.module';
import { ConversationsModule } from './modules/conversations/conversations.module';
import { WebhookModule } from './modules/webhook/webhook.module';
import { AgentsModule } from './modules/agents/agents.module';
import { QueueModule } from './modules/queue/queue.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ProspectsModule,
    CampaignsModule,
    ConversationsModule,
    WebhookModule,
    AgentsModule,
    QueueModule,
  ],
  controllers: [AppController],
  providers: [AppService, PrismaService],
  exports: [PrismaService],
})
export class AppModule {}
