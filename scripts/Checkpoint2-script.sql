-- =====    Section 1    =====

-- Admin View
SELECT * FROM users; -- Admin view of all users

-- Almond varieties with a profit per lb of at least $0.20
SELECT variety_name 
FROM almonds
WHERE est_profit_per_lb > 0.2;

-- Insert new user profile for admin
INSERT INTO users (full_name, email, role, password)
VALUES ('Adrian Garcia', 'agarcia@gmail.com', 'admin', 'admin321'); -- a new user would input their own attributes here

-- Insert new product with all attributes added
INSERT INTO almonds (variety_name, est_yield_lbs_per_acre, est_profit_per_lb, est_profit_per_acre)
VALUES ('Yosemite', 2450.0, 0.30, 3850.0); -- new almond type would be added manually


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

-- Aggregate acreage of each field
SELECT ranches.id AS ranch_id, ranches.ranch_name, COUNT(field_blocks.id) AS field_blocks, SUM(field_blocks.acreage) AS total_acreage
FROM ranches
JOIN field_blocks ON ranches.id = field_blocks.ranch_id
GROUP BY ranches.id, ranches.ranch_name 
ORDER BY total_acreage DESC; -- orders them from greatest to least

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