// Product Updates: only the columns the agent may change in the Products tab.
return $input.all().map(({ json: d }) => {
  const row = {
    sku: d.sku,
    current_price: d.new_price,
    lowest_competitor: d.lowest_price === '' ? 'none in stock' : `$${Number(d.lowest_price).toFixed(2)} ${d.lowest_competitor}`,
    last_checked: d.run_at,
  };
  if (d.decision === 'auto_applied') row.last_price_change = `${d.run_at} $${d.old_price.toFixed(2)} -> $${d.new_price.toFixed(2)} (agent)`;
  return { json: row };
});
