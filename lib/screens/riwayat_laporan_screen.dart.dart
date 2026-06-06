import 'package:flutter/material.dart';

import '../services/api_service.dart';
import '../services/auth_service.dart';

class RiwayatLaporanScreen extends StatefulWidget {
  const RiwayatLaporanScreen({super.key});

  @override
  State<RiwayatLaporanScreen> createState() => _RiwayatLaporanScreenState();
}

class _RiwayatLaporanScreenState extends State<RiwayatLaporanScreen> {
  final api = ApiService();
  final auth = AuthService();

  bool loading = true;

  List laporan = [];

  @override
  void initState() {
    super.initState();
    loadLaporan();
  }

  Future<void> loadLaporan() async {
    try {
      final token = await auth.getToken();

      if (token == null) return;

      final res = await api.get("/laporan/my", token);

      setState(() {
        laporan = res;
      });
    } catch (e) {
      debugPrint(e.toString());
    }

    setState(() {
      loading = false;
    });
  }

  Color statusColor(String status) {
    switch (status) {
      case "Terverifikasi":
        return Colors.green;

      case "Ditolak":
        return Colors.red;

      default:
        return Colors.orange;
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xffF5F9FF),

      appBar: AppBar(
        title: const Text("Riwayat Laporan"),
        backgroundColor: Colors.blue,
        foregroundColor: Colors.white,
      ),

      body: loading
          ? const Center(child: CircularProgressIndicator())
          : laporan.isEmpty
          ? const Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(Icons.assignment, size: 80, color: Colors.grey),
                  SizedBox(height: 15),
                  Text("Belum ada laporan", style: TextStyle(fontSize: 18)),
                ],
              ),
            )
          : RefreshIndicator(
              onRefresh: loadLaporan,
              child: ListView.builder(
                padding: const EdgeInsets.all(20),
                itemCount: laporan.length,
                itemBuilder: (context, index) {
                  final item = laporan[index];

                  return Card(
                    elevation: 3,
                    margin: const EdgeInsets.only(bottom: 15),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(16),
                    ),
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              Expanded(
                                child: Text(
                                  item["nama_desa"],
                                  style: const TextStyle(
                                    fontSize: 18,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                              ),

                              Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 12,
                                  vertical: 6,
                                ),
                                decoration: BoxDecoration(
                                  color: statusColor(item["status_verifikasi"]),
                                  borderRadius: BorderRadius.circular(20),
                                ),
                                child: Text(
                                  item["status_verifikasi"],
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                              ),
                            ],
                          ),

                          const SizedBox(height: 10),

                          Text("Kecamatan ${item["kecamatan"]}"),

                          const SizedBox(height: 6),

                          Text("Tingkat Krisis : ${item["tingkat_krisis"]}"),

                          const SizedBox(height: 6),

                          Text(
                            "Keluarga Terdampak : ${item["jumlah_keluarga_terdampak"]}",
                          ),

                          const SizedBox(height: 10),

                          Text(item["keterangan"] ?? "-"),

                          const Divider(height: 25),

                          Text(
                            item["tanggal_lapor"].toString(),
                            style: TextStyle(color: Colors.grey[600]),
                          ),
                        ],
                      ),
                    ),
                  );
                },
              ),
            ),
    );
  }
}
