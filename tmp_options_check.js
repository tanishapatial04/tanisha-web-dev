const https = require('https');
const options = {
  method: 'OPTIONS',
  hostname: 'tanisha-web-dev.onrender.com',
  path: '/api/contact',
  headers: {
    'Origin': 'https://tanisha-web-dev.vercel.app'
  }
};

const req = https.request(options, (res) => {
  console.log('StatusCode:', res.statusCode);
  console.log('Headers:');
  console.log(res.headers);
  res.on('data', () => {});
});
req.on('error', (e) => { console.error(e); });
req.end();
