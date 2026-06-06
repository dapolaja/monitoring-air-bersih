const db = require("../config/db");

exports.getAll = async (req, res) => {
    try {
        const [rows] = await db.execute(`
  SELECT
    jd.*,
    a.nomor_polisi,
    a.kapasitas_liter,
    a.nama_pengemudi,
    a.no_hp_pengemudi,
    w.nama_desa,
    w.kecamatan,
    w.kabupaten
  FROM jadwal_distribusi jd
  JOIN armada_tangki a
    ON jd.id_armada = a.id_armada
  JOIN wilayah w
    ON jd.id_wilayah = w.id_wilayah
  ORDER BY jd.tanggal_distribusi DESC
`);

        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: "Server Error",
        });
    }
};

exports.create = async (req, res) => {
    try {
        const {
            id_armada,
            id_wilayah,
            tanggal_distribusi,
            volume_air_liter,
            status,
        } = req.body;

        await db.execute(
            `
      INSERT INTO jadwal_distribusi
      (
        id_armada,
        id_wilayah,
        tanggal_distribusi,
        volume_air_liter,
        status
      )
      VALUES (?,?,?,?,?)
      `,
            [
                id_armada,
                id_wilayah,
                tanggal_distribusi,
                volume_air_liter,
                status || "Dijadwalkan",
            ]
        );

        res.status(201).json({
            success: true,
            message: "Jadwal berhasil dibuat",
        });
    } catch (err) {
        console.error(err);

        res.status(500).json({
            message: err.message,
        });
    }
};

exports.update = async (req, res) => {
    try {
        const {
            id_armada,
            id_wilayah,
            tanggal_distribusi,
            volume_air_liter,
            status,
        } = req.body;

        await db.execute(
            `
      UPDATE jadwal_distribusi
      SET
      id_armada=?,
      id_wilayah=?,
      tanggal_distribusi=?,
      volume_air_liter=?,
      status=?
      WHERE id_jadwal=?
      `,
            [
                id_armada,
                id_wilayah,
                tanggal_distribusi,
                volume_air_liter,
                status,
                req.params.id,
            ]
        );

        res.json({
            success: true,
        });
    } catch (err) {
        console.error(err);

        res.status(500).json({
            message: err.message,
        });
    }
};

exports.delete = async (req, res) => {
    try {
        await db.execute(
            `
      DELETE FROM jadwal_distribusi
      WHERE id_jadwal=?
      `,
            [req.params.id]
        );

        res.json({
            success: true,
        });
    } catch (err) {
        console.error(err);

        res.status(500).json({
            message: err.message,
        });
    }
};