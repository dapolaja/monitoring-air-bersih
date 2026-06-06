const router = require("express").Router();

const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");
const upload = require("../middleware/uploadMiddleware");
const c = require("../controllers/laporanController");

router.get(
    "/riwayat",
    auth,
    role("Warga"),
    c.riwayatSaya
);
router.get(
    "/my",
    auth,
    role("Warga"),
    c.myLaporan
);
router.get("/", c.getAll);
router.post(
    "/",
    auth,
    role("Warga", "Admin", "Pemerintah"),
    upload.single("foto"),
    c.create
);
router.put("/verifikasi/:id", auth, role("Admin", "Pemerintah"), c.verifikasi);
router.delete(
    "/:id",
    auth,
    role("Admin"),
    c.delete
);

router.put(
    "/:id",
    auth,
    role("Warga", "Admin", "Pemerintah"),
    upload.single("foto"),
    c.update
);

module.exports = router;