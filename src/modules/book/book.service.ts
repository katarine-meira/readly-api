import { BadRequestException, Injectable } from '@nestjs/common';
import axios from 'axios';
import { PrismaService } from '../../prisma/prisma.service';

const GOOGLE_BOOKS_URL = 'https://www.googleapis.com/books/v1/volumes';

@Injectable()
export class BookService {
  constructor(private readonly prisma: PrismaService) {}

  private getApiKey(): string {
    return process.env.GOOGLE_BOOKS_API_KEY || '';
  }

  private safeDate(dateStr?: string | null): Date | null {
    if (!dateStr) return null;
    const parsed = new Date(dateStr);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  private stripHtml(text?: string | null): string | null {
    if (!text) return null;
    return (
      text
        .replace(/<[^>]*>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&quot;/gi, '"')
        .replace(/&#39;/gi, "'")
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/\s+/g, ' ')
        .trim() || null
    );
  }

  async ensureBookExists(googleBooksId: string) {
    let book = await this.prisma.media.findFirst({
      where: {
        type: 'BOOK',
        bookDetails: { googleBooksId },
      },
      include: { bookDetails: true },
    });

    if (book) return book;

    try {
      const response = await axios.get(`${GOOGLE_BOOKS_URL}/${googleBooksId}`, {
        params: { key: this.getApiKey() },
      });

      const googleBook = response.data;
      const info = googleBook.volumeInfo || {};

      book = await this.prisma.media.create({
        data: {
          type: 'BOOK',
          title: info.title,
          description: this.stripHtml(info.description),
          posterPath: info.imageLinks?.thumbnail || null,
          releaseDate: this.safeDate(info.publishedDate),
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
    } catch (error: any) {
      if (error.response?.status === 429) {
        throw new BadRequestException(
          'Limite de requisições da Google Books API atingido. Tente novamente em alguns minutos.',
        );
      }

      throw new BadRequestException(
        'Erro ao buscar detalhes do livro na Google Books API',
      );
    }
  }

  async getBookDetails(googleBooksId: string) {
    const book = await this.ensureBookExists(googleBooksId);

    const [reviews, aggregation] = await Promise.all([
      this.prisma.review.findMany({
        where: { mediaId: book.id },
        include: {
          user: {
            select: { id: true, name: true, avatar: true },
          },
          likes: {
            select: { userId: true },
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

  async searchBooks({
    search,
    page = 1,
  }: {
    search?: string;
    page?: number;
  }) {
    if (!search || !search.trim()) {
      throw new BadRequestException('Informe um termo de busca para livros');
    }

    try {
      const startIndex = Math.max(0, (page - 1) * 20);
      const response = await axios.get(GOOGLE_BOOKS_URL, {
        params: {
          q: search,
          startIndex,
          maxResults: 20,
          printType: 'books',
          key: this.getApiKey(),
        },
      });

      const items = response.data.items || [];

      return items.map((item: any) => {
        const volumeInfo = item.volumeInfo || {};

        return {
          id: item.id,
          googleBooksId: item.id,
          title: volumeInfo.title || 'Livro sem título',
          description: this.stripHtml(volumeInfo.description),
          authors: volumeInfo.authors || [],
          publisher: volumeInfo.publisher || null,
          pageCount: volumeInfo.pageCount || null,
          publishedDate: volumeInfo.publishedDate || null,
          thumbnail: volumeInfo.imageLinks?.thumbnail || null,
          cover: volumeInfo.imageLinks?.thumbnail || null,
          isbn: volumeInfo.industryIdentifiers?.[0]?.identifier || null,
        };
      });
    } catch (error: any) {
      if (error.response?.status === 429) {
        throw new BadRequestException(
          'Limite de requisições da Google Books API atingido. Tente novamente em alguns minutos.',
        );
      }

      throw new BadRequestException('Erro ao buscar livros na Google Books API');
    }
  }
}

