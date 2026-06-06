import { useEffect, useState } from "react";
import api from "../api/api";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

export default function Jadwal() {
  const [jadwal, setJadwal] = useState([]);
  const [armada, setArmada] = useState([]);
  const [wilayah, setWilayah] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({
    id_armada: "",
    id_wilayah: "",
    tanggal_distribusi: "",
    volume_air_liter: "",
    status: "Dijadwalkan",
  });
  const loadData = async () => {
    try {
      const [jadwalRes, armadaRes, wilayahRes] = await Promise.all([
        api.get("/jadwal"),
        api.get("/armada"),
        api.get("/wilayah"),
      ]);

      setJadwal(jadwalRes.data);
      setArmada(armadaRes.data);
      setWilayah(wilayahRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;

    const fetchData = async () => {
      try {
        const [jadwalRes, armadaRes, wilayahRes] = await Promise.all([
          api.get("/jadwal"),
          api.get("/armada"),
          api.get("/wilayah"),
        ]);
        console.log("ARMADA", armadaRes.data);
        console.log("WILAYAH", wilayahRes.data);

        if (!ignore) {
          setJadwal(jadwalRes.data);
          setArmada(armadaRes.data);
          setWilayah(wilayahRes.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      ignore = true;
    };
  }, []);

  const resetForm = () => {
    setEditId(null);

    setForm({
      id_armada: "",
      id_wilayah: "",
      tanggal_distribusi: "",
      volume_air_liter: "",
      status: "Dijadwalkan",
    });
  };

  const handleAdd = () => {
    resetForm();
    setShowModal(true);
  };

  const handleEdit = (item) => {
    setEditId(item.id_jadwal);

    setForm({
      id_armada: item.id_armada,
      id_wilayah: item.id_wilayah,
      tanggal_distribusi: item.tanggal_distribusi?.slice(0, 16) || "",
      volume_air_liter: item.volume_air_liter,
      status: item.status,
    });

    setShowModal(true);
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editId) {
        await api.put(`/jadwal/${editId}`, form);
      } else {
        await api.post("/jadwal", form);
      }

      await loadData();

      setShowModal(false);

      resetForm();
    } catch (err) {
      console.error(err);
      alert("Gagal menyimpan data");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Hapus jadwal ini?")) return;

    try {
      await api.delete(`/jadwal/${id}`);

      setJadwal((prev) => prev.filter((item) => item.id_jadwal !== id));
    } catch (err) {
      console.error(err);
      alert("Gagal menghapus data");
    }
  };

  const statusColor = (status) => {
    switch (status) {
      case "Dijadwalkan":
        return "bg-yellow-500";

      case "Berjalan":
        return "bg-blue-500";

      case "Selesai":
        return "bg-green-500";

      case "Dibatalkan":
        return "bg-red-500";

      default:
        return "bg-gray-500";
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold">Jadwal Distribusi Air</h1>

            <button
              onClick={handleAdd}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg"
            >
              + Tambah Jadwal
            </button>
          </div>

          <div className="bg-white rounded-xl shadow overflow-x-auto">
            {loading ? (
              <div className="p-6 text-center">Memuat data...</div>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-3">Armada</th>
                    <th className="p-3">Wilayah</th>
                    <th className="p-3">Tanggal</th>
                    <th className="p-3">Volume</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Aksi</th>
                  </tr>
                </thead>

                <tbody>
                  {jadwal.map((item) => (
                    <tr key={item.id_jadwal} className="border-t">
                      <td className="p-3">
                        <div>
                          <div className="font-medium">{item.nomor_polisi}</div>
                          <div className="text-xs text-gray-500">
                            {item.nama_pengemudi}
                          </div>
                        </div>
                      </td>

                      <td className="p-3">{item.nama_desa}</td>

                      <td className="p-3">
                        {new Date(item.tanggal_distribusi).toLocaleString(
                          "id-ID",
                        )}
                      </td>

                      <td className="p-3">{item.volume_air_liter} Liter</td>

                      <td className="p-3">
                        <span
                          className={`px-3 py-1 rounded-full text-white text-sm ${statusColor(
                            item.status,
                          )}`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td className="p-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(item)}
                            style={{
                              backgroundColor: "#eab308",
                              color: "white",
                              padding: "8px 12px",
                              borderRadius: "6px",
                            }}
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDelete(item.id_jadwal)}
                            style={{
                              backgroundColor: "#ef4444",
                              color: "white",
                              padding: "8px 12px",
                              borderRadius: "6px",
                            }}
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
            <div className="bg-white w-full max-w-xl rounded-xl p-6">
              <h2 className="text-2xl font-bold mb-4">
                {editId ? "Edit Jadwal" : "Tambah Jadwal"}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-3">
                <select
                  name="id_armada"
                  value={form.id_armada}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                  required
                >
                  <option value="">Pilih Armada</option>

                  {armada.map((a) => (
                    <option key={a.id_armada} value={a.id_armada}>
                      {a.nomor_polisi} | {a.kapasitas_liter} L
                    </option>
                  ))}
                </select>

                <select
                  name="id_wilayah"
                  value={form.id_wilayah}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                  required
                >
                  <option value="">Pilih Wilayah</option>

                  {wilayah.map((w) => (
                    <option key={w.id_wilayah} value={w.id_wilayah}>
                      {w.nama_desa}
                    </option>
                  ))}
                </select>

                <input
                  type="datetime-local"
                  name="tanggal_distribusi"
                  value={form.tanggal_distribusi}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                  required
                />

                <input
                  type="number"
                  name="volume_air_liter"
                  placeholder="Volume Air (Liter)"
                  value={form.volume_air_liter}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                  required
                />

                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                >
                  <option value="Dijadwalkan">Dijadwalkan</option>

                  <option value="Berjalan">Berjalan</option>

                  <option value="Selesai">Selesai</option>

                  <option value="Dibatalkan">Dibatalkan</option>
                </select>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="bg-gray-500 text-white px-4 py-2 rounded"
                  >
                    Batal
                  </button>

                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-4 py-2 rounded"
                  >
                    Simpan
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
