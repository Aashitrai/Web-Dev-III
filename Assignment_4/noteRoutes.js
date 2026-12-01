const express = require("express");
const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");
const { protect } = require("../middleware/authMiddleware");
const asyncHandler = require("../utils/asyncHandler");
const appEvents = require("../events/appEvents");

const router = express.Router();
router.use(protect);

router.get("/", asyncHandler(async (req, res) => {
  const notes = await getDB().collection("notes")
    .find({ ownerId: req.user._id })
    .sort({ createdAt: -1 })
    .toArray();
  res.json(notes);
}));

router.post("/", asyncHandler(async (req, res) => {
  const { title, content } = req.body || {};
  if (!title || !content) return res.status(400).json({ message: "title and content are required" });

  const note = {
    title: String(title).trim(),
    content: String(content).trim(),
    ownerId: req.user._id,
    createdAt: new Date(),
    updatedAt: new Date()
  };
  const result = await getDB().collection("notes").insertOne(note);
  note._id = result.insertedId;

  appEvents.emit("note:created", { ownerId: req.user._id.toString(), title: note.title });
  res.status(201).json(note);
}));

router.put("/:id", asyncHandler(async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ message: "Invalid note id" });
  const { title, content } = req.body || {};
  if (!title || !content) return res.status(400).json({ message: "title and content are required" });

  const result = await getDB().collection("notes").findOneAndUpdate(
    { _id: new ObjectId(req.params.id), ownerId: req.user._id },
    { $set: { title: String(title).trim(), content: String(content).trim(), updatedAt: new Date() } },
    { returnDocument: "after" }
  );
  if (!result) return res.status(404).json({ message: "Note not found" });
  res.json(result);
}));

router.delete("/:id", asyncHandler(async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ message: "Invalid note id" });
  const result = await getDB().collection("notes").deleteOne({
    _id: new ObjectId(req.params.id),
    ownerId: req.user._id
  });
  if (!result.deletedCount) return res.status(404).json({ message: "Note not found" });
  res.json({ message: "Note deleted successfully" });
}));

module.exports = router;
