const express = require('express');
const cors = require('cors');

const { createContainer, asClass } = require('awilix');

const HackerNewsService = require('./services/hackerNews.service');
const CacheService = require('./cache/cache.service');
const StoriesController = require('./controllers/stories.controller');
const createRoutes = require('./routes/stories.routes');

const app = express();
app.use(cors());
app.use(express.json());

// Create a simple DI container and register services
const container = createContainer();

container.register({
	hackerNewsService: asClass(HackerNewsService).singleton(),
	cacheService: asClass(CacheService).singleton(),
	storiesController: asClass(StoriesController).singleton()
});

// Resolve services and create controller with explicit constructor injection
const hackerNewsService = container.resolve('hackerNewsService');
const cacheService = container.resolve('cacheService');
const controller = new StoriesController(hackerNewsService, cacheService);

app.use('/api/stories', createRoutes(controller));

module.exports = app;