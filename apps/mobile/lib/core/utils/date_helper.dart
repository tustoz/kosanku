import 'package:intl/intl.dart';

class DateHelper {
  static String formatDate(DateTime? date) {
    if (date == null) return '-';
    return DateFormat('d MMMM yyyy', 'id_ID').format(date);
  }

  static String formatDateShort(DateTime? date) {
    if (date == null) return '-';
    return DateFormat('dd/MM/yyyy').format(date);
  }

  static String formatDateTime(DateTime? date) {
    if (date == null) return '-';
    return DateFormat('d MMM yyyy, HH:mm', 'id_ID').format(date);
  }

  static String formatMonth(DateTime? date) {
    if (date == null) return '-';
    return DateFormat('MMMM yyyy', 'id_ID').format(date);
  }

  static bool isOverdue(DateTime? dueDate) {
    if (dueDate == null) return false;
    return dueDate.isBefore(DateTime.now());
  }

  static int daysDiff(DateTime from, DateTime to) {
    return to.difference(from).inDays;
  }
}
