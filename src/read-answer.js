// Read Answer: what the owner clicked. No click before the time limit = expired.
const req = $('Approval Request').first().json;
const ans = $input.first().json.data || {};
const approved = ans.approved === true || ans.approved === 'true';
const status = ans.approved === undefined ? 'expired' : (approved ? 'approved' : 'rejected');
return [{ json: { ...req, approved, status, decided_at: ans.respondedAt || new Date().toISOString() } }];
