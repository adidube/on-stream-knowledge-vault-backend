const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'jwt_secret_fallback_key';

// Helper to generate JWT Token
const generateToken = (id, email) => {
  return jwt.sign({ id, email }, JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/signup
// @access  Public
const registerUser = async (req, res, next) => {
  const { name, email, password } = req.body;

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      res.status(400);
      return next(new Error('User already exists'));
    }

    const user = await User.create({
      name,
      email,
      password,
      currentStreak: 1,
      lastActiveDate: new Date(),
    });

    if (user) {
      res.status(201).json({
        token: generateToken(user._id, user.email),
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          currentStreak: user.currentStreak,
        },
      });
    } else {
      res.status(400);
      return next(new Error('Invalid user data'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const authUser = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email }).select('+password');

    if (user && (await user.matchPassword(password))) {
      // Calculate Streaks
      const now = new Date();
      const lastActive = user.lastActiveDate;
      let newStreak = user.currentStreak;

      if (lastActive) {
        const diffTime = Math.abs(now.getTime() - lastActive.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
          // Active yesterday, increment streak
          newStreak += 1;
        } else if (diffDays > 1) {
          // Missed a day, reset streak to 1
          newStreak = 1;
        }
        // If diffDays === 0 (active today already), keep the same streak
      } else {
        newStreak = 1;
      }

      user.currentStreak = newStreak;
      user.lastActiveDate = now;
      await user.save();

      res.json({
        token: generateToken(user._id, user.email),
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          currentStreak: user.currentStreak,
        },
      });
    } else {
      res.status(401);
      return next(new Error('Invalid email or password'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Forgot Password Request
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res, next) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      res.status(404);
      return next(new Error('User not found'));
    }

    // Since we don't have an email server configured, we will mock a reset code
    res.json({
      message: 'Password reset instructions sent. Please check your inbox.',
      resetToken: generateToken(user._id, user.email), // pass temporary reset token back to client for demo purposes
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset Password
// @route   POST /api/auth/reset-password/:token
// @access  Public
const resetPassword = async (req, res, next) => {
  const { token } = req.params;
  const { password } = req.body;

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      res.status(404);
      return next(new Error('User not found'));
    }

    user.password = password;
    await user.save();

    res.json({ message: 'Password reset successful' });
  } catch (error) {
    res.status(400);
    next(new Error('Password reset token is invalid or has expired'));
  }
};

module.exports = {
  registerUser,
  authUser,
  forgotPassword,
  resetPassword,
};
