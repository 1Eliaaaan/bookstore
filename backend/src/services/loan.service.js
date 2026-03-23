const Loan = require('../models/Loan');
const Book = require('../models/Book');
const logger = require('../config/logger');

class LoanService {
    
  async reserveBook(bookId, userId, type = 'reservation') {
    logger.info(`User ${userId} attempting to ${type} book ${bookId}`);

    const book = await Book.findById(bookId);
    if (!book) {
      throw { status: 404, message: 'Book not found' };
    }

    if (book.status !== 'available') {
      logger.warn(`Book ${bookId} is not available for ${type}`);
      throw { status: 400, message: 'Book is not available' };
    }

    const existingLoan = await Loan.findOne({
      book: bookId,
      user: userId,
      status: 'active',
    });

    if (existingLoan) {
      throw { status: 400, message: 'You already have an active loan/reservation for this book' };
    }

    const loan = await Loan.create({
      book: bookId,
      user: userId,
      type,
      status: 'active',
      loanDate: new Date(),
    });

    book.status = 'reserved';
    await book.save();

    const populatedLoan = await Loan.findById(loan._id)
      .populate('book', 'title author year status')
      .populate('user', 'username');

    logger.info(`Book ${bookId} ${type} created successfully: loan ${loan._id}`);
    return populatedLoan;
  }

  async returnBook(loanId, userId) {
    logger.info(`User ${userId} returning loan ${loanId}`);

    const loan = await Loan.findById(loanId).populate('book');
    if (!loan) {
      throw { status: 404, message: 'Loan not found' };
    }

    if (loan.user.toString() !== userId.toString()) {
      throw { status: 403, message: 'You can only return your own loans' };
    }

    if (loan.status !== 'active') {
      throw { status: 400, message: 'This loan is not active' };
    }

    loan.status = 'returned';
    loan.returnDate = new Date();
    await loan.save();


    await Book.findByIdAndUpdate(loan.book._id, { status: 'available' });

    const updatedLoan = await Loan.findById(loanId)
      .populate('book', 'title author year status')
      .populate('user', 'username');

    logger.info(`Loan ${loanId} returned successfully, book ${loan.book._id} is now available`);
    return updatedLoan;
  }


  async listByUser(userId, query = {}) {
    const { status, page = 1, limit = 10 } = query;
    const filter = { user: userId };
    if (status) filter.status = status;

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);

    const [loans, total] = await Promise.all([
      Loan.find(filter)
        .populate('book', 'title author year status')
        .populate('user', 'username')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit, 10)),
      Loan.countDocuments(filter),
    ]);

    logger.debug(`Listed loans for user ${userId}: total=${total}`);

    return {
      loans,
      pagination: {
        total,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        totalPages: Math.ceil(total / parseInt(limit, 10)),
      },
    };
  }

  async listAll(query = {}) {
    const { status, page = 1, limit = 10 } = query;
    const filter = {};
    if (status) filter.status = status;

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);

    const [loans, total] = await Promise.all([
      Loan.find(filter)
        .populate('book', 'title author year status')
        .populate('user', 'username')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit, 10)),
      Loan.countDocuments(filter),
    ]);

    return {
      loans,
      pagination: {
        total,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        totalPages: Math.ceil(total / parseInt(limit, 10)),
      },
    };
  }
}

module.exports = new LoanService();
