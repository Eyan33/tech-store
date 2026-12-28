import express from "express";
import * as user from "../controllers/user.controller.js";
import { requireAdmin, requireSelfOrAdmin, prepareSignup, limitProfileFields } from "../common/auth.js";

const router = express.Router();

router
  .route("/")
  .post(prepareSignup, user.create)
  .get(requireAdmin, user.getAll);
router 
  .route("/checkSignup")
  .get(user.signUp)
router 
  .route("/checkSignin")
  .post(user.signIn)
router
  .route("/firebase")
  .post(user.firebaseSignIn)
router
  .route('/:id')
  .get(requireSelfOrAdmin, user.getOne)
  .put(requireSelfOrAdmin, limitProfileFields, user.updateOne)

export default router;
