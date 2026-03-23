const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../config/env');
const logger = require('../config/logger');

class AuthService {

  async register(username, password) {
    logger.info(`Attempting to register user: ${username}`);

    const existingUser = await User.findOne({ username });
    if (existingUser) {
      logger.warn(`Registration failed: username "${username}" already exists`);
      throw { status: 409, message: 'Username already exists' };
    }

    const user = await User.create({ username, password });
    const token = this.generateToken(user);

    logger.info(`User registered successfully: ${username}`);
    return { user, token };
  }


  async login(username, password) {
    logger.info(`Login attempt for user: ${username}`);

    const user = await User.findOne({ username });
    if (!user) {
      logger.warn(`Login failed: user "${username}" not found`);
      throw { status: 401, message: 'Invalid credentials' };
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      logger.warn(`Login failed: invalid password for user "${username}"`);
      throw { status: 401, message: 'Invalid credentials' };
    }

    const token = this.generateToken(user);
    logger.info(`User logged in successfully: ${username}`);
    return { user, token };
  }


  generateToken(user) {
    return jwt.sign(
      { id: user._id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );
  }
}

module.exports = new AuthService();
