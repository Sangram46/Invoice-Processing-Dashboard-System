const jwt = require('jsonwebtoken');
const RefreshToken = require('../models/RefreshToken');

const generateAccessToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRY || '15m',
  });
};

const generateRefreshToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRY || '7d',
  });
};

const saveRefreshToken = async (userId, token) => {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  await RefreshToken.findOneAndUpdate(
    { token },
    { userId, token, expiresAt },
    { upsert: true, new: true }
  );
};

const generateTokens = async (userId) => {
  const accessToken = generateAccessToken(userId);
  const refreshToken = generateRefreshToken(userId);
  await saveRefreshToken(userId, refreshToken);

  // Also save both tokens on the user document
  const User = require('../models/User');
  await User.findByIdAndUpdate(userId, { accessToken, refreshToken });

  return { accessToken, refreshToken };
};

module.exports = { generateAccessToken, generateRefreshToken, saveRefreshToken, generateTokens };
