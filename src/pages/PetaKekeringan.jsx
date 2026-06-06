import { useEffect, useState } from "react";
import api from "../api/api";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";

import L from "leaflet";

import "leaflet/dist/leaflet.css";

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",

  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",

  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});


const redIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const yellowIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-gold.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const greenIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

/* =========================
   Get Icon by Status
========================= */

const getIcon = (status) => {
  switch (status) {
    case "Kritis":
      return redIcon;

    case "Waspada":
      return yellowIcon;

    default:
      return greenIcon;
  }
};

export default function PetaKekeringan() {
  const [wilayah, setWilayah] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get("/wilayah");
        setWilayah(res.data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-5">
          <h2 className="text-3xl font-bold mb-4">Peta Kekeringan</h2>

          {/* Legend */}
          <div className="flex gap-6 mb-4 bg-white p-4 rounded-xl shadow">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-500 rounded-full"></div>
              <span>Kritis</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-yellow-400 rounded-full"></div>
              <span>Waspada</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500 rounded-full"></div>
              <span>Normal</span>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow overflow-hidden">
            <MapContainer
              center={[-6.39, 106.85]}
              zoom={11}
              style={{
                height: "650px",
                width: "100%",
              }}
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

              {wilayah.map((item) => (
                <Marker
                  key={item.id_wilayah}
                  position={[Number(item.latitude), Number(item.longitude)]}
                  icon={getIcon(item.status_kekeringan)}
                >
                  <Popup>
                    <div className="space-y-2 min-w-[200px]">
                      <h3 className="font-bold text-lg">{item.nama_desa}</h3>

                      <hr />

                      <p>
                        <strong>Kecamatan:</strong> {item.kecamatan}
                      </p>

                      <p>
                        <strong>Kabupaten:</strong> {item.kabupaten}
                      </p>

                      <p>
                        <strong>Provinsi:</strong> {item.provinsi}
                      </p>

                      <p>
                        <strong>Penduduk:</strong> {item.jumlah_penduduk}
                      </p>

                      <p>
                        <strong>Status:</strong>{" "}
                        <span
                          className={`font-bold ${
                            item.status_kekeringan === "Kritis"
                              ? "text-red-600"
                              : item.status_kekeringan === "Waspada"
                                ? "text-yellow-600"
                                : "text-green-600"
                          }`}
                        >
                          {item.status_kekeringan}
                        </span>
                      </p>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
