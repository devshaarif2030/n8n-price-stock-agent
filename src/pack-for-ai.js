// Pack for AI: one compact table for all products, so the agent makes every pricing
// decision in a single model call.
const s = $('Store Settings').first().json;
const money = v => (v === null || v === undefined || isNaN(v)) ? 'n/a' : '$' + Number(v).toFixed(2);
const lines = $input.all().map(({ json: p }) => {
  const comps = p.offers.length
    ? p.offers.map(o => `${o.competitor.replace(' (fictional)', '')} ${money(o.price)}${o.in_stock ? '' : ' OUT OF STOCK'}`).join('; ')
    : 'none listed';
  return [
    `SKU ${p.sku} | ${p.product_name}`,
    `  our price ${money(p.current_price)}, regular ${money(p.base_price)}, cost ${money(p.cost)}`,
    `  competitors: ${comps}`,
    `  lowest in stock: ${p.lowest_price === null ? 'none' : money(p.lowest_price) + ' at ' + p.lowest_competitor.replace(' (fictional)', '')} | our position: ${p.position}`,
    `  allowed price band: ${money(p.floor_price)} to ${money(p.ceiling_price)} (floor set by ${p.floor_rule})`,
    `  our stock ${p.stock} units, sells ${p.avg_daily_sales}/day, ${p.days_of_cover} days of cover, restock takes ${p.lead_time_days} days`,
    p.anomaly ? `  WARNING: ${p.anomaly_note}` : '',
  ].filter(Boolean).join('\n');
});
return [{ json: {
  store_name: s.store_name,
  strategy: s.strategy,
  max_discount_pct: s.max_discount_pct,
  min_margin_pct: s.min_margin_pct,
  product_count: lines.length,
  products_text: lines.join('\n\n'),
} }];
