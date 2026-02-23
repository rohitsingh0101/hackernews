class StoriesController {
  constructor(hackerNewsService, cacheService) {
    this.hackerNewsService = hackerNewsService;
    this.cacheService = cacheService;
  }

  async getStories(req, res) {
    try {
      const { page = 1, search = '' } = req.query;
      const pageSize = 10;
      const pageNumber = Math.max(1, Number(page) || 1);
      const searchTerm = String(search || '').toLowerCase();

      let stories = this.cacheService.get('stories');
      const hasUsableCache = Array.isArray(stories) && stories.length > 0;

      if (!hasUsableCache) {
        stories = await this.hackerNewsService.getNewestStories();
        this.cacheService.set('stories', stories);
      }

      if (!Array.isArray(stories)) {
        stories = [];
      }

      if (searchTerm) {
        stories = stories.filter(story =>
          story?.title?.toLowerCase().includes(searchTerm)
        );
      }

      const start = (pageNumber - 1) * pageSize;
      const paginated = stories.slice(start, start + pageSize);

      res.json({
        total: stories.length,
        page: pageNumber,
        data: paginated
      });

    } catch (err) {
      console.error('Failed to load stories:', err.message);
      res.status(500).json({ message: 'Server Error' });
    }
  }
}

module.exports = StoriesController;
