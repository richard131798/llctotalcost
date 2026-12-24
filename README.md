# LLCTotalCost

Compare 2026 US LLC formation fees, annual reports, franchise taxes, foreign qualification traps, and Non-Resident Form 5472 costs across all 50 states and DC.

**Live Web App:** [https://llctotalcost.com/](https://llctotalcost.com/)

## Key Highlights
- **Free & Browser-First**: Runs directly in the browser with zero signup required.
- **Fast Edge Delivery**: Built with Astro static generation and Cloudflare Workers.
- **Read-Only MCP Server**: Exposes a public Streamable HTTP Model Context Protocol endpoint at `https://llctotalcost.com/mcp` (server card: `https://llctotalcost.com/mcp/server-card`).

## Local Development
```bash
npm install
npm run dev
npm run build
```

## Configuration
Copy `wrangler.toml` / `wrangler.jsonc` placeholders (`YOUR_CLOUDFLARE_ACCOUNT_ID`, `YOUR_D1_DATABASE_ID`) to your own Cloudflare account before deploying.

---
Website: https://llctotalcost.com/
