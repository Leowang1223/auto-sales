import { Controller, Get, Post, Param, Query, Body } from '@nestjs/common';
import { ConversationsService } from './conversations.service';

@Controller('api/conversations')
export class ConversationsController {
  constructor(
    private readonly conversationsService: ConversationsService,
  ) {}

  /**
   * GET /api/conversations
   * List all active conversations
   */
  @Get()
  async findAll(
    @Query('stage') stage?: string,
    @Query('channel') channel?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.conversationsService.findAll({
      stage,
      channel,
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 50,
    });
  }

  /**
   * GET /api/conversations/:id
   * Get full conversation history with all messages
   */
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.conversationsService.findOne(id);
  }

  /**
   * POST /api/conversations/:id/handoff
   * Human agent takes over the conversation. AI stops auto-responding.
   * 用途: 人工接手，停止 AI 自動回覆
   */
  @Post(':id/handoff')
  async handoff(
    @Param('id') id: string,
    @Body() handoffDto: { reason?: string },
  ) {
    return this.conversationsService.handoff(id, handoffDto.reason);
  }

  /**
   * POST /api/conversations/:id/messages
   * Send a message in the conversation (human or manual)
   */
  @Post(':id/messages')
  async sendMessage(
    @Param('id') id: string,
    @Body() messageDto: { content: string; send_via: 'email' | 'whatsapp' },
  ) {
    return this.conversationsService.sendMessage(
      id,
      messageDto.content,
      messageDto.send_via,
    );
  }
}
