const express = require('express');
const router = express.Router();
const loanController = require('../controllers/loan.controller');
const { authenticate } = require('../middlewares/auth.middleware');

/**
 * @swagger
 * /api/loans/reserve/{bookId}:
 *   post:
 *     summary: Reserve or loan a book
 *     tags: [Loans]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bookId
 *         required: true
 *         schema:
 *           type: string
 *         description: Book ID to reserve
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               type:
 *                 type: string
 *                 enum: [loan, reservation]
 *                 default: reservation
 *                 description: Type of transaction
 *     responses:
 *       201:
 *         description: Book reserved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Loan'
 *       400:
 *         description: Book not available
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Book not found
 */
router.post('/reserve/:bookId', authenticate, loanController.reserve);

/**
 * @swagger
 * /api/loans/return/{loanId}:
 *   post:
 *     summary: Return a borrowed/reserved book
 *     tags: [Loans]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: loanId
 *         required: true
 *         schema:
 *           type: string
 *         description: Loan ID
 *     responses:
 *       200:
 *         description: Book returned successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Loan'
 *       400:
 *         description: Loan is not active
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Cannot return another user's loan
 *       404:
 *         description: Loan not found
 */
router.post('/return/:loanId', authenticate, loanController.return);

/**
 * @swagger
 * /api/loans:
 *   get:
 *     summary: List current user's loans
 *     tags: [Loans]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, returned, cancelled]
 *         description: Filter by loan status
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: List of loans
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Loan'
 *                 pagination:
 *                   type: object
 *       401:
 *         description: Unauthorized
 */
router.get('/', authenticate, loanController.listMyLoans);

/**
 * @swagger
 * /api/loans/all:
 *   get:
 *     summary: List all loans (admin view)
 *     tags: [Loans]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, returned, cancelled]
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: List of all loans
 *       401:
 *         description: Unauthorized
 */
router.get('/all', authenticate, loanController.listAll);

module.exports = router;
