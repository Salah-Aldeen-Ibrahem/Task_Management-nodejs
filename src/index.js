
require('dotenv').config();

const app = require('./app');
const { getJwtSecret } = require('./config/jwt');
const prisma = require('./config/prisma');

const startServer = async () => {
  getJwtSecret();
  await prisma.$connect();

  const port = Number(process.env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535');
  }

  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
};

startServer().catch((error) => {
  console.error('Unable to start server:', error);
  process.exitCode = 1;
});
