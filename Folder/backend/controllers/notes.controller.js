import mongoose from "mongoose";
import Notes from "../models/notes.model.js";
export const getMyNotes = async (req, res) => {
  try {
    const notes = await Notes.find({ user: req.userId })
      .select(
        "topic classLevel examType revisionMode includeDiagram includeChart createdAt",
      )
      .sort({ createdAt: -1 });
    if (!notes) return res.status(400).json({ message: "Note not found" });

    return res.status(200).json(notes);
  } catch (err) {
    return res.status(500).json({ message: "Unable to retrieve notes" });
  }
};
export const getSingleNotes = async (req, res) => {
  try {
    if(!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({message:"Invalid ID"});
    const notes = await Notes.findOne({
      _id: req.params.id,
      user: req.userId,
    });
    if (!notes) return res.status(400).json({ message: "Note not found" });
    return res.json({
      content: notes.content,
      topic: notes.topic,
      createdAt: notes.createdAt,
    });
  } catch (err) {
    return res.status(500).json({ message: "Unable to retrieve notes" });
  }
};
