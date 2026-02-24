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
exports.DietController = void 0;
const common_1 = require("@nestjs/common");
const diet_service_1 = require("./diet.service");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const diet_dto_1 = require("./dto/diet.dto");
let DietController = class DietController {
    constructor(dietService) {
        this.dietService = dietService;
    }
    async getUploadUrl(dto) {
        return this.dietService.getUploadUrl(dto.fileName, dto.contentType);
    }
    async analyzeLabel(dto) {
        return this.dietService.analyzeNutritionLabel(dto.imageBase64);
    }
    async analyzePhoto(dto) {
        return this.dietService.analyzePhoto(dto.imageBase64, dto.referenceType);
    }
    async createRecord(user, dto) {
        return this.dietService.createRecord(user.id, dto);
    }
    async updateRecord(user, recordId, dto) {
        return this.dietService.updateRecord(user.id, recordId, dto);
    }
    async getRecords(user, startDate, endDate) {
        const start = startDate ? new Date(startDate) : undefined;
        const end = endDate ? new Date(endDate) : undefined;
        return this.dietService.getRecords(user.id, start, end);
    }
    async deleteRecord(user, recordId) {
        return this.dietService.deleteRecord(user.id, recordId);
    }
};
exports.DietController = DietController;
__decorate([
    (0, common_1.Post)('upload'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [diet_dto_1.UploadImageDto]),
    __metadata("design:returntype", Promise)
], DietController.prototype, "getUploadUrl", null);
__decorate([
    (0, common_1.Post)('analyze/label'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [diet_dto_1.AnalyzeLabelDto]),
    __metadata("design:returntype", Promise)
], DietController.prototype, "analyzeLabel", null);
__decorate([
    (0, common_1.Post)('analyze/photo'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [diet_dto_1.AnalyzePhotoDto]),
    __metadata("design:returntype", Promise)
], DietController.prototype, "analyzePhoto", null);
__decorate([
    (0, common_1.Post)('record'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, diet_dto_1.CreateDietRecordDto]),
    __metadata("design:returntype", Promise)
], DietController.prototype, "createRecord", null);
__decorate([
    (0, common_1.Put)('record/:id'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, diet_dto_1.UpdateDietRecordDto]),
    __metadata("design:returntype", Promise)
], DietController.prototype, "updateRecord", null);
__decorate([
    (0, common_1.Get)('records'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('startDate')),
    __param(2, (0, common_1.Query)('endDate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], DietController.prototype, "getRecords", null);
__decorate([
    (0, common_1.Delete)('record/:id'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], DietController.prototype, "deleteRecord", null);
exports.DietController = DietController = __decorate([
    (0, common_1.Controller)('diet'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [diet_service_1.DietService])
], DietController);
//# sourceMappingURL=diet.controller.js.map