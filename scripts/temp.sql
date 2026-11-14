-- =====    Section 1    =====




-- =====    Section 2    =====

-- Find workers with an hourly rate above the average (can be used for identifying spray-certified workers via hourly rate)
SELECT id, full_name, hourly_rate
FROM workers
WHERE hourly_rate > (SELECT AVG(hourly_rate) FROM workers);

-- Supervisors and the field blocks those supervisors are in charge of
SELECT users.id AS supervisor_id, users.full_name AS supervisor_name, COUNT(crews.id) AS field_blocks
FROM users
JOIN crews ON users.id = crews.supervisor_id
GROUP BY users.id, users.full_name;

-- Find all field blocks whose acreage is larger than the average acreage of all field blocks, using a scalar subquery in the WHERE clause.
SELECT acreage, ranch_id, managers_id
FROM field_blocks
WHERE acreage > (SELECT AVG(acreage) FROM field_blocks)
AND ranch_id == 2 -- based on which owner is viewing their ranch
ORDER BY acreage DESC;

-- =====    Section 3    =====

-- Ranch 1 inventory and seeing which chemicals are in that ranch inventory (manager view)
SELECT products.product_name
FROM inventories i
JOIN products ON products.id = i.product_id
WHERE i.ranch_id = 1 -- changes based on ranch number; manager view only however

INTERSECT

SELECT product_name
FROM products
WHERE category = 'fertilizer'; -- changes based on what the manager is looking for in inventory

-- Rankings of field_blocks for ranches based on projected profits
SELECT fb.ranch_id,
       fb.id AS field_block_id,
       (SUM(a.est_yield_lbs_per_acre * a.est_profit_per_lb * fb.acreage * (fp.row_percentage/100.0))) AS projected_profit,
       DENSE_RANK() OVER (
           PARTITION BY fb.ranch_id
           ORDER BY SUM(a.est_yield_lbs_per_acre * a.est_profit_per_lb * fb.acreage * (fp.row_percentage/100.0)) DESC
       ) AS profit_rank
FROM field_plantings fp
JOIN almonds a ON a.id = fp.almond_id
JOIN field_blocks fb ON fb.id = fp.field_id
WHERE fb.ranch_id == 1 -- changes based on the owner since they have their own ranch view (e.g ranch 2 has a different view)
GROUP BY fb.ranch_id, fb.id
ORDER BY fb.ranch_id, profit_rank;

-- Consume inventory on chemical application (fires on each new row inserted into chem_applications)
DROP TRIGGER IF EXISTS consume_inventory_on_application; -- removes the old copy
CREATE TRIGGER consume_inventory_on_application -- creates a new copy
AFTER INSERT ON chem_applications
FOR EACH ROW
BEGIN
    -- Updates the inventory on usage
    UPDATE inventories
    SET current_stock = current_stock - NEW.amount_applied
    WHERE id = NEW.inventory_id;

    -- Does not allow the stock to fall below zero when overapplied
    UPDATE inventories
    SET current_stock = 0
    WHERE id = NEW.inventory_id AND current_stock < 0;

END;