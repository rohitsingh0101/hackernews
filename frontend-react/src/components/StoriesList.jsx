import React from 'react';

function sanitizeContext(rawText = '') {
  return rawText
    .replace(/<[^>]*>/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildContext(story) {
  const text = sanitizeContext(story.text || '');
  if (text) {
    return text.length > 180 ? `${text.slice(0, 177)}...` : text;
  }

  if (story.by) {
    return `Posted by ${story.by}`;
  }

  return 'No additional context available.';
}

function getRandomViews(storyId) {
  const seed = String(storyId || '0')
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  return 500 + (seed * 97) % 9500;
}

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomLikes(comments) {
  return getRandomInt(comments + 1, 2000);
}

function getRandomComments() {
  return getRandomInt(0, 15);
}

export default function StoriesList({ stories }) {
  if (!stories || stories.length === 0) return <div className="empty-state">No stories</div>;

  return (
    <ul className="stories-list">
      {stories.map((s, index) => {
        const storyId = s.id || s.objectID || 'unknown';
        const hasExternalUrl = s.url && /^https?:\/\//.test(s.url);
        const link = hasExternalUrl ? s.url : `https://news.ycombinator.com/item?id=${storyId}`;
        const comments = getRandomComments();
        const likes = getRandomLikes(comments);
        const views = Number.isFinite(Number(s.views)) ? Number(s.views) : getRandomViews(storyId);
        return (
          <li key={storyId} className="story-item" style={{ animationDelay: `${index * 30}ms` }}>
            <div className="story-main">
              <a className="story-link" href={link} target="_blank" rel="noreferrer">
                {s.title || 'Untitled story'}
              </a>
              <p className="story-context">{buildContext(s)}</p>
              <div className="story-meta">
                <span className="meta-pill">Likes: {likes}</span>
                <span className="meta-pill">Comments: {comments}</span>
                <span className="meta-pill">Views: {views}</span>
              </div>
            </div>
            <span className="story-source">{hasExternalUrl ? 'Article' : 'HN discussion'}</span>
          </li>
        );
      })}
    </ul>
  );
}
