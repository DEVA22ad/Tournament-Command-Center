const API_BASE = 'http://localhost:5000/api';

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const config = { ...options };
  if (config.body && typeof config.body === 'object' && !(config.body instanceof FormData)) {
    config.headers = { 'Content-Type': 'application/json', ...config.headers };
    config.body = JSON.stringify(config.body);
  }
  const res = await fetch(url, config);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

export const api = {
  getTeams: () => request('/teams'),
  getTeam: (id) => request(`/teams/${id}`),
  createTeam: (data) => {
    if (data instanceof FormData) return request('/teams', { method: 'POST', body: data });
    return request('/teams', { method: 'POST', body: data });
  },
  updateTeam: (id, data) => {
    if (data instanceof FormData) return request(`/teams/${id}`, { method: 'PUT', body: data });
    return request(`/teams/${id}`, { method: 'PUT', body: data });
  },
  deleteTeam: (id) => request(`/teams/${id}`, { method: 'DELETE' }),
  getSeasons: () => request('/seasons'),
  getSeason: (id) => request(`/seasons/${id}`),
  createSeason: (data) => request('/seasons', { method: 'POST', body: data }),
  updateSeason: (id, data) => request(`/seasons/${id}`, { method: 'PUT', body: data }),
  deleteSeason: (id) => request(`/seasons/${id}`, { method: 'DELETE' }),
  getWeeks: (seasonId) => request(`/weeks${seasonId ? `?seasonId=${seasonId}` : ''}`),
  getWeek: (id) => request(`/weeks/${id}`),
  getLeaderboard: (weekId) => request(`/weeks/${weekId}/leaderboard`),
  createWeek: (data) => request('/weeks', { method: 'POST', body: data }),
  updateWeek: (id, data) => request(`/weeks/${id}`, { method: 'PUT', body: data }),
  deleteWeek: (id) => request(`/weeks/${id}`, { method: 'DELETE' }),
  getMatches: (weekId) => request(`/matches${weekId ? `?weekId=${weekId}` : ''}`),
  getMatch: (id) => request(`/matches/${id}`),
  createMatch: (data) => request('/matches', { method: 'POST', body: data }),
  updateMatch: (id, data) => request(`/matches/${id}`, { method: 'PUT', body: data }),
  deleteMatch: (id) => request(`/matches/${id}`, { method: 'DELETE' }),
  seedDatabase: () => request('/seed', { method: 'POST' }),
};
export default api;
