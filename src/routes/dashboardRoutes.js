const router = require("express").Router();

const controller = require("../controllers/dashboardController");
const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");

router.get("/stats", controller.getStats);
router.get(
    "/warga",
    auth,
    role("Warga"),
    controller.dashboardWarga
);

module.exports = router;