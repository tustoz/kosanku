class ApiConstants {
  // Android emulator → 10.0.2.2 maps to host machine's localhost
  // Physical device  → use your computer's local IP, e.g. http://192.168.1.x:5000/api/v1
  static const String baseUrlDev = 'http://10.250.241.215:5000/api/v1';
  static const String baseUrlProd = 'https://api.kosanku.id/api/v1';

  static String get baseUrl => const String.fromEnvironment('API_URL', defaultValue: baseUrlDev);

  // Auth
  static const String login = '/auth/login';
  static const String logout = '/auth/logout';
  static const String refresh = '/auth/refresh';
  static const String forgotPassword = '/auth/forgot-password';
  static const String resetPassword = '/auth/reset-password';
  static const String me = '/auth/me';

  // Users
  static const String usersMe = '/users/me';
  static const String fcmToken = '/users/me/fcm-token';

  // Properties
  static const String properties = '/properties';
  static String propertyById(String id) => '/properties/$id';

  // Rooms
  static String rooms(String propertyId) => '/properties/$propertyId/rooms';
  static String roomById(String propertyId, String id) => '/properties/$propertyId/rooms/$id';

  // Tenants
  static const String tenants = '/tenants';
  static String tenantById(String id) => '/tenants/$id';
  static String tenantCheckout(String id) => '/tenants/$id/checkout';

  // Invoices & Payments
  static const String invoices = '/invoices';
  static String invoiceSendWa(String id) => '/invoices/$id/send-whatsapp';
  static const String qrisInitiate = '/payments/qris/initiate';
  static const String manualConfirm = '/payments/manual-confirm';

  // Expenses
  static const String expenses = '/expenses';
  static const String expenseCategories = '/expense-categories';

  // Notifications
  static const String notifications = '/notifications';

  // Packages
  static const String packages = '/packages';

  // Visitors
  static const String visitors = '/visitors';

  // Reports
  static const String reportFinancial = '/reports/financial';
  static const String reportOccupancy = '/reports/occupancy';
  static const String dashboardOwner = '/dashboard/owner';

  // Subscriptions
  static const String subscriptionMe = '/subscriptions/me';
  static const String subscriptionPay = '/subscriptions/me/pay';
  static const String subscriptionPlans = '/subscription-plans';
  static const String subscriptionSubscribe = '/subscriptions/me/subscribe';
}
