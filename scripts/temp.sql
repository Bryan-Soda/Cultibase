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

