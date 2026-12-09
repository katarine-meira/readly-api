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
exports.BookService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("axios");
const prisma_service_1 = require("../../prisma/prisma.service");
const GOOGLE_BOOKS_URL = 'https://www.googleapis.com/books/v1/volumes';
let BookService = class BookService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    getApiKey() {
        return process.env.GOOGLE_BOOKS_API_KEY || '';
    }
    async ensureBookExists(googleBooksId) {
        let book = await this.prisma.media.findFirst({
            where: {
                type: 'BOOK',
                bookDetails: { googleBooksId },
            },
            include: { bookDetails: true },
        });
        if (book)
            return book;
        try {
            const response = await axios_1.default.get(`${GOOGLE_BOOKS_URL}/${googleBooksId}`, {
                params: { key: this.getApiKey() },
            });
            const googleBook = response.data;
            const info = googleBook.volumeInfo || {};
            book = await this.prisma.media.create({
                data: {
                    type: 'BOOK',
                    title: info.title,
                    description: info.description || null,
                    posterPath: info.imageLinks?.thumbnail || null,
                    releaseDate: info.publishedDate ? new Date(info.publishedDate) : null,
                    bookDetails: {
                        create: {
                            googleBooksId: googleBook.id,
                            authors: info.authors || [],
                            publisher: info.publisher || null,
                            pageCount: info.pageCount || null,
                            isbn: info.industryIdentifiers?.[0]?.identifier || null,
                        },
                    },
                },
                include: { bookDetails: true },
            });
            return book;
        }
        catch (error) {
            if (error.response?.status === 429) {
                throw new common_1.BadRequestException('Limite de requisições da Google Books API atingido. Tente novamente em alguns minutos.');
            }
            throw new common_1.BadRequestException('Erro ao buscar detalhes do livro na Google Books API');
        }
    }
    async getBookDetails(googleBooksId) {
        const book = await this.ensureBookExists(googleBooksId);
        const [reviews, aggregation] = await Promise.all([
            this.prisma.review.findMany({
                where: { mediaId: book.id },
                include: {
                    user: {
                        select: { id: true, name: true },
                    },
                },
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.review.aggregate({
                where: { mediaId: book.id },
                _avg: { rating: true },
                _count: true,
            }),
        ]);
        return {
            book,
            reviews,
            averageRating: aggregation._avg.rating || 0,
            totalReviews: aggregation._count,
        };
    }
    async searchBooks({ search, page = 1, }) {
        if (!search || !search.trim()) {
            throw new common_1.BadRequestException('Informe um termo de busca para livros');
        }
        try {
            const startIndex = Math.max(0, (page - 1) * 20);
            const response = await axios_1.default.get(GOOGLE_BOOKS_URL, {
                params: {
                    q: search,
                    startIndex,
                    maxResults: 20,
                    printType: 'books',
                    key: this.getApiKey(),
                },
            });
            const items = response.data.items || [];
            return items.map((item) => {
                const volumeInfo = item.volumeInfo || {};
                return {
                    id: item.id,
                    googleBooksId: item.id,
                    title: volumeInfo.title || 'Livro sem título',
                    description: volumeInfo.description || null,
                    authors: volumeInfo.authors || [],
                    publisher: volumeInfo.publisher || null,
                    pageCount: volumeInfo.pageCount || null,
                    publishedDate: volumeInfo.publishedDate || null,
                    thumbnail: volumeInfo.imageLinks?.thumbnail || null,
                    cover: volumeInfo.imageLinks?.thumbnail || null,
                    isbn: volumeInfo.industryIdentifiers?.[0]?.identifier || null,
                };
            });
        }
        catch (error) {
            if (error.response?.status === 429) {
                throw new common_1.BadRequestException('Limite de requisições da Google Books API atingido. Tente novamente em alguns minutos.');
            }
            throw new common_1.BadRequestException('Erro ao buscar livros na Google Books API');
        }
    }
};
exports.BookService = BookService;
exports.BookService = BookService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], BookService);
//# sourceMappingURL=book.service.js.map