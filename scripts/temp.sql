-- =====    Section 1    =====




-- =====    Section 2    =====

-- Find workers with an hourly rate above the average (can be used for identifying spray-certified workers via hourly rate)
SELECT id, full_name, hourly_rate
FROM workers
WHERE hourly_rate > (SELECT AVG(hourly_rate) FROM workers);

-- 