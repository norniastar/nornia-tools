-- 7 calendar days including today, local to Asia/Shanghai.
SELECT COALESCE(SUM(uses), 0) AS actions, COUNT(DISTINCT browser) AS browsers, COUNT(DISTINCT ip) AS ips
FROM tool_usage WHERE day >= date('now', '+8 hours', '-6 days');
SELECT tool, SUM(uses) AS actions, COUNT(DISTINCT browser) AS browsers, COUNT(DISTINCT ip) AS ips
FROM tool_usage WHERE day >= date('now', '+8 hours', '-6 days')
GROUP BY tool ORDER BY actions DESC, tool;
