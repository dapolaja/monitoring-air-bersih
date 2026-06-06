const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.register = async (req, res) => {
    try {

        const {
            nama,
            email,
            password,
            role,
            no_hp
        } = req.body;

        const hash =
            await bcrypt.hash(password, 10);

        await db.execute(
            `
      INSERT INTO users
      (nama,email,password,role,no_hp)
      VALUES(?,?,?,?,?)
      `,
            [
                nama,
                email,
                hash,
                role || "Warga",
                no_hp
            ]
        );

        res.json({
            success: true,
            message: "Register berhasil"
        });

    } catch (err) {
        res.status(500).json(err);
    }
};

exports.login = async (req, res) => {

    try {

        const { email, password } = req.body;

        const [rows] = await db.execute(
            "SELECT * FROM users WHERE email=?",
            [email]
        );

        if (!rows.length) {
            return res.status(404).json({
                message: "User tidak ditemukan"
            });
        }

        const user = rows[0];

        const match =
            await bcrypt.compare(
                password,
                user.password
            );

        if (!match) {
            return res.status(401).json({
                message: "Password salah"
            });
        }

        const token = jwt.sign(
            {
                id: user.id_user,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d"
            }
        );

        res.json({
            success: true,
            token,
            user
        });

    } catch (err) {
        res.status(500).json(err);
    }
};

exports.profile = async (req, res) => {

    const [rows] = await db.execute(
        `
    SELECT
    id_user,
    nama,
    email,
    role,
    no_hp
    FROM users
    WHERE id_user=?
    `,
        [req.user.id]
    );

    res.json(rows[0]);
};