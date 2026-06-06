import { useEffect, useState } from "react";
import api from "../api/api";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { MapContainer, TileLayer } from "react-leaflet";

import ClickMap from "../components/ClickMap";

import "leaflet/dist/leaflet.css";

export default function Wilayah() {
  const [wilayah, setWilayah] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);

  const [form, setForm] = useState({
    nama_desa: "",
    kecamatan: "",
    kabupaten: "",
    provinsi: "",
    jumlah_penduduk: "",
    status_kekeringan: "Normal",
    latitude: "",
    longitude: "",
  });

  useEffect(() => {
    let ignore = false;

    (async () => {
      try {
        const res = await api.get("/wilayah");

        if (!ignore) {
          setWilayah(res.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    })();

    return () => {
      ignore = true;
    };
  }, []);

  const refreshData = async () => {
    try {
      const res = await api.get("/wilayah");
      setWilayah(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleLocationSelect = (lat, lng) => {
    setForm((prev) => ({
      ...prev,
      latitude: lat.toFixed(6),
      longitude: lng.toFixed(6),
    }));
  };

  const resetForm = () => {
    setEditId(null);

    setForm({
      nama_desa: "",
      kecamatan: "",
      kabupaten: "",
      provinsi: "",
      jumlah_penduduk: "",
      status_kekeringan: "Normal",
      latitude: "",
      longitude: "",
    });
  };

  const handleAdd = () => {
    resetForm();
    setShowModal(true);
  };

  const handleEdit = (item) => {
    setEditId(item.id_wilayah);

    setForm({
      nama_desa: item.nama_desa,
      kecamatan: item.kecamatan,
      kabupaten: item.kabupaten,
      provinsi: item.provinsi,
      jumlah_penduduk: item.jumlah_penduduk,
      status_kekeringan: item.status_kekeringan,
      latitude: item.latitude,
      longitude: item.longitude,
    });

    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editId) {
        await api.put(`/wilayah/${editId}`, form);
      } else {
        await api.post("/wilayah", form);
      }

      await refreshData();

      setShowModal(false);
      resetForm();
    } catch (err) {
      console.error(err);
      alert("Gagal menyimpan data");
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Apakah Anda yakin ingin menghapus wilayah ini?",
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/wilayah/${id}`);

      setWilayah((prev) => prev.filter((item) => item.id_wilayah !== id));
    } catch (err) {
      console.error(err);
      alert("Gagal menghapus data");
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold">Data Wilayah</h1>

            <button
              onClick={handleAdd}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
            >
              + Tambah Wilayah
            </button>
          </div>

          <div className="bg-white rounded-xl shadow overflow-hidden">
            {loading ? (
              <div className="p-6 text-center">Memuat data...</div>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-3 text-left">Desa</th>
                    <th className="p-3 text-left">Kecamatan</th>
                    <th className="p-3 text-left">Kabupaten</th>
                    <th className="p-3 text-left">Status</th>
                    <th className="p-3 text-center">Aksi</th>
                  </tr>
                </thead>

                <tbody>
                  {wilayah.length > 0 ? (
                    wilayah.map((item) => (
                      <tr
                        key={item.id_wilayah}
                        className="border-t hover:bg-gray-50"
                      >
                        <td className="p-3">{item.nama_desa}</td>

                        <td className="p-3">{item.kecamatan}</td>

                        <td className="p-3">{item.kabupaten}</td>

                        <td className="p-3">
                          <span
                            className={`px-3 py-1 rounded-full text-white text-sm ${
                              item.status_kekeringan === "Kritis"
                                ? "bg-red-500"
                                : item.status_kekeringan === "Waspada"
                                  ? "bg-yellow-500"
                                  : "bg-green-500"
                            }`}
                          >
                            {item.status_kekeringan}
                          </span>
                        </td>

                        <td className="p-3 text-center">
                          <button
                            onClick={() => handleEdit(item)}
                            className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded mr-2"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDelete(item.id_wilayah)}
                            className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
                          >
                            Hapus
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="text-center p-6 text-gray-500">
                        Belum ada data wilayah
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
            <div
              className="
      bg-white
      w-full
      max-w-2xl
      rounded-xl
      p-6
      max-h-[90vh]
      overflow-y-auto
      shadow-xl
    "
            >
              <h2 className="text-2xl font-bold mb-4">
                {editId ? "Edit Wilayah" : "Tambah Wilayah"}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-3">
                <input
                  type="text"
                  name="nama_desa"
                  placeholder="Nama Desa"
                  value={form.nama_desa}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                  required
                />

                <input
                  type="text"
                  name="kecamatan"
                  placeholder="Kecamatan"
                  value={form.kecamatan}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                  required
                />

                <input
                  type="text"
                  name="kabupaten"
                  placeholder="Kabupaten"
                  value={form.kabupaten}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                  required
                />

                <input
                  type="text"
                  name="provinsi"
                  placeholder="Provinsi"
                  value={form.provinsi}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                  required
                />

                <input
                  type="number"
                  name="jumlah_penduduk"
                  placeholder="Jumlah Penduduk"
                  value={form.jumlah_penduduk}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                />

                <select
                  name="status_kekeringan"
                  value={form.status_kekeringan}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                >
                  <option value="Normal">Normal</option>
                  <option value="Waspada">Waspada</option>
                  <option value="Kritis">Kritis</option>
                </select>
                <div>
                  <label className="block mb-2 font-medium">
                    Pilih Lokasi Desa
                  </label>

                  <MapContainer
                    center={[-6.39, 106.85]}
                    zoom={11}
                    style={{
                      height: "300px",
                      width: "100%",
                      borderRadius: "10px",
                    }}
                  >
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

                    <ClickMap
                      latitude={form.latitude}
                      longitude={form.longitude}
                      onLocationSelect={handleLocationSelect}
                    />
                  </MapContainer>

                  <p className="text-sm text-gray-500 mt-2">
                    Klik pada peta untuk menentukan lokasi desa.
                  </p>
                </div>

                <div
                  className="
    sticky
    bottom-0
    bg-white
    pt-4
    flex
    justify-end
    gap-3
    border-t
  "
                >
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 bg-gray-500 text-white rounded"
                  >
                    Batal
                  </button>

                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded"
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
