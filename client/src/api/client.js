import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// Turn any API error into a message we can show the user
export function getErrorMessage(err) {
  if (err.response?.data?.errors) return err.response.data.errors.join(', ');
  if (err.response?.data?.message) return err.response.data.message;
  if (err.request) return 'Cannot reach the server. Is the backend running?';
  return 'Something went wrong';
}

export default api;