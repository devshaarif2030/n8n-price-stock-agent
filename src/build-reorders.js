// Build Reorders: groups every low-stock product by supplier and drafts one
// purchase order email per supplier. Nothing is sent until the owner approves.
const s = $('Store Settings').first().json;
const m = v => '$' + Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const low = $input.all().map(i => i.json).filter(d => d.reorder_needed);
const bySupplier = {};
for (const d of low) (bySupplier[d.supplier_name] ||= []).push(d);

return Object.entries(bySupplier).map(([supplier, items], idx) => {
  const runId = items[0].run_id;
  const poId = `PO-${runId.slice(4, 12)}-${String(idx + 1).padStart(2, '0')}`;
  const total = items.reduce((t, d) => t + d.reorder_qty * d.cost, 0);
  const lines = items.map(d =>
    `- ${d.sku} ${d.product_name}: ${d.reorder_qty} units x ${m(d.cost)} = ${m(d.reorder_qty * d.cost)}` +
    (d.stock <= 0 ? '  (we are out of stock, please ship first)' : ''));
  const emailSubject = `Purchase order ${poId} from ${s.store_name}`;
  const emailBody = [
    `Hi ${supplier} team,`,
    ``,
    `Please confirm stock and a ship date for this order:`,
    ``,
    ...lines,
    ``,
    `Order total: ${m(total)} (at our last unit costs, please flag any change)`,
    `PO reference: ${poId}`,
    ``,
    `Thanks,`,
    `${s.owner_name}`,
    `${s.store_name}`,
  ].join('\n');
  const why = items.map(d => `- ${d.sku}: ${d.stock} left, ${d.days_of_cover} days of cover, restock takes ${d.lead_time_days} days`);
  return { json: {
    kind: 'reorder',
    ref_id: poId,
    run_id: runId,
    run_at: items[0].run_at,
    supplier_name: supplier,
    supplier_email: items[0].supplier_email,
    skus: items.map(d => `${d.sku} x${d.reorder_qty}`).join(', '),
    order_total: Math.round(total * 100) / 100,
    email_subject: emailSubject,
    email_body: emailBody,
    sheet_url: s.sheet_url,
    owner_email: s.owner_email,
    from_email: s.from_email,
    demo_redirect: s.demo_redirect_supplier_emails,
    subject: `Approve reorder? ${supplier}, ${items.length} products, ${m(total)}`,
    message: [`Stock is running low:`, ...why, ``, `Draft email to ${items[0].supplier_email}:`, ``, `Subject: ${emailSubject}`, ``, emailBody, ``, `Approve sends this email to the supplier. Reject drops it.`].join('\n'),
    status: 'waiting',
  } };
});
