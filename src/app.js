const express = require("express");
const cors = require("cors");
const path = require("path");

const authRoutes = require("./routes/authRoutes");
const wilayahRoutes = require("./routes/wilayahRoutes");
const laporanRoutes = require("./routes/laporanRoutes");
const armadaRoutes = require("./routes/armadaRoutes");
const penerimaRoutes = require("./routes/penerimaRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const jadwalRoutes = require("./routes/jadwalRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/wilayah", wilayahRoutes);
app.use("/api/laporan", laporanRoutes);
app.use("/api/armada", armadaRoutes);
app.use("/api/penerima", penerimaRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use(    
    "/uploads",
    express.static(
        path.join(__dirname, "../uploads")
    )
);
app.use("/api/jadwal", jadwalRoutes);

module.exports = app;