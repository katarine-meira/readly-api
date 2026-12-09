import { Controller, Get, Param, Query } from '@nestjs/common';
import { BookService } from './book.service';

@Controller('books')
export class BookController {
  constructor(private readonly bookService: BookService) {}

  @Get()
  async getBooks(
    @Query('search') search?: string,
    @Query('page') page?: string,
  ) {
    return this.bookService.searchBooks({
      search,
      page: page ? Number(page) : 1,
    });
  }

  @Get(':googleBooksId')
  async getBookDetails(@Param('googleBooksId') googleBooksId: string) {
    return this.bookService.getBookDetails(googleBooksId);
  }
}

