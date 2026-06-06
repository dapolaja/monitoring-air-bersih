const db = require("../config/db");

exports.getStats = async (req, res) => {
  try {
    const [[wilayah]] = await db.execute(`
      SELECT COUNT(*) total
      FROM wilayah
    `);

    const [[kritis]] = await db.execute(`
      SELECT COUNT(*) total
      FROM wilayah
      WHERE status_kekeringan='Kritis'
    `);

    const [[laporan]] = await db.execute(`
      SELECT COUNT(*) total
      FROM laporan_krisis
    `);

    const [[jadwal]] = await db.execute(`
      SELECT COUNT(*) total
      FROM jadwal_distribusi
    `);

    const [[berjalan]] = await db.execute(`
      SELECT COUNT(*) total
      FROM jadwal_distribusi
      WHERE status='Berjalan'
    `);

    const [[selesai]] = await db.execute(`
      SELECT COUNT(*) total
      FROM jadwal_distribusi
      WHERE status='Selesai'
    `);

    res.json({
      totalWilayah: wilayah.total,
      wilayahKritis: kritis.total,
      laporanMasuk: laporan.total,
      jadwalDistribusi: jadwal.total,
      distribusiBerjalan: berjalan.total,
      distribusiSelesai: selesai.total,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

exports.dashboardWarga = async (req, res) => {
  try {
    const [[total]] = await db.execute(
      `
      SELECT COUNT(*) total
      FROM laporan_krisis
      WHERE id_user=?
      `,
      [req.user.id]
    );

    const [[menunggu]] = await db.execute(
      `
      SELECT COUNT(*) total
      FROM laporan_krisis
      WHERE id_user=?
      AND status_verifikasi='Menunggu'
      `,
      [req.user.id]
    );

    const [[terverifikasi]] = await db.execute(
      `
      SELECT COUNT(*) total
      FROM laporan_krisis
      WHERE id_user=?
      AND status_verifikasi='Terverifikasi'
      `,
      [req.user.id]
    );

    const [[ditolak]] = await db.execute(
      `
      SELECT COUNT(*) total
      FROM laporan_krisis
      WHERE id_user=?
      AND status_verifikasi='Ditolak'
      `,
      [req.user.id]
    );

    const [riwayat] = await db.execute(
      `
      SELECT
      l.*,
      w.nama_desa
      FROM laporan_krisis l
      JOIN wilayah w
      ON l.id_wilayah = w.id_wilayah
      WHERE l.id_user=?
      ORDER BY l.tanggal_lapor DESC
      LIMIT 5
      `,
      [req.user.id]
    );

    res.json({
      total_laporan: total.total,
      menunggu: menunggu.total,
      terverifikasi: terverifikasi.total,
      ditolak: ditolak.total,
      riwayat,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: err.message,
    });
  }
};