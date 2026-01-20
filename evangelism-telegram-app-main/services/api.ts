const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const api = {
  async validateInviteCode(code: string): Promise<{ valid: boolean; message?: string }> {
    const response = await fetch(`${API_URL}/auth/verify-invite-token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: code })
    });
    if (!response.ok) {
      const error = await response.json();
      return { valid: false, message: error.error || 'Invalid invite code' };
    }
    return { valid: true };
  },

  async signup(data: { email: string; password: string; name: string; language: string; phone?: string; inviteToken: string }) {
    const response = await fetch(`${API_URL}/auth/register-with-invite`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: data.name,
        password: data.password,
        phone: data.phone,
        language: data.language,
        token: data.inviteToken
      })
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || 'Signup failed');
    }
    return response.json();
  },

  async getTopics() {
    const token = localStorage.getItem('auth_token');
    const response = await fetch(`${API_URL}/topics`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    if (!response.ok) throw new Error('Failed to fetch topics');
    return response.json();
  }
};
