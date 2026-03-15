SELECT 
  (SELECT COUNT(*) FROM "Agent") as agents,
  (SELECT COUNT(*) FROM "Company") as companies,
  (SELECT COUNT(*) FROM "Team") as teams,
  (SELECT COUNT(*) FROM "User") as users,
  (SELECT COUNT(*) FROM "Department") as departments;
