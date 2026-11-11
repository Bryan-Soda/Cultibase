-- =====    Section 1    =====

-- Almond varieties with a profit per lb of at least $0.20
SELECT variety_name 
FROM almonds
WHERE est_profit_per_lb > 0.2;

-- Insert New User profile

-- Insert New product

-- Aggregate acreage of each field


-- =====    Section 2    =====

-- Popular product by name
SELECT p.product_name, COUNT(p.id) as number_of_items
FROM inventories as I
JOIN products as p ON I.product_id = p.id
GROUP BY product_name;

-- Highlights where a product in a ranches' inventory dropped below threshold
SELECT user.id ,r.ranch_name, user.full_name, user.email 
FROM ranches AS r
JOIN users AS user ON r.owner_id = user.id
JOIN inventories AS inv ON r.id = inv.ranch_id
WHERE inv.current_stock < inv.threshold
GROUP BY user.id;

-- Potential profit per ranch

-- =====    Section 3    =====

-- Correlated subquery with EXISTS; Finds fields that have a crew assigned to it
SELECT f.id AS Field_block_id, ranch_id
FROM field_blocks AS f
WHERE EXISTS (
    SELECT 1 
    FROM crews AS c
    WHERE c.field_id = f.id
    );