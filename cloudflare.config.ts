import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
  accountId: 'YOUR_CLOUDFLARE_ACCOUNT_ID',
  worker: {
    name: 'llctotalcost',
    entrypoint: './src/worker.ts',
    compatibilityDate: '2026-11-30',
    domains: ['llctotalcost.com', 'www.llctotalcost.com'],
    assets: {
      runWorkerFirst: true,
      notFoundHandling: '404-page',
    },
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1({
        id: '06edf552-3298-4b5b-ac96-f37e3fe3d876',
        name: 'llctotalcost-db',
      }),
      ADMIN_PASSWORD: bindings.secret(),
      SESSION_SECRET: bindings.secret(),
      RESEND_API_KEY: bindings.secret(),
      // CREEM_WEBHOOK_SECRET: bindings.secret(), // Uncomment & bind real whsec_... in .env.secrets when Creem Live is enabled
    },
  },
});
