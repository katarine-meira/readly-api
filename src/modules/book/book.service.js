import axios from "axios";
import prisma from "../../config/database.js";
import { createBook, findBookByGoogleBooksId } from "./book.repository.js";
import { findReviewByMediaId } from "../review/review.repository.js";

const GOOGLE_BOOKS_URL = "https://www.googleapis.com/books/v1/volumes";
const GOOGLE_BOOKS_API_KEY = process.env.GOOGLE_BOOKS_API_KEY;

const ensureBookExists = async (googleBooksId) => {
  let book = await findBookByGoogleBooksId(googleBooksId);

  if (book) return book;

  try {
    const response = await axios.get(`${GOOGLE_BOOKS_URL}/${googleBooksId}`, {
      params: {
        key: GOOGLE_BOOKS_API_KEY,
      },
    });

    const googleBook = response.data;
    const info = googleBook.volumeInfo;

    book = await createBook({
      googleBooksId: googleBook.id,
      title: info.title,
      description: info.description || null,
      cover: info.imageLinks?.thumbnail || null,
      publishedDate: info.publishedDate || null,
      authors: info.authors || [],
      publisher: info.publisher || null,
      pageCount: info.pageCount || null,
      isbn: info.industryIdentifiers?.[0]?.identifier || null,
    });

    return book;
  } catch (error) {
    if (error.response?.status === 429) {
      throw new Error(
        "Limite de requisições da Google Books API atingido. Tente novamente em alguns minutos."
      );
    }

    throw new Error("Erro ao buscar detalhes do livro na Google Books API");
  }
};

const getBookDetailsService = async (googleBooksId) => {
  const book = await ensureBookExists(googleBooksId);

  const reviews = await findReviewByMediaId(book.id);

  const aggregation = await prisma.review.aggregate({
    where: {
      mediaId: book.id,
    },
    _avg: {
      rating: true,
    },
    _count: true,
  });

  return {
    book,
    reviews,
    averageRating: aggregation._avg.rating || 0,
    totalReviews: aggregation._count,
  };
};

const searchBooksService = async ({ search, page = 1 }) => {
 const response = await axios.get('https://www.googleapis.com/books/v1/volumes', {
    params: {
      q: search,
      maxResults: 20,
      printType: 'books',
      key: process.env.GOOGLE_BOOKS_API_KEY,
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
};

export { ensureBookExists, getBookDetailsService, searchBooksService };