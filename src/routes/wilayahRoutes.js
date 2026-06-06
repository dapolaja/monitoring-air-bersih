const router = require("express").Router();

const auth = require("../middleware/authMiddleware");

const role = require("../middleware/roleMiddleware");

const c = require("../controllers/wilayahController");

router.get("/", c.getAll);

router.get("/:id", c.getById);

router.post(
    "/",
    auth,
    role("Admin", "Pemerintah"),
    c.create
);

router.put(
    "/:id",
    auth,
    role("Admin", "Pemerintah"),
    c.update
);

router.delete(
    "/:id",
    auth,
    role("Admin"),
    c.delete
);

module.exports = router;