class WilayahModel {
  final int idWilayah;
  final String namaDesa;

  WilayahModel({
    required this.idWilayah,
    required this.namaDesa,
  });

  factory WilayahModel.fromJson(
    Map<String, dynamic> json,
  ) {
    return WilayahModel(
      idWilayah: json["id_wilayah"],
      namaDesa: json["nama_desa"],
    );
  }
}