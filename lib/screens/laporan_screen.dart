import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:http/http.dart' as http;
import 'package:dropdown_search/dropdown_search.dart';
import 'dart:typed_data';
import 'package:http_parser/http_parser.dart';
import '../services/api_service.dart';

import '../services/auth_service.dart';

class LaporanScreen extends StatefulWidget {
  const LaporanScreen({super.key});

  @override
  State<LaporanScreen> createState() => _LaporanScreenState();
}

class _LaporanScreenState extends State<LaporanScreen> {
  final auth = AuthService();

  List wilayah = [];

  bool loading = true;
  bool submitLoading = false;

  XFile? foto;
  Uint8List? imageBytes;

  final jumlahController = TextEditingController();

  final keteranganController = TextEditingController();

  String? selectedWilayah;

  String tingkatKrisis = "Rendah";

  @override
  void initState() {
    super.initState();
    loadWilayah();
  }

  Future<void> loadWilayah() async {
    try {
      final res = await http.get(Uri.parse("${ApiService.baseUrl}/wilayah"));

      final data = jsonDecode(res.body);

      setState(() {
        wilayah = data;
      });
    } catch (e) {
      debugPrint(e.toString());
    }

    if (mounted) {
      setState(() {
        loading = false;
      });
    }
  }

  Future<void> pickImage() async {
    final picked = await ImagePicker().pickImage(
      source: ImageSource.gallery,
      imageQuality: 70,
    );

    if (picked != null) {
      final bytes = await picked.readAsBytes();

      setState(() {
        foto = picked;
        imageBytes = bytes;
      });
    }
  }

  Future<void> submit() async {
    if (selectedWilayah == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text("Pilih wilayah terlebih dahulu")),
      );
      return;
    }

    setState(() {
      submitLoading = true;
    });

    try {
      final token = await auth.getToken();

      final request = http.MultipartRequest(
        "POST",
        Uri.parse("${ApiService.baseUrl}/laporan"),
      );

      request.headers["Authorization"] = "Bearer $token";

      request.fields["id_wilayah"] = selectedWilayah!;

      request.fields["tingkat_krisis"] = tingkatKrisis;

      request.fields["jumlah_keluarga_terdampak"] = jumlahController.text;

      request.fields["keterangan"] = keteranganController.text;

      if (foto != null) {
        final bytes = await foto!.readAsBytes();

        request.files.add(
          http.MultipartFile.fromBytes(
            "foto",
            bytes,
            filename: foto!.name,
            contentType: MediaType("image", "jpeg"),
          ),
        );
      }

      final response = await request.send();

      final body = await response.stream.bytesToString();

      debugPrint("STATUS : ${response.statusCode}");

      debugPrint(body);

      if (response.statusCode == 201) {
        if (!mounted) return;

        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text("Laporan berhasil dikirim")),
        );

        Navigator.pop(context);
      } else {
        throw Exception(body);
      }
    } catch (e) {
      if (!mounted) return;

      ScaffoldMessenger.of(
        context,
      ).showSnackBar(SnackBar(content: Text(e.toString())));
    }

    if (mounted) {
      setState(() {
        submitLoading = false;
      });
    }
  }

  InputDecoration customInput(String label, IconData icon) {
    return InputDecoration(
      labelText: label,
      prefixIcon: Icon(icon),
      filled: true,
      fillColor: Colors.grey.shade100,
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(16),
        borderSide: BorderSide.none,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (loading) {
      return const Scaffold(body: Center(child: CircularProgressIndicator()));
    }

    return Scaffold(
      backgroundColor: const Color(0xffF5F9FF),
      appBar: AppBar(
        elevation: 0,
        backgroundColor: Colors.blue,
        foregroundColor: Colors.white,
        title: const Text("Laporan Krisis Air Bersih"),
      ),
      body: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(20),
          child: Container(
            width: 700,
            padding: const EdgeInsets.all(24),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(24),
              boxShadow: [
                BoxShadow(
                  color: Colors.black12,
                  blurRadius: 20,
                  offset: const Offset(0, 8),
                ),
              ],
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  "Buat Laporan",
                  style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
                ),

                const SizedBox(height: 8),

                Text(
                  "Laporkan kondisi krisis air bersih di wilayah Anda",
                  style: TextStyle(color: Colors.grey.shade600),
                ),

                const SizedBox(height: 25),

                DropdownSearch<String>(
                  popupProps: const PopupProps.menu(showSearchBox: true),
                  items: wilayah
                      .map<String>(
                        (e) => "${e['nama_desa']} - ${e['kecamatan']}",
                      )
                      .toList(),
                  dropdownDecoratorProps: DropDownDecoratorProps(
                    dropdownSearchDecoration: customInput(
                      "Cari Wilayah",
                      Icons.location_on,
                    ),
                  ),
                  onChanged: (value) {
                    final selected = wilayah.firstWhere(
                      (e) => "${e['nama_desa']} - ${e['kecamatan']}" == value,
                    );

                    selectedWilayah = selected["id_wilayah"].toString();
                  },
                ),

                const SizedBox(height: 20),

                DropdownButtonFormField(
                  value: tingkatKrisis,
                  decoration: customInput("Tingkat Krisis", Icons.warning),
                  items: const [
                    DropdownMenuItem(value: "Rendah", child: Text("Rendah")),
                    DropdownMenuItem(value: "Sedang", child: Text("Sedang")),
                    DropdownMenuItem(value: "Tinggi", child: Text("Tinggi")),
                  ],
                  onChanged: (value) {
                    setState(() {
                      tingkatKrisis = value!;
                    });
                  },
                ),

                const SizedBox(height: 20),

                TextField(
                  controller: jumlahController,
                  keyboardType: TextInputType.number,
                  decoration: customInput(
                    "Jumlah Keluarga Terdampak",
                    Icons.people,
                  ),
                ),

                const SizedBox(height: 20),

                TextField(
                  controller: keteranganController,
                  maxLines: 4,
                  decoration: customInput("Keterangan", Icons.description),
                ),

                const SizedBox(height: 25),

                Container(
                  width: double.infinity,
                  height: 220,
                  decoration: BoxDecoration(
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: Colors.grey.shade300),
                  ),
                  child: foto == null
                      ? Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: const [
                            Icon(Icons.image, size: 60, color: Colors.grey),
                            SizedBox(height: 10),
                            Text("Belum ada foto"),
                          ],
                        )
                      : ClipRRect(
                          borderRadius: BorderRadius.circular(16),
                          child: Image.memory(
                            imageBytes!,
                            fit: BoxFit.cover,
                            width: double.infinity,
                          ),
                        ),
                ),

                const SizedBox(height: 15),

                SizedBox(
                  width: double.infinity,
                  height: 55,
                  child: OutlinedButton(
                    onPressed: pickImage,
                    child: const Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(Icons.upload),
                        SizedBox(width: 8),
                        Flexible(
                          child: Text(
                            "Upload Foto Bukti",
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),

                const SizedBox(height: 30),

                SizedBox(
                  width: double.infinity,
                  height: 55,
                  child: ElevatedButton(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Colors.blue,
                      foregroundColor: Colors.white,
                    ),
                    onPressed: submitLoading ? null : submit,
                    child: submitLoading
                        ? const CircularProgressIndicator(color: Colors.white)
                        : const Text(
                            "KIRIM LAPORAN",
                            style: TextStyle(fontWeight: FontWeight.bold),
                          ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
