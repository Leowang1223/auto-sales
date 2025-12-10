"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProspectsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../common/prisma.service");
let ProspectsService = class ProspectsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(page = 1, limit = 50) {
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
    async searchAndImport(searchDto) {
        const { query, limit = 100 } = searchDto;
        const mockResults = [];
        return {
            results: mockResults,
            imported: 0,
            message: 'Leads provider integration pending. Configure API keys in .env',
        };
    }
    async create(createDto) {
        const { ownerUserId, companyName, contactName, email, phone, country, tags, source = 'manual', } = createDto;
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
    async update(id, updateDto) {
        const prospect = await this.prisma.prospect.update({
            where: { id },
            data: updateDto,
        });
        return prospect;
    }
    async remove(id) {
        await this.prisma.prospect.delete({
            where: { id },
        });
        return {
            message: 'Prospect deleted successfully',
            id,
        };
    }
};
exports.ProspectsService = ProspectsService;
exports.ProspectsService = ProspectsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ProspectsService);
//# sourceMappingURL=prospects.service.js.map