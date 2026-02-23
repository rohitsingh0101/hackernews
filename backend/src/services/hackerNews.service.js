const axios = require('axios');
const fallbackStories = require('../data/fallbackStories');

const FIREBASE_NEW_STORIES_URL = 'https://hacker-news.firebaseio.com/v0/newstories.json';
const FIREBASE_ITEM_URL = id => `https://hacker-news.firebaseio.com/v0/item/${id}.json`;
const ALGOLIA_BASE_URL = 'https://hn.algolia.com/api/v1/search_by_date?tags=story';
const REQUEST_TIMEOUT_MS = 10000;
const MAX_RETRIES = 2;
const FIREBASE_BATCH_SIZE = 10;
const MAX_STORIES = 250;

class HackerNewsService {
  async getNewestStories() {
    try {
      const stories = await this.getFromFirebase();
      if (stories.length > 0) {
        return stories.slice(0, MAX_STORIES);
      }
    } catch (err) {
      console.warn('Firebase HN API unavailable, falling back to Algolia API');
    }

    try {
      const stories = await this.getFromAlgolia();
      if (stories.length > 0) {
        return stories.slice(0, MAX_STORIES);
      }
    } catch (err) {
      console.warn('Algolia HN API unavailable, using offline fallback stories');
    }

    return fallbackStories.slice(0, MAX_STORIES);
  }

  async getFromFirebase() {
    const ids = await this.fetchWithRetry(FIREBASE_NEW_STORIES_URL);

    if (!Array.isArray(ids.data)) {
      return [];
    }

    const allIds = ids.data.slice(0, MAX_STORIES);
    const stories = [];

    for (let i = 0; i < allIds.length; i += FIREBASE_BATCH_SIZE) {
      const batch = allIds.slice(i, i + FIREBASE_BATCH_SIZE);
      const batchResults = await Promise.allSettled(
        batch.map(id => this.fetchWithRetry(FIREBASE_ITEM_URL(id)))
      );

      stories.push(
        ...batchResults
          .filter(story => story.status === 'fulfilled' && story.value?.data)
          .map(story => story.value.data)
      );

      if (stories.length >= MAX_STORIES) {
        break;
      }
    }

    return stories.slice(0, MAX_STORIES);
  }

  async getFromAlgolia() {
    const stories = [];
    let page = 0;
    let totalPages = 1;

    while (page < totalPages && stories.length < MAX_STORIES) {
      const response = await this.fetchWithRetry(
        `${ALGOLIA_BASE_URL}&hitsPerPage=250&page=${page}`
      );

      const hits = Array.isArray(response.data?.hits) ? response.data.hits : [];
      totalPages = Number(response.data?.nbPages) || 0;

      stories.push(
        ...hits.map(hit => ({
          id: Number(hit.objectID) || hit.objectID,
          title: hit.title || hit.story_title || 'Untitled story',
          url: hit.url || hit.story_url || '',
          text: hit.story_text || '',
          by: hit.author,
          time: hit.created_at_i,
          score: Number(hit.points) || 0,
          descendants: Number(hit.num_comments) || 0,
          views: hit.views || null
        }))
      );

      page += 1;
    }

    return stories.slice(0, MAX_STORIES);
  }

  async fetchWithRetry(url, retries = MAX_RETRIES) {
    let lastError;

    for (let attempt = 0; attempt <= retries; attempt += 1) {
      try {
        return await axios.get(url, { timeout: REQUEST_TIMEOUT_MS });
      } catch (error) {
        lastError = error;
      }
    }

    throw lastError;
  }
}

module.exports = HackerNewsService;
