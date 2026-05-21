-- Supabase PostgreSQL Schema for Professional Food Delivery App (Enhanced Phase 2)
-- Compatible with Light/Dark Theme preferences, Expressive Rating Mechanisms, Vouchers, Customizations, and saved User Addresses

-- 1. Create Profiles Table (extends Supabase auth.users)
CREATE TABLE public.profiles (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'driver', 'admin')),
    avatar_url TEXT,
    avg_driver_rating NUMERIC(3,2) DEFAULT 5.00 CHECK (avg_driver_rating BETWEEN 1.0 AND 5.0),
    total_trips INTEGER DEFAULT 0 CHECK (total_trips >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Create Restaurants Table
CREATE TABLE public.restaurants (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    address TEXT NOT NULL,
    image_url TEXT,
    rating NUMERIC(3,2) DEFAULT 5.00 CHECK (rating BETWEEN 1.0 AND 5.0),
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Create Menu Items Table (Supports single and multiple images)
CREATE TABLE public.menu_items (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    restaurant_id UUID REFERENCES public.restaurants(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
    image_url TEXT, -- Primary fallback image
    image_urls TEXT[], -- Array of strings for carousel gallery
    category TEXT NOT NULL, -- e.g. 'Food', 'Snacks', 'Drinks', 'Dessert'
    avg_rating NUMERIC(3,2) DEFAULT 5.00 CHECK (avg_rating BETWEEN 1.0 AND 5.0),
    total_ratings INTEGER DEFAULT 0 CHECK (total_ratings >= 0),
    is_available BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Create Menu Customization Groups Table (e.g. "Choose Milk Type", "Choose Size")
CREATE TABLE public.menu_customization_groups (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    menu_item_id UUID REFERENCES public.menu_items(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    min_selections INTEGER DEFAULT 0 NOT NULL,
    max_selections INTEGER DEFAULT 1 NOT NULL,
    is_required BOOLEAN DEFAULT false NOT NULL
);

-- 5. Create Menu Customization Options Table (e.g. "Oat Milk", "Almond Milk")
CREATE TABLE public.menu_customization_options (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    group_id UUID REFERENCES public.menu_customization_groups(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    price_modifier NUMERIC(10,2) DEFAULT 0.00 NOT NULL CHECK (price_modifier >= 0),
    is_available BOOLEAN DEFAULT true NOT NULL
);

-- 6. Create Vouchers / Promo Codes Table
CREATE TABLE public.vouchers (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    code TEXT UNIQUE NOT NULL,
    description TEXT,
    discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
    discount_value NUMERIC(10,2) NOT NULL CHECK (discount_value >= 0),
    min_order_value NUMERIC(10,2) DEFAULT 0.00 CHECK (min_order_value >= 0),
    max_discount NUMERIC(10,2) CHECK (max_discount >= 0),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    is_active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. Create Saved User Addresses Table
CREATE TABLE public.user_addresses (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    label TEXT NOT NULL CHECK (label IN ('Home', 'Work', 'Other')),
    address_line TEXT NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    is_default BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 8. Create User Payment Methods Table (Mock payment representation)
CREATE TABLE public.user_payment_methods (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    brand TEXT NOT NULL CHECK (brand IN ('Visa', 'MasterCard', 'Apple Pay', 'Mobile Money')),
    last_four TEXT CHECK (length(last_four) = 4),
    card_holder TEXT,
    is_default BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 9. Create Orders Table
CREATE TABLE public.orders (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    customer_id UUID REFERENCES public.profiles(id) ON DELETE RESTRICT NOT NULL,
    driver_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    voucher_id UUID REFERENCES public.vouchers(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'preparing', 'on_the_way', 'delivered', 'cancelled')),
    subtotal NUMERIC(10,2) NOT NULL CHECK (subtotal >= 0),
    delivery_fee NUMERIC(10,2) NOT NULL CHECK (delivery_fee >= 0),
    service_fee NUMERIC(10,2) DEFAULT 500.00 NOT NULL CHECK (service_fee >= 0),
    discount_amount NUMERIC(10,2) DEFAULT 0.00 NOT NULL CHECK (discount_amount >= 0),
    total_amount NUMERIC(10,2) NOT NULL CHECK (total_amount >= 0),
    delivery_address TEXT NOT NULL,
    delivery_latitude DOUBLE PRECISION NOT NULL,
    delivery_longitude DOUBLE PRECISION NOT NULL,
    delivery_distance_km NUMERIC(5,2) CHECK (delivery_distance_km >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 10. Create Order Items Table (Relates Orders to Menu Items and Customizations)
CREATE TABLE public.order_items (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
    menu_item_id UUID REFERENCES public.menu_items(id) ON DELETE RESTRICT NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
    selected_options JSONB -- Records selected customizations in format: [{"group": "Size", "option": "Large", "price": 500}]
);

-- 11. Create Delivery Ratings Table (Driver rating mechanism)
CREATE TABLE public.delivery_ratings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE UNIQUE NOT NULL,
    driver_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    customer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 12. Create Menu Item Ratings Table (Dish/Food rating mechanism)
CREATE TABLE public.menu_item_ratings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
    menu_item_id UUID REFERENCES public.menu_items(id) ON DELETE CASCADE NOT NULL,
    customer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    review TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    -- Prevent rating the same item multiple times for a single order
    UNIQUE (order_id, menu_item_id)
);

-- INDEXES FOR MAXIMUM QUERY PERFORMANCE
CREATE INDEX idx_orders_customer ON public.orders(customer_id);
CREATE INDEX idx_orders_driver ON public.orders(driver_id);
CREATE INDEX idx_orders_status ON public.orders(status);
CREATE INDEX idx_menu_items_restaurant ON public.menu_items(restaurant_id);
CREATE INDEX idx_menu_items_category ON public.menu_items(category);
CREATE INDEX idx_delivery_ratings_driver ON public.delivery_ratings(driver_id);
CREATE INDEX idx_menu_item_ratings_item ON public.menu_item_ratings(menu_item_id);
CREATE INDEX idx_user_addresses_user ON public.user_addresses(user_id);
CREATE INDEX idx_user_payment_methods_user ON public.user_payment_methods(user_id);
CREATE INDEX idx_vouchers_code ON public.vouchers(code);

--------------------------------------------------------------------------------
-- AUTOMATED TRIGGERS & FUNCTIONS
--------------------------------------------------------------------------------

-- Function to automatically update Driver Average Rating and Trip Count
CREATE OR REPLACE FUNCTION public.fn_update_driver_ratings_stats()
RETURNS TRIGGER AS $$
BEGIN
    IF (TG_OP = 'INSERT' OR TG_OP = 'UPDATE') THEN
        UPDATE public.profiles
        SET 
            avg_driver_rating = (
                SELECT ROUND(AVG(rating)::NUMERIC, 2)
                FROM public.delivery_ratings
                WHERE driver_id = NEW.driver_id
            ),
            total_trips = (
                SELECT COUNT(*)
                FROM public.orders
                WHERE driver_id = NEW.driver_id AND status = 'delivered'
            )
        WHERE id = NEW.driver_id;
    ELSIF (TG_OP = 'DELETE') THEN
        UPDATE public.profiles
        SET 
            avg_driver_rating = COALESCE((
                SELECT ROUND(AVG(rating)::NUMERIC, 2)
                FROM public.delivery_ratings
                WHERE driver_id = OLD.driver_id
            ), 5.00),
            total_trips = (
                SELECT COUNT(*)
                FROM public.orders
                WHERE driver_id = OLD.driver_id AND status = 'delivered'
            )
        WHERE id = OLD.driver_id;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_on_delivery_rating_change
AFTER INSERT OR UPDATE OR DELETE ON public.delivery_ratings
FOR EACH ROW EXECUTE FUNCTION public.fn_update_driver_ratings_stats();

-- Function to automatically update Order count for drivers on successful delivery
CREATE OR REPLACE FUNCTION public.fn_update_driver_trips_on_delivery()
RETURNS TRIGGER AS $$
BEGIN
    IF (NEW.status = 'delivered' AND OLD.status != 'delivered' AND NEW.driver_id IS NOT NULL) THEN
        UPDATE public.profiles
        SET total_trips = total_trips + 1
        WHERE id = NEW.driver_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_on_order_delivery
AFTER UPDATE ON public.orders
FOR EACH ROW EXECUTE FUNCTION public.fn_update_driver_trips_on_delivery();

-- Function to automatically update Menu Item Average Rating and Review counts
CREATE OR REPLACE FUNCTION public.fn_update_menu_item_ratings_stats()
RETURNS TRIGGER AS $$
BEGIN
    IF (TG_OP = 'INSERT' OR TG_OP = 'UPDATE') THEN
        UPDATE public.menu_items
        SET 
            avg_rating = (
                SELECT ROUND(AVG(rating)::NUMERIC, 2)
                FROM public.menu_item_ratings
                WHERE menu_item_id = NEW.menu_item_id
            ),
            total_ratings = (
                SELECT COUNT(*)
                FROM public.menu_item_ratings
                WHERE menu_item_id = NEW.menu_item_id
            )
        WHERE id = NEW.menu_item_id;
    ELSIF (TG_OP = 'DELETE') THEN
        UPDATE public.menu_items
        SET 
            avg_rating = COALESCE((
                SELECT ROUND(AVG(rating)::NUMERIC, 2)
                FROM public.menu_item_ratings
                WHERE menu_item_id = OLD.menu_item_id
            ), 5.00),
            total_ratings = (
                SELECT COUNT(*)
                FROM public.menu_item_ratings
                WHERE menu_item_id = OLD.menu_item_id
            )
        WHERE id = OLD.menu_item_id;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_on_menu_item_rating_change
AFTER INSERT OR UPDATE OR DELETE ON public.menu_item_ratings
FOR EACH ROW EXECUTE FUNCTION public.fn_update_menu_item_ratings_stats();

--------------------------------------------------------------------------------
-- SPATIAL DISTANCE & PRICING CALCULATOR FUNCTIONS
--------------------------------------------------------------------------------

-- Haversine formula to compute distance in km between two GPS coordinates
CREATE OR REPLACE FUNCTION public.calculate_distance_km(
    lat1 DOUBLE PRECISION,
    lon1 DOUBLE PRECISION,
    lat2 DOUBLE PRECISION,
    lon2 DOUBLE PRECISION
)
RETURNS NUMERIC AS $$
DECLARE
    r DOUBLE PRECISION := 6371.0; -- Earth radius in km
    dlat DOUBLE PRECISION;
    dlon DOUBLE PRECISION;
    a DOUBLE PRECISION;
    c DOUBLE PRECISION;
    dist DOUBLE PRECISION;
BEGIN
    dlat := radians(lat2 - lat1);
    dlon := radians(lon2 - lon1);
    a := sin(dlat/2.0) * sin(dlat/2.0) +
         cos(radians(lat1)) * cos(radians(lat2)) *
         sin(dlon/2.0) * sin(dlon/2.0);
    c := 2.0 * atan2(sqrt(a), sqrt(1.0 - a));
    dist := r * c;
    
    RETURN ROUND(dist::numeric, 2);
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to compute delivery charge. 
-- Capped at 700 currency units for 5.0 km delivery. Scaling rate is 140 per kilometer.
CREATE OR REPLACE FUNCTION public.calculate_delivery_fee(
    distance_km NUMERIC
)
RETURNS NUMERIC AS $$
DECLARE
    rate_per_km NUMERIC := 140.0; -- (700 / 5.0) = 140 per km
    calculated_fee NUMERIC;
BEGIN
    IF (distance_km > 5.00) THEN
        RETURN 700.00;
    ELSIF (distance_km <= 0.00) THEN
        RETURN 0.00;
    ELSE
        calculated_fee := ROUND(distance_km * rate_per_km, 2);
        IF (calculated_fee > 700.00) THEN
            calculated_fee := 700.00;
        END IF;
        RETURN calculated_fee;
    END IF;
END;
$$ LANGUAGE plpgsql IMMUTABLE;


-- Row Level Security (RLS) policies for secure operations
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_item_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vouchers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_payment_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_customization_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_customization_options ENABLE ROW LEVEL SECURITY;

-- Select policies: accessible to everyone
CREATE POLICY "Allow public read access to restaurants" ON public.restaurants FOR SELECT USING (true);
CREATE POLICY "Allow public read access to menu items" ON public.menu_items FOR SELECT USING (true);
CREATE POLICY "Allow users to read all profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Allow public read access to vouchers" ON public.vouchers FOR SELECT USING (true);
CREATE POLICY "Allow public read access to customization groups" ON public.menu_customization_groups FOR SELECT USING (true);
CREATE POLICY "Allow public read access to customization options" ON public.menu_customization_options FOR SELECT USING (true);

-- User Address policies
CREATE POLICY "Users can manage their own addresses" ON public.user_addresses 
    FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- User Payment Method policies
CREATE POLICY "Users can manage their own payment methods" ON public.user_payment_methods 
    FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Order policies: customers can see and create their own orders, drivers can see assigned orders
CREATE POLICY "Users can insert their own orders" ON public.orders FOR INSERT WITH CHECK (auth.uid() = customer_id);
CREATE POLICY "Users can view their own orders" ON public.orders FOR SELECT USING (auth.uid() = customer_id OR auth.uid() = driver_id);
CREATE POLICY "Users can insert their own order items" ON public.order_items FOR INSERT WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.orders 
        WHERE orders.id = order_id AND orders.customer_id = auth.uid()
    )
);
CREATE POLICY "Users can view their own order items" ON public.order_items FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM public.orders 
        WHERE orders.id = order_id AND (orders.customer_id = auth.uid() OR orders.driver_id = auth.uid())
    )
);

-- Rating policies: customers can insert ratings for their completed orders
CREATE POLICY "Customers can rate their own completed order deliveries" ON public.delivery_ratings FOR INSERT WITH CHECK (
    auth.uid() = customer_id AND EXISTS (
        SELECT 1 FROM public.orders 
        WHERE orders.id = order_id AND orders.customer_id = auth.uid() AND orders.status = 'delivered'
    )
);
CREATE POLICY "Customers can rate items in their own completed orders" ON public.menu_item_ratings FOR INSERT WITH CHECK (
    auth.uid() = customer_id AND EXISTS (
        SELECT 1 FROM public.orders 
        WHERE orders.id = order_id AND orders.customer_id = auth.uid() AND orders.status = 'delivered'
    )
);
CREATE POLICY "Allow public read access to delivery ratings" ON public.delivery_ratings FOR SELECT USING (true);
CREATE POLICY "Allow public read access to menu item ratings" ON public.menu_item_ratings FOR SELECT USING (true);
