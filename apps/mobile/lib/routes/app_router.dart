import 'package:go_router/go_router.dart';
import '../core/storage/secure_storage.dart';
import '../features/auth/presentation/pages/login_page.dart';
import '../features/auth/presentation/pages/forgot_password_page.dart';
import '../features/dashboard/presentation/pages/dashboard_page.dart';
import '../features/property/presentation/pages/property_list_page.dart';
import '../features/property/presentation/pages/property_detail_page.dart';
import '../features/property/presentation/pages/property_form_page.dart';
import '../features/room/presentation/pages/room_list_page.dart';
import '../features/room/presentation/pages/room_detail_page.dart';
import '../features/room/presentation/pages/room_form_page.dart';
import '../features/tenant/presentation/pages/tenant_list_page.dart';
import '../features/tenant/presentation/pages/tenant_detail_page.dart';
import '../features/tenant/presentation/pages/tenant_form_page.dart';
import '../features/tenant/presentation/pages/checkout_page.dart';
import '../features/payment/presentation/pages/invoice_list_page.dart';
import '../features/payment/presentation/pages/invoice_detail_page.dart';
import '../features/payment/presentation/pages/payment_qris_page.dart';
import '../features/expense/presentation/pages/expense_list_page.dart';
import '../features/expense/presentation/pages/expense_form_page.dart';
import '../features/notification/presentation/pages/notification_list_page.dart';
import '../features/package/presentation/pages/package_list_page.dart';
import '../features/package/presentation/pages/package_form_page.dart';
import '../features/visitor/presentation/pages/visitor_list_page.dart';
import '../features/visitor/presentation/pages/visitor_form_page.dart';
import '../features/report/presentation/pages/financial_report_page.dart';
import '../features/subscription/presentation/pages/subscription_page.dart';
import '../features/review/presentation/pages/review_form_page.dart';
import '../features/profile/presentation/pages/profile_page.dart';
import '../features/profile/presentation/pages/edit_profile_page.dart';
import '../features/profile/presentation/pages/change_password_page.dart';
import 'home_shell.dart';

class AppRouter {
  static final GoRouter router = GoRouter(
    initialLocation: '/',
    redirect: (context, state) async {
      final token = await SecureStorage.getAccessToken();
      if (token == null && state.matchedLocation != '/login' && state.matchedLocation != '/forgot-password') {
        return '/login';
      }
      if (token != null && state.matchedLocation == '/login') return '/home';
      return null;
    },
    routes: [
      GoRoute(path: '/', redirect: (_, __) => '/home'),
      GoRoute(path: '/login', builder: (_, __) => const LoginPage()),
      GoRoute(path: '/forgot-password', builder: (_, __) => const ForgotPasswordPage()),
      ShellRoute(
        builder: (context, state, child) => HomeShell(child: child),
        routes: [
          GoRoute(path: '/home', builder: (_, __) => const DashboardPage()),

          // Properties
          GoRoute(path: '/home/properties', builder: (_, __) => const PropertyListPage()),
          GoRoute(path: '/home/properties/new', builder: (_, __) => const PropertyFormPage()),
          GoRoute(path: '/home/properties/:id', builder: (_, s) => PropertyDetailPage(propertyId: s.pathParameters['id']!)),
          GoRoute(path: '/home/properties/:id/edit', builder: (_, s) => PropertyFormPage(propertyId: s.pathParameters['id']!)),

          // Rooms
          GoRoute(path: '/home/properties/:propertyId/rooms', builder: (_, s) => RoomListPage(propertyId: s.pathParameters['propertyId']!)),
          GoRoute(path: '/home/properties/:propertyId/rooms/new', builder: (_, s) => RoomFormPage(propertyId: s.pathParameters['propertyId']!)),
          GoRoute(path: '/home/properties/:propertyId/rooms/:id', builder: (_, s) => RoomDetailPage(propertyId: s.pathParameters['propertyId']!, roomId: s.pathParameters['id']!)),
          GoRoute(path: '/home/properties/:propertyId/rooms/:id/edit', builder: (_, s) => RoomFormPage(propertyId: s.pathParameters['propertyId']!, roomId: s.pathParameters['id']!)),

          // Tenants
          GoRoute(path: '/home/tenants', builder: (_, __) => const TenantListPage()),
          GoRoute(path: '/home/tenants/checkin', builder: (_, s) => TenantFormPage(propertyId: s.uri.queryParameters['property_id'], roomId: s.uri.queryParameters['room_id'])),
          GoRoute(path: '/home/tenants/:id', builder: (_, s) => TenantDetailPage(tenantId: s.pathParameters['id']!)),
          GoRoute(path: '/home/tenants/:id/checkout', builder: (_, s) => CheckoutPage(tenantId: s.pathParameters['id']!)),

          // Invoices & Payments
          GoRoute(path: '/home/invoices', builder: (_, __) => const InvoiceListPage()),
          GoRoute(path: '/home/invoices/:id', builder: (_, s) => InvoiceDetailPage(invoiceId: s.pathParameters['id']!)),
          GoRoute(path: '/home/invoices/:id/pay', builder: (_, s) => PaymentQrisPage(invoiceId: s.pathParameters['id']!)),

          // Expenses
          GoRoute(path: '/home/expenses', builder: (_, __) => const ExpenseListPage()),
          GoRoute(path: '/home/expenses/new', builder: (_, __) => const ExpenseFormPage()),

          // Others
          GoRoute(path: '/home/notifications', builder: (_, __) => const NotificationListPage()),
          GoRoute(path: '/home/packages', builder: (_, __) => const PackageListPage()),
          GoRoute(path: '/home/packages/new', builder: (_, __) => const PackageFormPage()),
          GoRoute(path: '/home/visitors', builder: (_, __) => const VisitorListPage()),
          GoRoute(path: '/home/visitors/new', builder: (_, __) => const VisitorFormPage()),
          GoRoute(path: '/home/reports', builder: (_, __) => const FinancialReportPage()),
          GoRoute(path: '/home/subscription', builder: (_, __) => const SubscriptionPage()),
          GoRoute(path: '/home/profile', builder: (_, __) => const ProfilePage()),
          GoRoute(path: '/home/profile/edit', builder: (_, __) => const EditProfilePage()),
          GoRoute(path: '/home/profile/password', builder: (_, __) => const ChangePasswordPage()),
          GoRoute(path: '/home/reviews/new', builder: (_, s) => ReviewFormPage(roomId: s.uri.queryParameters['room_id'] ?? '', tenantId: s.uri.queryParameters['tenant_id'] ?? '')),
        ],
      ),
    ],
  );
}
