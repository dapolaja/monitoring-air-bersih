import { useEffect, useState } from "react";
import api from "../api/api";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

export default function Armada() {
  const [armada, setArmada] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);

  const [form, setForm] = useState({
    nomor_polisi: "",
    kapasitas_liter: "",
    nama_pengemudi: "",
    no_hp_pengemudi: "",
  });

  const loadData = async () => {
    try {
      const res = await api.get("/armada");
      setArmada(res.data);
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
        const res = await api.get("/armada");

        if (!ignore) {
          setArmada(res.data);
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
      nomor_polisi: "",
      kapasitas_liter: "",
      nama_pengemudi: "",
      no_hp_pengemudi: "",
    });
  };

  const handleAdd = () => {
    resetForm();
    setShowModal(true);
  };

  const handleEdit = (item) => {
    setEditId(item.id_armada);

    setForm({
      nomor_polisi: item.nomor_polisi,
      kapasitas_liter: item.kapasitas_liter,
      nama_pengemudi: item.nama_pengemudi,
      no_hp_pengemudi: item.no_hp_pengemudi,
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
        await api.put(`/armada/${editId}`, form);
      } else {
        await api.post("/armada", form);
      }

      setShowModal(false);

      resetForm();

      await loadData();
    } catch (err) {
      console.error(err);
      alert("Gagal menyimpan data");
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Yakin ingin menghapus armada ini?");

    if (!confirmDelete) return;

    try {
      await api.delete(`/armada/${id}`);

      setArmada((prev) => prev.filter((item) => item.id_armada !== id));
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
            <h1 className="text-3xl font-bold">Data Armada Tangki</h1>

            <button
              onClick={handleAdd}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
            >
              + Tambah Armada
            </button>
          </div>

          <div className="bg-white rounded-xl shadow overflow-hidden">
            {loading ? (
              <div className="p-6 text-center">Memuat data...</div>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-3 text-left">No Polisi</th>
                    <th className="p-3 text-left">Kapasitas</th>
                    <th className="p-3 text-left">Pengemudi</th>
                    <th className="p-3 text-left">No HP</th>
                    <th className="p-3 text-center">Aksi</th>
                  </tr>
                </thead>

                <tbody>
                  {armada.map((item) => (
                    <tr
                      key={item.id_armada}
                      className="border-t hover:bg-gray-50"
                    >
                      <td className="p-3">{item.nomor_polisi}</td>

                      <td className="p-3">{item.kapasitas_liter} Liter</td>

                      <td className="p-3">{item.nama_pengemudi}</td>

                      <td className="p-3">{item.no_hp_pengemudi}</td>


                      <td className="p-3 text-center">
                        <button
                          onClick={() => handleEdit(item)}
                          className="bg-yellow-500 text-white px-3 py-1 rounded mr-2"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(item.id_armada)}
                          className="bg-red-500 text-white px-3 py-1 rounded"
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50 p-4">
            <div className="bg-white w-full max-w-xl rounded-xl p-6">
              <h2 className="text-2xl font-bold mb-4">
                {editId ? "Edit Armada" : "Tambah Armada"}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-3">
                <input
                  type="text"
                  name="nomor_polisi"
                  placeholder="Nomor Polisi"
                  value={form.nomor_polisi}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                  required
                />

                <input
                  type="number"
                  name="kapasitas_liter"
                  placeholder="Kapasitas Liter"
                  value={form.kapasitas_liter}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                  required
                />

                <input
                  type="text"
                  name="nama_pengemudi"
                  placeholder="Nama Pengemudi"
                  value={form.nama_pengemudi}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                />

                <input
                  type="text"
                  name="no_hp_pengemudi"
                  placeholder="No HP Pengemudi"
                  value={form.no_hp_pengemudi}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                />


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
      </div>
    </div>
  );
}
