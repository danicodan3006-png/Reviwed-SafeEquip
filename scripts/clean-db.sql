-- SafeEquip Database Cleanup - Raw SQL
-- Deletes all seeded data in correct FK dependency order
-- Preserves: Permission, QuotationConfig, and isSuperAdmin=true users

-- Leaf records first
DELETE FROM "ChecklistResponse";
DELETE FROM "ChecklistSubmission";
DELETE FROM "ChecklistItem";
DELETE FROM "ChecklistTemplate";
DELETE FROM "VMEInspection";
DELETE FROM "VMEEquipment";
DELETE FROM "TrainingPlanItem";
DELETE FROM "TrainingPlan";
DELETE FROM "TrainerQualification";
DELETE FROM "TrainingSession";
DELETE FROM "RoleSkillRequirement";
DELETE FROM "TrainingModule";
DELETE FROM "Trainer";
DELETE FROM "AttendanceEntry";
DELETE FROM "Attendance";
DELETE FROM "HandoverDispute";
DELETE FROM "HandoverEntry";
DELETE FROM "Handover";
DELETE FROM "Incident";
DELETE FROM "EscalationTicket";
DELETE FROM "ActivityLog";
DELETE FROM "TeamKPI";
DELETE FROM "TenantCapacityConfig";
DELETE FROM "JobRole";
DELETE FROM "Agent";
DELETE FROM "Team";
DELETE FROM "Section";
DELETE FROM "Department";

-- Users: only delete non-superadmin
DELETE FROM "UserRole" WHERE "userId" NOT IN (SELECT id FROM "User" WHERE "isSuperAdmin" = true);
DELETE FROM "User" WHERE "isSuperAdmin" = false;

-- Company-level cleanup
DELETE FROM "RolePermission";
DELETE FROM "CustomRole";
DELETE FROM "Company";

-- Prospects & misc
DELETE FROM "Prospect";
DELETE FROM "EmailTemplate";
DELETE FROM "PasswordResetToken";

-- Done (Permissions are preserved, SuperAdmin users are preserved)
SELECT 
  (SELECT COUNT(*) FROM "User") as users_remaining,
  (SELECT COUNT(*) FROM "Permission") as permissions_kept,
  (SELECT COUNT(*) FROM "Agent") as agents_remaining;
