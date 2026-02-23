const request = require('supertest');
const app = require('../src/app');
const axios = require('axios');

jest.mock('axios');

describe('GET /api/stories', () => {

  beforeAll(() => {
    // Mock newstories list
    axios.get.mockImplementation((url) => {
      if (url.includes('/v0/newstories.json')) {
        return Promise.resolve({ data: [1001, 1002] });
      }
      if (url.includes('/v0/item/1001.json')) {
        return Promise.resolve({ data: { id: 1001, title: 'Story One', url: 'https://example.com/1' } });
      }
      if (url.includes('/v0/item/1002.json')) {
        return Promise.resolve({ data: { id: 1002, title: 'Story Two' } });
      }
      return Promise.resolve({ data: {} });
    });
  });

  it('should return stories with pagination and default pageSize', async () => {
    const res = await request(app).get('/api/stories');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('data');
    expect(res.body.total).toBe(2);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  it('should filter by search query', async () => {
    const res = await request(app).get('/api/stories').query({ search: 'one' });
    expect(res.statusCode).toBe(200);
    expect(res.body.total).toBe(1);
    expect(res.body.data[0].title).toMatch(/Story One/i);
  });

});