import fetch from 'node-fetch';

console.log('Testing server...');

// Test if server is running
fetch('http://localhost:3001/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ 
    email: 'test@example.com', 
    password: 'test123' 
  })
})
.then(res => res.json())
.then(data => {
  console.log('Server response:', data);
})
.catch(err => {
  console.error('Server not running or error:', err.message);
});
