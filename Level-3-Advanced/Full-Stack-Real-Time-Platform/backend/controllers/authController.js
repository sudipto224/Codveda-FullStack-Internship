const jwt = require("jsonwebtoken");
const config = require("../config");
const { User } = require("../models");

const generateTokens = (user) => {
  const payload = { id: user.id, email: user.email, role: user.role };
  const accessToken = jwt.sign(payload, config.jwt.accessSecret, {
    expiresIn: config.jwt.accessExpiresIn,
  });
  const refreshToken = jwt.sign(payload, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshExpiresIn,
  });
  return { accessToken, refreshToken };
};

const setAuthCookies = (res, accessToken, refreshToken) => {
  const cookieOptions = {
    httpOnly: config.cookie.httpOnly,
    secure: config.cookie.secure,
    sameSite: config.cookie.sameSite,
    path: config.cookie.path,
  };

  res.cookie("access_token", accessToken, {
    ...cookieOptions,
    maxAge: config.cookie.maxAge,
  });
  res.cookie("refresh_token", refreshToken, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

const clearAuthCookies = (res) => {
  res.clearCookie("access_token", { path: config.cookie.path });
  res.clearCookie("refresh_token", { path: config.cookie.path });
};

exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: "user",
      isActive: true,
    });

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    throw err;
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const bcrypt = require("bcryptjs");
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Account is deactivated",
      });
    }

    const { accessToken, refreshToken } = generateTokens(user);
    setAuthCookies(res, accessToken, refreshToken);

    return res.json({
      success: true,
      message: "Login successful",
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    throw err;
  }
};

exports.logout = (req, res) => {
  clearAuthCookies(res);
  return res.json({ success: true, message: "Logged out successfully" });
};

exports.refresh = async (req, res) => {
  try {
    const token = req.cookies && req.cookies.refresh_token;
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Refresh token missing. Please log in again.",
        code: "REFRESH_TOKEN_MISSING",
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, config.jwt.refreshSecret);
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: "Refresh token invalid or expired. Please log in again.",
        code: "REFRESH_TOKEN_INVALID",
      });
    }

    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ["password"] },
    });
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "User not found or deactivated. Please log in again.",
        code: "REFRESH_TOKEN_INVALID",
      });
    }

    const accessToken = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      config.jwt.accessSecret,
      { expiresIn: config.jwt.accessExpiresIn }
    );

    const cookieOptions = {
      httpOnly: config.cookie.httpOnly,
      secure: config.cookie.secure,
      sameSite: config.cookie.sameSite,
      path: config.cookie.path,
    };

    res.cookie("access_token", accessToken, {
      ...cookieOptions,
      maxAge: config.cookie.maxAge,
    });

    return res.json({
      success: true,
      message: "Access token refreshed",
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    throw err;
  }
};

exports.me = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ["password"] },
    });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    return res.json({ success: true, user });
  } catch (err) {
    throw err;
  }
};
