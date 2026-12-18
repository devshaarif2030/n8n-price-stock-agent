// Split Products: one item per demo product for the Products tab.
return ($input.first().json.products || []).map(p => ({ json: p }));
