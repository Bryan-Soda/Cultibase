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