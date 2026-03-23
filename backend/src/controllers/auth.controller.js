const authService = require('../services/auth.service');

class AuthController {
  async register(req, res, next) {
    try {
      const { username, password } = req.body;
      const result = await authService.register(username, password);
      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        token: result.token,
        user: result.user,
      });
    } catch (error) {
      next(error);
    }
  }

  async login(req, res, next) {
    try {
      const { username, password } = req.body;
      const result = await authService.login(username, password);
      res.status(200).json({
        success: true,
        message: 'Login successful',
        token: result.token,
        user: result.user,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuthController();
