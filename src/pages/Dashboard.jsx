import { useEffect, useState } from "react";
import api from "../api/api";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import StatCard from "../components/StatCard";

export default function Dashboard() {
  const [data, setData] = useState({
    totalWilayah: 0,
    wilayahKritis: 0,
    laporanMasuk: 0,
    jadwalDistribusi: 0,
    distribusiBerjalan: 0,
    distribusiSelesai: 0,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get("/dashboard/stats");
        setData(res.data);
      } catch (err) {
        console.error(err);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <h1 className="text-3xl font-bold mb-6">
            Monitoring Distribusi Air Bersih
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <StatCard title="Total Wilayah" value={data.totalWilayah} />

            <StatCard title="Wilayah Kritis" value={data.wilayahKritis} />

            <StatCard title="Laporan Masuk" value={data.laporanMasuk} />

            <StatCard title="Jadwal Distribusi" value={data.jadwalDistribusi} />

            <StatCard
              title="Distribusi Berjalan"
              value={data.distribusiBerjalan}
            />

            <StatCard
              title="Distribusi Selesai"
              value={data.distribusiSelesai}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
