import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useColorScheme as rnUseColorScheme, Alert } from 'react-native';
import * as Location from 'expo-location';

// ─── Types ──────────────────────────────────────────────────────────────────

export interface MenuCustomizationOption {
  id: string;
  name: string;
  price_modifier: number;
  is_available: boolean;
}

export interface MenuCustomizationGroup {
  id: string;
  name: string;
  min_selections: number;
  max_selections: number;
  is_required: boolean;
  options: MenuCustomizationOption[];
}

export interface MenuItem {
  id: string;
  restaurant_id: string;
  name: string;
  description: string;
  price: number; // RWF
  image_url: string; // fallback primary image
  image_urls?: string[]; // Multiple images for gallery carousel
  category: string;
  avg_rating: number;
  total_ratings: number;
  ingredients?: string[];
  extras?: { id: string; name: string; price: number }[]; // custom extras
  customizationGroups?: MenuCustomizationGroup[]; // full customization groups
  isNew?: boolean;
  isBestSeller?: boolean;
}

export interface CartItem extends MenuItem {
  quantity: number;
  notes?: string;
  selectedExtras?: { id: string; name: string; price: number }[];
  selectedCustomizations?: Record<string, MenuCustomizationOption>; // GroupID -> ChosenOption
}

export interface Order {
  id: string;
  status: 'pending' | 'preparing' | 'on_the_way' | 'delivered' | 'cancelled';
  items: CartItem[];
  subtotal: number;
  delivery_fee: number;
  service_fee: number;
  discount_amount: number;
  total_amount: number;
  delivery_address: string;
  delivery_distance_km: number;
  created_at: string;
  driver_rating?: { rating: number; comment: string };
  item_ratings?: Record<string, { rating: number; review: string }>;
}

export interface DeliveryDriver {
  id: string;
  name: string;
  avatar: string;
  latitude: number;
  longitude: number;
  phone: string;
}

export interface Coordinate {
  latitude: number;
  longitude: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: 'customer' | 'driver' | 'admin';
}

export interface Voucher {
  id: string;
  code: string;
  description: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_order_value: number;
}

export interface UserAddress {
  id: string;
  label: 'Home' | 'Work' | 'Other';
  address_line: string;
  latitude: number;
  longitude: number;
  is_default: boolean;
}

export interface CreditCard {
  id: string;
  brand: 'Visa' | 'MasterCard' | 'Apple Pay' | 'Mobile Money';
  last_four?: string;
  card_holder?: string;
  is_default: boolean;
}

interface AppContextType {
  // Theme
  themeScheme: 'light' | 'dark' | 'system';
  setThemeScheme: (scheme: 'light' | 'dark' | 'system') => void;
  activeTheme: 'light' | 'dark';

  // Auth Flow
  user: UserProfile | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string) => Promise<boolean>;
  logout: () => void;
  forgotPassword: (email: string) => Promise<boolean>;

  // Cart Management
  cart: CartItem[];
  addToCart: (
    item: MenuItem, 
    quantity?: number, 
    notes?: string, 
    extras?: { id: string; name: string; price: number }[],
    customizations?: Record<string, MenuCustomizationOption>
  ) => void;
  removeFromCart: (itemId: string) => void;
  updateCartQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;

  // Vouchers/Promo Codes
  vouchers: Voucher[];
  appliedVoucher: Voucher | null;
  applyVoucherCode: (code: string) => { success: boolean; message: string };
  removeAppliedVoucher: () => void;
  discountAmount: number;

  // Saved Addresses / Location Access
  savedAddresses: UserAddress[];
  addSavedAddress: (address: Omit<UserAddress, 'id'>) => void;
  deleteSavedAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  deliveryAddress: string;
  setDeliveryAddress: (address: string) => void;
  userCoords: Coordinate;
  setUserCoords: (coords: Coordinate) => void;
  restaurantCoords: Coordinate;
  deliveryDistance: number;
  deliveryFee: number;
  serviceFee: number;
  requestUserLocation: () => Promise<void>;

  // Payment Methods Management
  paymentMethods: CreditCard[];
  addPaymentMethod: (card: Omit<CreditCard, 'id'>) => void;
  deletePaymentMethod: (id: string) => void;
  setDefaultPaymentMethod: (id: string) => void;

  // Menu items list
  menuItems: MenuItem[];

  // Orders
  orders: Order[];
  createOrder: () => void;
  activeDriver: DeliveryDriver;
  simulationActive: boolean;
  setSimulationActive: (active: boolean) => void;
  simulatedDeliveries: Coordinate[];

  // Ratings
  submitDriverRating: (orderId: string, rating: number, comment: string) => void;
  submitMenuItemRating: (orderId: string, menuItemId: string, rating: number, review: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// ─── Enhanced Seeds (Latte/Pastry Multi-Images) ─────────────────────────────

const SEED_MENU_ITEMS: MenuItem[] = [
  {
    id: 'menu-1',
    restaurant_id: 'rest-1',
    name: 'Mocha Dream Crème',
    description: 'Double shot espresso infused with organic dark chocolate cocoa and steamed velvety milk. Topped with artisan foam art.',
    price: 4500,
    image_url: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=500',
    image_urls: [
      'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=500',
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=80&w=500',
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=500'
    ],
    category: 'Drinks',
    avg_rating: 4.9,
    total_ratings: 182,
    isBestSeller: true,
    ingredients: ['Espresso', 'Dark Chocolate', 'Steamed Milk', 'Cocoa Powder'],
    extras: [
      { id: 'x1', name: 'Extra Shot', price: 500 },
      { id: 'x2', name: 'Oat Milk', price: 800 },
      { id: 'x3', name: 'Whipped Cream', price: 400 },
    ],
    customizationGroups: [
      {
        id: 'cg1',
        name: 'Choose Cup Size',
        min_selections: 1,
        max_selections: 1,
        is_required: true,
        options: [
          { id: 'c1', name: 'Regular Size', price_modifier: 0, is_available: true },
          { id: 'c2', name: 'Large Size (+RWF 800)', price_modifier: 800, is_available: true },
          { id: 'c3', name: 'Grande Size (+RWF 1,200)', price_modifier: 1200, is_available: true }
        ]
      },
      {
        id: 'cg2',
        name: 'Choose Sweetness',
        min_selections: 1,
        max_selections: 1,
        is_required: true,
        options: [
          { id: 'sw1', name: 'Normal Sweet', price_modifier: 0, is_available: true },
          { id: 'sw2', name: 'Less Sweet', price_modifier: 0, is_available: true },
          { id: 'sw3', name: 'Unsweetened', price_modifier: 0, is_available: true }
        ]
      }
    ]
  },
  {
    id: 'menu-2',
    restaurant_id: 'rest-1',
    name: 'Latte Macchiato Classic',
    description: 'Layered espresso with dense creamy milk foam and a touch of sweet caramel drizzle.',
    price: 3800,
    image_url: 'https://images.unsplash.com/photo-1570968915860-54d5c301fc9f?auto=format&fit=crop&q=80&w=500',
    image_urls: [
      'https://images.unsplash.com/photo-1570968915860-54d5c301fc9f?auto=format&fit=crop&q=80&w=500',
      'https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&q=80&w=500'
    ],
    category: 'Drinks',
    avg_rating: 4.7,
    total_ratings: 98,
    ingredients: ['Espresso', 'Steamed Milk', 'Caramel Syrup', 'Milk Foam'],
    extras: [
      { id: 'x1', name: 'Extra Shot', price: 500 },
      { id: 'x4', name: 'Vanilla Syrup', price: 400 },
    ],
  },
  {
    id: 'menu-3',
    restaurant_id: 'rest-1',
    name: 'Chocolate Melt Croissant',
    description: 'Flaky buttery croissant layers filled with premium melted dark Belgian chocolate, served fresh and warm.',
    price: 2800,
    image_url: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=500',
    image_urls: [
      'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=500',
      'https://images.unsplash.com/photo-1608686207856-001b95cf60ca?auto=format&fit=crop&q=80&w=500',
      'https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&q=80&w=500'
    ],
    category: 'Snacks',
    avg_rating: 4.8,
    total_ratings: 245,
    isBestSeller: true,
    ingredients: ['Butter Pastry', 'Belgian Dark Chocolate', 'Egg Wash'],
    extras: [
      { id: 'x5', name: 'Extra Chocolate', price: 300 },
      { id: 'x6', name: 'Almond Flakes', price: 400 },
    ],
  },
  {
    id: 'menu-4',
    restaurant_id: 'rest-1',
    name: 'Avocado Toast Supreme',
    description: 'Artisan sourdough slice with smashed ripe avocado, organic olive oil, chili flakes, sesame seeds, and micro-herbs.',
    price: 5500,
    image_url: 'https://images.unsplash.com/photo-1541532713592-79a0317b6b77?auto=format&fit=crop&q=80&w=500',
    category: 'Food',
    avg_rating: 4.6,
    total_ratings: 76,
    isNew: true,
    ingredients: ['Sourdough Bread', 'Avocado', 'Olive Oil', 'Chili Flakes', 'Sesame Seeds'],
    extras: [
      { id: 'x7', name: 'Poached Egg', price: 700 },
      { id: 'x8', name: 'Smoked Salmon', price: 1500 },
    ],
  },
  {
    id: 'menu-5',
    restaurant_id: 'rest-1',
    name: 'Espresso Granola Bowl',
    description: 'Thick Greek yogurt layered with house-made granola, fresh berries, honey drizzle, and espresso-soaked raisins.',
    price: 4200,
    image_url: 'https://images.unsplash.com/photo-1511690656952-34342bb7c2f2?auto=format&fit=crop&q=80&w=500',
    category: 'Food',
    avg_rating: 4.8,
    total_ratings: 134,
    isNew: true,
    ingredients: ['Greek Yogurt', 'Granola', 'Berries', 'Honey', 'Espresso Raisins'],
    extras: [
      { id: 'x9', name: 'Extra Berries', price: 500 },
      { id: 'x10', name: 'Nut Mix', price: 600 },
    ],
  },
  {
    id: 'menu-6',
    restaurant_id: 'rest-1',
    name: 'Cinnamon Brown Roll',
    description: 'Freshly baked roll packed with Vietnamese cinnamon and generously coated in a sweet cream-cheese glaze.',
    price: 2500,
    image_url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=500',
    image_urls: [
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=500'
    ],
    category: 'Snacks',
    avg_rating: 4.9,
    total_ratings: 412,
    isBestSeller: true,
    ingredients: ['Flour', 'Cinnamon', 'Brown Sugar', 'Cream Cheese', 'Butter'],
    extras: [
      { id: 'x11', name: 'Extra Glaze', price: 200 },
      { id: 'x12', name: 'Caramel Drizzle', price: 350 },
    ],
  },
  {
    id: 'menu-7',
    restaurant_id: 'rest-1',
    name: 'Cold Brew Float',
    description: 'Smooth 24-hour cold brew coffee poured over premium vanilla bean ice cream. A refreshing signature treat.',
    price: 5200,
    image_url: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&q=80&w=500',
    category: 'Drinks',
    avg_rating: 4.7,
    total_ratings: 89,
    isNew: true,
    ingredients: ['Cold Brew Coffee', 'Vanilla Bean Ice Cream', 'Heavy Cream'],
    extras: [
      { id: 'x13', name: 'Extra Scoop', price: 800 },
      { id: 'x3', name: 'Whipped Cream', price: 400 },
    ],
  },
  {
    id: 'menu-8',
    restaurant_id: 'rest-1',
    name: 'Breakfast Club Sandwich',
    description: 'Triple-decker with grilled chicken, crispy bacon, fried egg, lettuce, tomato, avocado and garlic aioli on toasted brioche.',
    price: 7500,
    image_url: 'https://images.unsplash.com/photo-1528736235302-52922df5c122?auto=format&fit=crop&q=80&w=500',
    image_urls: [
      'https://images.unsplash.com/photo-1528736235302-52922df5c122?auto=format&fit=crop&q=80&w=500',
      'https://images.unsplash.com/photo-1553909489-cd47e0907980?auto=format&fit=crop&q=80&w=500'
    ],
    category: 'Food',
    avg_rating: 4.9,
    total_ratings: 267,
    isBestSeller: true,
    ingredients: ['Brioche Bread', 'Grilled Chicken', 'Bacon', 'Fried Egg', 'Avocado', 'Garlic Aioli'],
    extras: [
      { id: 'x14', name: 'Extra Bacon', price: 800 },
      { id: 'x15', name: 'Cheese Slice', price: 500 },
    ],
  },
];

const SEED_VOUCHERS: Voucher[] = [
  { id: 'v1', code: 'WELCOME50', description: 'RWF 500 Flat discount on first order', discount_type: 'fixed', discount_value: 500, min_order_value: 1000 },
  { id: 'v2', code: 'SERENO20', description: '20% off your total coffee order', discount_type: 'percentage', discount_value: 20, min_order_value: 2000 },
  { id: 'v3', code: 'COFFEE10', description: '10% off your next craving', discount_type: 'percentage', discount_value: 10, min_order_value: 0 }
];

const SEED_ADDRESSES: UserAddress[] = [
  { id: 'a1', label: 'Home', address_line: 'KG 9 Ave, Kigali, Rwanda', latitude: -1.9441, longitude: 30.0619, is_default: true },
  { id: 'a2', label: 'Work', address_line: 'KN 3 St, Kigali Centenary House, Rwanda', latitude: -1.9482, longitude: 30.0573, is_default: false }
];

const SEED_PAYMENTS: CreditCard[] = [
  { id: 'p1', brand: 'Visa', last_four: '4242', card_holder: 'Emma The Dev', is_default: true },
  { id: 'p2', brand: 'Mobile Money', last_four: '5678', card_holder: 'Emma The Dev', is_default: false },
  { id: 'p3', brand: 'Apple Pay', is_default: false }
];

// ─── Provider ────────────────────────────────────────────────────────────────

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const systemScheme = rnUseColorScheme();
  const [themeScheme, setThemeScheme] = useState<'light' | 'dark' | 'system'>('dark');
  const [activeTheme, setActiveTheme] = useState<'light' | 'dark'>('dark');

  useEffect(() => {
    if (themeScheme === 'system') {
      setActiveTheme(systemScheme === 'dark' ? 'dark' : 'light');
    } else {
      setActiveTheme(themeScheme);
    }
  }, [themeScheme, systemScheme]);

  // Auth state
  const [user, setUser] = useState<UserProfile | null>(null);

  // Cart & Vouchers
  const [cart, setCart] = useState<CartItem[]>([]);
  const [appliedVoucher, setAppliedVoucher] = useState<Voucher | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);

  // Delivery / Addresses
  const [savedAddresses, setSavedAddresses] = useState<UserAddress[]>(SEED_ADDRESSES);
  const [deliveryAddress, setDeliveryAddress] = useState('KG 9 Ave, Kigali, Rwanda');
  const [userCoords, setUserCoords] = useState<Coordinate>({ latitude: -1.9441, longitude: 30.0619 });

  const restaurantCoords: Coordinate = { latitude: -1.9405, longitude: 30.0655 }; // Kigali Heights
  const [deliveryDistance, setDeliveryDistance] = useState(0.8);
  const [deliveryFee, setDeliveryFee] = useState(112);
  const serviceFee = 500; // Flat RWF 500 Service Fee

  // Payment Methods
  const [paymentMethods, setPaymentMethods] = useState<CreditCard[]>(SEED_PAYMENTS);

  // Simulated deliveries
  const [activeDriver] = useState<DeliveryDriver>({
    id: 'drv-55',
    name: 'Mitchel Santnar',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300',
    latitude: -1.9405,
    longitude: 30.0655,
    phone: '+250 78 123 4567',
  });
  const [simulationActive, setSimulationActive] = useState(true);
  const [simulatedDeliveries, setSimulatedDeliveries] = useState<Coordinate[]>([]);

  // Calculate delivery fee dynamically based on real distance in Kigali
  useEffect(() => {
    const latDiff = userCoords.latitude - restaurantCoords.latitude;
    const lonDiff = userCoords.longitude - restaurantCoords.longitude;
    const distKm = Math.max(0.1, parseFloat((Math.sqrt(latDiff * latDiff + lonDiff * lonDiff) * 110).toFixed(2)));
    setDeliveryDistance(distKm);
    setDeliveryFee(distKm > 5.0 ? 700 : Math.round(distKm * 140));
  }, [userCoords]);

  // Request real user location using expo-location
  const requestUserLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Using default Kigali address (Kigali Heights area).');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const coords = { latitude: location.coords.latitude, longitude: location.coords.longitude };
      setUserCoords(coords);

      const addressResponse = await Location.reverseGeocodeAsync(coords);
      if (addressResponse && addressResponse.length > 0) {
        const addr = addressResponse[0];
        const formattedName = [
          addr.street,
          addr.district || addr.city,
          addr.country
        ].filter(Boolean).join(', ');
        setDeliveryAddress(formattedName || `${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`);
      }
    } catch (err) {
      console.warn('Location request failed: ', err);
    }
  };

  // Trigger location permit fetch once logged in
  useEffect(() => {
    if (user) {
      requestUserLocation();
    }
  }, [user]);

  // Populate background simulated deliveries in Kigali Heights area
  useEffect(() => {
    const list: Coordinate[] = [];
    for (let i = 0; i < 400; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.pow(Math.random(), 1.5) * 0.03; // ~3km
      list.push({
        latitude: restaurantCoords.latitude + Math.sin(angle) * radius,
        longitude: restaurantCoords.longitude + Math.cos(angle) * radius,
      });
    }
    setSimulatedDeliveries(list);
  }, []);

  const [orders, setOrders] = useState<Order[]>([
    {
      id: 'ord-101',
      status: 'delivered',
      items: [
        { ...SEED_MENU_ITEMS[0], quantity: 2, selectedExtras: [{ id: 'x1', name: 'Extra Shot', price: 500 }] },
        { ...SEED_MENU_ITEMS[2], quantity: 1 }
      ],
      subtotal: 12300,
      delivery_fee: 350,
      service_fee: 500,
      discount_amount: 500,
      total_amount: 12650,
      delivery_address: 'KG 9 Ave, Kigali',
      delivery_distance_km: 2.5,
      created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    },
  ]);

  // Auth Operations
  const login = async (email: string, password: String) => {
    // Elegant mock auth validation
    if (email.includes('@') && password.length >= 6) {
      setUser({
        id: 'usr-901',
        name: email.split('@')[0].replace('.', ' ').toUpperCase(),
        email: email.toLowerCase(),
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
        role: 'customer'
      });
      return true;
    }
    return false;
  };

  const register = async (name: string, email: string) => {
    if (name.length > 2 && email.includes('@')) {
      setUser({
        id: 'usr-' + Math.floor(Math.random() * 1000),
        name: name,
        email: email.toLowerCase(),
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
        role: 'customer'
      });
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    clearCart();
    setAppliedVoucher(null);
  };

  const forgotPassword = async (email: string) => {
    return email.includes('@');
  };

  // Cart operations
  const addToCart = (
    item: MenuItem,
    quantity = 1,
    notes = '',
    extras: { id: string; name: string; price: number }[] = [],
    customizations?: Record<string, MenuCustomizationOption>
  ) => {
    setCart(prev => {
      // Find matching item in cart with same configurations
      const existingIdx = prev.findIndex(i => 
        i.id === item.id && 
        JSON.stringify(i.selectedExtras || []) === JSON.stringify(extras) &&
        JSON.stringify(i.selectedCustomizations || {}) === JSON.stringify(customizations || {})
      );

      if (existingIdx > -1) {
        const updated = [...prev];
        updated[existingIdx].quantity += quantity;
        return updated;
      }
      return [...prev, { ...item, quantity, notes, selectedExtras: extras, selectedCustomizations: customizations }];
    });
  };

  const removeFromCart = (itemId: string) => setCart(prev => prev.filter(i => i.id !== itemId));

  const updateCartQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) { removeFromCart(itemId); return; }
    setCart(prev => prev.map(i => i.id === itemId ? { ...i, quantity } : i));
  };

  const clearCart = () => setCart([]);

  const cartCount = cart.reduce((acc, i) => acc + i.quantity, 0);

  const cartSubtotal = cart.reduce((acc, i) => {
    const extrasTotal = (i.selectedExtras || []).reduce((s, e) => s + e.price, 0);
    const customTotal = Object.values(i.selectedCustomizations || {}).reduce((s, o) => s + o.price_modifier, 0);
    return acc + (i.price + extrasTotal + customTotal) * i.quantity;
  }, 0);

  // Voucher Calculations
  useEffect(() => {
    if (!appliedVoucher) {
      setDiscountAmount(0);
      return;
    }
    if (cartSubtotal < appliedVoucher.min_order_value) {
      setAppliedVoucher(null);
      setDiscountAmount(0);
      return;
    }

    if (appliedVoucher.discount_type === 'fixed') {
      setDiscountAmount(appliedVoucher.discount_value);
    } else {
      const computed = Math.round((cartSubtotal * appliedVoucher.discount_value) / 100);
      setDiscountAmount(computed);
    }
  }, [cartSubtotal, appliedVoucher]);

  const applyVoucherCode = (code: string) => {
    const found = SEED_VOUCHERS.find(v => v.code.toUpperCase() === code.trim().toUpperCase());
    if (!found) {
      return { success: false, message: 'Invalid voucher code.' };
    }
    if (cartSubtotal < found.min_order_value) {
      return { success: false, message: `Min order RWF ${found.min_order_value.toLocaleString()} required.` };
    }
    setAppliedVoucher(found);
    return { success: true, message: 'Promo code applied successfully!' };
  };

  const removeAppliedVoucher = () => setAppliedVoucher(null);

  // Address Operations
  const addSavedAddress = (addr: Omit<UserAddress, 'id'>) => {
    const newAddr: UserAddress = {
      ...addr,
      id: 'addr-' + Math.floor(Math.random() * 1000)
    };
    if (newAddr.is_default) {
      setSavedAddresses(prev => prev.map(a => ({ ...a, is_default: false })).concat(newAddr));
      setDeliveryAddress(newAddr.address_line);
      setUserCoords({ latitude: newAddr.latitude, longitude: newAddr.longitude });
    } else {
      setSavedAddresses(prev => [...prev, newAddr]);
    }
  };

  const deleteSavedAddress = (id: string) => {
    setSavedAddresses(prev => prev.filter(a => a.id !== id));
  };

  const setDefaultAddress = (id: string) => {
    setSavedAddresses(prev => prev.map(a => {
      const match = a.id === id;
      if (match) {
        setDeliveryAddress(a.address_line);
        setUserCoords({ latitude: a.latitude, longitude: a.longitude });
      }
      return { ...a, is_default: match };
    }));
  };

  // Payment Operations
  const addPaymentMethod = (card: Omit<CreditCard, 'id'>) => {
    const newCard: CreditCard = {
      ...card,
      id: 'pm-' + Math.floor(Math.random() * 1000)
    };
    if (newCard.is_default) {
      setPaymentMethods(prev => prev.map(p => ({ ...p, is_default: false })).concat(newCard));
    } else {
      setPaymentMethods(prev => [...prev, newCard]);
    }
  };

  const deletePaymentMethod = (id: string) => {
    setPaymentMethods(prev => prev.filter(p => p.id !== id));
  };

  const setDefaultPaymentMethod = (id: string) => {
    setPaymentMethods(prev => prev.map(p => ({ ...p, is_default: p.id === id })));
  };

  const createOrder = () => {
    if (cart.length === 0) return;
    const finalTotal = cartSubtotal + deliveryFee + serviceFee - discountAmount;
    const newOrder: Order = {
      id: `ord-${Math.floor(100 + Math.random() * 900)}`,
      status: 'preparing',
      items: [...cart],
      subtotal: cartSubtotal,
      delivery_fee: deliveryFee,
      service_fee: serviceFee,
      discount_amount: discountAmount,
      total_amount: finalTotal,
      delivery_address: deliveryAddress,
      delivery_distance_km: deliveryDistance,
      created_at: new Date().toISOString(),
    };
    setOrders(prev => [newOrder, ...prev]);
    clearCart();
    setAppliedVoucher(null);
    setTimeout(() => {
      setOrders(prev => prev.map(o => o.id === newOrder.id ? { ...o, status: 'on_the_way' } : o));
    }, 5000);
  };

  const submitDriverRating = (orderId: string, rating: number, comment: string) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, driver_rating: { rating, comment } } : o));
  };

  const submitMenuItemRating = (orderId: string, menuItemId: string, rating: number, review: string) => {
    setOrders(prev => prev.map(o => {
      if (o.id !== orderId) return o;
      return { ...o, item_ratings: { ...(o.item_ratings || {}), [menuItemId]: { rating, review } } };
    }));
  };

  return (
    <AppContext.Provider value={{
      themeScheme, setThemeScheme, activeTheme,
      user, login, register, logout, forgotPassword,
      cart, addToCart, removeFromCart, updateCartQuantity, clearCart, cartCount, cartSubtotal,
      vouchers: SEED_VOUCHERS, appliedVoucher, applyVoucherCode, removeAppliedVoucher, discountAmount,
      savedAddresses, addSavedAddress, deleteSavedAddress, setDefaultAddress,
      deliveryAddress, setDeliveryAddress,
      userCoords, setUserCoords, restaurantCoords,
      deliveryDistance, deliveryFee, serviceFee, requestUserLocation,
      paymentMethods, addPaymentMethod, deletePaymentMethod, setDefaultPaymentMethod,
      menuItems: SEED_MENU_ITEMS,
      orders, createOrder,
      activeDriver,
      simulationActive, setSimulationActive, simulatedDeliveries,
      submitDriverRating, submitMenuItemRating,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within an AppProvider');
  return ctx;
};
