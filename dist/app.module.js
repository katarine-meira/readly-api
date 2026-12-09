"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const jwt_1 = require("@nestjs/jwt");
const prisma_module_1 = require("./prisma/prisma.module");
const user_module_1 = require("./modules/user/user.module");
const movie_module_1 = require("./modules/movie/movie.module");
const book_module_1 = require("./modules/book/book.module");
const media_module_1 = require("./modules/media/media.module");
const review_module_1 = require("./modules/review/review.module");
const list_module_1 = require("./modules/list/list.module");
const follow_module_1 = require("./modules/follow/follow.module");
const media_user_module_1 = require("./modules/media-user/media-user.module");
const feed_module_1 = require("./modules/feed/feed.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            jwt_1.JwtModule.register({
                global: true,
                secret: process.env.JWT_SECRET || process.env.SECRET_JWT,
                signOptions: { expiresIn: '1d' },
            }),
            prisma_module_1.PrismaModule,
            user_module_1.UserModule,
            movie_module_1.MovieModule,
            book_module_1.BookModule,
            media_module_1.MediaModule,
            review_module_1.ReviewModule,
            list_module_1.ListModule,
            follow_module_1.FollowModule,
            media_user_module_1.MediaUserModule,
            feed_module_1.FeedModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map