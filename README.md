# AI Price & Stock Agent (n8n)

An n8n agent for an online store. Every morning it checks competitor prices and stock, changes prices inside the owner's rules, drafts supplier reorders when stock runs low and asks the owner to approve anything outside the rules.

<!-- SCREENSHOT: docs/01-flow.png -->

## The problem

A small store owner with 20+ products can't check 3 competitors every morning. Prices drift, a competitor runs a sale, a product sells out and nobody notices for days.

That costs more now than it used to. Shoppers compare prices in seconds, and AI shopping assistants skip a product that is overpriced or out of stock.

The usual fix is a repricing tool that follows the cheapest competitor down to zero margin. Owners don't trust it, so they turn it off.

## What it does

1. **Every day at 8 AM** (or on demand) it reads the store catalog: cost, regular price, current price, stock, daily sales, supplier.
2. **Checks 3 competitors** for each product: price and in stock or not.
3. **Works out the owner's price band** for each product in code. Example rules: never more than 10% under the regular price, never under 20% margin. The stricter rule sets the floor.
4. **The AI agent picks a move** for every product: match, raise, hold or ask the owner, with a one-line reason. One Gemini call for all 20 products.
5. **Code checks every move against the rules.** Inside the band: the price changes. Outside the band, or a competitor price that looks like an error: the owner gets an Approve / Reject email.
6. **Low stock:** when days of stock left drop under the restock time + 7 days, it works out the order quantity and drafts one purchase order email per supplier. Nothing goes to a supplier until the owner approves.
7. **Logs every decision** to Google Sheets and emails the owner a short daily summary.

The AI decides. The code enforces the rules. The owner approves the exceptions.

## Rules the code enforces (not the AI)

```
floor   = max(regular price x (1 - max discount), cost / (1 - min margin))
ceiling = regular price

auto change  if floor <= new price <= ceiling
ask owner    if new price < floor, new price > ceiling, or the AI says ask_owner
ask owner    if the price cut follows a suspicious competitor price
             (25%+ under the other competitors, or under our cost)
never cut    the price of a product that is out of stock
```

```
days of cover = stock / average daily sales
reorder when    days of cover <= lead time + safety days (7)
order quantity  = daily sales x (lead time + 30 days) - stock,
                  rounded up to the supplier's minimum order quantity
```

All numbers are in the `Store Settings` node. Change them without touching the prompt.

## Demo

<!-- DEMO RESULTS: filled in from the real run only -->

Demo store: **Brightline Kitchen Co.**, a fictional US kitchen appliance store with 20 products. The 3 competitors (Maple Street Home, Orbit Appliance Outlet, Cartwell Direct) are fictional too. Their prices come from the JSON feeds in [`demo/feeds/`](demo/feeds), not from any real store. Supplier addresses use `example.com`, which the workflow never emails.

## Workflows

| File | What it does |
|---|---|
| `workflows/00-setup-sheet.json` | Run once. Creates the `Products`, `Price_Log` and `Reorders` tabs and loads the 20 demo products |
| `workflows/01-daily-price-stock-check.json` | Daily at 8 AM (or `Run Now`). Competitor check, AI decisions, guardrails, price updates, log, reorder drafts, summary email |
| `workflows/02-owner-approval.json` | Called by 01 for each exception. Approve / Reject email, then updates the price or sends the purchase order |

## Stack

- n8n (self-hosted, Docker)
- Google Gemini (`gemini-flash-lite-latest`) via the n8n Gemini Chat Model node, structured output
- Google Sheets (service account) as the store catalog and the log
- SMTP, with n8n's Send and Wait for approval emails

## Setup

1. **Google Sheet:** create an empty sheet and share it with your Google service account email (Editor).
2. **Import** the 3 JSON files: Workflows > Add workflow > `...` > Import from File. Import `02` first.
3. **Credentials** (create in n8n, then select on each red node):
   - Google Service Account (all Google Sheets nodes)
   - Google Gemini (PaLM) API (Gemini Chat Model). Free key from Google AI Studio.
   - SMTP (Email Summary, Ask Owner, Send Purchase Order)
4. **Settings:**
   - `00`: put your sheet URL in `Setup Settings`.
   - `01`: in `Store Settings` set `sheet_url`, `owner_email`, `owner_name`, `from_email` and your rules.
   - `01`: in `Ask Owner: Prices` and `Ask Owner: Reorders` pick the workflow `Price & Stock Agent - Owner Approval`.
5. Run `00` once.
6. Open `01` and click `Execute workflow`. `feed_day` 1 is the first demo day, 2 is the next morning.
7. Check your inbox: the summary, one email per price exception and one per supplier reorder.
8. Publish `01` and `02` for the daily schedule.

The approval buttons open your n8n URL, so set `WEBHOOK_URL` if n8n runs behind a domain.

## Using it with a real store

- **Catalog:** swap `Get Products` and the two Sheets update nodes for the Shopify or WooCommerce nodes. The columns map to product fields (price, regular price, inventory). Keep cost, daily sales and lead time in your own sheet or metafields.
- **Competitor prices:** replace `Fetch Competitor Feed` with your source: a price monitoring API, a Google Shopping data provider or your own scraper. Return the same JSON shape: competitor, SKU or GTIN, price, in stock. Check each site's terms before you collect prices from it.
- **Approvals:** the Send and Wait node also works with Slack, Telegram and Gmail.

## Limits

- Matching is by SKU in the demo. Real stores should match competitors by GTIN or UPC.
- One competitor feed per run. Prices that change during the day are picked up the next run.
- The AI can misjudge a case. That is why every move goes through the code rules and every exception goes to the owner.
- Gemini free tier can return 503 "high demand". The AI node retries 4 times, 5 seconds apart.
- Approval emails expire after 24 hours. The row is marked `expired` and the price stays.
- This is a portfolio demo with fictional data, not a tested production repricer.

## Sheet columns

See [`sheet/columns.tsv`](sheet/columns.tsv).

## License

MIT. Built by [Muhammad Shaarif](https://devshaarif.com).
