import { useEffect, useState } from "react";
import api from "../api/api";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

export default function Laporan() {
  const [laporan, setLaporan] = useState([]);
  const [wilayah, setWilayah] = useState([]);

  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);

  const [editId, setEditId] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [preview, setPreview] = useState(null);

  const [form, setForm] = useState({
    id_wilayah: "",
    tingkat_krisis: "Rendah",
    jumlah_keluarga_terdampak: "",
    keterangan: "",
    foto: null,
  });

  const loadData = async () => {
    try {
      const [laporanRes, wilayahRes] = await Promise.all([
        api.get("/laporan"),
        api.get("/wilayah"),
      ]);

      setLaporan(laporanRes.data);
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
        const [laporanRes, wilayahRes] = await Promise.all([
          api.get("/laporan"),
          api.get("/wilayah"),
        ]);

        if (!ignore) {
          setLaporan(laporanRes.data);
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

    setPreview(null);

    setForm({
      id_wilayah: "",
      tingkat_krisis: "Rendah",
      jumlah_keluarga_terdampak: "",
      keterangan: "",
      foto: null,
    });
  };

  const handleAdd = () => {
    resetForm();
    setShowModal(true);
  };

  const handleEdit = (item) => {
    setEditId(item.id_laporan);

    setForm({
      id_wilayah: item.id_wilayah,
      tingkat_krisis: item.tingkat_krisis,
      jumlah_keluarga_terdampak: item.jumlah_keluarga_terdampak,
      keterangan: item.keterangan,
      foto: null,
    });

    setPreview(null);

    setShowModal(true);
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    setForm({
      ...form,
      foto: file,
    });

    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editId) {
        await api.put(`/laporan/${editId}`, {
          id_wilayah: form.id_wilayah,
          tingkat_krisis: form.tingkat_krisis,
          jumlah_keluarga_terdampak: form.jumlah_keluarga_terdampak,
          keterangan: form.keterangan,
        });
      } else {
        const formData = new FormData();

        formData.append("id_wilayah", form.id_wilayah);

        formData.append("tingkat_krisis", form.tingkat_krisis);

        formData.append(
          "jumlah_keluarga_terdampak",
          form.jumlah_keluarga_terdampak,
        );

        formData.append("keterangan", form.keterangan);

        if (form.foto) {
          formData.append("foto", form.foto);
        }

        await api.post("/laporan", formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });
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
    const confirmDelete = window.confirm("Yakin ingin menghapus laporan?");

    if (!confirmDelete) return;

    try {
      await api.delete(`/laporan/${id}`);

      setLaporan((prev) => prev.filter((item) => item.id_laporan !== id));
    } catch (err) {
      console.error(err);

      alert("Gagal menghapus data");
    }
  };

  const handleVerifikasi = async (id, status) => {
    try {
      await api.put(`/laporan/verifikasi/${id}`, {
        status_verifikasi: status,
      });

      await loadData();
    } catch (err) {
      console.error(err);

      alert("Gagal verifikasi");
    }
  };

  const krisisColor = (tingkat) => {
    switch (tingkat) {
      case "Tinggi":
        return "bg-red-500";

      case "Sedang":
        return "bg-yellow-500";

      case "Rendah":
        return "bg-green-500";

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
            <h1 className="text-3xl font-bold">Laporan Krisis Air</h1>

            <button
              onClick={handleAdd}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
            >
              + Tambah Laporan
            </button>
          </div>

          <div className="bg-white rounded-xl shadow overflow-x-auto">
            {loading ? (
              <div className="p-6 text-center">Memuat data...</div>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-3">Desa</th>

                    <th className="p-3">Pelapor</th>

                    <th className="p-3">Krisis</th>

                    <th className="p-3">Keluarga</th>

                    <th className="p-3">Verifikasi</th>

                    <th className="p-3">Foto</th>

                    <th className="p-3">Aksi</th>
                  </tr>
                </thead>

                <tbody>
                  {laporan.map((item) => (
                    <tr key={item.id_laporan} className="border-t">
                      <td className="p-3">{item.nama_desa}</td>

                      <td className="p-3">{item.nama}</td>

                      <td className="p-3">
                        <span
                          className={`px-3 py-1 rounded-full text-white text-sm ${krisisColor(
                            item.tingkat_krisis,
                          )}`}
                        >
                          {item.tingkat_krisis}
                        </span>
                      </td>

                      <td className="p-3">{item.jumlah_keluarga_terdampak}</td>

                      <td className="p-3">
                        <span
                          className={`px-3 py-1 rounded-full text-white text-sm ${
                            item.status_verifikasi === "Terverifikasi"
                              ? "bg-green-500"
                              : item.status_verifikasi === "Ditolak"
                                ? "bg-red-500"
                                : "bg-yellow-500"
                          }`}
                        >
                          {item.status_verifikasi}
                        </span>
                      </td>

                      <td className="p-3">
                        {item.foto_bukti ? (
                          <img
                            src={`${import.meta.env.VITE_API_URL.replace("/api", "")}${item.foto_bukti}`}
                            alt="Foto Bukti"
                            className="w-16 h-16 object-cover rounded cursor-pointer hover:scale-105 transition"
                            onClick={() =>
                              setImagePreview(
                                `${import.meta.env.VITE_API_URL.replace("/api", "")}${item.foto_bukti}`,
                              )
                            }
                          />
                        ) : (
                          "-"
                        )}
                      </td>

                      <td className="p-3">
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => handleEdit(item)}
                            className="bg-yellow-500 text-white px-3 py-1 rounded"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDelete(item.id_laporan)}
                            className="bg-red-500 text-white px-3 py-1 rounded"
                          >
                            Hapus
                          </button>

                          <button
                            onClick={() =>
                              handleVerifikasi(item.id_laporan, "Terverifikasi")
                            }
                            style={{
                              backgroundColor: "green",
                              color: "white",
                              padding: "8px 12px",
                              borderRadius: "6px",
                            }}
                          >
                            Verifikasi
                          </button>

                          <button
                            onClick={() =>
                              handleVerifikasi(item.id_laporan, "Ditolak")
                            }
                            style={{
                              backgroundColor: "#dc2626",
                              color: "white",
                              padding: "8px 12px",
                              borderRadius: "6px",
                              border: "none",
                              cursor: "pointer",
                            }}
                          >
                            Tolak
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
          <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50 p-4 overflow-y-auto">
            <div className="bg-white w-full max-w-xl rounded-xl p-6 max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold mb-4">
                {editId ? "Edit Laporan" : "Tambah Laporan"}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-3">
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

                <select
                  name="tingkat_krisis"
                  value={form.tingkat_krisis}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                >
                  <option value="Rendah">Rendah</option>

                  <option value="Sedang">Sedang</option>

                  <option value="Tinggi">Tinggi</option>
                </select>

                <input
                  type="number"
                  name="jumlah_keluarga_terdampak"
                  placeholder="Jumlah Keluarga Terdampak"
                  value={form.jumlah_keluarga_terdampak}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                />

                <textarea
                  name="keterangan"
                  placeholder="Keterangan"
                  value={form.keterangan}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                />

                {!editId && (
                  <>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="w-full border p-2 rounded"
                    />

                    {preview && (
                      <img
                        src={preview}
                        alt=""
                        className="w-full h-48 object-cover rounded"
                      />
                    )}
                  </>
                )}

                <div className="flex justify-end gap-3">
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
        {imagePreview && (
          <div
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-[9999]"
            onClick={() => setImagePreview(null)}
          >
            <div
              className="relative max-w-5xl max-h-[90vh] p-3"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setImagePreview(null)}
                className="absolute -top-4 -right-4 w-10 h-10 rounded-full bg-red-500 text-white text-xl font-bold hover:bg-red-600 shadow-lg"
              >
                ✕
              </button>

              <img
                src={imagePreview}
                alt="Preview"
                className="max-w-full max-h-[85vh] rounded-xl shadow-2xl"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
