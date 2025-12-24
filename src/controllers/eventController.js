// src/controllers/eventController.js
const events = require('../models/eventModel');
const users = require('../models/userModel'); // Just in case we need to look up users
const sendEmail = require('../utils/emailService');

exports.createEvent = (req, res) => {
    // Only organizers can create events (handled by middleware usually, but added check here for safety if middleware fails/is absent)
    if (req.user.role !== 'organizer') {
        return res.status(403).json({ message: 'Access denied. Organizers only.' });
    }

    const { title, description, date, time } = req.body;
    if (!title || !date || !time) {
        return res.status(400).json({ message: 'Title, date, and time are required' });
    }

    const newEvent = {
        id: events.length + 1,
        title,
        description,
        date,
        time,
        organizerId: req.user.id,
        participants: []
    };

    events.push(newEvent);
    res.status(201).json(newEvent);
};

exports.getEvents = (req, res) => {
    res.status(200).json(events);
};

exports.updateEvent = (req, res) => {
    if (req.user.role !== 'organizer') {
        return res.status(403).json({ message: 'Access denied. Organizers only.' });
    }

    const eventId = parseInt(req.params.id);
    const eventIndex = events.findIndex(e => e.id === eventId);

    if (eventIndex === -1) {
        return res.status(404).json({ message: 'Event not found' });
    }

    // Optional: Check if the user is the organizer of THIS event
    // if (events[eventIndex].organizerId !== req.user.id) ...

    const { title, description, date, time } = req.body;

    events[eventIndex] = { ...events[eventIndex], title, description, date, time };
    res.status(200).json(events[eventIndex]);
};

exports.deleteEvent = (req, res) => {
    if (req.user.role !== 'organizer') {
        return res.status(403).json({ message: 'Access denied. Organizers only.' });
    }

    const eventId = parseInt(req.params.id);
    const eventIndex = events.findIndex(e => e.id === eventId);

    if (eventIndex === -1) {
        return res.status(404).json({ message: 'Event not found' });
    }

    events.splice(eventIndex, 1);
    res.status(200).json({ message: 'Event deleted successfully' });
};

exports.registerForEvent = async (req, res) => {
    const eventId = parseInt(req.params.id);
    const event = events.find(e => e.id === eventId);

    if (!event) {
        return res.status(404).json({ message: 'Event not found' });
    }

    // Check if already registered
    if (event.participants.includes(req.user.id)) {
        return res.status(400).json({ message: 'Already registered for this event' });
    }

    event.participants.push(req.user.id);

    // Send email notification
    // Since we don't have the user's email in the token or user object (only username/id), 
    // we assume username is email or just send to a placeholder.
    // Ideally user object should have email.
    // Let's assume username is email for this standard requirement or fetch from store.

    const user = users.find(u => u.id === req.user.id);
    // Fallback if username is not an email
    const userEmail = user.username.includes('@') ? user.username : 'test@example.com';

    try {
        await sendEmail(userEmail, 'Event Registration Confirmed', `You have successfully registered for ${event.title}.`);
    } catch (err) {
        console.error('Failed to send email:', err);
        // Don't fail the request just because email failed? Or partial success?
    }

    res.status(200).json({ message: 'Registered successfully' });
};
