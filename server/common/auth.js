import crypto from "crypto";
import mongoose from "mongoose";
import "dotenv/config";
import User from "../models/user.model.js";
import Order from "../models/order.model.js";
import Cart from "../models/cart.model.js";
import Comment from "../models/comment.modal.js";

if (process.env.NODE_ENV === "production" && (!process.env.AUTH_SECRET || process.env.AUTH_SECRET.trim().length < 32)) {
  throw new Error("AUTH_SECRET must be configured in production with at least 32 characters.");
}

if (!process.env.AUTH_SECRET) {
  console.warn("AUTH_SECRET is not set. A temporary development secret is being used; sessions will reset after restart.");
}
const SECRET = process.env.AUTH_SECRET || crypto.randomBytes(32).toString("hex");
const LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;

const hmac = (data) => crypto.createHmac("sha256", SECRET).update(data).digest("base64url");

export const signToken = (userId) => {
  const body = Buffer.from(JSON.stringify({ id: String(userId), exp: Date.now() + LIFETIME_MS })).toString("base64url");
  return `${body}.${hmac(body)}`;
};

const readToken = (token) => {
  try {
    const [body, signature] = String(token).split(".");
    if (!body || !signature) return null;
    const expected = Buffer.from(hmac(body));
    const actual = Buffer.from(signature);
    if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) return null;
    const data = JSON.parse(Buffer.from(body, "base64url").toString());
    return data && typeof data.id === "string" && Number(data.exp) > Date.now() ? data : null;
  } catch {
    return null;
  }
};

// Wraps async middleware so a failed query returns 500 instead of hanging the request.
const safe = (fn) => async (req, res, next) => {
  try {
    await fn(req, res, next);
  } catch (err) {
    console.error(err);
    if (!res.headersSent) res.status(500).json({ msg: "Internal server error" });
  }
};

const deny = (res) => res.status(403).json({ msg: "Not allowed" });
const isId = (id) => mongoose.isValidObjectId(id);

export const requireAuth = safe(async (req, res, next) => {
  const header = req.headers.authorization || "";
  const data = header.startsWith("Bearer ") ? readToken(header.slice(7)) : null;
  const user = data && (await User.findById(data.id, { admin: 1 }));
  if (!user) return res.status(401).json({ msg: "Please sign in" });
  req.auth = { id: String(user._id), admin: user.admin === true };
  next();
});

export const requireAdmin = [
  requireAuth,
  (req, res, next) => (req.auth.admin ? next() : deny(res)),
];

export const requireSelfOrAdmin = [
  requireAuth,
  (req, res, next) => (req.auth.admin || req.params.id === req.auth.id ? next() : deny(res)),
];

// For ?idUser=... lookups.
export const requireOwnQuery = [
  requireAuth,
  (req, res, next) => (req.auth.admin || req.query.idUser === req.auth.id ? next() : deny(res)),
];

export const prepareSignup = safe(async (req, res, next) => {
  const { username, password, numberPhone, email } = req.body;
  if (typeof username !== "string" || typeof password !== "string" || !username.trim() || !password) {
    return res.status(400).json({ msg: "Username and password are required" });
  }
  if (await User.exists({ username: username.trim() })) {
    return res.status(409).json({ msg: "Username already exists" });
  }
  req.body = { username: username.trim(), password, numberPhone, email };
  next();
});

// Only profile fields can be changed. This blocks setting admin or password.
export const limitProfileFields = (req, res, next) => {
  const allowed = ["email", "numberPhone", "birthDay", "sex", "img"];
  req.body = Object.fromEntries(Object.entries(req.body || {}).filter(([key]) => allowed.includes(key)));
  next();
};

// The storefront still adjusts stock through PUT /products/:id, so customers may change quantity only.
export const limitStockUpdate = (req, res, next) => {
  if (req.auth.admin) return next();
  const quantity = Number(req.body.quantity);
  if (!Number.isInteger(quantity) || quantity < 0) return deny(res);
  req.body = { quantity: String(quantity) };
  next();
};

export const requireOrderOwner = [
  requireAuth,
  safe(async (req, res, next) => {
    if (req.auth.admin) return next();
    const order = isId(req.params.id) && (await Order.findById(req.params.id, { idUser: 1 }));
    return order && order.idUser === req.auth.id ? next() : deny(res);
  }),
];

export const setOrderOwner = (req, res, next) => {
  req.body.idUser = req.auth.id;
  delete req.body.status;
  next();
};

// Signup creates the cart before the user has signed in: allow one empty cart per existing user.
export const prepareNewCart = safe(async (req, res, next) => {
  const { user } = req.body;
  if (!isId(user) || !(await User.exists({ _id: user }))) return deny(res);
  if (await Cart.exists({ user })) return deny(res);
  req.body = { user, product: [], total: "0" };
  next();
});

export const requireCartOwner = [
  requireAuth,
  safe(async (req, res, next) => {
    const cart = isId(req.params.id) && (await Cart.findById(req.params.id, { user: 1 }));
    if (!cart || (!req.auth.admin && String(cart.user) !== req.auth.id)) return deny(res);
    const { product, total } = req.body || {};
    req.body = { product, total };
    next();
  }),
];

export const setCommentAuthor = (req, res, next) => {
  req.body.user = req.auth.id;
  next();
};

export const requireCommentOwner = [
  requireAuth,
  safe(async (req, res, next) => {
    if (req.auth.admin) return next();
    const comment = isId(req.params.id) && (await Comment.findById(req.params.id, { user: 1 }));
    return comment && String(comment.user) === req.auth.id ? next() : deny(res);
  }),
];
