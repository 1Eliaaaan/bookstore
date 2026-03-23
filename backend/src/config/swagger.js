const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Bookstore Management API',
      version: '1.0.0',
      description: 'REST API for managing books, users, and loans in an online bookstore system.',
      contact: {
        name: 'API Support',
      },
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        Book: {
          type: 'object',
          required: ['title', 'author', 'year'],
          properties: {
            _id: { type: 'string', description: 'Auto-generated ID' },
            title: { type: 'string', description: 'Book title' },
            author: { type: 'string', description: 'Book author' },
            year: { type: 'integer', description: 'Publication year' },
            status: {
              type: 'string',
              enum: ['available', 'reserved'],
              description: 'Book availability status',
            },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        Loan: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            book: { $ref: '#/components/schemas/Book' },
            user: { type: 'string' },
            type: { type: 'string', enum: ['loan', 'reservation'] },
            status: { type: 'string', enum: ['active', 'returned', 'cancelled'] },
            loanDate: { type: 'string', format: 'date-time' },
            returnDate: { type: 'string', format: 'date-time' },
          },
        },
        User: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            username: { type: 'string' },
            role: { type: 'string', enum: ['user', 'admin'] },
          },
        },
        AuthResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            token: { type: 'string' },
            user: { $ref: '#/components/schemas/User' },
          },
        },
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string' },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
