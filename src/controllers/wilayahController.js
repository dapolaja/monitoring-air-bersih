const db = require("../config/db");

exports.getAll = async (req, res) => {

    const [rows] =
        await db.execute(
            "SELECT * FROM wilayah"
        );

    res.json(rows);
};

exports.getById = async (req, res) => {

    const [rows] =
        await db.execute(
            "SELECT * FROM wilayah WHERE id_wilayah=?",
            [req.params.id]
        );

    res.json(rows[0]);
};

exports.create = async (req, res) => {

    const {
        nama_desa,
        kecamatan,
        kabupaten,
        provinsi,
        jumlah_penduduk,
        status_kekeringan,
        latitude,
        longitude
    } = req.body;

    await db.execute(
        `
INSERT INTO wilayah
(
nama_desa,
kecamatan,
kabupaten,
provinsi,
jumlah_penduduk,
status_kekeringan,
latitude,
longitude
)
VALUES(?,?,?,?,?,?,?,?)
`,
        [
            nama_desa,
            kecamatan,
            kabupaten,
            provinsi,
            jumlah_penduduk,
            status_kekeringan,
            latitude,
            longitude
        ]
    );

    res.json({
        success: true
    });
};

exports.update = async (req, res) => {

    await db.execute(
        `
     UPDATE wilayah
SET
nama_desa=?,
kecamatan=?,
kabupaten=?,
provinsi=?,
jumlah_penduduk=?,
status_kekeringan=?,
latitude=?,
longitude=?
WHERE id_wilayah=?
      `,
        [
            req.body.nama_desa,
            req.body.kecamatan,
            req.body.kabupaten,
            req.body.provinsi,
            req.body.jumlah_penduduk,
            req.body.status_kekeringan,
            req.body.latitude,
            req.body.longitude,
            req.params.id
        ]
    );

    res.json({
        success: true
    });
};

exports.delete = async (req, res) => {

    await db.execute(
        `
      DELETE FROM wilayah
      WHERE id_wilayah=?
      `,
        [req.params.id]
    );

    res.json({
        success: true
    });
};