import Comment from "../models/comment.modal.js"

export const create = async (req, res) => {
  try {
    await Comment.create(req.body).then(comment => {
      res.send(comment);
    });
  }
  catch (err) {
    res.status(500).json({ msg: "Internal server error!!!" });
  }
}

export const getAll = async (req, res) => {
  try {
    // Comments are public, so send only what is shown next to them.
    await Comment.find({}).populate("user", "username img").then(comment => {
      res.send({ comment });
    });
  }
  catch (err) {
    res.status(500).json({ msg: "Internal server error!!!" });
  }
}

export const deleteOne = async (req, res) => {
  try {
    Comment.findByIdAndDelete(req.params.id).then(comment => {
      res.send("deleted");
    })
  } catch (err) {
    res.status(500).json({ msg: "Internal server error!!!" });
  }
};
