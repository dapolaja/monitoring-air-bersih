const db = require("../config/db");

exports.getPriority = async () => {

    const [rows] =
        await db.execute(`
SELECT
w.id_wilayah,
w.nama_desa,

COUNT(lk.id_laporan) * 0.4 +

COALESCE(
SUM(lk.jumlah_keluarga_terdampak),
0
) * 0.4 AS skor

FROM wilayah w

LEFT JOIN laporan_krisis lk
ON w.id_wilayah=lk.id_wilayah

GROUP BY w.id_wilayah

ORDER BY skor DESC
`);

    return rows;
};