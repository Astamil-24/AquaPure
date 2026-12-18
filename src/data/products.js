const products = [
  { id: '1', name: 'AquaPure RO Smart', category: 'RO Purifier', price: 12999, icon: 'water' },
  { id: '2', name: 'AquaPure UV Plus', category: 'UV Purifier', price: 8999, icon: 'sunny' },
  { id: '3', name: 'AquaPure Premium', category: 'RO Purifier', price: 15999, icon: 'flask' },
  { id: '4', name: 'AquaPure Copper', category: 'Copper Purifier', price: 10999, icon: 'leaf' },
  { id: '5', name: 'AquaPure RO Max', category: 'RO Purifier', price: 13999, icon: 'water' },
  { id: '6', name: 'AquaPure RO Elite', category: 'RO Purifier', price: 17999, icon: 'water' },
  { id: '7', name: 'AquaPure RO Classic', category: 'RO Purifier', price: 11999, icon: 'water' },
  { id: '8', name: 'AquaPure RO Advance', category: 'RO Purifier', price: 14999, icon: 'water' },
  { id: '9', name: 'AquaPure RO Deluxe', category: 'RO Purifier', price: 18999, icon: 'water' },
  { id: '10', name: 'AquaPure RO Compact', category: 'RO Purifier', price: 9999, icon: 'water' },
  { id: '11', name: 'AquaPure RO Pro', category: 'RO Purifier', price: 16999, icon: 'water' },
  { id: '12', name: 'AquaPure RO Fresh', category: 'RO Purifier', price: 12499, icon: 'water' },
  { id: '13', name: 'AquaPure RO Crystal', category: 'RO Purifier', price: 15499, icon: 'water' },
  { id: '14', name: 'AquaPure RO Ultra', category: 'RO Purifier', price: 19999, icon: 'water' },
  { id: '15', name: 'AquaPure RO Home', category: 'RO Purifier', price: 11499, icon: 'water' },
  { id: '16', name: 'AquaPure UV Classic', category: 'UV Purifier', price: 7999, icon: 'sunny' },
  { id: '17', name: 'AquaPure UV Max', category: 'UV Purifier', price: 9499, icon: 'sunny' },
  { id: '18', name: 'AquaPure UV Elite', category: 'UV Purifier', price: 10999, icon: 'sunny' },
  { id: '19', name: 'AquaPure UV Advance', category: 'UV Purifier', price: 8999, icon: 'sunny' },
  { id: '20', name: 'AquaPure UV Compact', category: 'UV Purifier', price: 6999, icon: 'sunny' },
  { id: '21', name: 'AquaPure UV Pro', category: 'UV Purifier', price: 10499, icon: 'sunny' },
  { id: '22', name: 'AquaPure UV Fresh', category: 'UV Purifier', price: 8499, icon: 'sunny' },
  { id: '23', name: 'AquaPure UV Crystal', category: 'UV Purifier', price: 9999, icon: 'sunny' },
  { id: '24', name: 'AquaPure UV Ultra', category: 'UV Purifier', price: 11999, icon: 'sunny' },
  { id: '25', name: 'AquaPure UV Home', category: 'UV Purifier', price: 7499, icon: 'sunny' },
  { id: '26', name: 'AquaPure UV Shield', category: 'UV Purifier', price: 9299, icon: 'sunny' },
  { id: '27', name: 'AquaPure UV Smart', category: 'UV Purifier', price: 11499, icon: 'sunny' },
  { id: '28', name: 'AquaPure UV Pure', category: 'UV Purifier', price: 8199, icon: 'sunny' },
  { id: '29', name: 'AquaPure UV Plus Pro', category: 'UV Purifier', price: 12499, icon: 'sunny' },
  { id: '30', name: 'AquaPure UV Family', category: 'UV Purifier', price: 9799, icon: 'sunny' },
  { id: '31', name: 'AquaPure Copper Plus', category: 'Copper Purifier', price: 11999, icon: 'leaf' },
  { id: '32', name: 'AquaPure Copper Max', category: 'Copper Purifier', price: 13999, icon: 'leaf' },
  { id: '33', name: 'AquaPure Copper Elite', category: 'Copper Purifier', price: 15999, icon: 'leaf' },
  { id: '34', name: 'AquaPure Copper Classic', category: 'Copper Purifier', price: 9999, icon: 'leaf' },
  { id: '35', name: 'AquaPure Copper Advance', category: 'Copper Purifier', price: 12999, icon: 'leaf' },
  { id: '36', name: 'AquaPure Copper Pro', category: 'Copper Purifier', price: 14999, icon: 'leaf' },
  { id: '37', name: 'AquaPure Copper Fresh', category: 'Copper Purifier', price: 11499, icon: 'leaf' },
  { id: '38', name: 'AquaPure Copper Crystal', category: 'Copper Purifier', price: 14499, icon: 'leaf' },
  { id: '39', name: 'AquaPure Copper Ultra', category: 'Copper Purifier', price: 17999, icon: 'leaf' },
  { id: '40', name: 'AquaPure Copper Home', category: 'Copper Purifier', price: 10999, icon: 'leaf' },
  { id: '41', name: 'AquaPure Copper Smart', category: 'Copper Purifier', price: 13499, icon: 'leaf' },
  { id: '42', name: 'AquaPure Copper Shield', category: 'Copper Purifier', price: 12499, icon: 'leaf' },
  { id: '43', name: 'AquaPure Copper Pure', category: 'Copper Purifier', price: 10499, icon: 'leaf' },
  { id: '44', name: 'AquaPure Copper Family', category: 'Copper Purifier', price: 15499, icon: 'leaf' },
  { id: '45', name: 'AquaPure Copper Deluxe', category: 'Copper Purifier', price: 16999, icon: 'leaf' },
  { id: '46', name: 'AquaPure RO Copper', category: 'RO Purifier', price: 18499, icon: 'water' },
  { id: '47', name: 'AquaPure RO UV Combo', category: 'RO Purifier', price: 19499, icon: 'water' },
  { id: '48', name: 'AquaPure RO Family', category: 'RO Purifier', price: 14499, icon: 'water' },
  { id: '49', name: 'AquaPure RO Shield', category: 'RO Purifier', price: 16499, icon: 'water' },
  { id: '50', name: 'AquaPure RO Supreme', category: 'RO Purifier', price: 21999, icon: 'water' }
];

const enrichedProducts = products.map((product) => {
  let description = '';
  let technology = '';
  let features = [];

  if (product.category === 'RO Purifier') {
    description = `${product.name} is an RO water purifier designed for household water purification.`;

    technology = 'Reverse Osmosis (RO)';

    features = [
      'RO purification technology',
      'Multi-stage filtration',
      'Designed for household use',
      'Modern compact design'
    ];
  } else if (product.category === 'UV Purifier') {
    description = `${product.name} is a UV water purifier designed to help purify household drinking water.`;

    technology = 'Ultraviolet (UV)';

    features = [
      'UV purification technology',
      'Designed for household use',
      'Compact design',
      'Easy operation'
    ];
  } else if (product.category === 'Copper Purifier') {
    description = `${product.name} is a copper-themed water purifier designed for household drinking water needs.`;

    technology = 'Copper purification feature';

    features = [
      'Copper-themed purification',
      'Designed for household use',
      'Modern design',
      'Easy operation'
    ];
  }

  return {
    ...product,
    description,
    technology,
    features,
    availability: 'In Stock',
    rating: 4.5
  };
});

export default enrichedProducts;