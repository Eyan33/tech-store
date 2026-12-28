import express from "express";
import * as comment from "../controllers/comment.controller.js";
import { requireAuth, requireCommentOwner, setCommentAuthor } from "../common/auth.js";

const router = express.Router();

router
  .route("/")
  .post(requireAuth, setCommentAuthor, comment.create)
  .get(comment.getAll)

router
  .route('/:id')
  .delete(requireCommentOwner, comment.deleteOne)

export default router;
