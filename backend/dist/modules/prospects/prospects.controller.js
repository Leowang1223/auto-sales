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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProspectsController = void 0;
const common_1 = require("@nestjs/common");
const prospects_service_1 = require("./prospects.service");
let ProspectsController = class ProspectsController {
    prospectsService;
    constructor(prospectsService) {
        this.prospectsService = prospectsService;
    }
    async findAll(page, limit) {
        return this.prospectsService.findAll(page ? parseInt(page) : 1, limit ? parseInt(limit) : 50);
    }
    async searchAndImport(searchDto) {
        return this.prospectsService.searchAndImport(searchDto);
    }
    async create(createDto) {
        return this.prospectsService.create(createDto);
    }
    async update(id, updateDto) {
        return this.prospectsService.update(id, updateDto);
    }
    async remove(id) {
        return this.prospectsService.remove(id);
    }
};
exports.ProspectsController = ProspectsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ProspectsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Post)('search'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProspectsController.prototype, "searchAndImport", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProspectsController.prototype, "create", null);
__decorate([
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ProspectsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ProspectsController.prototype, "remove", null);
exports.ProspectsController = ProspectsController = __decorate([
    (0, common_1.Controller)('api/prospects'),
    __metadata("design:paramtypes", [prospects_service_1.ProspectsService])
], ProspectsController);
//# sourceMappingURL=prospects.controller.js.map