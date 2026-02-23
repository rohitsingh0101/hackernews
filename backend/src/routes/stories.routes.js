const express = require('express');

module.exports = (controller) => {
  const router = express.Router();
  router.get('/', controller.getStories.bind(controller));
  return router;
};