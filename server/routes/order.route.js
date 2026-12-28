import express from "express";
import * as order from "../controllers/order.controller.js";
import { requireAuth, requireAdmin, requireOwnQuery, requireOrderOwner, setOrderOwner } from "../common/auth.js";

const router = express.Router();

router
  .route("/")
  .post(requireAuth, setOrderOwner, order.create)
  .get(requireAdmin, order.getAll)
router
  .route("/searchCart")
  .get(requireOwnQuery, order.searchCart)

router
  .route("/filtersStatus")
  .get(requireAdmin, order.filtersStatus)
router
  .route('/:id')
  .put(requireAdmin, order.updateOne)
  .delete(requireAdmin, order.deleteOne)
  .get(requireOrderOwner, order.getOne)

export default router;
