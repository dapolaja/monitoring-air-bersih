const db = require("../config/db");

exports.getUsers = async (req, res) => {

    const [rows] =
        await db.execute(
            `
      SELECT
      id_user,
      nama,
      email,
      role
      FROM users
      `
        );

    res.json(rows);
};