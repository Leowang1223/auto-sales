import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { CampaignsService } from './campaigns.service';

@Controller('api/campaigns')
export class CampaignsController {
  constructor(private readonly campaignsService: CampaignsService) {}

  /**
   * POST /api/campaigns
   * Create a new campaign with optional AI-generated email template
   *
   * Body:
   * {
   *   "name": "Q1 2024 Campaign",
   *   "ownerUserId": "user-id",
   *   "productInfo": {
   *     "name": "Running Shoes",
   *     "category": "Footwear"
   *   },
   *   "targetMarket": "USA",
   *   "targetIndustry": "Sports Retailers",
   *   "useAiTemplate": true,  // Use AI to generate email
   *   "customTemplate": ""    // Or provide custom template
   * }
   */
  @Post()
  async create(@Body() createCampaignDto: any) {
    return this.campaignsService.create(createCampaignDto);
  }

  /**
   * GET /api/campaigns
   * List all campaigns with pagination and filtering
   *
   * Query params:
   * - status: draft | active | completed
   * - page: number (default: 1)
   * - limit: number (default: 20)
   */
  @Get()
  async findAll(
    @Query('status') status?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.campaignsService.findAll({
      status,
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 20,
    });
  }

  /**
   * POST /api/campaigns/:id/prospects
   * Add prospects to a campaign
   *
   * Body:
   * {
   *   "prospectIds": ["uuid1", "uuid2", "uuid3"]
   * }
   */
  @Post(':id/prospects')
  async addProspects(
    @Param('id') campaignId: string,
    @Body() body: { prospectIds: string[] },
  ) {
    return this.campaignsService.addProspects(campaignId, body.prospectIds);
  }

  /**
   * POST /api/campaigns/:id/start
   * Start the campaign (trigger email sending queue)
   *
   * This will:
   * 1. Update campaign status to 'active'
   * 2. Create email sending jobs in queue for each prospect
   * 3. Return campaign stats
   */
  @Post(':id/start')
  async start(@Param('id') campaignId: string) {
    return this.campaignsService.start(campaignId);
  }

  /**
   * GET /api/campaigns/:id/stats
   * Get campaign statistics
   *
   * Returns:
   * - Total prospects
   * - Sent count
   * - Pending count
   * - Failed count
   * - Replied count
   */
  @Get(':id/stats')
  async getStats(@Param('id') campaignId: string) {
    return this.campaignsService.getStats(campaignId);
  }
}
