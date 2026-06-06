const db = require("../config/db");

exports.getAll = async (req, res) => {

    const [rows] =
        await db.execute(
            "SELECT * FROM armada_tangki"
        );

    res.json(rows);
};

exports.create = async (req, res) => {

    await db.execute(
        `
 INSERT INTO armada_tangki
 (
 nomor_polisi,
 kapasitas_liter,
 nama_pengemudi,
 no_hp_pengemudi
 )
 VALUES(?,?,?,?)
 `,
        [
            req.body.nomor_polisi,
            req.body.kapasitas_liter,
            req.body.nama_pengemudi,
            req.body.no_hp_pengemudi
        ]
    );

    res.json({
        success: true
    });
};

exports.update = async (req, res) => {

    await db.execute(
        `
        UPDATE armada_tangki
        SET
        nomor_polisi=?,
        kapasitas_liter=?,
        nama_pengemudi=?,
        no_hp_pengemudi=?,
        WHERE id_armada=?
        `,
        [
            req.body.nomor_polisi,
            req.body.kapasitas_liter,
            req.body.nama_pengemudi,
            req.body.no_hp_pengemudi,
            req.params.id
        ]
    );

    res.json({
        success: true
    });
};

exports.getById = async (req, res) => {

    const [rows] =
        await db.execute(
            `
            SELECT *
            FROM armada_tangki
            WHERE id_armada=?
            `,
            [req.params.id]
        );

    res.json(rows[0]);
};

exports.delete = async (req, res) => {

    await db.execute(
        `
 DELETE FROM armada_tangki
 WHERE id_armada=?
 `,
        [req.params.id]
    );

    res.json({
        success: true
    });
};