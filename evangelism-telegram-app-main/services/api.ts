const API_URL = 'http://localhost:3000';

export const api = {
  async validateInviteCode(code: string): Promise<{ valid: boolean; message?: string }> {
    const response = await fetch(`${API_URL}/auth/verify-invite`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code })
    });
    if (!response.ok) {
      return { valid: false, message: 'Invalid invite code' };
    }
    return { valid: true };
  },

  async signup(data: { email: string; password: string; name: string; language: string; inviteCode: string }) {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: data.name,
        email: data.email,
        language: data.language,
        inviteCode: data.inviteCode
      })
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || 'Signup failed');
    }
    return response.json();
  },

  async getTopics() {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`${API_URL}/topics`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) throw new Error('Failed to fetch topics');
      return response.json();
    } catch (error) {
      // Return mock data if server is not available
      return [
        {
          id: '1',
          title: 'Introduction to Faith',
          summary: 'Basic principles of Christian faith',
          category: 'Basics',
          published: true,
          difficulty: 'beginner',
          contentHtml: '<h1>Introduction to Faith</h1><p>Welcome to your faith journey...</p>',
          verses: [{ book: 'John', chapter: 3, verse: '16', text: 'For God so loved the world...' }],
          media: [],
          quiz: [
            { q: 'What is faith?', options: ['Belief', 'Hope', 'Love', 'All of the above'], answerIndex: 3, explanation: 'Faith encompasses belief, hope, and love.' }
          ],
          languages: ['en'],
          createdAt: new Date().toISOString(),
          createdBy: 'admin'
        },
        {
          id: '2', 
          title: 'Prayer and Worship',
          summary: 'Learning to communicate with God',
          category: 'Spiritual Growth',
          published: true,
          difficulty: 'beginner',
          contentHtml: '<h1>Prayer and Worship</h1><p>Prayer is our direct line to God...</p>',
          verses: [{ book: 'Matthew', chapter: 6, verse: '9', text: 'Our Father who art in heaven...' }],
          media: [],
          quiz: [
            { q: 'What is prayer?', options: ['Talking to God', 'Meditation', 'Worship', 'All of the above'], answerIndex: 3, explanation: 'Prayer includes talking to God, meditation, and worship.' }
          ],
          languages: ['en'],
          createdAt: new Date().toISOString(),
          createdBy: 'admin'
        }
      ];
    }
  }
};
