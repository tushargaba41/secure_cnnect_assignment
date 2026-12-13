const mongoose = require('mongoose');
const Note = require('../models/Note');
const AppError = require('../utils/AppError');
const appEvents = require('../events/appEvents');

/**
 * Creates a new personal note owned by the authenticated user.
 */
const createNote = async ({ title, content, ownerId }) => {
  if (!title || !content) {
    throw new AppError('Title and content are required', 400);
  }

  const note = await Note.create({
    title: title.trim(),
    content: content.trim(),
    owner: ownerId,
  });

  // Emit custom EventEmitter event
  appEvents.emit('noteCreated', {
    noteId: note._id.toString(),
    title: note.title,
    ownerId: ownerId.toString(),
  });

  return note;
};

/**
 * Retrieves all notes belonging exclusively to the logged-in user.
 */
const getUserNotes = async (ownerId) => {
  return Note.find({ owner: ownerId }).sort({ createdAt: -1 });
};

/**
 * Retrieves a single note by ID if and only if it belongs to the logged-in user.
 */
const getNoteById = async (noteId, ownerId) => {
  if (!mongoose.Types.ObjectId.isValid(noteId)) {
    throw new AppError('Invalid note ID format', 400);
  }

  const note = await Note.findById(noteId);
  if (!note) {
    throw new AppError('Note not found', 404);
  }

  // Ownership check: prevent accessing another user's note
  if (note.owner.toString() !== ownerId.toString()) {
    throw new AppError('Forbidden: you do not have permission to access this note', 403);
  }

  return note;
};

/**
 * Updates a note by ID if and only if it belongs to the logged-in user.
 */
const updateNote = async (noteId, ownerId, { title, content }) => {
  if (!mongoose.Types.ObjectId.isValid(noteId)) {
    throw new AppError('Invalid note ID format', 400);
  }

  if (!title && !content) {
    throw new AppError('Provide at least title or content to update', 400);
  }

  const note = await Note.findById(noteId);
  if (!note) {
    throw new AppError('Note not found', 404);
  }

  // Ownership check: prevent modifying another user's note
  if (note.owner.toString() !== ownerId.toString()) {
    throw new AppError('Forbidden: you do not have permission to modify this note', 403);
  }

  if (title !== undefined) note.title = title.trim();
  if (content !== undefined) note.content = content.trim();

  await note.save();
  return note;
};

/**
 * Deletes a note by ID if and only if it belongs to the logged-in user.
 */
const deleteNote = async (noteId, ownerId) => {
  if (!mongoose.Types.ObjectId.isValid(noteId)) {
    throw new AppError('Invalid note ID format', 400);
  }

  const note = await Note.findById(noteId);
  if (!note) {
    throw new AppError('Note not found', 404);
  }

  // Ownership check: prevent deleting another user's note
  if (note.owner.toString() !== ownerId.toString()) {
    throw new AppError('Forbidden: you do not have permission to delete this note', 403);
  }

  await note.deleteOne();
  return note;
};

module.exports = {
  createNote,
  getUserNotes,
  getNoteById,
  updateNote,
  deleteNote,
};
