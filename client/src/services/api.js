const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getHeaders = () => {
  const token = localStorage.getItem('quizverse_token');
  const headers = {
    'Content-Type': 'application/json'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

// Generic request wrapper
const apiRequest = async (method, endpoint, data = null, params = null) => {
  try {
    const url = `${BASE_URL}${endpoint}`;
    const options = {
      method,
      headers: getHeaders()
    };
    if (data) options.body = JSON.stringify(data);
    if (params) {
      const query = new URLSearchParams(params).toString();
      options.url = `${url}?${query}`;
    }

    const response = await fetch(params ? options.url : url, options);
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Something went wrong');
    }
    return result;
  } catch (error) {
    console.error(`API Error: ${error.message}`);
    throw error;
  }
};

const api = {
  get: (endpoint, params = null) => apiRequest('GET', endpoint, null, params),
  post: (endpoint, data) => apiRequest('POST', endpoint, data),
  put: (endpoint, data) => apiRequest('PUT', endpoint, data),
  delete: (endpoint) => apiRequest('DELETE', endpoint)
};

export default api;
export { BASE_URL };
