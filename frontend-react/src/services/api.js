import axios from 'axios';

export async function fetchStories({ page = 1, search = '' } = {}) {
  const res = await axios.get('http://localhost:3000/api/stories', {
    params: { page, search }
  });
  return res.data;
}
