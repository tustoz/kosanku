require('dotenv').config();
const connectDB = require('../config/database');
const User = require('../models/User');
const ExpenseCategory = require('../models/ExpenseCategory');

const DEFAULT_CATEGORIES = [
  { name: 'Listrik', description: 'Tagihan listrik bulanan' },
  { name: 'Air', description: 'Tagihan air bulanan' },
  { name: 'Internet / WiFi', description: 'Tagihan internet dan WiFi' },
  { name: 'Kebersihan', description: 'Biaya kebersihan dan petugas kebersihan' },
  { name: 'Perbaikan & Perawatan', description: 'Biaya perbaikan dan perawatan fasilitas' },
  { name: 'Keamanan', description: 'Biaya keamanan dan petugas keamanan' },
  { name: 'Perlengkapan', description: 'Pembelian perlengkapan dan peralatan kost' },
  { name: 'Gaji Karyawan', description: 'Gaji karyawan dan staf operasional' },
  { name: 'Pajak & Administrasi', description: 'Biaya pajak, perizinan, dan administrasi' },
  { name: 'Lain-lain', description: 'Pengeluaran lainnya yang tidak masuk kategori di atas' },
];

const seedDefaultExpenseCategories = async () => {
  const owners = await User.find({ role: 'owner', is_deleted: false });
  console.log(`Found ${owners.length} owner(s).`);

  for (const owner of owners) {
    const existing = await ExpenseCategory.countDocuments({ owner_id: owner._id, is_deleted: false });
    if (existing > 0) {
      console.log(`  ↷ Skipped ${owner.email} (already has ${existing} categories)`);
      continue;
    }

    await ExpenseCategory.insertMany(
      DEFAULT_CATEGORIES.map((cat) => ({ ...cat, owner_id: owner._id }))
    );
    console.log(`  ✓ Seeded ${DEFAULT_CATEGORIES.length} categories for ${owner.email}`);
  }
};

if (require.main === module) {
  (async () => {
    await connectDB();
    try {
      await seedDefaultExpenseCategories();
      console.log('\n✅ Default expense categories seeded.');
    } catch (err) {
      console.error('❌ Error:', err);
    } finally {
      process.exit(0);
    }
  })();
}

module.exports = { seedDefaultExpenseCategories };
