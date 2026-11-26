// server/server.js
require('dotenv').config();
const app = require('./app');   // app.js se express app import kiya
require('./config/db');         // Database connection trigger kiya

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`🚀 DevPulse server running`);
  console.log(`🌐 http://localhost:${PORT}`);
  console.log(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
});