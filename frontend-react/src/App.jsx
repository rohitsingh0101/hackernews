import React, { useEffect, useState } from 'react';
import StoriesList from './components/StoriesList';
import { fetchStories } from './services/api';
import './App.css';

export default function App() {
  const [stories, setStories] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [headlineIndex, setHeadlineIndex] = useState(0);
  const [animatedStats, setAnimatedStats] = useState({
    visible: 0,
    external: 0,
    discussions: 0
  });

  useEffect(() => {
    load();
  }, [page, search]);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const res = await fetchStories({ page, search });
      setStories(res.data || []);
      setTotal(res.total || 0);
    } catch (err) {
      setStories([]);
      setTotal(0);
      setError('Could not load stories. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const pageCount = Math.ceil(total / 10) || 1;
  const visibleCount = stories.length;
  const externalCount = stories.filter(s => s.url && /^https?:\/\//.test(s.url)).length;
  const discussionCount = Math.max(0, visibleCount - externalCount);
  const queryLabel = search.trim() ? `"${search.trim()}"` : 'All stories';
  const topStoryTitle = stories[headlineIndex]?.title || 'No stories loaded yet';

  useEffect(() => {
    setHeadlineIndex(0);
  }, [stories]);

  useEffect(() => {
    if (stories.length < 2) return undefined;
    const timer = setInterval(() => {
      setHeadlineIndex(prev => (prev + 1) % stories.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [stories]);

  useEffect(() => {
    if (loading) return undefined;

    const start = performance.now();
    const from = { ...animatedStats };
    const to = {
      visible: visibleCount,
      external: externalCount,
      discussions: discussionCount
    };
    const duration = 420;
    let frameId;

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);

      setAnimatedStats({
        visible: Math.round(from.visible + (to.visible - from.visible) * ease),
        external: Math.round(from.external + (to.external - from.external) * ease),
        discussions: Math.round(from.discussions + (to.discussions - from.discussions) * ease)
      });

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    }

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [visibleCount, externalCount, discussionCount, loading]);

  return (
    <main className="app-shell">
      <div className="orb orb-left" aria-hidden="true" />
      <div className="orb orb-right" aria-hidden="true" />
      <section className="panel">
        <div className="panel-grid">
          <aside className="control-zone">
            <header className="panel-header">
              <p className="eyebrow">Signal Board</p>
              <h1 className="hero-title">Hacker News - Newest Stories</h1>
              <p className="subtitle">Browse fresh stories and paginate without overload.</p>
              <div className="header-metrics">
                <span className="metric-chip metric-live">Live stream</span>
                <span className="metric-chip">Stories indexed: {total}</span>
              </div>
            </header>

            <section className="feed-insights">
              <div className="insight-cards">
                <article className="insight-card">
                  <p className="insight-label">Visible now</p>
                  <p className="insight-value">{animatedStats.visible}</p>
                </article>
                <article className="insight-card">
                  <p className="insight-label">External links</p>
                  <p className="insight-value">{animatedStats.external}</p>
                </article>
                <article className="insight-card">
                  <p className="insight-label">HN discussions</p>
                  <p className="insight-value">{animatedStats.discussions}</p>
                </article>
              </div>
              <article className="insight-focus">
                <p className="insight-query">Filter: {queryLabel}</p>
                <p className="insight-headline">{loading ? 'Updating stories...' : topStoryTitle}</p>
              </article>
            </section>

            <section className="showcase-3d">
              <p className="showcase-label">Realtime Depth</p>
              <h2 className="showcase-title">Immersive Signal Chamber</h2>
              <p className="showcase-copy">Layered motion scene with continuous orbital tracking and depth response.</p>
              <div className="showcase-stage" aria-hidden="true">
                <div className="showcase-ring ring-a" />
                <div className="showcase-ring ring-b" />
                <div className="showcase-ring ring-c" />
                <div className="showcase-cube">
                  <span className="face face-front" />
                  <span className="face face-back" />
                  <span className="face face-left" />
                  <span className="face face-right" />
                  <span className="face face-top" />
                  <span className="face face-bottom" />
                </div>
                <div className="showcase-shadow" />
              </div>
            </section>

            <section className="left-extend">
              <p className="left-extend-label">Session Snapshot</p>
              <h3 className="left-extend-title">Current Feed Status</h3>
              <div className="left-extend-grid">
                <div className="left-extend-item">
                  <span className="left-extend-key">Page</span>
                  <span className="left-extend-value">{page} / {pageCount}</span>
                </div>
                <div className="left-extend-item">
                  <span className="left-extend-key">Visible stories</span>
                  <span className="left-extend-value">{visibleCount}</span>
                </div>
                <div className="left-extend-item">
                  <span className="left-extend-key">Query</span>
                  <span className="left-extend-value">{queryLabel}</span>
                </div>
              </div>
            </section>
          </aside>

          <div className="feed-zone">
            <div className="toolbar toolbar-right">
              <label htmlFor="story-search-right" className="sr-only">Search stories</label>
              <input
                id="story-search-right"
                className="search-input"
                placeholder="Search titles..."
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
              />
              <span className="total-count">Total: {total}</span>
            </div>

            {error ? <div role="alert" className="alert-error">{error}</div> : null}
            {loading ? <div className="loading">Loading stories...</div> : <StoriesList stories={stories} />}

            <footer className="pager">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page===1}>Prev</button>
              <span>Page {page} / {pageCount}</span>
              <button onClick={() => setPage(p => Math.min(pageCount, p + 1))} disabled={page===pageCount}>Next</button>
            </footer>
            <p className="footer-note">Fresh signal, less noise. Open any story to read full context.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
