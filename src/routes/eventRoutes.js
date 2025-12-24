// src/routes/eventRoutes.js
const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const authenticateToken = require('../middleware/authMiddleware');

router.post('/', authenticateToken, eventController.createEvent);
router.get('/', authenticateToken, eventController.getEvents);
router.put('/:id', authenticateToken, eventController.updateEvent);
router.delete('/:id', authenticateToken, eventController.deleteEvent);
router.post('/:id/register', authenticateToken, eventController.registerForEvent);

module.exports = router;
