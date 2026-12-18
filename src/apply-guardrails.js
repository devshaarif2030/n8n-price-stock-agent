// Apply Guardrails: the AI picks a move for each product, this code checks it
// against the owner's rules. Inside the rules = applied. Outside = owner approval.
const s = $('Store Settings').first().json;
const situations = $('Build Situations').all().map(i => i.json);
const out = $input.first().json.output || $input.first().json;
const decisions = {};
for (const d of (out.decisions || [])) decisions[String(d.sku).trim()] = d;
const r2 = v => Math.round(v * 100) / 100;
const pct = (a, b) => b ? Math.round((a - b) / b * 1000) / 10 : 0;

return situations.map((p, i) => {
  const d = decisions[p.sku];
  let action = d ? String(d.action) : 'hold';
  let proposed = d && !isNaN(Number(d.proposed_price)) ? r2(Number(d.proposed_price)) : p.current_price;
  let reason = d ? d.reason : 'No decision from the AI, price kept.';
  let decision, rule = 'ok', status;

  if (action === 'hold') proposed = p.current_price;

  if (p.stock <= 0 && proposed < p.current_price) {
    decision = 'no_change'; rule = 'out of stock: no price cut'; proposed = p.current_price; status = 'held';
  } else if (Math.abs(proposed - p.current_price) < 0.01 && action !== 'ask_owner') {
    decision = 'no_change'; status = 'held';
  } else if (p.anomaly && proposed < p.current_price) {
    decision = 'needs_approval'; rule = 'suspicious competitor price: ' + p.anomaly_note; status = 'waiting';
  } else if (proposed < p.floor_price) {
    decision = 'needs_approval'; rule = `below floor ${'$' + p.floor_price.toFixed(2)} (${p.floor_rule})`; status = 'waiting';
  } else if (proposed > p.ceiling_price) {
    decision = 'needs_approval'; rule = `above regular price ${'$' + p.ceiling_price.toFixed(2)}`; status = 'waiting';
  } else if (action === 'ask_owner') {
    decision = 'needs_approval'; rule = 'AI asked the owner'; status = 'waiting';
  } else {
    decision = 'auto_applied'; status = 'applied';
  }

  const newPrice = decision === 'auto_applied' ? proposed : p.current_price;
  return { json: {
    decision_id: `${p.run_id}-${String(i + 1).padStart(2, '0')}`,
    run_id: p.run_id, run_at: p.run_at, feed_day: p.feed_day,
    sku: p.sku, product_name: p.product_name, cost: p.cost,
    old_price: p.current_price, lowest_competitor: p.lowest_competitor, lowest_price: p.lowest_price ?? '',
    competitors_in_stock: p.competitors_in_stock,
    floor_price: p.floor_price, ceiling_price: p.ceiling_price,
    ai_action: action, proposed_price: proposed, new_price: newPrice,
    change_pct: pct(proposed, p.current_price),
    margin_pct: Math.round((proposed - p.cost) / proposed * 1000) / 10,
    decision, rule_check: rule, reason, status,
    stock: p.stock, days_of_cover: p.days_of_cover, lead_time_days: p.lead_time_days,
    reorder_needed: p.reorder_needed, reorder_qty: p.reorder_qty,
    supplier_name: p.supplier_name, supplier_email: p.supplier_email,
    decided_at: decision === 'auto_applied' ? p.run_at : '',
  } };
});
