// Build Summary: one short email to the owner after every run.
const s = $('Store Settings').first().json;
const all = $input.all().map(i => i.json);
const m = v => '$' + Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const applied = all.filter(d => d.decision === 'auto_applied');
const waiting = all.filter(d => d.decision === 'needs_approval');
const held = all.filter(d => d.decision === 'no_change');
const low = all.filter(d => d.reorder_needed);
const row = d => `- ${d.product_name}: ${m(d.old_price)} to ${m(d.proposed_price)}. ${d.reason}`;
const text = [
  `${s.store_name}: daily price and stock check (${all[0].run_id})`,
  ``,
  `${all.length} products checked against 3 competitors.`,
  `${applied.length} prices changed inside your rules, ${waiting.length} need your approval, ${held.length} kept, ${low.length} low on stock.`,
  ``,
  applied.length ? `CHANGED\n${applied.map(row).join('\n')}` : null,
  waiting.length ? `\nWAITING FOR YOU (separate emails)\n${waiting.map(d => row(d) + ` Rule: ${d.rule_check}.`).join('\n')}` : null,
  low.length ? `\nLOW STOCK (reorder drafts sent for approval)\n${low.map(d => `- ${d.product_name}: ${d.stock} left, ${d.days_of_cover} days of cover, order ${d.reorder_qty}`).join('\n')}` : null,
  ``,
  `Full log: ${s.sheet_url}`,
].filter(x => x !== null).join('\n');
return [{ json: { owner_email: s.owner_email, from_email: s.from_email, subject: `Price check: ${applied.length} changed, ${waiting.length} need you, ${low.length} low stock`, text } }];
