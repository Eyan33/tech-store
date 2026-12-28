import express from "express";
import * as contact from "../controllers/contact.controller.js";
import { requireAdmin } from "../common/auth.js";

const router = express.Router();

router
  .route("/")
  .post(contact.create)
  .get(requireAdmin, contact.getAll);

export default router;
