const calculateSubscriptionBilling = (plan, usage, billingCycle) => {
  const {
    base_price_monthly,
    price_per_property,
    price_per_room,
    price_per_tenant,
    base_property_quota,
    base_room_quota,
    base_tenant_quota,
    yearly_discount_percent,
  } = plan;

  const { current_property_count, current_room_count, current_tenant_count } = usage;

  const extra_properties = Math.max(0, current_property_count - base_property_quota);
  const extra_rooms = Math.max(0, current_room_count - base_room_quota);
  const extra_tenants = Math.max(0, current_tenant_count - base_tenant_quota);

  const base_amount = base_price_monthly;
  const property_charge = extra_properties * price_per_property;
  const room_charge = extra_rooms * price_per_room;
  const tenant_charge = extra_tenants * price_per_tenant;
  const monthly_subtotal = base_amount + property_charge + room_charge + tenant_charge;

  let total_amount;
  let discount_amount = 0;
  const months = billingCycle === 'yearly' ? 12 : 1;

  if (billingCycle === 'yearly') {
    const yearly_subtotal = monthly_subtotal * 12;
    discount_amount = Math.round(yearly_subtotal * (yearly_discount_percent / 100));
    total_amount = yearly_subtotal - discount_amount;
  } else {
    total_amount = monthly_subtotal;
  }

  return {
    base_amount,
    additional_property_count: extra_properties,
    additional_room_count: extra_rooms,
    additional_tenant_count: extra_tenants,
    property_charge,
    room_charge,
    tenant_charge,
    monthly_subtotal,
    billing_cycle: billingCycle,
    months,
    discount_percent: billingCycle === 'yearly' ? yearly_discount_percent : 0,
    discount_amount,
    total_amount,
    additional_charges: property_charge + room_charge + tenant_charge,
  };
};

module.exports = { calculateSubscriptionBilling };
