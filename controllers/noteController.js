const noteService = require('../services/noteService');

/**
 * POST /api/notes
 * Creates a new note for the authenticated user.
 */
const createNote = async (req, res, next) => {
  try {
    const { title, content } = req.body;
    const note = await noteService.createNote({
      title,
      content,
      ownerId: req.user.id,
    });

    return res.status(201).json(note);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/notes
 * Retrieves all notes owned by the authenticated user.
 */
const getAllNotes = async (req, res, next) => {
  try {
    const notes = await noteService.getUserNotes(req.user.id);
    return res.status(200).json(notes);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/notes/:id
 * Retrieves a single note owned by the authenticated user.
 */
const getSingleNote = async (req, res, next) => {
  try {
    const note = await noteService.getNoteById(req.params.id, req.user.id);
    return res.status(200).json(note);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/notes/:id
 * Updates an existing note owned by the authenticated user.
 */
const updateNote = async (req, res, next) => {
  try {
    const { title, content } = req.body;
    const updatedNote = await noteService.updateNote(req.params.id, req.user.id, {
      title,
      content,
    });

    return res.status(200).json(updatedNote);
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/notes/:id
 * Deletes an existing note owned by the authenticated user.
 */
const deleteNote = async (req, res, next) => {
  try {
    await noteService.deleteNote(req.params.id, req.user.id);
    return res.status(200).json({
      success: true,
      message: 'Note deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createNote,
  getAllNotes,
  getSingleNote,
  updateNote,
  deleteNote,
};
