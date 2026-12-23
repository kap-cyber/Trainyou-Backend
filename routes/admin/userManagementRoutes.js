const express = require("express");
const router = express.Router();
const authMiddleware = require("../../middleware/authMiddleware");
const adminOnlyMiddleware = require("../../middleware/adminOnlyMiddleware");
const {
  getUsers,
  getUserStatusCounts,
  getSupportRequestAll,
  updateUserStatus,
  addFollowUp,
  getFollowUpById,
  closeSupportRequest,
  getUserProfileStatsById,
  getUserProfileById,
} = require("../../controllers/admin/userManagementController");
const {
  getUsersSchema,
  getUserStatusCountsSchema,
  paramsSchema,
  statusBodySchema,
  requestFollowUpSchema,
} = require("../../validations/admin/userManagement/UsersValidation");
const {
  validateQuery,
  validateBody,
  validateParams,
} = require("../../middleware/validationMiddleware");
const {
  getSupportRequestSchema,
} = require("../../validations/admin/userManagement/UsersValidation");

router.get(
  "/",
  authMiddleware,
  adminOnlyMiddleware,
  validateQuery(getUsersSchema),
  getUsers,
);
router.get(
  "/status-counts",
  authMiddleware,
  adminOnlyMiddleware,
  validateQuery(getUserStatusCountsSchema),
  getUserStatusCounts,
);
router.get(
  "/support-requests",
  authMiddleware,
  adminOnlyMiddleware,
  validateQuery(getSupportRequestSchema),
  getSupportRequestAll,
);
router.patch(
  "/:id/status",
  authMiddleware,
  adminOnlyMiddleware,
  validateParams(paramsSchema),
  validateBody(statusBodySchema),
  updateUserStatus,
);
router.get(
  "/support-requests/:id/follow-ups",
  authMiddleware,
  adminOnlyMiddleware,
  validateParams(paramsSchema),
  getFollowUpById,
);
router.post(
  "/support-requests/:id/follow-ups",
  authMiddleware,
  adminOnlyMiddleware,
  validateParams(paramsSchema),
  validateBody(requestFollowUpSchema),
  addFollowUp,
);
router.patch(
  "/support-requests/:id/close",
  authMiddleware,
  adminOnlyMiddleware,
  validateParams(paramsSchema),
  closeSupportRequest,
);
router.get(
  "/:id/stats",
  authMiddleware,
  adminOnlyMiddleware,
  getUserProfileStatsById,
);
router.get(
  "/:id/profile",
  authMiddleware,
  adminOnlyMiddleware,
  getUserProfileById,
);

module.exports = router;
