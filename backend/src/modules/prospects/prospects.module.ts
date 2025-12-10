import { Module } from '@nestjs/common';
import { ProspectsController } from './prospects.controller';
import { ProspectsService } from './prospects.service';
import { PrismaService } from '../../common/prisma.service';

@Module({
  controllers: [ProspectsController],
  providers: [ProspectsService, PrismaService],
})
export class ProspectsModule {}
