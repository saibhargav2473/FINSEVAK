const apiOrigin = process.env.REACT_APP_API_URL ||
  (process.env.NODE_ENV === 'development' ? 'http://localhost:3000' : '');

export default apiOrigin;
