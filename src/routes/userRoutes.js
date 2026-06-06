const router = require("express").Router();

const auth =
    require("../middleware/authMiddleware");

const role =
    require("../middleware/roleMiddleware");

const user =
    require("../controllers/userController");

router.get(
    "/",
    auth,
    role("Admin"),
    user.getUsers
);

module.exports = router;