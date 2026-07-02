class PermissionKeys {
  // User Management
  static const String userSelfRead = 'user:self:read';
  static const String userSelfUpdate = 'user:self:update';
  static const String userSelfChangePassword = 'user:self:change_password';
  static const String userSecurityCreate = 'user:security:create';
  static const String userSecurityRead = 'user:security:read';

  // Property
  static const String propertyReadOwn = 'property:read_own';
  static const String propertyUpdateOwn = 'property:update_own';
  static const String propertyPhotoUpload = 'property:photo:upload';

  // Room
  static const String roomCreate = 'room:create';
  static const String roomReadOwn = 'room:read_own';
  static const String roomUpdateOwn = 'room:update_own';
  static const String roomReadSelf = 'room:read_self';
  static const String roomReadAssigned = 'room:read_assigned';

  // Tenant
  static const String tenantCreate = 'tenant:create';
  static const String tenantReadOwn = 'tenant:read_own';
  static const String tenantCheckin = 'tenant:checkin';
  static const String tenantCheckout = 'tenant:checkout';
  static const String tenantReadSelf = 'tenant:read_self';
  static const String tenantReadAllProperty = 'tenant:read_all_property';

  // Payment
  static const String paymentInvoiceReadOwn = 'payment:invoice:read_own';
  static const String paymentInvoiceReadSelf = 'payment:invoice:read_self';
  static const String paymentQrisPay = 'payment:qris:pay';
  static const String paymentManualConfirm = 'payment:manual:confirm';
  static const String paymentInvoiceGenerate = 'payment:invoice:generate';

  // Expense
  static const String expenseCreate = 'expense:create';
  static const String expenseReadOwn = 'expense:read_own';

  // Notification
  static const String notificationReadOwn = 'notification:read_own';
  static const String notificationBroadcastSend = 'notification:broadcast:send';

  // Package
  static const String packageCreate = 'package:create';
  static const String packageReadOwn = 'package:read_own';
  static const String packageReadSelf = 'package:read_self';
  static const String packageReadAssigned = 'package:read_assigned';
  static const String packageUpdate = 'package:update';

  // Visitor
  static const String visitorCreate = 'visitor:create';
  static const String visitorReadOwn = 'visitor:read_own';
  static const String visitorReadAssigned = 'visitor:read_assigned';
  static const String visitorUpdate = 'visitor:update';

  // Report
  static const String reportFinancialRead = 'report:financial:read';
  static const String reportOccupancyRead = 'report:occupancy:read';

  // Subscription
  static const String subscriptionBillingReadOwn = 'subscription:billing:read_own';
  static const String subscriptionBillingPay = 'subscription:billing:pay';

  // Review
  static const String reviewCreate = 'review:create';
}
