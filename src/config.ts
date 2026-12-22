export const API_BASE = import.meta.env.PROD ? '' : (import.meta.env.VITE_API_BASE || 'http://localhost:3000');
export const MEDIA_BASE = API_BASE;