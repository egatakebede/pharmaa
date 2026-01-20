import { useState } from 'react';
import { UserPlus, Mail, Phone, Users, Send } from 'lucide-react';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Input } from './ui/input';
import { Button } from './ui/button';

export function AdminInvitations() {
  const [inviteData, setInviteData] = useState({
    email: '',
    phone: '',
    role: 'user'
  });
  const [isInviting, setIsInviting] = useState(false);

  const handleInviteUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsInviting(true);
    
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('http://localhost:3001/admin/invite-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(inviteData),
      });

      if (!response.ok) {
        throw new Error('Failed to send invitation');
      }

      toast.success('Invitation sent successfully!');
      setInviteData({ email: '', phone: '', role: 'user' });
    } catch (error) {
      console.error(error);
      toast.error('Could not send invitation.');
    } finally {
      setIsInviting(false);
    }
  };

  return (
    <div className="p-4 lg:p-8 space-y-6">
      <div>
        <h1 className="text-gray-900">User Invitations</h1>
        <p className="text-gray-600 text-sm mt-1">Invite new users to join the platform</p>
      </div>

      <div className="bg-white rounded-xl p-6 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
            <UserPlus className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-gray-900">Send Invitation</h2>
            <p className="text-gray-600 text-sm">Invite users via email with their assigned role</p>
          </div>
        </div>

        <form onSubmit={handleInviteUser} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-600 mb-2">
                <Mail className="w-4 h-4 inline mr-1" />
                Email Address *
              </label>
              <Input
                type="email"
                value={inviteData.email}
                onChange={(e) => setInviteData({ ...inviteData, email: e.target.value })}
                placeholder="user@example.com"
                title="User email address"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm text-gray-600 mb-2">
                <Phone className="w-4 h-4 inline mr-1" />
                Phone Number (Optional)
              </label>
              <Input
                type="tel"
                value={inviteData.phone}
                onChange={(e) => setInviteData({ ...inviteData, phone: e.target.value })}
                placeholder="+1234567890"
                title="User phone number"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm text-gray-600 mb-2">
              <Users className="w-4 h-4 inline mr-1" />
              User Role
            </label>
            <Select value={inviteData.role} onValueChange={(value) => setInviteData({ ...inviteData, role: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="user">User - Can access topics and quizzes</SelectItem>
                <SelectItem value="admin">Admin - Full platform access</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <Button
            type="submit"
            disabled={isInviting || !inviteData.email.trim()}
            className="w-full bg-blue-500 text-white hover:bg-blue-600 disabled:bg-blue-300 flex items-center justify-center gap-2"
            title="Send invitation to user"
          >
            <Send className="w-5 h-5" />
            {isInviting ? 'Sending Invitation...' : 'Send Invitation'}
          </Button>
        </form>

        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <h3 className="text-blue-900 font-medium mb-2">How it works:</h3>
          <ul className="text-blue-800 text-sm space-y-1">
            <li>• User receives an email invitation with a secure link</li>
            <li>• They click the link to create their account</li>
            <li>• Account is automatically created with the assigned role</li>
            <li>• No manual approval required</li>
          </ul>
        </div>
      </div>
    </div>
  );
}