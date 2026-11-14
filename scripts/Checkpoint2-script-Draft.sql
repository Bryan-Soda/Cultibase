-- =====    Section 1    =====

-- Almond varieties with a profit per lb of at least $0.20
SELECT variety_name 
FROM almonds
WHERE est_profit_per_lb > 0.2;


-- =====    Section 2    =====

-- Popular product by name
SELECT p.product_name, COUNT(p.id) as number_of_items
FROM inventories as I
JOIN products as p ON I.product_id = p.id
GROUP BY product_name;

-- Highlights which ranch has had inventory dropped below threshold
SELECT user.id ,r.ranch_name, user.full_name, user.email 
FROM ranches AS r
JOIN users AS user ON r.owner_id = user.id
JOIN inventories AS inv ON r.id = inv.ranch_id
WHERE inv.current_stock < inv.threshold
GROUP BY user.id;

-- Field Block summary by Manager
SELECT fb.id AS Field_block_id, fb.acreage, cr.work_date
FROM field_blocks fb
JOIN crews cr ON fb.id = cr.field_id
JOIN crew_members cm ON cr.id = cm.crew_id
WHERE fb.managers_id = 14
ORDER BY Field_block_id ASC;

-- Average crew size within a specific ranch
DROP VIEW IF EXISTS all_workers;

CREATE VIEW crew_size AS
    SELECT cr.field_id, cr.id AS crew_id, COUNT(cm.worker_id) AS worker_count
    FROM crews cr
    JOIN crew_members cm ON cr.id = cm.crew_id
    GROUP BY cr.field_id, cr.id;

SELECT AVG(cs.worker_count) AS avg_crew_size
FROM field_blocks fb
JOIN crew_size cs ON fb.id = cs.field_id
WHERE fb.ranch_id = 3; -- This value would change depending on which user is viewing

-- =====    Section 3    =====

-- Correlated subquery with EXISTS; Finds fields that have a crew assigned to it
SELECT f.id AS Field_block_id, ranch_id
FROM field_blocks AS f
WHERE EXISTS (
    SELECT 1 
    FROM crews AS c
    WHERE c.field_id = f.id
    );

-- Inventory status Dashboard 
SELECT r.id AS Ranch_id, p.product_name ,i.current_stock, i.threshold AS threshold, 
    CASE
        WHEN current_stock < threshold THEN 'Critically Low' -- When stock is below threshold
        WHEN current_stock < (threshold * 1.1) THEN 'Low Stock' --When stock is nearing the threshold
        ELSE 'Healthy Stock'
    END AS stock_status
FROM inventories AS i
JOIN ranches AS r ON i.ranch_id = r.id
JOIN products AS p ON i.product_id = p.id
WHERE r.id = 1 -- This can be removed/changed to see all statuses of the ranches, but in deployment, each ranch can only see their own respective dashboard
ORDER BY r.id ASC;

-- Gather all HR entities of a given ranch

SELECT full_name, role
FROM all_workers
WHERE ranch_id = 1; -- Dependent on what ranch user is a part of

DROP VIEW IF EXISTS all_workers;     

CREATE VIEW all_workers AS
    SELECT r.id AS ranch_id, u.full_name, role
    FROM users u
    JOIN ranches r ON u.id = r.owner_id
    
    UNION
    
    SELECT fb.ranch_id,full_name, role
    FROM users u 
    JOIN field_blocks fb ON u.id = fb.managers_id
    
    UNION
    
    SELECT fb.ranch_id, full_name, role
    FROM users u 
    JOIN crews c ON u.id = c.supervisor_id
    JOIN field_blocks fb ON c.field_id = fb.id
    
    UNION
    
    SELECT fb.ranch_id, w.full_name, 'Worker' AS role
    FROM workers w
    JOIN crew_members cm ON w.id = cm.worker_id
    JOIN crews c ON c.id = cm.crew_id
    JOIN field_blocks fb ON c.field_id = fb.id;

-- Almond varities not planted at any field blocks from a particular ranch
SELECT variety_name
FROM almonds

EXCEPT

SELECT a.variety_name
FROM field_plantings fp
JOIN field_blocks fb ON fb.id = fp.field_id 
JOIN almonds a ON fp.almond_id = a.id
WHERE fb.ranch_id = 1; -- This ranch_id can change depending on ranch

-- Compute potential estimated profit for all fieldblocks by a particular ranch
SELECT field_id , SUM((a.est_yield_lbs_per_acre * a.est_profit_per_lb * fb.acreage * (fp.row_percentage/100) )) AS potential_profit
FROM field_plantings fp 
JOIN almonds a ON a.id = fp.almond_id
JOIN field_blocks fb ON fp.field_id = fb.id
WHERE fb.ranch_id = 1 -- Ranch id will change respective to each user 
GROUP BY field_id
ORDER BY field_id ASC;

-- Trigger for new spray tuples
CREATE TRIGGER validate_ranch_inventory_insert
BEFORE INSERT ON chem_applications
FOR EACH ROW
BEGIN
    SELECT RAISE(ABORT, 'Inventory Violation')
    WHERE(
        SELECT ranch_id 
        FROM field_blocks 
        WHERE id = NEW.field_block_id) !=
        (SELECT ranch_id
        FROM inventories
        WHERE id = NEW.inventory_id);
END;

-- Trigger for edits to exisitng spray records
CREATE TRIGGER validate_ranch_inventory_update
BEFORE UPDATE OF inventory_id, field_block_id ON chem_applications
FOR EACH ROW
BEGIN
    SELECT RAISE(ABORT, 'Inventory Violation')
    WHERE(
        SELECT ranch_id 
        FROM field_blocks 
        WHERE id = NEW.field_block_id) 
        !=
        (SELECT ranch_id
        FROM inventories
        WHERE id = NEW.inventory_id);
END;


