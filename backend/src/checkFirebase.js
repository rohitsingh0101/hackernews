const axios = require('axios');

(async () => {
  try {
    console.log('Fetching newstories IDs from Firebase...');
    const idsRes = await axios.get('https://hacker-news.firebaseio.com/v0/newstories.json', { timeout: 10000 });
    if (!Array.isArray(idsRes.data)) {
      console.error('Unexpected response (not an array) from newstories.json');
      process.exit(2);
    }

    const first5 = idsRes.data.slice(0, 5);
    console.log('First 5 IDs:', first5);

    const itemRes = await axios.get(`https://hacker-news.firebaseio.com/v0/item/${first5[0]}.json`, { timeout: 10000 });
    console.log('Sample item:', itemRes.data);

    console.log('Firebase HN API appears reachable and responding.');
    process.exit(0);
  } catch (err) {
    console.error('Error while contacting Firebase HN API:', err.message);
    if (err.response) {
      console.error('Status:', err.response.status);
      console.error('Body:', err.response.data);
    }
    process.exit(1);
  }
})();