import express from "express";
import * as category from "../controllers/category.controller.js";
import { requireAdmin } from "../common/auth.js";

const router = express.Router();

router
  .route("/")
  .post(requireAdmin, category.create)
  .get(category.getAll);
 
router
  .route('/:id')
  .put(requireAdmin, category.updateOne)
  .delete(requireAdmin, category.deleteOne);
export default router;
