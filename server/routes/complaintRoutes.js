const router = require("express").Router();
const controller = require("../controllers/complaintController");
const { protect, adminOnly } = require("../middleware/auth");

router.use(protect);
router.get("/stats/summary", controller.stats);
router.get("/", controller.list);
router.post("/", controller.create);
router.get("/:id", controller.getOne);
router.patch("/:id/status", adminOnly, controller.updateStatus);
router.patch("/:id", controller.update);
router.delete("/:id", controller.remove);

module.exports = router;
