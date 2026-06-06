import 'package:shared_preferences/shared_preferences.dart';

import 'api_service.dart';

class AuthService {
  final ApiService api = ApiService();

  // =========================
  // LOGIN
  // =========================
  Future<bool> login(String email, String password) async {
    final response = await api.postPublic("/auth/login", {
      "email": email,
      "password": password,
    });

    if (response["success"] == true) {
      final prefs = await SharedPreferences.getInstance();

      await prefs.setString("token", response["token"]);

      await prefs.setString("nama", response["user"]["nama"]);

      await prefs.setString("email", response["user"]["email"]);

      await prefs.setString("role", response["user"]["role"]);

      return true;
    }

    return false;
  }

  // =========================
  // REGISTER
  // =========================
  Future<void> register({
    required String nama,
    required String email,
    required String password,
    required String noHp,
  }) async {
    final response = await api.postPublic("/auth/register", {
      "nama": nama,
      "email": email,
      "password": password,
      "no_hp": noHp,
    });

    if (response["success"] != true) {
      throw Exception(response["message"] ?? "Registrasi gagal");
    }
  }

  // =========================
  // TOKEN
  // =========================
  Future<String?> getToken() async {
    final prefs = await SharedPreferences.getInstance();

    return prefs.getString("token");
  }

  // =========================
  // USER DATA
  // =========================
  Future<String?> getNama() async {
    final prefs = await SharedPreferences.getInstance();

    return prefs.getString("nama");
  }

  Future<String?> getEmail() async {
    final prefs = await SharedPreferences.getInstance();

    return prefs.getString("email");
  }

  Future<String?> getRole() async {
    final prefs = await SharedPreferences.getInstance();

    return prefs.getString("role");
  }

  // =========================
  // PROFILE
  // =========================
  Future<dynamic> profile() async {
    final token = await getToken();

    if (token == null) {
      throw Exception("Token tidak ditemukan");
    }
    return await api.get("/auth/profile", token);
  }

  Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.clear();
  }
}
