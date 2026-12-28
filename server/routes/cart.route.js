import express from "express";
import * as cart from "../controllers/cart.controller.js";
import { requireAdmin, requireOwnQuery, requireCartOwner, prepareNewCart } from "../common/auth.js";

const router = express.Router();

router
  .route("/")
  .post(prepareNewCart, cart.create)
  .get(requireAdmin, cart.getAll);
  
router
  .route("/searchIdUser")
  .get(requireOwnQuery, cart.searchIdUser)
 
router
  .route("/:id")
  .put(requireCartOwner, cart.updateOne)
  .delete(requireCartOwner, cart.deleteOne)
  .get(requireCartOwner, cart.getOne)

export default router;
