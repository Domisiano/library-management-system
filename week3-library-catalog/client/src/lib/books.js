export function getBooksFromResponse(responseData) {
  // The existing NestJS endpoint returns { data: Book[], meta: {...} }.
  if (Array.isArray(responseData)) return responseData;
  if (responseData && Array.isArray(responseData.data)) return responseData.data;
  throw new Error('The books API returned an unexpected response format.');
}

export function sortBooks(books, sortBy) {
  const copy = [...books];
  if (sortBy === 'author') {
    return copy.sort((a, b) => a.author.localeCompare(b.author));
  }
  if (sortBy === 'title') {
    return copy.sort((a, b) => a.title.localeCompare(b.title));
  }
  return copy;
}

export function getErrorMessage(error) {
  if (error?.code === 'ERR_CANCELED') return '';
  if (error?.response?.status === 404) return 'The requested book could not be found.';
  if (error?.response?.data?.message) {
    const message = error.response.data.message;
    return Array.isArray(message) ? message.join(' ') : message;
  }
  if (error?.code === 'ECONNABORTED') return 'The server took too long to respond. Please try again.';
  if (error?.request) return 'We could not reach the library server. Check that the API is running and try again.';
  return error?.message || 'Something went wrong. Please try again.';
}
