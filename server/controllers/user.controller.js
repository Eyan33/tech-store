import User from "../models/user.model.js"
import Cart from "../models/cart.model.js";
import crypto from "crypto";
import bcrypt, { hash } from "bcrypt";
import { signToken } from "../common/auth.js";

export const create = async (req, res) => {
  try {
    const salt = await bcrypt.genSalt(10);
    const hashed = await hash(req.body.password, salt);
    await User.create({ ...req.body, password: hashed }).then(user => {
      res.send(user._id);
    });
  }
  catch (err) {
    res.status(500).json({ msg: "Internal server error!!!" });
  }
}
export const updateOne = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.params.id, req.body).then(user => {
      res.send("updated");
    })

  } catch (err) {
    res.status(500).json({ msg: "Internal server error!!!" });
  }
};
export const getAll = async (req, res) => {
  try {
    await User.find({admin: 'false'}, {password: 0}).then(user => {
      setTimeout(() => {
        res.send({ user });
      }, 300);
    });
  }
  catch (err) {
    res.status(500).json({ msg: "Internal server error!!!" });
  }
}

export const getOne = async (req, res) => {
  try {
    const user = await User.findById(req.params.id, {password: 0});
    res.send(user);
  }
  catch (err) {
    res.status(500).json({ msg: "Internal server error!!!" });
  }
};

// Only says whether the username is taken. Never returns the user record.
export const signUp = async (req, res) => {
  try {
    const taken = await User.exists({ username: String(req.query.username) });
    if (!taken) {
      res.status(404).json(false);
    }
    else {
      res.json(true);
    }
  }
  catch (err) {
    res.status(500).json({ msg: "Internal server error!!!" });
  }
};

export const signIn = async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username: String(username) });
    if (!user) {
      return res.status(404).json("notUsername");
    }
    const checkPassword = await bcrypt.compare(String(password), user.password);
    if (!checkPassword) {
      return res.status(404).json("notPassword");
    }
    const result = user.toObject();
    delete result.password;
    res.send({ ...result, token: signToken(user._id) });
  }
  catch (err) {
    console.log(err);
    res.status(500).json({ msg: "Internal server error!!!" });
  }
};

/**
 * Exchange a Firebase ID token for the store's own API token.
 * Firebase verifies the identity; MongoDB remains the source of account roles.
 */
export const firebaseSignIn = async (req, res) => {
  try {
    const idToken = req.body?.idToken;
    const apiKey = process.env.FIREBASE_WEB_API_KEY;
    if (!apiKey) {
      return res.status(503).json({ msg: "Social sign-in is not configured on the server." });
    }
    if (typeof idToken !== "string" || !idToken) {
      return res.status(400).json({ msg: "A Firebase ID token is required." });
    }

    const firebaseResponse = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      }
    );
    const firebaseData = await firebaseResponse.json();
    const firebaseUser = firebaseData?.users?.[0];

    if (!firebaseResponse.ok || !firebaseUser?.localId) {
      return res.status(401).json({ msg: "Firebase sign-in could not be verified." });
    }

    const email = String(firebaseUser.email || "").trim().toLowerCase();
    if (!email || firebaseUser.emailVerified !== true) {
      return res.status(403).json({ msg: "A verified email address is required for social sign-in." });
    }

    let user = await User.findOne({
      $or: [{ firebaseUid: firebaseUser.localId }, { email }],
    });

    if (user?.firebaseUid && user.firebaseUid !== firebaseUser.localId) {
      return res.status(409).json({ msg: "This store account is already linked to another social identity." });
    }

    if (!user) {
      const username = `firebase_${firebaseUser.localId}`;
      const password = await bcrypt.hash(crypto.randomBytes(32).toString("hex"), 10);
      user = await User.create({
        username,
        email,
        password,
        firebaseUid: firebaseUser.localId,
        img: firebaseUser.photoUrl || "",
        admin: false,
      });
    } else {
      user.firebaseUid = firebaseUser.localId;
      if (!user.email) user.email = email;
      if (!user.img && firebaseUser.photoUrl) user.img = firebaseUser.photoUrl;
      await user.save();
    }

    await Cart.findOneAndUpdate(
      { user: user._id },
      { $setOnInsert: { user: user._id, product: [], total: "0" } },
      { upsert: true, new: true }
    );

    const result = user.toObject();
    delete result.password;
    return res.json({ ...result, token: signToken(user._id) });
  } catch (err) {
    console.error("Firebase sign-in failed:", err.message);
    return res.status(500).json({ msg: "Unable to complete social sign-in." });
  }
};
