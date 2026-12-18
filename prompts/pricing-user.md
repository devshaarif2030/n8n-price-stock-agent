Store: {{ $json.store_name }}
Strategy: {{ $json.strategy }}
Owner rules: never more than {{ $json.max_discount_pct }}% below the regular price, never below {{ $json.min_margin_pct }}% margin. The allowed band per product already includes both rules.

{{ $json.product_count }} PRODUCTS

{{ $json.products_text }}
