import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';

@Injectable()
export class ProspectsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * List all prospects with pagination
   */
  async findAll(page: number = 1, limit: number = 50) {
    const skip = (page - 1) * limit;

    const [prospects, total] = await Promise.all([
      this.prisma.prospect.findMany({
        skip,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.prospect.count(),
    ]);

    return {
      prospects,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Search and import prospects from Apollo.io or custom leads provider
   * TODO: Integrate with actual Leads Provider API
   */
  async searchAndImport(searchDto: any) {
    const { query, limit = 100 } = searchDto;

    // TODO: Call Apollo.io API or custom leads provider
    // For now, return a placeholder response
    const mockResults = [];

    // Example: Import prospects to database
    // const imported = await this.prisma.prospect.createMany({
    //   data: mockResults.map(result => ({
    //     ownerUserId: '...', // Get from auth context
    //     companyName: result.company_name,
    //     contactName: result.contact_name,
    //     email: result.email,
    //     country: result.country,
    //     source: 'apollo',
    //     status: 'new',
    //   })),
    //   skipDuplicates: true,
    // });

    return {
      results: mockResults,
      imported: 0,
      message: 'Leads provider integration pending. Configure API keys in .env',
    };
  }

  /**
   * Manually create a new prospect
   */
  async create(createDto: any) {
    const {
      ownerUserId,
      companyName,
      contactName,
      email,
      phone,
      country,
      tags,
      source = 'manual',
    } = createDto;

    const prospect = await this.prisma.prospect.create({
      data: {
        ownerUserId,
        companyName,
        contactName,
        email,
        phone,
        country,
        tags: tags || [],
        source,
        status: 'new',
      },
    });

    return prospect;
  }

  /**
   * Update an existing prospect
   */
  async update(id: string, updateDto: any) {
    const prospect = await this.prisma.prospect.update({
      where: { id },
      data: updateDto,
    });

    return prospect;
  }

  /**
   * Remove a prospect
   */
  async remove(id: string) {
    await this.prisma.prospect.delete({
      where: { id },
    });

    return {
      message: 'Prospect deleted successfully',
      id,
    };
  }
}
