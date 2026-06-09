// Inventory — real Boston grocery prices (Star Market / Market Basket range)
// Images sourced from Unsplash (free to use)

const inventory = [

  // ── Dairy & Eggs ─────────────────────────────────────────────
  { id: 'd1',  name: 'Whole Milk',               brand: 'Organic Valley',      category: 'Dairy & Eggs',   price: 5.99,  unit: '1 gallon',        emoji: '🥛', image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=400&h=400&q=80' },
  { id: 'd2',  name: '2% Reduced Fat Milk',      brand: 'Hood',                category: 'Dairy & Eggs',   price: 3.99,  unit: '½ gallon',         emoji: '🥛', image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=400&h=400&q=80' },
  { id: 'd3',  name: 'Free Range Large Eggs',    brand: "Pete & Gerry's",      category: 'Dairy & Eggs',   price: 6.79,  unit: '12 count',         emoji: '🥚', image: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=400&h=400&q=80' },
  { id: 'd4',  name: 'Plain Greek Yogurt',       brand: 'Chobani',             category: 'Dairy & Eggs',   price: 6.49,  unit: '32 oz',            emoji: '🍶', image: 'https://images.unsplash.com/photo-1488477304112-4944851de03d?auto=format&fit=crop&w=400&h=400&q=80' },
  { id: 'd5',  name: 'Sharp Cheddar Block',      brand: 'Tillamook',           category: 'Dairy & Eggs',   price: 5.99,  unit: '8 oz',             emoji: '🧀', image: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=400&h=400&q=80' },
  { id: 'd6',  name: 'Unsalted Butter',          brand: 'Land O Lakes',        category: 'Dairy & Eggs',   price: 5.49,  unit: '4 sticks',         emoji: '🧈', image: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&w=400&h=400&q=80' },
  { id: 'd7',  name: 'Cream Cheese',             brand: 'Philadelphia',        category: 'Dairy & Eggs',   price: 3.49,  unit: '8 oz block',       emoji: '🧀', image: 'https://images.unsplash.com/photo-1559561853-08451507cbe7?auto=format&fit=crop&w=400&h=400&q=80' },

  // ── Fresh Produce ─────────────────────────────────────────────
  { id: 'p1',  name: 'Fuji Apples',              brand: 'Organic',             category: 'Fresh Produce',  price: 5.99,  unit: '3 lb bag',         emoji: '🍎', image: 'https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?auto=format&fit=crop&w=400&h=400&q=80' },
  { id: 'p2',  name: 'Bananas',                  brand: 'Organic',             category: 'Fresh Produce',  price: 1.89,  unit: 'bunch (~2 lb)',     emoji: '🍌', image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=400&h=400&q=80' },
  { id: 'p3',  name: 'Hass Avocados',            brand: 'Organic',             category: 'Fresh Produce',  price: 3.99,  unit: '2 count',          emoji: '🥑', image: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=400&h=400&q=80' },
  { id: 'p4',  name: 'Baby Spinach',             brand: 'Earthbound Farm',     category: 'Fresh Produce',  price: 4.49,  unit: '5 oz',             emoji: '🥬', image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=400&h=400&q=80' },
  { id: 'p5',  name: 'Cherry Tomatoes',          brand: 'Organic',             category: 'Fresh Produce',  price: 3.99,  unit: 'pint',             emoji: '🍅', image: 'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=400&h=400&q=80' },
  { id: 'p6',  name: 'Blueberries',              brand: "Driscoll's",          category: 'Fresh Produce',  price: 5.99,  unit: 'pint',             emoji: '🫐', image: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=400&h=400&q=80' },
  { id: 'p7',  name: 'Broccoli Crown',           brand: 'Organic',             category: 'Fresh Produce',  price: 2.99,  unit: 'per head',         emoji: '🥦', image: 'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?auto=format&fit=crop&w=400&h=400&q=80' },

  // ── Bakery ────────────────────────────────────────────────────
  { id: 'b1',  name: '21 Whole Grains Bread',    brand: "Dave's Killer Bread", category: 'Bakery',         price: 5.99,  unit: '27 oz loaf',       emoji: '🍞', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=400&h=400&q=80' },
  { id: 'b2',  name: 'Sourdough Bread',          brand: 'La Brea Bakery',      category: 'Bakery',         price: 5.49,  unit: '24 oz loaf',       emoji: '🍞', image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=400&h=400&q=80' },
  { id: 'b3',  name: 'Everything Bagels',        brand: "Thomas'",             category: 'Bakery',         price: 4.99,  unit: '6 count',          emoji: '🥯', image: 'https://images.unsplash.com/photo-1585478259715-876acc5be8eb?auto=format&fit=crop&w=400&h=400&q=80' },
  { id: 'b4',  name: 'Flour Tortillas',          brand: 'Mission',             category: 'Bakery',         price: 3.49,  unit: '10 count',         emoji: '🫓', image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=400&h=400&q=80' },

  // ── Beverages ─────────────────────────────────────────────────
  { id: 'bv1', name: 'Orange Juice, No Pulp',    brand: 'Tropicana',           category: 'Beverages',      price: 4.99,  unit: '52 fl oz',         emoji: '🍊', image: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=400&h=400&q=80' },
  { id: 'bv2', name: 'Sparkling Water',          brand: 'Topo Chico',          category: 'Beverages',      price: 9.99,  unit: '12-pack cans',     emoji: '💧', image: 'https://images.unsplash.com/photo-1560508179-b2c9a3b37551?auto=format&fit=crop&w=400&h=400&q=80' },
  { id: 'bv3', name: 'Pike Place Roast',         brand: 'Starbucks',           category: 'Beverages',      price: 11.99, unit: '12 oz bag',        emoji: '☕', image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=400&h=400&q=80' },
  { id: 'bv4', name: 'Coca-Cola',                brand: 'Coca-Cola',           category: 'Beverages',      price: 5.49,  unit: '6-pack (12 oz)',   emoji: '🥤', image: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?auto=format&fit=crop&w=400&h=400&q=80' },
  { id: 'bv5', name: 'Fruit Punch Gatorade',     brand: 'Gatorade',            category: 'Beverages',      price: 1.99,  unit: '32 oz',            emoji: '🏃', image: 'https://images.unsplash.com/photo-1571019613576-4f6f12a39f3e?auto=format&fit=crop&w=400&h=400&q=80' },

  // ── Snacks ────────────────────────────────────────────────────
  { id: 's1',  name: 'Classic Potato Chips',     brand: "Lay's",               category: 'Snacks',         price: 4.49,  unit: '8 oz',             emoji: '🥔', image: 'https://images.unsplash.com/photo-1566478989-8ae8e5de24c4?auto=format&fit=crop&w=400&h=400&q=80' },
  { id: 's2',  name: 'Double Stuf Oreos',        brand: 'Oreo',                category: 'Snacks',         price: 4.99,  unit: '15.35 oz',         emoji: '🍪', image: 'https://images.unsplash.com/photo-1558897571-c84b0bbe8a51?auto=format&fit=crop&w=400&h=400&q=80' },
  { id: 's3',  name: 'Dark Chocolate 70%',       brand: 'Lindt',               category: 'Snacks',         price: 3.99,  unit: '3.5 oz',           emoji: '🍫', image: 'https://images.unsplash.com/photo-1511381939415-e44015466834?auto=format&fit=crop&w=400&h=400&q=80' },
  { id: 's4',  name: 'Microwave Popcorn',        brand: 'Orville Redenbacher', category: 'Snacks',         price: 4.29,  unit: '3-pack',           emoji: '🍿', image: 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?auto=format&fit=crop&w=400&h=400&q=80' },
  { id: 's5',  name: 'Variety Snack Bars',       brand: 'KIND',                category: 'Snacks',         price: 12.99, unit: '12-count box',     emoji: '🍫', image: 'https://images.unsplash.com/photo-1617093727343-374698b1b08d?auto=format&fit=crop&w=400&h=400&q=80' },
  { id: 's6',  name: 'Original Crackers',        brand: 'Ritz',                category: 'Snacks',         price: 4.49,  unit: '13.7 oz',          emoji: '🍘', image: 'https://images.unsplash.com/photo-1550617931-e17a7b70dce2?auto=format&fit=crop&w=400&h=400&q=80' },

  // ── Pantry ────────────────────────────────────────────────────
  { id: 'pt1', name: 'Penne Pasta',              brand: 'Barilla',             category: 'Pantry',         price: 2.29,  unit: '16 oz',            emoji: '🍝', image: 'https://images.unsplash.com/photo-1551462147-ff29053bfc14?auto=format&fit=crop&w=400&h=400&q=80' },
  { id: 'pt2', name: 'Old Fashioned Oats',       brand: 'Quaker',              category: 'Pantry',         price: 5.99,  unit: '42 oz',            emoji: '🌾', image: 'https://images.unsplash.com/photo-1484723091739-30a097e8f929?auto=format&fit=crop&w=400&h=400&q=80' },
  { id: 'pt3', name: 'Extra Virgin Olive Oil',   brand: 'California Olive Co.',category: 'Pantry',         price: 9.99,  unit: '16.9 fl oz',       emoji: '🫙', image: 'https://images.unsplash.com/photo-1474979078527-ee88f0fba7c9?auto=format&fit=crop&w=400&h=400&q=80' },
  { id: 'pt4', name: 'Jasmine White Rice',       brand: 'Royal',               category: 'Pantry',         price: 7.99,  unit: '5 lb bag',         emoji: '🍚', image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=400&h=400&q=80' },
  { id: 'pt5', name: 'Original Cheerios',        brand: 'General Mills',       category: 'Pantry',         price: 5.49,  unit: '18 oz',            emoji: '🥣', image: 'https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=400&h=400&q=80' },

  // ── Meat & Protein ────────────────────────────────────────────
  { id: 'm1',  name: 'Boneless Chicken Breast',  brand: 'Bell & Evans',        category: 'Meat & Protein', price: 9.99,  unit: '~1 lb',            emoji: '🍗', image: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&w=400&h=400&q=80' },
  { id: 'm2',  name: '93% Lean Ground Beef',     brand: "Laura's Lean",        category: 'Meat & Protein', price: 8.99,  unit: '1 lb',             emoji: '🥩', image: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=400&h=400&q=80' },
  { id: 'm3',  name: 'Atlantic Salmon Fillet',   brand: 'Fresh Catch',         category: 'Meat & Protein', price: 11.99, unit: '~1 lb',            emoji: '🐟', image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=400&h=400&q=80' },

];

module.exports = inventory;
