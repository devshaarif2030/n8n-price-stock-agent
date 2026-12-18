// Reorder Log Rows: the columns for the Reorders tab.
return $input.all().map(({ json: r }) => ({ json: {
  reorder_id: r.ref_id, run_id: r.run_id, run_at: r.run_at,
  supplier_name: r.supplier_name, supplier_email: r.supplier_email,
  skus: r.skus, order_total: r.order_total, email_subject: r.email_subject,
  status: 'waiting', decided_at: '',
} }));
