const Shop = require('../models/Shop');

const products = ['Rice', 'Wheat', 'Sugar', 'Toor dal', 'Cooking Oil', 'Salt', 'Ragi'];
const shops = [
  ['Adyar',       'Gandhi Nagar',     '600020', [145, 68, 34, 22, 15, 42, 28]],
  ['Anna Nagar',  'Second Avenue',    '600040', [210, 48, 18, 60, 35, 72, 40]],
  ['Besant Nagar','Fourth Main Road', '600090', [98,  26, 42,  0, 24, 30, 12]],
  ['Mylapore',    'East Mada Street', '600004', [165, 72, 28, 50, 18, 55, 26]],
  ['Perungudi',   'Lake View Road',   '600096', [125, 32,  0, 34, 42, 65, 20]],
  ['T. Nagar',    'Pondy Bazaar',      '600017', [245, 95, 65, 48, 32, 84, 35]],
  ['Velachery',   'Vijaya Nagar',     '600042', [185, 15, 32, 42,  0, 58, 24]],
  ['Washermanpet','Mint Street',      '600021', [130, 54, 27, 14, 36, 47, 18]]
];

// Only seed when explicitly configured. Never reset a shop's password or stock.
module.exports = async function seedDemoShops(passwords) {
  for (const [index, [area, street, pincode, stock]] of shops.entries()) {
    const suffix = String(index + 3).padStart(3, '0');
    const shopId = 'SHOP' + suffix;
    if (!passwords[shopId] || await Shop.exists({ shopId })) continue;
    await Shop.create({
      shopId, name: area + ' Ration Shop',
      address: { street, city: 'Chennai', state: 'Tamil Nadu', pincode },
      ownerName: area + ' Demo Cooperative',
      licenseNumber: 'DEMO-TN-' + suffix,
      phoneNumber: '0000000' + suffix,
      password: passwords[shopId],
      inventory: products.map((productName, i) => ({
        productName, currentStock: stock[i], unit: productName === 'Cooking Oil' ? 'liters' : 'kg'
      }))
    });
  }
};
