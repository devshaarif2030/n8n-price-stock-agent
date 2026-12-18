// Set New Price: the approved price for the Products tab.
const a = $('Read Answer').first().json;
return [{ json: { sku: a.sku, current_price: a.proposed_price, last_price_change: `${a.decided_at} owner approved $${Number(a.proposed_price).toFixed(2)} (${a.ref_id})` } }];
