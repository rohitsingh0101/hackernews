import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from './App';
import { fetchStories } from './services/api';

jest.mock('./services/api', () => ({
  fetchStories: jest.fn()
}));

beforeEach(() => {
  fetchStories.mockReset();
});

test('renders newest stories with article link and fallback HN link', async () => {
  fetchStories.mockResolvedValueOnce({
    total: 2,
    page: 1,
    data: [
      { id: 1, title: 'Story with URL', url: 'https://example.com/story' },
      { id: 2, title: 'Story without URL' }
    ]
  });

  render(<App />);

  expect(await screen.findByRole('link', { name: 'Story with URL' })).toHaveAttribute(
    'href',
    'https://example.com/story'
  );

  expect(await screen.findByRole('link', { name: 'Story without URL' })).toHaveAttribute(
    'href',
    'https://news.ycombinator.com/item?id=2'
  );
});

test('supports paging through stories', async () => {
  fetchStories
    .mockResolvedValueOnce({
      total: 20,
      page: 1,
      data: [{ id: 1, title: 'Page 1 story', url: 'https://example.com/1' }]
    })
    .mockResolvedValueOnce({
      total: 20,
      page: 2,
      data: [{ id: 2, title: 'Page 2 story', url: 'https://example.com/2' }]
    });

  render(<App />);

  const nextButton = await screen.findByRole('button', { name: 'Next' });
  fireEvent.click(nextButton);

  await waitFor(() => {
    expect(fetchStories).toHaveBeenLastCalledWith({ page: 2, search: '' });
  });

  expect(screen.getByText('Page 2 / 2')).toBeInTheDocument();
});

test('searches stories from right panel input', async () => {
  fetchStories
    .mockResolvedValueOnce({ total: 1, page: 1, data: [{ id: 1, title: 'First story', url: 'https://example.com/1' }] })
    .mockResolvedValueOnce({ total: 1, page: 1, data: [{ id: 2, title: 'React story', url: 'https://example.com/2' }] });

  render(<App />);

  const searchInput = screen.getByPlaceholderText('Search titles...');
  fireEvent.change(searchInput, { target: { value: 'react' } });

  await waitFor(() => {
    expect(fetchStories).toHaveBeenLastCalledWith({ page: 1, search: 'react' });
  });
});
