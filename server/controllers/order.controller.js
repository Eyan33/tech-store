import Order from "../models/order.model.js";
import nodemailer from "nodemailer";
import "dotenv/config";

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  service: "gmail",
  auth: {
    user: process.env.EMAIL,
    pass: process.env.PASS_EMAIL_ENCODE,
  },
});

const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);

const convertMoney = (money) => {
  const amount = Number(money);
  return Number.isFinite(amount)
    ? `KSh ${amount.toLocaleString("en-KE")}`
    : "Amount unavailable";
};

const contentEmailConfirm = (information) => `
  <div style="font-family:Arial,sans-serif;color:#202938;line-height:1.6">
    <h2 style="color:#176b50">Your Tech Store order has been received</h2>
    <p>We are processing your order. Here is a summary of the details submitted:</p>
    <p><strong>Name:</strong> ${escapeHtml(information.name)}</p>
    <p><strong>Phone:</strong> ${escapeHtml(information.numberPhone)}</p>
    <p><strong>Delivery address:</strong> ${escapeHtml(information.address)}</p>
    <p><strong>Order total:</strong> ${convertMoney(information.total)}</p>
    <p>Thank you for shopping with Tech Store.</p>
  </div>
`;

export const create = async (req, res) => {
  try {
    const order = await Order.create(req.body);
    const email = req.body?.cart?.user?.email;

    // Email delivery is best-effort: a mail provider outage must not make a saved order fail.
    if (email && process.env.EMAIL && process.env.PASS_EMAIL_ENCODE) {
      try {
        await transporter.sendMail({
          from: process.env.EMAIL,
          to: email,
          subject: "[Tech Store] Order confirmation",
          html: contentEmailConfirm(order),
        });
      } catch (mailError) {
        console.error("Order saved, but confirmation email could not be sent:", mailError.message);
      }
    } else {
      console.warn("Order saved without an email notification: email details are not configured or no customer email was supplied.");
    }

    return res.status(201).json(order);
  } catch (err) {
    console.error("Could not create order:", err);
    if (!res.headersSent) {
      return res.status(500).json({ msg: "Unable to create order" });
    }
  }
};

export const getAll = async (req, res) => {
  try {
    const order = await Order.find({});
    return res.send({ order });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: "Internal server error" });
  }
};

export const searchCart = async (req, res) => {
  try {
    const order = await Order.find({ idUser: req.query.idUser }, { cart: 1, status: 1 });
    return res.send({ order });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: "Internal server error" });
  }
};

export const filtersStatus = async (req, res) => {
  try {
    const order = await Order.find({ status: req.query.status });
    return res.send({ order });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: "Internal server error" });
  }
};

export const updateOne = async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!order) return res.status(404).json({ msg: "Order not found" });
    return res.send(order);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: "Internal server error" });
  }
};

export const deleteOne = async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) return res.status(404).json({ msg: "Order not found" });
    return res.send({ msg: "Order deleted" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: "Internal server error" });
  }
};

export const getOne = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ msg: "Order not found" });
    return res.send(order);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: "Internal server error" });
  }
};
