import { buildApp } from './app';
import { env, validateEnv } from './config/env';

async function main() {
  // Validate environment
  validateEnv();

  // Build and start app
  const app = await buildApp();

  try {
    await app.listen({
      port: env.PORT,
      host: '0.0.0.0', // Listen on all interfaces for LAN access
    });

    console.log(`
╔═══════════════════════════════════════════════════════╗
║           Life Tracker Backend Started                ║
╠═══════════════════════════════════════════════════════╣
║  Local:    http://localhost:${env.PORT}                    ║
║  Network:  http://0.0.0.0:${env.PORT}                      ║
║  Env:      ${env.NODE_ENV.padEnd(42)}║
╚═══════════════════════════════════════════════════════╝
    `);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

main();
