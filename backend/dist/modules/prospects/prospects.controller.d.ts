import { ProspectsService } from './prospects.service';
export declare class ProspectsController {
    private readonly prospectsService;
    constructor(prospectsService: ProspectsService);
    findAll(page?: string, limit?: string): Promise<{
        prospects: {
            id: string;
            ownerUserId: string;
            companyName: string | null;
            contactName: string | null;
            email: string | null;
            phone: string | null;
            country: string | null;
            tags: import("@prisma/client/runtime/library").JsonValue | null;
            source: string | null;
            status: string;
            createdAt: Date;
            updatedAt: Date;
        }[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    searchAndImport(searchDto: any): Promise<{
        results: never[];
        imported: number;
        message: string;
    }>;
    create(createDto: any): Promise<{
        id: string;
        ownerUserId: string;
        companyName: string | null;
        contactName: string | null;
        email: string | null;
        phone: string | null;
        country: string | null;
        tags: import("@prisma/client/runtime/library").JsonValue | null;
        source: string | null;
        status: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    update(id: string, updateDto: any): Promise<{
        id: string;
        ownerUserId: string;
        companyName: string | null;
        contactName: string | null;
        email: string | null;
        phone: string | null;
        country: string | null;
        tags: import("@prisma/client/runtime/library").JsonValue | null;
        source: string | null;
        status: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    remove(id: string): Promise<{
        message: string;
        id: string;
    }>;
}
