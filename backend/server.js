import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
// Local .env files are helpful during development. Hosted environment variables
// (for example Render's MONGO_URI and JWT_SECRET) must always take precedence.
dotenv.config({ path: path.join(currentDir, '.env') });
dotenv.config();

const insecureSecrets = new Set(['replace_with_a_long_random_secret_at_least_32_characters', 'change-this-before-seeding']);
if (!process.env.MONGO_URI) throw new Error('MONGO_URI must be configured as an environment variable.');
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 || insecureSecrets.has(process.env.JWT_SECRET)) {
  throw new Error('JWT_SECRET must be a unique random value of at least 32 characters.');
}

const { default: app } = await import('./app.js');
const { connectDatabase } = await import('./config/db.js');
const port = Number(process.env.PORT || 5000);

connectDatabase()
  .then(() => {
    const server = app.listen(port, () => console.info(`API listening on ${port}`));

    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`Port ${port} is already in use. The RCDF API may already be running.`);
      } else {
        console.error('Unable to start API:', error.message);
      }
      process.exit(1);
    });
  })
  .catch((error) => {
    console.error('Unable to start API:', error.message);
    process.exit(1);
  });
