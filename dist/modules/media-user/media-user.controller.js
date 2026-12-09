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
exports.MediaUserController = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const auth_guard_1 = require("../../common/guards/auth.guard");
const media_user_service_1 = require("./media-user.service");
let MediaUserController = class MediaUserController {
    constructor(mediaUserService) {
        this.mediaUserService = mediaUserService;
    }
    async addMediaUserStatus(user, body) {
        return this.mediaUserService.addMediaUserStatus({
            userId: user.id,
            mediaId: body.mediaId,
            status: body.status,
        });
    }
    async getMyMediaStatuses(user, status, type) {
        return this.mediaUserService.getMyMediaStatuses({
            userId: user.id,
            status,
            type,
        });
    }
    async removeMediaUserStatus(user, mediaId, status) {
        return this.mediaUserService.removeMediaUserStatus({
            userId: user.id,
            mediaId,
            status,
        });
    }
};
exports.MediaUserController = MediaUserController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], MediaUserController.prototype, "addMediaUserStatus", null);
__decorate([
    (0, common_1.Get)('me'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('status')),
    __param(2, (0, common_1.Query)('type')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], MediaUserController.prototype, "getMyMediaStatuses", null);
__decorate([
    (0, common_1.Delete)(':mediaId/:status'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('mediaId')),
    __param(2, (0, common_1.Param)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], MediaUserController.prototype, "removeMediaUserStatus", null);
exports.MediaUserController = MediaUserController = __decorate([
    (0, common_1.Controller)('media-user'),
    __metadata("design:paramtypes", [media_user_service_1.MediaUserService])
], MediaUserController);
//# sourceMappingURL=media-user.controller.js.map