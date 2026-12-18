// Price Approvals: one approval request per decision that broke a rule.
const s = $('Store Settings').first().json;
const m = v => '$' + Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
return $input.all()
  .filter(i => i.json.decision === 'needs_approval')
  .map(({ json: d }) => ({ json: {
    kind: 'price',
    ref_id: d.decision_id,
    sku: d.sku,
    proposed_price: d.proposed_price,
    sheet_url: s.sheet_url,
    owner_email: s.owner_email,
    from_email: s.from_email,
    subject: `Approve price change? ${d.product_name}: ${m(d.old_price)} to ${m(d.proposed_price)}`,
    message: [
      `${s.store_name}: the price agent wants to change a price, but it breaks one of your rules.`,
      ``,
      `Product: ${d.product_name} (${d.sku})`,
      `Now: ${m(d.old_price)}   Proposed: ${m(d.proposed_price)} (${d.change_pct}%)`,
      `Lowest competitor in stock: ${d.lowest_price === '' ? 'none' : m(d.lowest_price) + ' at ' + d.lowest_competitor}`,
      `Margin at the new price: ${d.margin_pct}%   Stock: ${d.stock} units`,
      ``,
      `Rule: ${d.rule_check}`,
      `Agent's reason: ${d.reason}`,
      ``,
      `Approve sets the price to ${m(d.proposed_price)}. Reject keeps ${m(d.old_price)}.`,
    ].join('\n'),
  } }));
