// Build Situations: joins the store catalog with the competitor feed and works out
// the owner's price band and the stock position for every product.
// Runs once for all items. Input: rows from the Products tab.
const s = $('Store Settings').first().json;
const feed = $('Fetch Competitor Feed').first().json;
const num = v => (v === '' || v === null || v === undefined) ? NaN : Number(String(v).replace(/[$,]/g, ''));
const r2 = v => Math.round(v * 100) / 100;
const ceil2 = v => Math.ceil(v * 100 - 1e-9) / 100;
const median = a => { const b = [...a].sort((x, y) => x - y); const m = Math.floor(b.length / 2); return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };

const maxDisc = num(s.max_discount_pct) / 100;
const minMargin = num(s.min_margin_pct) / 100;
const anomalyPct = num(s.anomaly_pct) / 100;
const runAt = new Date().toISOString();
const runId = 'RUN-' + runAt.replace(/[-:T]/g, '').slice(0, 12);

return $input.all().map(item => {
  const p = item.json;
  const sku = String(p.sku).trim();
  const cost = num(p.cost), base = num(p.base_price), current = num(p.current_price);
  const stock = num(p.stock), ads = num(p.avg_daily_sales);
  const lead = num(p.lead_time_days), moq = num(p.min_order_qty) || 1;

  const offers = [];
  for (const c of (feed.competitors || [])) {
    const o = (c.offers || []).find(x => String(x.sku) === sku);
    if (o) offers.push({ competitor: c.name, price: num(o.price), in_stock: !!o.in_stock });
  }
  const inStock = offers.filter(o => o.in_stock && o.price > 0).sort((a, b) => a.price - b.price);
  const lowest = inStock[0] || null;

  // Owner rules: never more than X% under the regular price, never under Y% margin.
  const floorDiscount = base * (1 - maxDisc);
  const floorMargin = cost / (1 - minMargin);
  const floor = ceil2(Math.max(floorDiscount, floorMargin));
  const floorRule = floorMargin > floorDiscount ? `min ${s.min_margin_pct}% margin` : `max ${s.max_discount_pct}% discount`;
  const ceiling = base;

  // A price far below the other competitors is treated as suspicious (error, clearance, flash sale).
  let anomaly = false, anomalyNote = '';
  if (lowest) {
    const others = inStock.slice(1).map(o => o.price);
    if (others.length && lowest.price < median(others) * (1 - anomalyPct)) {
      anomaly = true;
      anomalyNote = `${lowest.competitor} is ${Math.round((1 - lowest.price / median(others)) * 100)}% below the other competitors`;
    } else if (lowest.price < cost) {
      anomaly = true;
      anomalyNote = `${lowest.competitor} sells below our cost`;
    }
  }

  let position = 'no_competition';
  if (lowest) position = current < lowest.price - 0.005 ? 'cheapest' : (Math.abs(current - lowest.price) < 0.01 ? 'matched' : 'above');

  const daysOfCover = ads > 0 ? stock / ads : 999;
  const reorderPoint = lead + num(s.safety_days);
  const reorderNeeded = daysOfCover <= reorderPoint;
  let reorderQty = 0;
  if (reorderNeeded) {
    const need = Math.ceil(ads * (lead + num(s.cover_days))) - stock;
    reorderQty = Math.max(moq, Math.ceil(need / moq) * moq);
  }

  return { json: {
    run_id: runId, run_at: runAt, feed_day: feed.day, feed_label: feed.label || '',
    sku, product_name: p.product_name, cost, base_price: base, current_price: current,
    stock, avg_daily_sales: ads, lead_time_days: lead, min_order_qty: moq,
    supplier_name: p.supplier_name, supplier_email: p.supplier_email,
    offers, competitors_in_stock: inStock.length,
    lowest_competitor: lowest ? lowest.competitor : '', lowest_price: lowest ? lowest.price : null,
    position, floor_price: floor, floor_rule: floorRule, ceiling_price: ceiling,
    anomaly, anomaly_note: anomalyNote,
    days_of_cover: Math.round(daysOfCover * 10) / 10, reorder_needed: reorderNeeded, reorder_qty: reorderQty,
  } };
});
