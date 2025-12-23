
/**
 * Centralized API Client
 * Reads backend base URL from VITE_API_BASE_URL environment variable.
 */

const getBaseUrl = (): string => {
  let url = '';

  // Try to access via Vite's import.meta.env
  try {
    const metaEnv = (import.meta as any).env;
    if (metaEnv && metaEnv.VITE_API_BASE_URL) {
      url = metaEnv.VITE_API_BASE_URL;
    }
  } catch (e) {}

  // Fallback to process.env (Vercel/Node style)
  if (!url) {
    try {
      if (typeof process !== 'undefined' && process.env && (process.env as any).VITE_API_BASE_URL) {
        url = (process.env as any).VITE_API_BASE_URL;
      }
    } catch (e) {}
  }

  if (!url) {
    console.warn("VITE_API_BASE_URL is not defined. Defaulting to current origin.");
    return window.location.origin;
  }

  return url.endsWith('/') ? url.slice(0, -1) : url;
};

const BASE_URL = getBaseUrl();

/**
 * Enhanced global response handler.
 * Checks for non-JSON content types and provides detailed error messages.
 */
const handleResponse = async (response: Response) => {
  const contentType = response.headers.get("content-type");
  
  if (response.status === 401 || response.status === 403) {
    localStorage.removeItem('app_session');
    localStorage.removeItem('auth_token');
    if (typeof window !== 'undefined') {
      window.location.hash = '/login';
    }
    throw new Error('Unauthorized: Session expired or insufficient permissions');
  }

  if (!response.ok) {
    let errorMessage = `HTTP Error ${response.status}: ${response.statusText}`;
    
    // If the server returned HTML (common for 404s or SPA fallback), don't try to parse as JSON
    if (contentType && contentType.includes("text/html")) {
      errorMessage = `Server returned HTML instead of JSON. This usually means the endpoint ${response.url} does not exist or the backend is not configured correctly. (Status ${response.status})`;
    } else {
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorMessage;
      } catch (e) {
        errorMessage = `Failed to parse error response from ${response.url}. Status: ${response.status}`;
      }
    }
    
    throw new Error(errorMessage);
  }

  // Ensure we only try to parse JSON if the content type is correct
  if (contentType && contentType.includes("application/json")) {
    return response.json();
  }
  
  // For endpoints that return success but no body (204 No Content)
  if (response.status === 204) return null;

  return response.text();
};

const getHeaders = () => {
  const token = localStorage.getItem('auth_token');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

export const apiClient = {
  get: (endpoint: string) => 
    fetch(`${BASE_URL}${endpoint}`, {
      method: 'GET',
      headers: getHeaders(),
    }).then(handleResponse),

  post: (endpoint: string, data: any) => 
    fetch(`${BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    }).then(handleResponse),

  put: (endpoint: string, data: any) => 
    fetch(`${BASE_URL}${endpoint}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    }).then(handleResponse),

  delete: (endpoint: string) => 
    fetch(`${BASE_URL}${endpoint}`, {
      method: 'DELETE',
      headers: getHeaders(),
    }).then(handleResponse),
};
