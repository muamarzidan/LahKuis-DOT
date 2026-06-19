import axios from 'axios';

const instance = axios.create({
  baseURL: import.meta.env.VITE_TRIVIA_API_BASE_URL || 'https://opentdb.com',
  timeout: 10_000,
});

// Response interceptor
instance.interceptors.response.use(
  (res) => res,
  (err) => {
    // Network err
    if (!err.response) {
      return Promise.reject(new Error('NETWORK_ERROR'));
    }
    return Promise.reject(err);
  },
);

export default instance;
