-- ============================================================================
-- CSE 111 Fall 2026: Project Checkpoint 2 Script
-- Project Title: [Insert Project Title Here]
-- Team Members: [Member 1 Name], [Member 2 Name]
-- File: Checkpoint2-script.sql
-- ============================================================================

-- ============================================================================
-- SCHEMA MODIFICATIONS SINCE CHECKPOINT 1
-- ============================================================================
-- Explain any modifications to your relational schema made since Checkpoint 1.
-- (e.g., added indexes, modified check constraints, renamed columns, or 
--  clarified weak entity vs. junction relationships). If no changes were made, 
--  explicitly state: "No modifications made to the Checkpoint 1 schema."
--
-- Modifications:
-- 1. Attribute within Almnond relation renamed to "est_yield_lbs_per_acre"
-- 2. Attriubte est_cost_per_acre removed due to being redundant
-- 3. Many attributes from Inventories were transfered to their own Products relation as to remove redundant information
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
-- Statement 01: [Member 1]: XX%, [Member 2]: XX%
-- Statement 02: [Member 1]: XX%, [Member 2]: XX%
-- Statement 03: [Member 1]: XX%, [Member 2]: XX%
-- Statement 04: [Member 1]: XX%, [Member 2]: XX%
-- Statement 05: [Member 1]: XX%, [Member 2]: XX%
-- Statement 06: [Member 1]: XX%, [Member 2]: XX%
-- Statement 07: [Member 1]: XX%, [Member 2]: XX%
-- Statement 08: [Member 1]: XX%, [Member 2]: XX%
-- Statement 09: [Member 1]: XX%, [Member 2]: XX%
-- Statement 10: [Member 1]: XX%, [Member 2]: XX%
--
-- SECTION 2: INTERMEDIATE STATEMENTS
-- Statement 11: [Member 1]: XX%, [Member 2]: XX%
-- Statement 12: [Member 1]: XX%, [Member 2]: XX%
-- Statement 13: [Member 1]: XX%, [Member 2]: XX%
-- Statement 14: [Member 1]: XX%, [Member 2]: XX%
-- Statement 15: [Member 1]: XX%, [Member 2]: XX%
-- Statement 16: [Member 1]: XX%, [Member 2]: XX%
-- Statement 17: [Member 1]: XX%, [Member 2]: XX%
-- Statement 18: [Member 1]: XX%, [Member 2]: XX%
-- Statement 19: [Member 1]: XX%, [Member 2]: XX%
-- Statement 20: [Member 1]: XX%, [Member 2]: XX%
-- Statement 21: [Member 1]: XX%, [Member 2]: XX%
--
-- SECTION 3: COMPLEX STATEMENTS
-- Statement 22: [Member 1]: XX%, [Member 2]: XX%
-- Statement 23: [Member 1]: XX%, [Member 2]: XX%
-- Statement 24: [Member 1]: XX%, [Member 2]: XX%
-- Statement 25: [Member 1]: XX%, [Member 2]: XX%
-- Statement 26: [Member 1]: XX%, [Member 2]: XX%
-- Statement 27: [Member 1]: XX%, [Member 2]: XX%
-- Statement 28: [Member 1]: XX%, [Member 2]: XX%
-- Statement 29: [Member 1]: XX%, [Member 2]: XX%
-- Statement 30: [Member 1]: XX%, [Member 2]: XX%
-- Statement 31: [Member 1]: XX%, [Member 2]: XX%
-- Statement 32: [Member 1]: XX%, [Member 2]: XX%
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
-- Statement 02: [Brief Title]
-- Explanation: [Explanation here].
-- ----------------------------------------------------------------------------
SELECT * FROM users; -- Admin view of all users

-- ----------------------------------------------------------------------------
-- Statement 02: [Brief Title]
-- Explanation: [Explanation here].
-- ----------------------------------------------------------------------------
INSERT INTO users (full_name, email, role, password)
VALUES ('Adrian Garcia', 'agarcia@gmail.com', 'admin', 'admin321'); -- a new user would input their own attributes here

-- ----------------------------------------------------------------------------
-- Statement 02: [Brief Title]
-- Explanation: [Explanation here].
-- ----------------------------------------------------------------------------
INSERT INTO almonds (variety_name, est_yield_lbs_per_acre, est_profit_per_lb, est_profit_per_acre)
VALUES ('Yosemite', 2450.0, 0.30, 3850.0); -- new almond type would be added manually

-- ----------------------------------------------------------------------------
-- Statement 02: [Brief Title]
-- Explanation: [Explanation here].
-- ----------------------------------------------------------------------------
-- [Insert SQL Statement 02 Here];

-- ----------------------------------------------------------------------------
-- Statement 02: [Brief Title]
-- Explanation: [Explanation here].
-- ----------------------------------------------------------------------------
-- [Insert SQL Statement 02 Here];

-- ----------------------------------------------------------------------------
-- Statement 02: [Brief Title]
-- Explanation: [Explanation here].
-- ----------------------------------------------------------------------------
-- [Insert SQL Statement 02 Here];

-- [Continue Statements 03 through 10...]


-- ============================================================================
-- SECTION 2: INTERMEDIATE STATEMENTS (Roughly 10 Statements)
-- Focus: Multi-table inner joins, left outer joins, aggregation with GROUP BY 
--        and HAVING, scalar subqueries, table aliasing, and conditional updates.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Statement 11: Count of Products within all Inventories
-- Explanation: Computes the total count of each prodduct within the inventories of all Ranches.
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
-- Statement 15: CHANGE TITLE
-- Explanation: [1 to 2 sentences explaining the join logic, filtering, 
--              or conditional modification].
-- ----------------------------------------------------------------------------
SELECT ranches.id AS ranch_id, ranches.ranch_name, COUNT(field_blocks.id) AS field_blocks, SUM(field_blocks.acreage) AS total_acreage
FROM ranches
JOIN field_blocks ON ranches.id = field_blocks.ranch_id
GROUP BY ranches.id, ranches.ranch_name 
ORDER BY total_acreage DESC; -- orders them from greatest to least

-- ----------------------------------------------------------------------------
-- Statement 12: CHANGE TITLE
-- Explanation: [1 to 2 sentences explaining the join logic, filtering, 
--              or conditional modification].
-- ----------------------------------------------------------------------------
SELECT id, full_name, hourly_rate
FROM workers
WHERE hourly_rate > (SELECT AVG(hourly_rate) FROM workers);

-- ----------------------------------------------------------------------------
-- Statement 12: CHANGE TITLE
-- Explanation: [1 to 2 sentences explaining the join logic, filtering, 
--              or conditional modification].
-- ----------------------------------------------------------------------------
SELECT users.id AS supervisor_id, users.full_name AS supervisor_name, COUNT(crews.id) AS field_blocks
FROM users
JOIN crews ON users.id = crews.supervisor_id
GROUP BY users.id, users.full_name;

-- ----------------------------------------------------------------------------
-- Statement 12: CHANGE TITLE
-- Explanation: [1 to 2 sentences explaining the join logic, filtering, 
--              or conditional modification].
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
-- Explanation: Utlizes a CASE clause to indicate/alert which product stocks are Healthy/low/critical. 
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
-- Statement 26: [Brief Title]
-- Explanation: [1 to 2 sentences explaining the complex query/trigger logic].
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
-- Statement 30: [Brief Title]
-- Explanation: [1 to 2 sentences explaining the complex query/trigger logic].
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
-- Statement 30: [Brief Title]
-- Explanation: [1 to 2 sentences explaining the complex query/trigger logic].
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
-- Statement 30: [Brief Title]
-- Explanation: [1 to 2 sentences explaining the complex query/trigger logic].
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
