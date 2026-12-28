import express from "express";
import * as product from "../controllers/product.controller.js";
import { requireAuth, requireAdmin, limitStockUpdate } from "../common/auth.js";

const router = express.Router();

router
  .route("/")
  .post(requireAdmin, product.create)
  .get(product.getAll)

router
  .route("/filtersName")
  .get(product.filtersName)

router
  .route('/filtersProductDetail')
  .get(product.filtersProductDetail)

router
  .route('/:id')
  .put(requireAuth, limitStockUpdate, product.updateOne)
  .delete(requireAdmin, product.deleteOne)
  .get(product.getOne)



export default router;
