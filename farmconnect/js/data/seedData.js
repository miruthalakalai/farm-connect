/**
 * FarmConnect Demo Seed Dataset
 * -----------------------------
 * Provides realistic initial accounts, farm produce, buyer requirements,
 * agri-store fertilizers & seeds, cold storage centers, orders, and notifications.
 */
(function (global) {
  const FarmConnect = (global.FarmConnect = global.FarmConnect || {});

  function isoOffset(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  function demoHash(pw) {
    return 'fc_pw_' + btoa(unescape(encodeURIComponent(String(pw))));
  }

  FarmConnect.SEED_DATA = {
    farmers: [
      {
        id: 'farmer_ravi',
        role: 'farmer',
        fullName: 'Ravi Kumar',
        email: 'ravi@farmconnect.demo',
        mobile: '9876543210',
        passwordHash: demoHash('farmer123'),
        country: 'India',
        state: 'Tamil Nadu',
        district: 'Madurai',
        village: 'Alanganallur',
        farmName: 'Vaigai Green Organic Farms',
        photo: 'assets/images/farmer-1.svg',
        verified: true,
        rating: 4.9,
        reviewsCount: 48,
        completedOrders: 134,
        joinedAt: '2025-03-14T08:00:00Z'
      },
      {
        id: 'farmer_priya',
        role: 'farmer',
        fullName: 'Priya Deshmukh',
        email: 'priya@farmconnect.demo',
        mobile: '9822334455',
        passwordHash: demoHash('farmer123'),
        country: 'India',
        state: 'Maharashtra',
        district: 'Nashik',
        village: 'Niphad',
        farmName: 'Sahyadri Fresh Harvests',
        photo: 'assets/images/farmer-2.svg',
        verified: true,
        rating: 4.8,
        reviewsCount: 36,
        completedOrders: 92,
        joinedAt: '2025-05-02T09:30:00Z'
      },
      {
        id: 'farmer_david',
        role: 'farmer',
        fullName: 'David Miller',
        email: 'david@farmconnect.demo',
        mobile: '15595550192',
        passwordHash: demoHash('farmer123'),
        country: 'United States',
        state: 'California',
        district: 'Fresno',
        village: 'Sanger Valley',
        farmName: 'SunRidge Sustainable Acres',
        photo: 'assets/images/farmer-1.svg',
        verified: true,
        rating: 4.7,
        reviewsCount: 22,
        completedOrders: 61,
        joinedAt: '2025-07-18T11:00:00Z'
      }
    ],

    customers: [
      {
        id: 'customer_ananya',
        role: 'customer',
        fullName: 'Ananya Sundaram',
        email: 'ananya@farmconnect.demo',
        mobile: '9443112233',
        passwordHash: demoHash('customer123'),
        customerType: 'Restaurant',
        country: 'India',
        state: 'Tamil Nadu',
        district: 'Madurai',
        address: '42 West Masi Street, Madurai, Tamil Nadu 625001',
        verified: true,
        rating: 4.9,
        completedPurchases: 44,
        paymentReliability: '100% On-Time Verified',
        joinedAt: '2025-04-10T10:15:00Z'
      },
      {
        id: 'customer_karthik',
        role: 'customer',
        fullName: 'Karthik Nair',
        email: 'karthik@farmconnect.demo',
        mobile: '9840556677',
        passwordHash: demoHash('customer123'),
        customerType: 'Household',
        country: 'India',
        state: 'Tamil Nadu',
        district: 'Chennai',
        address: '18 Besant Avenue, Adyar, Chennai, Tamil Nadu 600020',
        verified: true,
        rating: 4.8,
        completedPurchases: 19,
        paymentReliability: '98% Reliable',
        joinedAt: '2025-06-21T14:20:00Z'
      },
      {
        id: 'customer_freshmart',
        role: 'customer',
        fullName: 'Madurai FreshMart Wholesale',
        email: 'freshmart@farmconnect.demo',
        mobile: '9894001122',
        passwordHash: demoHash('customer123'),
        customerType: 'Wholesale Buyer',
        country: 'India',
        state: 'Tamil Nadu',
        district: 'Madurai',
        address: 'Plot 9, Paravai Agri Market Yard, Madurai 625402',
        verified: true,
        rating: 5.0,
        completedPurchases: 118,
        paymentReliability: '100% Instant Escrow',
        joinedAt: '2025-02-05T07:45:00Z'
      }
    ],

    products: [
      {
        id: 'prod_tomato_madurai',
        farmerId: 'farmer_ravi',
        name: 'Tomato',
        category: 'Vegetables',
        quantityKg: 500,
        pricePerKg: 24,
        harvestDate: isoOffset(-1),
        availableUntil: isoOffset(3),
        country: 'India',
        state: 'Tamil Nadu',
        district: 'Madurai',
        village: 'Alanganallur',
        image: 'assets/images/prod-tomatoes.jpg',
        description: 'Vine-ripened Nattu country tomatoes harvested at peak sweetness. Zero chemical ripening agents; ideal for households, restaurants, and retail crates.',
        ordersCount: 14
      },
      {
        id: 'prod_spinach_madurai',
        farmerId: 'farmer_ravi',
        name: 'Organic Spinach (Palak)',
        category: 'Leafy Greens',
        quantityKg: 180,
        pricePerKg: 32,
        harvestDate: isoOffset(0),
        availableUntil: isoOffset(2),
        country: 'India',
        state: 'Tamil Nadu',
        district: 'Madurai',
        village: 'Alanganallur',
        image: 'assets/images/prod-spinach.jpg',
        description: 'Morning-harvested tender green spinach bundles washed in clean borewell water and cooled for crisp freshness.',
        ordersCount: 9
      },
      {
        id: 'prod_mango_madurai',
        farmerId: 'farmer_ravi',
        name: 'Alphonso Mangoes',
        category: 'Fruits',
        quantityKg: 260,
        pricePerKg: 95,
        harvestDate: isoOffset(-2),
        availableUntil: isoOffset(6),
        country: 'India',
        state: 'Tamil Nadu',
        district: 'Madurai',
        village: 'Alanganallur',
        image: 'assets/images/prod-mangoes.svg',
        description: 'Naturally ripened aromatic orchard mangoes graded for export-level quality and zero bruise packaging.',
        ordersCount: 11
      },
      {
        id: 'prod_onion_nashik',
        farmerId: 'farmer_priya',
        name: 'Red Onion',
        category: 'Vegetables',
        quantityKg: 650,
        pricePerKg: 34,
        harvestDate: isoOffset(-4),
        availableUntil: isoOffset(18),
        country: 'India',
        state: 'Maharashtra',
        district: 'Nashik',
        village: 'Niphad',
        image: 'assets/images/prod-onions.jpg',
        description: 'Cured Nashik red onions with long shelf life, uniform medium-to-large bulbs suitable for bulk dealers and restaurants.',
        ordersCount: 21
      },
      {
        id: 'prod_rice_thanjavur',
        farmerId: 'farmer_ravi',
        name: 'Organic Ponni Rice',
        category: 'Grains & Pulses',
        quantityKg: 800,
        pricePerKg: 54,
        harvestDate: isoOffset(-10),
        availableUntil: isoOffset(45),
        country: 'India',
        state: 'Tamil Nadu',
        district: 'Thanjavur',
        village: 'Orathanadu',
        image: 'assets/images/prod-rice.svg',
        description: 'Single-origin delta Ponni rice milled gently without polishing, packed in breathable 25 kg & 50 kg jute bags.',
        ordersCount: 17
      },
      {
        id: 'prod_banana_coimbatore',
        farmerId: 'farmer_priya',
        name: 'Hill Banana',
        category: 'Fruits',
        quantityKg: 300,
        pricePerKg: 42,
        harvestDate: isoOffset(-1),
        availableUntil: isoOffset(5),
        country: 'India',
        state: 'Tamil Nadu',
        district: 'Coimbatore',
        village: 'Pollachi',
        image: 'assets/images/prod-bananas.svg',
        description: 'Sweet, rich-potassium farm bananas harvested in full bunches and carefully cushioned for regional transport.',
        ordersCount: 6
      },
      {
        id: 'prod_tomato_fresno',
        farmerId: 'farmer_david',
        name: 'Heirloom Tomato',
        category: 'Vegetables',
        quantityKg: 350,
        pricePerKg: 120,
        harvestDate: isoOffset(0),
        availableUntil: isoOffset(5),
        country: 'United States',
        state: 'California',
        district: 'Fresno',
        village: 'Sanger Valley',
        image: 'assets/images/prod-tomatoes.jpg',
        description: 'Sun-grown California heirloom tomatoes harvested to order for restaurants and organic grocers.',
        ordersCount: 8
      }
    ],

    buyerRequests: [
      {
        id: 'req_madurai_tomato',
        customerId: 'customer_ananya',
        customerName: 'Ananya Sundaram (Heritage Kitchen Restaurant)',
        customerType: 'Restaurant',
        productName: 'Tomato',
        category: 'Vegetables',
        quantityKg: 200,
        minPrice: 22,
        maxPrice: 25,
        requiredDate: isoOffset(2),
        country: 'India',
        state: 'Tamil Nadu',
        district: 'Madurai'
      },
      {
        id: 'req_madurai_spinach',
        customerId: 'customer_freshmart',
        customerName: 'Madurai FreshMart Wholesale',
        customerType: 'Wholesale Buyer',
        productName: 'Organic Spinach (Palak)',
        category: 'Leafy Greens',
        quantityKg: 120,
        minPrice: 28,
        maxPrice: 35,
        requiredDate: isoOffset(1),
        country: 'India',
        state: 'Tamil Nadu',
        district: 'Madurai'
      },
      {
        id: 'req_madurai_mango',
        customerId: 'customer_freshmart',
        customerName: 'Madurai FreshMart Wholesale',
        customerType: 'Wholesale Buyer',
        productName: 'Alphonso Mangoes',
        category: 'Fruits',
        quantityKg: 200,
        minPrice: 88,
        maxPrice: 100,
        requiredDate: isoOffset(4),
        country: 'India',
        state: 'Tamil Nadu',
        district: 'Madurai'
      },
      {
        id: 'req_chennai_rice',
        customerId: 'customer_karthik',
        customerName: 'Karthik Nair',
        customerType: 'Household',
        productName: 'Organic Ponni Rice',
        category: 'Grains & Pulses',
        quantityKg: 50,
        minPrice: 50,
        maxPrice: 60,
        requiredDate: isoOffset(7),
        country: 'India',
        state: 'Tamil Nadu',
        district: 'Chennai'
      }
    ],

    storeProducts: [
      {
        id: 'store_npk_compost',
        name: 'BioGrow Organic NPK Rich Compost',
        category: 'Organic Fertilizers',
        price: 540,
        weight: '25 kg Bag',
        brand: 'GreenRoots AgroTech',
        rating: 4.8,
        reviewsCount: 124,
        image: 'assets/images/store-fertilizer.jpg',
        description: 'Enriched vermicompost fortified with beneficial rhizobia, Azospirillum, and humic acids to boost soil fertility naturally.',
        benefits: 'Improves water retention by 30%, strengthens root architecture, and raises vegetable yield by up to 22% without synthetic runoff.',
        usageInstructions: 'Apply 200–250 kg per acre during soil preparation or mix 2 kg per fruit tree basin every 45 days followed by light irrigation.',
        suitableCrops: 'Tomato, Spinach, Onion, Paddy, Banana, Mango, Chilli',
        reviews: [
          { author: 'Ravi Kumar (Madurai)', rating: 5, text: 'Noticed much healthier tomato flowering within 3 weeks of top dressing.' },
          { author: 'Suresh P. (Salem)', rating: 5, text: 'Clean moisture balance and zero foul smell.' }
        ]
      },
      {
        id: 'store_hybrid_seeds',
        name: 'AgriPrime High-Yield Vegetable Seed Kit',
        category: 'Certified Seeds',
        price: 390,
        weight: '500 g Pack',
        brand: 'Kaveri Agri Seeds',
        rating: 4.9,
        reviewsCount: 89,
        image: 'assets/images/store-seeds.jpg',
        description: 'Germination-tested (92%+) disease-tolerant heirloom and hybrid vegetable seed assortment engineered for warm climates.',
        benefits: 'Uniform fruit size, 12% longer post-harvest shelf life, and built-in resistance to early leaf curl.',
        usageInstructions: 'Sow at 1 cm depth in nursery coco-peat trays. Transplant seedlings at 22–25 days with 60 × 45 cm spacing.',
        suitableCrops: 'Tomato, Spinach, Okra, Brinjal, Chilli',
        reviews: [
          { author: 'Priya D. (Nashik)', rating: 5, text: '94% germination rate in our shade-net nursery.' }
        ]
      },
      {
        id: 'store_neem_cake',
        name: 'Pure Cold-Pressed Neem Cake Soil Guard',
        category: 'Bio-Pesticides & Soil Health',
        price: 310,
        weight: '10 kg Bag',
        brand: 'NeemCare Naturals',
        rating: 4.7,
        reviewsCount: 64,
        image: 'assets/images/store-fertilizer.jpg',
        description: '100% cold-pressed neem kernel cake acting as both slow-release nitrogen fertilizer and natural nematode deterrent.',
        benefits: 'Protects delicate vegetable roots from soil pests while slowing nitrogen leaching.',
        usageInstructions: 'Broadcast 80–100 kg per acre before final ploughing or blend 1:4 with farmyard manure.',
        suitableCrops: 'Onion, Banana, Leafy Greens, Paddy, Pulses',
        reviews: [
          { author: 'Meena R. (Coimbatore)', rating: 5, text: 'Stopped root grub damage completely in our banana plot.' }
        ]
      },
      {
        id: 'store_paddy_seeds',
        name: 'DeltaGold Improved Ponni Paddy Seeds',
        category: 'Certified Seeds',
        price: 820,
        weight: '20 kg Sack',
        brand: 'Cauvery Seed Co-op',
        rating: 4.8,
        reviewsCount: 51,
        image: 'assets/images/store-seeds.jpg',
        description: 'Foundation-grade short-duration paddy seeds suited for both SRI and conventional transplanting.',
        benefits: 'Lodging-resistant stalks, higher grain filling, and strong market demand.',
        usageInstructions: 'Soak seeds in clean water for 12 hours, incubate 24 hours, and sow on raised wet nursery beds.',
        suitableCrops: 'Irrigated & Semi-Dry Paddy',
        reviews: [
          { author: 'Ravi Kumar (Madurai)', rating: 5, text: 'Consistent tillering and clean milling output.' }
        ]
      }
    ],

    coldStorageCenters: [
      {
        id: 'cs_madurai',
        name: 'Madurai Agro Cold & Collection Hub',
        district: 'Madurai',
        state: 'Tamil Nadu',
        country: 'India',
        capacityTons: 120,
        availableTons: 46,
        temperature: '4°C – 12°C Multi-Chamber',
        distanceKm: 6.4
      },
      {
        id: 'cs_thanjavur',
        name: 'Thanjavur Delta Grain & Produce Depot',
        district: 'Thanjavur',
        state: 'Tamil Nadu',
        country: 'India',
        capacityTons: 300,
        availableTons: 112,
        temperature: '14°C Dry Warehouse',
        distanceKm: 11.2
      },
      {
        id: 'cs_nashik',
        name: 'Nashik Onion Cool-Chain & Grading Center',
        district: 'Nashik',
        state: 'Maharashtra',
        country: 'India',
        capacityTons: 240,
        availableTons: 85,
        temperature: '10°C – 15°C Ventilated',
        distanceKm: 4.8
      },
      {
        id: 'cs_fresno',
        name: 'Fresno Valley Cold Logistics Center',
        district: 'Fresno',
        state: 'California',
        country: 'United States',
        capacityTons: 180,
        availableTons: 62,
        temperature: '2°C – 8°C Pre-Cooler',
        distanceKm: 7.5
      }
    ],

    orders: [
      {
        id: 'ORD-2026-1041',
        customerId: 'customer_ananya',
        customerName: 'Ananya Sundaram',
        customerType: 'Restaurant',
        farmerId: 'farmer_ravi',
        farmerName: 'Ravi Kumar',
        items: [
          {
            productId: 'prod_tomato_madurai',
            name: 'Tomato',
            quantityKg: 80,
            pricePerKg: 24,
            subtotal: 1920,
            image: 'assets/images/prod-tomatoes.jpg'
          }
        ],
        subtotal: 1920,
        deliveryCharge: 80,
        totalAmount: 2000,
        paymentMethod: 'UPI (Demo)',
        paymentStatus: 'Paid (Demo)',
        status: 'In Transit',
        pickupLocation: 'Alanganallur, Madurai, Tamil Nadu',
        deliveryLocation: '42 West Masi Street, Madurai, Tamil Nadu',
        collectionCenter: 'Madurai Agro Cold & Collection Hub (6.4 km)',
        estimatedDelivery: 'Today, 6:30 PM (45 mins)',
        distanceKm: 14.2,
        createdAt: isoOffset(-1) + 'T07:30:00Z'
      },
      {
        id: 'ORD-2026-1042',
        customerId: 'customer_freshmart',
        customerName: 'Madurai FreshMart Wholesale',
        customerType: 'Wholesale Buyer',
        farmerId: 'farmer_ravi',
        farmerName: 'Ravi Kumar',
        items: [
          {
            productId: 'prod_spinach_madurai',
            name: 'Organic Spinach (Palak)',
            quantityKg: 60,
            pricePerKg: 32,
            subtotal: 1920,
            image: 'assets/images/prod-spinach.jpg'
          }
        ],
        subtotal: 1920,
        deliveryCharge: 60,
        totalAmount: 1980,
        paymentMethod: 'Net Banking (Demo)',
        paymentStatus: 'Paid (Demo)',
        status: 'Order Placed',
        pickupLocation: 'Alanganallur, Madurai, Tamil Nadu',
        deliveryLocation: 'Plot 9, Paravai Agri Market Yard, Madurai',
        collectionCenter: 'Madurai Agro Cold & Collection Hub (6.4 km)',
        estimatedDelivery: 'Tomorrow, 7:00 AM',
        distanceKm: 11.8,
        createdAt: isoOffset(0) + 'T08:15:00Z'
      }
    ],

    storeOrders: [
      {
        id: 'STR-2026-501',
        farmerId: 'farmer_ravi',
        items: [
          {
            id: 'store_npk_compost',
            name: 'BioGrow Organic NPK Rich Compost',
            quantity: 2,
            price: 540,
            weight: '25 kg Bag'
          }
        ],
        totalAmount: 1140,
        deliveryCharge: 60,
        paymentStatus: 'Paid (Demo)',
        status: 'Shipped',
        deliveryAddress: 'Vaigai Green Organic Farms, Alanganallur, Madurai',
        createdAt: isoOffset(-2) + 'T10:00:00Z'
      }
    ],

    notifications: [
      {
        id: 'notif_seed_1',
        userId: 'farmer_ravi',
        role: 'farmer',
        type: 'match',
        title: 'New Buyer Request (92% Smart Match)',
        message: 'Ananya Sundaram (Madurai) needs 200 kg Tomato at ₹22–25/kg.',
        read: false,
        createdAt: new Date().toISOString()
      },
      {
        id: 'notif_seed_2',
        userId: 'farmer_ravi',
        role: 'farmer',
        type: 'warning',
        title: 'Food Wastage Risk Alert',
        message: 'Organic Spinach (Palak) availability deadline is in 2 days — prioritize local dispatch.',
        read: false,
        createdAt: new Date().toISOString()
      },
      {
        id: 'notif_seed_3',
        userId: 'farmer_ravi',
        role: 'farmer',
        type: 'order',
        title: 'New Order & Payment Confirmation (Demo)',
        message: 'Order ORD-2026-1042 (60 kg Spinach) placed by Madurai FreshMart Wholesale.',
        read: false,
        createdAt: new Date().toISOString()
      },
      {
        id: 'notif_seed_4',
        userId: 'customer_ananya',
        role: 'customer',
        type: 'order',
        title: 'Order Dispatched & In Transit',
        message: 'Your order ORD-2026-1041 (80 kg Tomato from Ravi Kumar) is In Transit.',
        read: false,
        createdAt: new Date().toISOString()
      },
      {
        id: 'notif_seed_5',
        userId: 'customer_ananya',
        role: 'customer',
        type: 'match',
        title: 'New Matching Produce Nearby',
        message: 'Fresh Tomato (500 kg at ₹24/kg) available in Madurai — 92% match with your requirement.',
        read: false,
        createdAt: new Date().toISOString()
      }
    ]
  };
})(window);
