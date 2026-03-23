const bookService = require('../services/book.service');

class BookController {
  async create(req, res, next) {
    try {
      const book = await bookService.create(req.body);
      res.status(201).json({
        success: true,
        message: 'Book created successfully',
        data: book,
      });
    } catch (error) {
      next(error);
    }
  }

  async list(req, res, next) {
    try {
      const result = await bookService.list(req.query);
      res.status(200).json({
        success: true,
        data: result.books,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const book = await bookService.getById(req.params.id);
      res.status(200).json({
        success: true,
        data: book,
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const book = await bookService.update(req.params.id, req.body);
      res.status(200).json({
        success: true,
        message: 'Book updated successfully',
        data: book,
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      await bookService.delete(req.params.id);
      res.status(200).json({
        success: true,
        message: 'Book deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new BookController();
