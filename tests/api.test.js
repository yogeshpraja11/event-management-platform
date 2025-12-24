// tests/api.test.js
const request = require('supertest');
const app = require('../src/app');
const users = require('../src/models/userModel');
const events = require('../src/models/eventModel');

beforeEach(() => {
    // Clear in-memory stores before each test
    users.length = 0;
    events.length = 0;
});

describe('Auth Endpoints', () => {
    it('should register a new user', async () => {
        const res = await request(app)
            .post('/register')
            .send({
                username: 'testuser',
                password: 'password123',
                role: 'organizer'
            });
        expect(res.statusCode).toEqual(201);
        expect(res.body).toHaveProperty('message', 'User registered successfully');
    });

    it('should login a user', async () => {
        // Register first
        await request(app)
            .post('/register')
            .send({
                username: 'testuser',
                password: 'password123'
            });

        const res = await request(app)
            .post('/login')
            .send({
                username: 'testuser',
                password: 'password123'
            });
        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty('token');
    });
});

describe('Event Endpoints', () => {
    let token;

    beforeEach(async () => {
        // Create organizer and get token
        await request(app)
            .post('/register')
            .send({
                username: 'organizer',
                password: 'password',
                role: 'organizer'
            });
        const res = await request(app)
            .post('/login')
            .send({
                username: 'organizer',
                password: 'password'
            });
        token = res.body.token;
    });

    it('should create an event', async () => {
        const res = await request(app)
            .post('/events')
            .set('Authorization', `Bearer ${token}`)
            .send({
                title: 'Test Event',
                description: 'Description',
                date: '2023-12-25',
                time: '10:00'
            });
        expect(res.statusCode).toEqual(201);
        expect(res.body.title).toEqual('Test Event');
    });

    it('should list events', async () => {
        await request(app)
            .post('/events')
            .set('Authorization', `Bearer ${token}`)
            .send({
                title: 'Test Event',
                description: 'Description',
                date: '2023-12-25',
                time: '10:00'
            });

        const res = await request(app)
            .get('/events')
            .set('Authorization', `Bearer ${token}`);
        expect(res.statusCode).toEqual(200);
        expect(res.body.length).toBe(1);
    });

    it('should register for an event', async () => {
        // Create event
        const eventRes = await request(app)
            .post('/events')
            .set('Authorization', `Bearer ${token}`)
            .send({
                title: 'Test Event',
                description: 'Description',
                date: '2023-12-25',
                time: '10:00'
            });
        const eventId = eventRes.body.id;

        // Register as a DIFFERENT user (attendee)
        await request(app)
            .post('/register')
            .send({
                username: 'attendee',
                password: 'password',
                role: 'attendee'
            });
        const loginRes = await request(app)
            .post('/login')
            .send({
                username: 'attendee',
                password: 'password'
            });
        const attendeeToken = loginRes.body.token;

        const res = await request(app)
            .post(`/events/${eventId}/register`)
            .set('Authorization', `Bearer ${attendeeToken}`);

        expect(res.statusCode).toEqual(200);
        expect(res.body.message).toEqual('Registered successfully');
    });
});
