import User from "../models/user.model.js"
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
