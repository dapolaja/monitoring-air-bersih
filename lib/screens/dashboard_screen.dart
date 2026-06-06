import 'package:flutter/material.dart';
import 'dart:async';
import '../services/api_service.dart';
import '../services/auth_service.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key});

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  final auth = AuthService();
  final api = ApiService();
  Timer? refreshTimer;
  bool loading = true;

  Map<String, dynamic>? data;

  @override
  void initState() {
    super.initState();
    loadDashboard();
    refreshTimer = Timer.periodic(
      const Duration(seconds: 2),
      (_) => loadDashboard(),
    );
  }

  @override
  void dispose() {
    refreshTimer?.cancel();
    super.dispose();
  }

  Future<void> loadDashboard() async {
    try {
      final token = await auth.getToken();
      if (token == null) return;
      final res = await api.get("/dashboard/warga", token);
      setState(() {
        data = res;
      });
    } catch (e) {
      print(e);
    }

    setState(() {
      loading = false;
    });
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
        title: const Text(
          "Monitoring Air Bersih",
          style: TextStyle(fontWeight: FontWeight.bold),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.logout),
            onPressed: () async {
              await auth.logout();
              if (context.mounted) {
                Navigator.pushNamedAndRemoveUntil(
                  context,
                  "/",
                  (route) => false,
                );
              }
            },
          ),
        ],
      ),

      body: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(20),
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 900),
            child: Column(
              children: [
                //------------------------------------------------
                // HEADER
                //------------------------------------------------
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(25),
                  decoration: BoxDecoration(
                    gradient: const LinearGradient(
                      colors: [Color(0xff2196F3), Color(0xff64B5F6)],
                    ),
                    borderRadius: BorderRadius.circular(24),
                  ),
                  child: Column(
                    children: [
                      const Icon(
                        Icons.water_drop,
                        color: Colors.white,
                        size: 70,
                      ),

                      const SizedBox(height: 15),

                      const Text(
                        "Sistem Monitoring Krisis Air Bersih",
                        textAlign: TextAlign.center,
                        style: TextStyle(
                          color: Colors.white,
                          fontSize: 24,
                          fontWeight: FontWeight.bold,
                        ),
                      ),

                      const SizedBox(height: 10),

                      Text(
                        "Laporkan kondisi kekeringan dan kebutuhan distribusi air bersih secara cepat dan akurat.",
                        textAlign: TextAlign.center,
                        style: TextStyle(
                          color: Colors.white.withOpacity(0.9),
                          fontSize: 15,
                        ),
                      ),
                    ],
                  ),
                ),

                const SizedBox(height: 25),

                //------------------------------------------------
                // STATISTIK
                //------------------------------------------------
                LayoutBuilder(
                  builder: (context, constraints) {
                    bool mobile = constraints.maxWidth < 700;

                    return mobile
                        ? Column(
                            children: [
                              statCard(
                                "Total Laporan",
                                "${data?["total_laporan"] ?? 0}",
                                Icons.assignment,
                                Colors.orange,
                              ),

                              const SizedBox(height: 15),

                              statCard(
                                "Menunggu",
                                "${data?["menunggu"] ?? 0}",
                                Icons.hourglass_top,
                                Colors.amber,
                              ),

                              const SizedBox(height: 15),

                              statCard(
                                "Terverifikasi",
                                "${data?["terverifikasi"] ?? 0}",
                                Icons.check_circle,
                                Colors.green,
                              ),
                            ],
                          )
                        : Row(
                            children: [
                              Expanded(
                                child: statCard(
                                  "Total Laporan",
                                  "${data?["total_laporan"] ?? 0}",
                                  Icons.assignment,
                                  Colors.orange,
                                ),
                              ),

                              const SizedBox(width: 15),

                              Expanded(
                                child: statCard(
                                  "Menunggu",
                                  "${data?["menunggu"] ?? 0}",
                                  Icons.hourglass_top,
                                  Colors.amber,
                                ),
                              ),

                              const SizedBox(width: 15),

                              Expanded(
                                child: statCard(
                                  "Terverifikasi",
                                  "${data?["terverifikasi"] ?? 0}",
                                  Icons.check_circle,
                                  Colors.green,
                                ),
                              ),
                            ],
                          );
                  },
                ),

                const SizedBox(height: 30),

                //------------------------------------------------
                // MENU
                //------------------------------------------------
                GridView.count(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  crossAxisCount: MediaQuery.of(context).size.width < 700
                      ? 1
                      : 2,
                  crossAxisSpacing: 20,
                  mainAxisSpacing: 20,
                  childAspectRatio: 3,
                  children: [
                    menuCard(
                      context,
                      title: "Buat Laporan",
                      subtitle: "Laporkan krisis air bersih",
                      icon: Icons.add_circle,
                      color: Colors.blue,
                      onTap: () {
                        Navigator.pushNamed(context, "/laporan");
                      },
                    ),

                    menuCard(
                      context,
                      title: "Riwayat Laporan",
                      subtitle: "Lihat laporan yang pernah dibuat",
                      icon: Icons.history,
                      color: Colors.orange,
                      onTap: () {
                        Navigator.pushNamed(context, "/riwayat-laporan");
                      },
                    ),

                    menuCard(
                      context,
                      title: "Keluar",
                      subtitle: "Logout dari aplikasi",
                      icon: Icons.logout,
                      color: Colors.red,
                      onTap: () async {
                        await auth.logout();

                        if (context.mounted) {
                          Navigator.pushNamedAndRemoveUntil(
                            context,
                            "/",
                            (route) => false,
                          );
                        }
                      },
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  //------------------------------------------------
  // CARD STATISTIK
  //------------------------------------------------

  static Widget statCard(
    String title,
    String value,
    IconData icon,
    Color color,
  ) {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(20),
        boxShadow: const [BoxShadow(color: Colors.black12, blurRadius: 10)],
      ),
      child: Row(
        children: [
          CircleAvatar(
            radius: 28,
            backgroundColor: color.withOpacity(.15),
            child: Icon(icon, color: color),
          ),

          const SizedBox(width: 15),

          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                value,
                style: const TextStyle(
                  fontSize: 22,
                  fontWeight: FontWeight.bold,
                ),
              ),
              Text(title),
            ],
          ),
        ],
      ),
    );
  }

  //------------------------------------------------
  // MENU CARD
  //------------------------------------------------

  static Widget menuCard(
    BuildContext context, {
    required String title,
    required String subtitle,
    required IconData icon,
    required Color color,
    required VoidCallback onTap,
  }) {
    return InkWell(
      borderRadius: BorderRadius.circular(20),
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(20),
          boxShadow: const [BoxShadow(color: Colors.black12, blurRadius: 8)],
        ),
        child: Row(
          children: [
            CircleAvatar(
              radius: 25,
              backgroundColor: color.withOpacity(.15),
              child: Icon(icon, color: color),
            ),

            const SizedBox(width: 15),

            Expanded(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: const TextStyle(
                      fontWeight: FontWeight.bold,
                      fontSize: 16,
                    ),
                  ),
                  Text(
                    subtitle,
                    style: TextStyle(color: Colors.grey[600], fontSize: 12),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
