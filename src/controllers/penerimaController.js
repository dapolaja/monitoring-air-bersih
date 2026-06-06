const db = require("../config/db");

exports.getAll = async (req, res) => {

    const [rows] =
        await db.execute(
            "SELECT * FROM penerima_bantuan"
        );

    res.json(rows);
};

exports.create = async (req, res) => {

    await db.execute(
        `
 INSERT INTO penerima_bantuan
 (
 id_jadwal,
 nama_penerima,
 jumlah_kk,
 volume_diterima_liter
 )
 VALUES(?,?,?,?)
 `,
        [
            req.body.id_jadwal,
            req.body.nama_penerima,
            req.body.jumlah_kk,
            req.body.volume_diterima_liter
        ]
    );

    res.json({
        success: true
    });
};

exports.delete = async (req, res) => {

    await db.execute(
        `
 DELETE FROM penerima_bantuan
 WHERE id_penerima=?
 `,
        [req.params.id]
    );

    res.json({
        success: true
    });
};