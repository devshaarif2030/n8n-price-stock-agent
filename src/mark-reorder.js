// Mark Reorder: write the owner's answer back to the Reorders row.
const a = $('Read Answer').first().json;
return [{ json: { reorder_id: a.ref_id, status: a.approved ? 'sent' : a.status, decided_at: a.decided_at } }];
