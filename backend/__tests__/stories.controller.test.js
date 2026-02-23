const StoriesController = require('../src/controllers/stories.controller');

const makeRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe('StoriesController', () => {
  test('uses cached stories and paginates correctly', async () => {
    const cachedStories = Array.from({ length: 12 }, (_, i) => ({
      id: i + 1,
      title: `Story ${i + 1}`
    }));

    const cacheService = {
      get: jest.fn().mockReturnValue(cachedStories),
      set: jest.fn()
    };
    const hackerNewsService = {
      getNewestStories: jest.fn()
    };

    const controller = new StoriesController(hackerNewsService, cacheService);
    const req = { query: { page: '2', search: '' } };
    const res = makeRes();

    await controller.getStories(req, res);

    expect(hackerNewsService.getNewestStories).not.toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({
      total: 12,
      page: 2,
      data: cachedStories.slice(10, 12)
    });
  });

  test('fetches stories when cache is empty, then filters by search term', async () => {
    const freshStories = [
      { id: 1, title: 'Hello World' },
      { id: 2, title: 'Other Item' }
    ];

    const cacheService = {
      get: jest.fn().mockReturnValue(undefined),
      set: jest.fn()
    };
    const hackerNewsService = {
      getNewestStories: jest.fn().mockResolvedValue(freshStories)
    };

    const controller = new StoriesController(hackerNewsService, cacheService);
    const req = { query: { page: '1', search: 'hello' } };
    const res = makeRes();

    await controller.getStories(req, res);

    expect(hackerNewsService.getNewestStories).toHaveBeenCalledTimes(1);
    expect(cacheService.set).toHaveBeenCalledWith('stories', freshStories);
    expect(res.json).toHaveBeenCalledWith({
      total: 1,
      page: 1,
      data: [{ id: 1, title: 'Hello World' }]
    });
  });

  test('returns empty array when service does not return a list', async () => {
    const cacheService = {
      get: jest.fn().mockReturnValue(undefined),
      set: jest.fn()
    };
    const hackerNewsService = {
      getNewestStories: jest.fn().mockResolvedValue(null)
    };

    const controller = new StoriesController(hackerNewsService, cacheService);
    const req = { query: { page: '1', search: '' } };
    const res = makeRes();

    await controller.getStories(req, res);

    expect(res.json).toHaveBeenCalledWith({
      total: 0,
      page: 1,
      data: []
    });
  });
});
