const jwt = require("jsonwebtoken");
const User = require("../models/User");

function signToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET não definido no .env");
  const expiresIn = process.env.JWT_EXPIRES_IN || "7d";
  return jwt.sign({ role: user.role }, secret, { subject: String(user._id), expiresIn });
}

async function injectUser(req, res, next) {
  try {
    const token = req.cookies?.token;
    if (!token) {
      res.locals.user = null;
      return next();
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.sub).lean();
    if (!user || !user.active) {
      res.clearCookie("token");
      res.locals.user = null;
      return next();
    }
    req.user = user;
    res.locals.user = user;
    return next();
  } catch (e) {
    res.clearCookie("token");
    res.locals.user = null;
    return next();
  }
}

function requireAuth(req, res, next) {
  if (!req.user) return res.redirect("/login");
  next();
}

module.exports = { signToken, injectUser, requireAuth };
