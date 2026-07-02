class Validators {
  static String? required(String? value, [String field = 'Field ini']) {
    if (value == null || value.trim().isEmpty) return '$field wajib diisi.';
    return null;
  }

  static String? email(String? value) {
    if (value == null || value.isEmpty) return 'Email wajib diisi.';
    final regex = RegExp(r'^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$');
    if (!regex.hasMatch(value)) return 'Format email tidak valid.';
    return null;
  }

  static String? phone(String? value) {
    if (value == null || value.isEmpty) return 'Nomor telepon wajib diisi.';
    final cleaned = value.replaceAll(RegExp(r'\D'), '');
    if (cleaned.length < 9 || cleaned.length > 15) return 'Nomor telepon tidak valid.';
    return null;
  }

  static String? password(String? value) {
    if (value == null || value.isEmpty) return 'Password wajib diisi.';
    if (value.length < 8) return 'Password minimal 8 karakter.';
    return null;
  }

  static String? nik(String? value) {
    if (value == null || value.isEmpty) return 'NIK wajib diisi.';
    if (value.length != 16) return 'NIK harus 16 digit.';
    return null;
  }

  static String? positiveNumber(String? value, [String field = 'Nilai']) {
    if (value == null || value.isEmpty) return '$field wajib diisi.';
    final n = num.tryParse(value);
    if (n == null || n <= 0) return '$field harus berupa angka positif.';
    return null;
  }
}
