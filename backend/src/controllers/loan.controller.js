const loanService = require('../services/loan.service');

class LoanController {
  async reserve(req, res, next) {
    try {
      const { bookId } = req.params;
      const { type } = req.body;
      const loan = await loanService.reserveBook(bookId, req.user.id, type || 'reservation');
      res.status(201).json({
        success: true,
        message: 'Book reserved successfully',
        data: loan,
      });
    } catch (error) {
      next(error);
    }
  }

  async return(req, res, next) {
    try {
      const { loanId } = req.params;
      const loan = await loanService.returnBook(loanId, req.user.id);
      res.status(200).json({
        success: true,
        message: 'Book returned successfully',
        data: loan,
      });
    } catch (error) {
      next(error);
    }
  }

  async listMyLoans(req, res, next) {
    try {
      const result = await loanService.listByUser(req.user.id, req.query);
      res.status(200).json({
        success: true,
        data: result.loans,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  }

  async listAll(req, res, next) {
    try {
      const result = await loanService.listAll(req.query);
      res.status(200).json({
        success: true,
        data: result.loans,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new LoanController();
