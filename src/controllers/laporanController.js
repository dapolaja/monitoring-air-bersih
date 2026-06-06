const db = require("../config/db");

exports.getAll = async (req, res) => {
    try {
        const [rows] = await db.execute(`
      SELECT
      lk.*,
      u.nama,
      u.no_hp,
      w.nama_desa,
      w.kecamatan,
      w.kabupaten
      FROM laporan_krisis lk
      JOIN users u
      ON lk.id_user = u.id_user
      JOIN wilayah w
      ON lk.id_wilayah = w.id_wilayah
      ORDER BY lk.tanggal_lapor DESC
    `);

        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server Error" });
    }
};

exports.create = async (req, res) => {

    try {

        let foto_bukti = null;

        if (req.file) {

            foto_bukti =
                `/uploads/laporan/${req.file.filename}`;
        }

        const {
            id_wilayah,
            tingkat_krisis,
            jumlah_keluarga_terdampak,
            keterangan
        } = req.body;

        await db.execute(
            `
            INSERT INTO laporan_krisis
            (
                id_user,
                id_wilayah,
                tingkat_krisis,
                jumlah_keluarga_terdampak,
                keterangan,
                foto_bukti
            )
            VALUES (?,?,?,?,?,?)
            `,
            [
                req.user.id,
                id_wilayah,
                tingkat_krisis,
                jumlah_keluarga_terdampak,
                keterangan,
                foto_bukti
            ]
        );

        res.status(201).json({
            success: true,
            message: "Laporan berhasil dibuat",
            foto_bukti
        });

    } catch (error) {
        console.error("ERROR CREATE LAPORAN:");
        console.error(error);

        res.status(500).json({
            success: false,
            message: error.message,
            sqlMessage: error.sqlMessage
        });
    }
};

exports.verifikasi = async (req, res) => {
    try {
        console.log("PARAMS:", req.params);
        console.log("BODY:", req.body);

        await db.execute(
            `
      UPDATE laporan_krisis
      SET status_verifikasi=?
      WHERE id_laporan=?
      `,
            [
                req.body.status_verifikasi,
                req.params.id
            ]
        );

        res.json({
            success: true
        });

    } catch (err) {
        console.error(err);

        res.status(500).json({
            message: err.message
        });
    }
};

exports.delete = async (req, res) => {

    await db.execute(
        `
 DELETE FROM laporan_krisis
 WHERE id_laporan=?
 `,
        [req.params.id]
    );

    res.json({
        success: true
    });
};

exports.update = async (req, res) => {
    try {
        await db.execute(
            `
      UPDATE laporan_krisis
      SET
      id_wilayah=?,
      tingkat_krisis=?,
      jumlah_keluarga_terdampak=?,
      keterangan=?
      WHERE id_laporan=?
      `,
            [
                req.body.id_wilayah,
                req.body.tingkat_krisis,
                req.body.jumlah_keluarga_terdampak,
                req.body.keterangan,
                req.params.id
            ]
        );

        res.json({
            success: true
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: "Server Error"
        });
    }
};

exports.riwayatSaya = async (req, res) => {
    try {
        const [rows] = await db.execute(
            `
      SELECT
      l.*,
      w.nama_desa,
      w.kecamatan
      FROM laporan_krisis l
      JOIN wilayah w
      ON l.id_wilayah = w.id_wilayah
      WHERE l.id_user=?
      ORDER BY l.tanggal_lapor DESC
      `,
            [req.user.id]
        );

        res.json(rows);
    } catch (err) {
        console.error(err);

        res.status(500).json({
            message: err.message,
        });
    }
};

exports.myLaporan = async (req, res) => {
    try {

        const [rows] = await db.execute(
            `
            SELECT
                lk.*,
                w.nama_desa,
                w.kecamatan,
                w.kabupaten
            FROM laporan_krisis lk
            JOIN wilayah w
                ON lk.id_wilayah = w.id_wilayah
            WHERE lk.id_user=?
            ORDER BY lk.tanggal_lapor DESC
            `,
            [req.user.id]
        );

        res.json(rows);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: error.message
        });

    }
};