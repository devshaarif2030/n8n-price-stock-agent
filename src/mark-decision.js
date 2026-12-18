// Mark Decision: write the owner's answer back to the Price_Log row.
const a = $('Read Answer').first().json;
const row = { decision_id: a.ref_id, status: a.status, decided_at: a.decided_at };
if (a.approved) row.new_price = a.proposed_price;
return [{ json: row }];
