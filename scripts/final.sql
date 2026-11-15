-- ============================================================================
-- CSE 111 Fall 2026: Project Checkpoint 2 Script
-- Project Title: Cultibase
-- Team Members: Bryan Soto, Adrian Garcia
-- File: Checkpoint2-script.sql
-- ============================================================================

-- ============================================================================
-- SCHEMA MODIFICATIONS SINCE CHECKPOINT 1
-- ============================================================================
-- Modifications:
-- 1. Attribute within Almond relation renamed to "est_yield_lbs_per_acre"
-- 2. Attribute est_cost_per_acre removed due to being redundant
-- 3. Many attributes from Inventories were transferred to their own Products relation as to remove redundant information
-- 4. "is_active" attribute was removed from Workers relation as we noticed none of our feature rely on it
-- 5. "hours_approval_status" attribute removed from Chemical_application as it was redundant information.
-- ============================================================================

-- ============================================================================
-- MEMBER CONTRIBUTIONS SUMMARY (GROUPED AT THE TOP)
-- ============================================================================
-- Identify the member contributions to each query or modification statement
-- below. Each statement must sum to 100% across the 2 team members.
--
-- SECTION 1: SIMPLE STATEMENTS
-- Statement 01: Bryan Soto: 50%, Adrian Garcia: 50%
-- Statement 02: Bryan Soto: 50%, Adrian Garcia: 50%
-- Statement 03: Bryan Soto: 50%, Adrian Garcia: 50%
-- Statement 04: Bryan Soto: 50%, Adrian Garcia: 50%
-- Statement 05: Bryan Soto: 50%, Adrian Garcia: 50%
-- Statement 06: Bryan Soto: 50%, Adrian Garcia: 50%
-- Statement 07: Bryan Soto: 50%, Adrian Garcia: 50%
-- Statement 08: Bryan Soto: 50%, Adrian Garcia: 50%
-- Statement 09: Bryan Soto: 50%, Adrian Garcia: 50%
-- Statement 10: Bryan Soto: 50%, Adrian Garcia: 50%
--
-- SECTION 2: INTERMEDIATE STATEMENTS
-- Statement 11: Bryan Soto: 50%, Adrian Garcia: 50%
-- Statement 12: Bryan Soto: 50%, Adrian Garcia: 50%
-- Statement 13: Bryan Soto: 50%, Adrian Garcia: 50%
-- Statement 14: Bryan Soto: 50%, Adrian Garcia: 50%
-- Statement 15: Bryan Soto: 50%, Adrian Garcia: 50%
-- Statement 16: Bryan Soto: 50%, Adrian Garcia: 50%
-- Statement 17: Bryan Soto: 50%, Adrian Garcia: 50%
-- Statement 18: Bryan Soto: 50%, Adrian Garcia: 50%
-- Statement 19: Bryan Soto: 50%, Adrian Garcia: 50%
-- Statement 20: Bryan Soto: 50%, Adrian Garcia: 50%
-- Statement 21: Bryan Soto: 50%, Adrian Garcia: 50%
--
-- SECTION 3: COMPLEX STATEMENTS
-- Statement 22: Bryan Soto: 50%, Adrian Garcia: 50%
-- Statement 23: Bryan Soto: 50%, Adrian Garcia: 50%
-- Statement 24: Bryan Soto: 50%, Adrian Garcia: 50%
-- Statement 25: Bryan Soto: 50%, Adrian Garcia: 50%
-- Statement 26: Bryan Soto: 50%, Adrian Garcia: 50%
-- Statement 27: Bryan Soto: 50%, Adrian Garcia: 50%
-- Statement 28: Bryan Soto: 50%, Adrian Garcia: 50%
-- Statement 29: Bryan Soto: 50%, Adrian Garcia: 50%
-- Statement 30: Bryan Soto: 50%, Adrian Garcia: 50%
-- Statement 31: Bryan Soto: 50%, Adrian Garcia: 50%
-- Statement 32: Bryan Soto: 50%, Adrian Garcia: 50%
-- ============================================================================

-- Ensure SQLite foreign key constraints are enforced
PRAGMA foreign_keys = ON;

-- Set output format for readability during evaluation
.headers on
.mode column


-- ============================================================================
-- SECTION 1: SIMPLE STATEMENTS (Roughly 10 Statements)
-- Focus: Single-table projections/filters, simple inserts/updates/deletes, 
--        basic sorting, simple aggregate functions, and pattern matching.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Statement 01: Almond Variety by Profit
-- Explanation: Gathers the almond variety name from the almonds relation that has an
--              estimated profit at or above a given price point. 
-- ----------------------------------------------------------------------------
SELECT variety_name 
FROM almonds
WHERE est_profit_per_lb >= 0.2;

-- ----------------------------------------------------------------------------
-- Statement 02: Viewing all users
-- Explanation: Retrieves all users from the users table for administrative purposes.
-- ----------------------------------------------------------------------------
SELECT * FROM users; -- Admin view of all users

-- ----------------------------------------------------------------------------
-- Statement 02: Adding a new user
-- Explanation: Inserts a new user into the users table with their full name, email, role, and password.
-- ----------------------------------------------------------------------------
INSERT INTO users (full_name, email, role, password)
VALUES ('Adrian Garcia', 'agarcia@gmail.com', 'admin', 'admin321'); -- a new user would input their own attributes here

-- ----------------------------------------------------------------------------
-- Statement 02: Adding a new almond variety
-- Explanation: Inserts a new almond variety into the almonds table with its estimated yield and profit per pound.
-- ----------------------------------------------------------------------------
INSERT INTO almonds (variety_name, est_yield_lbs_per_acre, est_profit_per_lb)
VALUES ('Yosemite', 2450.0, 0.30); -- new almond type would be added manually

-- ----------------------------------------------------------------------------
-- Statement 03: Worker's hourly rate increase
-- Explanation: Increases the hourly rate of all workers by 10%.
-- ----------------------------------------------------------------------------
UPDATE workers 
SET hourly_rate = (hourly_rate * 1.10);

-- ----------------------------------------------------------------------------
-- Statement 04: Promote a worker to spray-certified status
-- Explanation: Updates the status of a specific worker to 'spray-certified'.
-- ----------------------------------------------------------------------------
UPDATE workers 
SET able_to_spray = TRUE 
WHERE id = 39;

-- ----------------------------------------------------------------------------
-- Statement 05: Worker termination/fired
-- Explanation: Deletes a specific worker from the workers table.
-- ----------------------------------------------------------------------------
DELETE FROM workers
WHERE id = 40;

-- ----------------------------------------------------------------------------
-- Statement 06: Retrieve all products from the inventories table
-- Explanation: Managers view all products they have in their ranch inventory.
-- ----------------------------------------------------------------------------
SELECT product_id, current_stock 
FROM inventories 
WHERE ranch_id = 1;

-- ----------------------------------------------------------------------------
-- Statement 07: Retrieve product details for purchase or browsing
-- Explanation: Gets all the details of each product. Useful for the manager view.
-- ----------------------------------------------------------------------------
SELECT product_name, unit_of_measure, unit_cost, category 
FROM products;

-- ----------------------------------------------------------------------------
-- Statement 08: Add a new worker to the workers table
-- Explanation: Adds a new worker with the specified details to the workers table.
-- ----------------------------------------------------------------------------
INSERT INTO workers (id, full_name, hourly_rate, able_to_spray)
VALUES (40, 'John McArthur', 23.00, TRUE);

-- ----------------------------------------------------------------------------
-- Statement 09: Retrieve products with unit cost greater than or equal to 110
-- Explanation: Retrieves the product number, name, and unit cost for products with a unit cost of 110 or more.
-- ----------------------------------------------------------------------------
SELECT id AS product_number, product_name AS product, unit_cost
FROM products
WHERE unit_cost >= 110;

-- ----------------------------------------------------------------------------
-- Statement 10: Retrieve the maximum hourly rate among all workers
-- Explanation: Retrieves the highest hourly rate from the workers table.
-- ----------------------------------------------------------------------------
SELECT MAX(hourly_rate)
FROM workers;


-- ============================================================================
-- SECTION 2: INTERMEDIATE STATEMENTS (Roughly 10 Statements)
-- Focus: Multi-table inner joins, left outer joins, aggregation with GROUP BY 
--        and HAVING, scalar subqueries, table aliasing, and conditional updates.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Statement 11: Count of Products within all Inventories
-- Explanation: Computes the total count of each product within the inventories of all Ranches.
-- ----------------------------------------------------------------------------
SELECT p.product_name, COUNT(p.id) as number_of_items
FROM inventories as I
JOIN products as p ON I.product_id = p.id
GROUP BY product_name;

-- ----------------------------------------------------------------------------
-- Statement 12: Highlight on Ranch where stock is below threshold
-- Explanation: Retrieves owner id's, their ranch, name, and email where they have stock below the their inventory threshold.
-- ----------------------------------------------------------------------------
SELECT user.id ,r.ranch_name, user.full_name, user.email 
FROM ranches AS r
JOIN users AS user ON r.owner_id = user.id
JOIN inventories AS inv ON r.id = inv.ranch_id
WHERE inv.current_stock < inv.threshold
GROUP BY user.id;

-- ----------------------------------------------------------------------------
-- Statement 13: Manager Field Summaries
-- Explanation: Lists the crews and their members of all ranch blocks that the Manager is managing.
-- ----------------------------------------------------------------------------
SELECT fb.id AS Field_block_id, fb.acreage, cr.work_date
FROM field_blocks fb
JOIN crews cr ON fb.id = cr.field_id
JOIN crew_members cm ON cr.id = cm.crew_id
WHERE fb.managers_id = 14 --This would vary
ORDER BY Field_block_id ASC;

-- ----------------------------------------------------------------------------
-- Statement 14: Crew average size
-- Explanation: Computes the average crew size among all field blocks.
-- ----------------------------------------------------------------------------
SELECT AVG(cs.worker_count) AS avg_crew_size
FROM field_blocks fb
JOIN crew_size cs ON fb.id = cs.field_id -- relies on crew_size view
WHERE fb.ranch_id = 3; -- This value would change depending on which user is viewing

-- ----------------------------------------------------------------------------
-- Statement 15: Ranch field block and acreage totals
-- Explanation: Joins ranches to their field blocks and sums each ranch's block count and total acreage, ordered from largest to smallest.
-- ----------------------------------------------------------------------------
SELECT ranches.id AS ranch_id, ranches.ranch_name, COUNT(field_blocks.id) AS field_blocks, SUM(field_blocks.acreage) AS total_acreage
FROM ranches
JOIN field_blocks ON ranches.id = field_blocks.ranch_id
GROUP BY ranches.id, ranches.ranch_name 
ORDER BY total_acreage DESC; -- orders them from greatest to least

-- ----------------------------------------------------------------------------
-- Statement 12: Workers that are paid higher than the average (e.g spray certified workers will fall into this category).
-- Explanation: Uses a subquery to find the overall average hourly rate, then lists the workers whose rate exceeds that average.
-- ----------------------------------------------------------------------------
SELECT id, full_name, hourly_rate
FROM workers
WHERE hourly_rate > (SELECT AVG(hourly_rate) FROM workers);

-- ----------------------------------------------------------------------------
-- Statement 12: Number of crews managed per supervisor
-- Explanation: Joins users to the crews they supervise and counts how many crews each supervisor is responsible for.
-- ----------------------------------------------------------------------------
SELECT users.id AS supervisor_id, users.full_name AS supervisor_name, COUNT(crews.id) AS crews_managed
FROM users
JOIN crews ON users.id = crews.supervisor_id
GROUP BY users.id, users.full_name;

-- ----------------------------------------------------------------------------
-- Statement 12: Field blocks larger than average
-- Explanation: Uses a scalar subquery on average acreage to list a given ranch's field blocks that are larger than the average, going from largest to smallest (e.g Descending order).
-- ----------------------------------------------------------------------------

SELECT acreage, ranch_id, managers_id
FROM field_blocks
WHERE acreage > (SELECT AVG(acreage) FROM field_blocks)
AND ranch_id == 2 -- based on which owner is viewing their ranch
ORDER BY acreage DESC;

-- ----------------------------------------------------------------------------
-- Statement 12: Cost of Chemical Application
-- Explanation: Computes the cost of application for each category. This scope of the cost is for a particular ranch at a time. 
-- ----------------------------------------------------------------------------
SELECT p.category, SUM(p.unit_cost * ca.amount_applied) AS application_cost
FROM ranches r
JOIN inventories i ON r.id = i.ranch_id  
JOIN products p ON i.product_id = p.id
JOIN chem_applications ca ON i.id = ca.inventory_id
WHERE r.id = 1
GROUP BY p.category;
-- ----------------------------------------------------------------------------
-- Statement 12: Almonds at/above average almond profit 
-- Explanation: First computes the average profit of all almonds, and then lists all almonds at or above the average profit.
-- ----------------------------------------------------------------------------
SELECT *
FROM almonds
WHERE est_profit_per_lb >= (
    SELECT AVG(est_profit_per_lb)
    FROM almonds)
ORDER BY est_profit_per_lb DESC;


-- ============================================================================
-- SECTION 3: COMPLEX STATEMENTS (Roughly 10 Statements)
-- Focus: Correlated subqueries (EXISTS/NOT EXISTS), set operations 
--        (UNION, INTERSECT, EXCEPT), Common Table Expressions (WITH / CTEs), 
--        window functions (ROW_NUMBER, DENSE_RANK), VIEW creation/querying, 
--        multi-condition triggers, and complex analytics.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Statement 22: Active Field Blocks
-- Explanation: Lists the field blocks where there are assigned crews. Utilizes an Exist clause to select the field blocks with active crews on them.
-- ----------------------------------------------------------------------------
SELECT f.id AS Field_block_id, ranch_id
FROM field_blocks AS f
WHERE EXISTS (
    SELECT 1 
    FROM crews AS c
    WHERE c.field_id = f.id
    );

-- ----------------------------------------------------------------------------
-- Statement 23: Inventory Stock Alerts
-- Explanation: Utilizes a CASE clause to indicate/alert which product stocks are Healthy/low/critical. 
-- ----------------------------------------------------------------------------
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

-- ----------------------------------------------------------------------------
-- Statement 24: HR entity list 
-- Explanation: Utilizes an all_workers VIEW to combine all HR entities. All HR entities from a specific ranch can then be highlighted.
-- ----------------------------------------------------------------------------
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

-- ----------------------------------------------------------------------------
-- Statement 25: Almonds not Planted
-- Explanation: Finds all almonds that are not currently being planted on any field block's from a specific ranch.
-- ----------------------------------------------------------------------------
SELECT variety_name
FROM almonds

EXCEPT

SELECT a.variety_name
FROM field_plantings fp
JOIN field_blocks fb ON fb.id = fp.field_id 
JOIN almonds a ON fp.almond_id = a.id
WHERE fb.ranch_id = 1; -- This ranch_id can change depending on ranch

-- ----------------------------------------------------------------------------
-- Statement 26: Potential Profit per Field
-- Explanation: Calculates the potential profit for each field by multiplying the estimated yield, profit per pound, acreage, and row percentage for each almond variety planted on that field. This will change based on the specific ranch.
-- ----------------------------------------------------------------------------
SELECT field_id , SUM((a.est_yield_lbs_per_acre * a.est_profit_per_lb * fb.acreage * (fp.row_percentage/100) )) AS potential_profit
FROM field_plantings fp 
JOIN almonds a ON a.id = fp.almond_id
JOIN field_blocks fb ON fp.field_id = fb.id
WHERE fb.ranch_id = 1 -- Ranch id will change respective to each user 
GROUP BY field_id
ORDER BY field_id ASC;


-- ----------------------------------------------------------------------------
-- Statement 27: Inventory Insertion Validation
-- Explanation: A trigger where when adding a new tuple to the chem_application relation, the inventory ranch.id and the fieldblock ranch.id MUST be the same; else the insertion aborts.  
-- ----------------------------------------------------------------------------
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
-- ----------------------------------------------------------------------------
-- Statement 28: Inventory Update Validation
-- Explanation: A trigger where an update aborts if the fieldblock and the inventory do not come from the same ranch.
-- ----------------------------------------------------------------------------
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

-- ----------------------------------------------------------------------------
-- Statement 29: Crew Size View
-- Explanation: Creates a crew_size view that lists the field each crew is a part of and the workforce they have
-- ----------------------------------------------------------------------------
DROP VIEW IF EXISTS crew_size;

CREATE VIEW crew_size AS
    SELECT cr.field_id, cr.id AS crew_id, COUNT(cm.worker_id) AS worker_count
    FROM crews cr
    JOIN crew_members cm ON cr.id = cm.crew_id
    GROUP BY cr.field_id, cr.id;

-- ----------------------------------------------------------------------------
-- Statement 30: Specific Ranch Inventory Selection for Manager View 
-- Explanation: This query selects the products in a specific ranch's inventory that are fertilizers, providing a view for the manager. For example, it helps the manager quickly identify available fertilizer products for a given ranch.
-- ----------------------------------------------------------------------------
SELECT products.product_name
FROM inventories i
JOIN products ON products.id = i.product_id
WHERE i.ranch_id = 1 -- changes based on ranch number; manager view only however

INTERSECT

SELECT product_name
FROM products
WHERE category = 'fertilizer'; -- changes based on what the manager is looking for in inventory

-- ----------------------------------------------------------------------------
-- Statement 31: Field Block Profit Ranking
-- Explanation: Ranks field blocks within each ranch based on their projected profit. These will appear for the owner to see where most of their profit is coming from.
-- ----------------------------------------------------------------------------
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

-- ----------------------------------------------------------------------------
-- Statement 32: Inventory consumption trigger
-- Explanation: This trigger automatically updates the inventory when a chemical application is made,ensuring that the stock does not go below zero.
-- ----------------------------------------------------------------------------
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
