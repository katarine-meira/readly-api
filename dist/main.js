"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const http_exception_filter_1 = require("./common/filters/http-exception.filter");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    const allowedOrigins = [
        'http://localhost:9000',
        'http://localhost:9001',
        'http://localhost:5173',
        'http://localhost:8080',
        process.env.FRONTEND_URL,
    ].filter(Boolean);
    app.enableCors({
        origin: (origin, callback) => {
            if (!origin ||
                allowedOrigins.includes(origin) ||
                /^http:\/\/localhost:\d+$/.test(origin)) {
                return callback(null, true);
            }
            return callback(new Error('Não permitido pelo CORS'));
        },
    });
    app.useGlobalFilters(new http_exception_filter_1.HttpExceptionFilter());
    const port = process.env.PORT || 3000;
    await app.listen(port);
    console.log(`Servidor NestJS rodando na porta ${port}`);
}
bootstrap();
//# sourceMappingURL=main.js.map