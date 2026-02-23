const axios = require('axios');
const HackerNewsService = require('../src/services/hackerNews.service');
const fallbackStories = require('../src/data/fallbackStories');

jest.mock('axios');

describe('HackerNewsService', () => {
  let service;

  beforeEach(() => {
    service = new HackerNewsService();
    axios.get.mockReset();
  });

  it('returns stories from Firebase when available', async () => {
    axios.get.mockImplementation((url) => {
      if (url.includes('/v0/newstories.json')) {
        return Promise.resolve({ data: [1, 2] });
      }
      if (url.includes('/v0/item/1.json')) {
        return Promise.resolve({ data: { id: 1, title: 'Story One' } });
      }
      if (url.includes('/v0/item/2.json')) {
        return Promise.resolve({ data: { id: 2, title: 'Story Two' } });
      }
      return Promise.reject(new Error('Unexpected URL'));
    });

    const stories = await service.getNewestStories();

    expect(stories).toHaveLength(2);
    expect(stories[0]).toEqual(expect.objectContaining({ id: 1 }));
  });

  it('falls back to Algolia when Firebase is unavailable', async () => {
    axios.get.mockImplementation((url) => {
      if (url.includes('/v0/newstories.json')) {
        return Promise.reject(new Error('DNS failed'));
      }
      if (url.includes('hn.algolia.com')) {
        return Promise.resolve({
          data: {
            hits: [
              {
                objectID: '10',
                title: 'Algolia Story',
                url: 'https://example.com/a',
                author: 'user',
                created_at_i: 123
              }
            ]
          }
        });
      }
      return Promise.reject(new Error('Unexpected URL'));
    });

    const stories = await service.getNewestStories();

    expect(stories).toHaveLength(1);
    expect(stories[0]).toEqual(expect.objectContaining({ id: 10, title: 'Algolia Story' }));
  });

  it('uses offline fallback stories when both APIs fail', async () => {
    axios.get.mockRejectedValue(new Error('Network down'));

    const stories = await service.getNewestStories();

    expect(stories).toEqual(fallbackStories);
  });

  it('retries failed requests before succeeding', async () => {
    let callCount = 0;
    axios.get.mockImplementation((url) => {
      if (url.includes('/v0/newstories.json')) {
        callCount += 1;
        if (callCount < 3) {
          return Promise.reject(new Error('Temporary timeout'));
        }
        return Promise.resolve({ data: [] });
      }
      return Promise.reject(new Error('Unexpected URL'));
    });

    const response = await service.fetchWithRetry('https://hacker-news.firebaseio.com/v0/newstories.json');

    expect(response.data).toEqual([]);
    expect(callCount).toBe(3);
  });
});
