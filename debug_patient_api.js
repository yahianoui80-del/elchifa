const http = require('http');
const loginData = JSON.stringify({ username: 'yahianoui80@gmail.com', password: 'Hala_madrid2' });
const loginOptions = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/auth/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(loginData)
  }
};
const req = http.request(loginOptions, res => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => {
    console.log('LOGIN', res.statusCode, body);
    if (res.statusCode !== 200) return;
    const token = JSON.parse(body).token;
    const deleteOptions = {
      hostname: 'localhost',
      port: 3000,
      path: '/api/patients/1',
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`
      }
    };
    const req2 = http.request(deleteOptions, res2 => {
      let body2 = '';
      res2.on('data', chunk => body2 += chunk);
      res2.on('end', () => console.log('DELETE', res2.statusCode, body2));
    });
    req2.on('error', err => console.error('REQ2 ERR', err.message));
    req2.end();
  });
});
req.on('error', err => console.error('REQ ERR', err.message));
req.write(loginData);
req.end();
