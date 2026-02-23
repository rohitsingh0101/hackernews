const axios = require('axios');
const HackerNewsService = require('../src/services/hackerNews.service');
const fallbackStories = require('../src/data/fallbackStories');

jest.mock('axios');

describe('HackerNewsService', () => {
  beforeEach(() => {
    axios.get.mockReset();
  });

  test('returns Firebase stories when available', async () => {
    const service = new HackerNewsService();

    axios.get
      .mockResolvedValueOnce({ data: [101, 102] })
      .mockResolvedValueOnce({ data: { id: 101, title: 'Story A' } })
      .mockResolvedValueOnce({ data: { id: 102, title: 'Story B' } });

    const stories = await service.getNewestStories();

    expect(stories).toEqual([
      { id: 101, title: 'Story A' },
      { id: 102, title: 'Story B' }
    ]);
    expect(axios.get).toHaveBeenCalledTimes(3);
  });

  test('falls back to Algolia when Firebase fails', async () => {
    const service = new HackerNewsService();

    axios.get.mockImplementation(url => {
      if (String(url).includes('firebase')) {
        throw new Error('Firebase down');
      }
      return Promise.resolve({
        data: {
          hits: [
            {
              objectID: '555',
              title: 'Algolia Story',
              url: 'https://example.com',
              author: 'alice',
              created_at_i: 123,
              points: 10,
              num_comments: 5
            }
          ]
        }
      });
    });

    const stories = await service.getNewestStories();

    expect(stories).toEqual([
      {
        id: 555,
        title: 'Algolia Story',
        url: 'https://example.com',
        text: '',
        by: 'alice',
        time: 123,
        score: 10,
        descendants: 5,
        views: null
      }
    ]);
  });

  test('falls back to offline stories when all APIs fail', async () => {
    const service = new HackerNewsService();

    axios.get.mockImplementation(() => {
      throw new Error('Network down');
    });

    const stories = await service.getNewestStories();

    expect(stories).toEqual(fallbackStories);
  });
});
