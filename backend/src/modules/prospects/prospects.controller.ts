import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { ProspectsService } from './prospects.service';

@Controller('api/prospects')
export class ProspectsController {
  constructor(private readonly prospectsService: ProspectsService) {}

  /**
   * GET /api/prospects
   * List all prospects for the authenticated user
   */
  @Get()
  async findAll(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.prospectsService.findAll(
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 50,
    );
  }

  /**
   * POST /api/prospects/search
   * Search and import prospects from Apollo.io or custom leads provider
   */
  @Post('search')
  async searchAndImport(@Body() searchDto: any) {
    return this.prospectsService.searchAndImport(searchDto);
  }

  /**
   * POST /api/prospects
   * Manually add a new prospect
   */
  @Post()
  async create(@Body() createDto: any) {
    return this.prospectsService.create(createDto);
  }

  /**
   * PUT /api/prospects/:id
   * Update prospect information
   */
  @Put(':id')
  async update(@Param('id') id: string, @Body() updateDto: any) {
    return this.prospectsService.update(id, updateDto);
  }

  /**
   * DELETE /api/prospects/:id
   * Remove a prospect from the database
   */
  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.prospectsService.remove(id);
  }
}
