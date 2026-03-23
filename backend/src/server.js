const app = require('./app');
const connectDB = require('./config/database');
const logger = require('./config/logger');
const { PORT } = require('./config/env');
const User = require('./models/User');

const startServer = async () => {
  try {

    await connectDB();

    const adminExists = await User.findOne({ username: 'admin' });
    if (!adminExists) {
      await User.create({ username: 'admin', password: 'admin123', role: 'admin' });
      logger.info('📚 Seeded default admin user (admin / admin123)');
    }

    app.listen(PORT, () => {
      logger.info(`🚀 Server is running on http://localhost:${PORT}`);
      logger.info(`📚 API Docs available at http://localhost:${PORT}/api-docs`);
    });
  } catch (error) {
    logger.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
