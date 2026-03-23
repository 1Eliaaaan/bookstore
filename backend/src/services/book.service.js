const Book = require('../models/Book');
const logger = require('../config/logger');

class BookService {

  async create(bookData) {
    logger.info(`Creating book: "${bookData.title}" by ${bookData.author}`);
    const book = await Book.create(bookData);
    logger.info(`Book created successfully with ID: ${book._id}`);
    return book;
  }

  /**
   * List books with pagination, filtering, and sorting
   * @param {Object} query - { page, limit, title, author, status, year, sortBy, order }
   */
  async list(query) {
    const {
      page = 1,
      limit = 10,
      title,
      author,
      status,
      year,
      search,
      sortBy = 'createdAt',
      order = 'desc',
    } = query;

    const filter = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
      ];
    }

    if (title) filter.title = { $regex: title, $options: 'i' };
    if (author) filter.author = { $regex: author, $options: 'i' };
    if (status) filter.status = status;
    if (year) filter.year = parseInt(year, 10);

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const sortOrder = order === 'asc' ? 1 : -1;

    const [books, total] = await Promise.all([
      Book.find(filter)
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(parseInt(limit, 10)),
      Book.countDocuments(filter),
    ]);

    logger.debug(`Listed books: page=${page}, total=${total}, returned=${books.length}`);

    return {
      books,
      pagination: {
        total,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        totalPages: Math.ceil(total / parseInt(limit, 10)),
      },
    };
  }

  async getById(id) {
    const book = await Book.findById(id);
    if (!book) {
      logger.warn(`Book not found: ${id}`);
      throw { status: 404, message: 'Book not found' };
    }
    return book;
  }

  async update(id, updateData) {
    logger.info(`Updating book: ${id}`);
    const book = await Book.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });
    if (!book) {
      logger.warn(`Book not found for update: ${id}`);
      throw { status: 404, message: 'Book not found' };
    }
    logger.info(`Book updated successfully: ${id}`);
    return book;
  }

  async delete(id) {
    logger.info(`Deleting book: ${id}`);
    const book = await Book.findByIdAndDelete(id);
    if (!book) {
      logger.warn(`Book not found for deletion: ${id}`);
      throw { status: 404, message: 'Book not found' };
    }
    logger.info(`Book deleted successfully: ${id}`);
    return book;
  }
}

module.exports = new BookService();
