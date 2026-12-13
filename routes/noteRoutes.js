const express = require('express');
const router = express.Router();
const noteController = require('../controllers/noteController');
const authenticateJWT = require('../middleware/authMiddleware');

// Protect all Notes API endpoints with JWT Authentication Middleware
router.use(authenticateJWT);

// CRUD Routes for Personal Notes
router.post('/', noteController.createNote);
router.get('/', noteController.getAllNotes);
router.get('/:id', noteController.getSingleNote);
router.put('/:id', noteController.updateNote);
router.delete('/:id', noteController.deleteNote);

module.exports = router;
