import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export interface Product {
  id: string;
  name: string;
  category: string;
  concern: string;
  description: string;
  ph: string;
  skinType: string;
  price: number;
  rating: number;
  reviews: number;
  image: any; // Can be require asset (number) or uri string
  keyIngredient: string;
}

export const CATEGORIES = ['Cleansers', 'Toners', 'Serums', 'Moisturizers', 'Sunscreens'];
export const CONCERNS = ['Acne & Blemishes', 'Dullness & Glow', 'Anti-Aging', 'Hydration', 'Sun Protection'];

const DEFAULT_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Salicylic Acid 2% LHA Cleanser',
    category: 'Cleansers',
    concern: 'Acne & Blemishes',
    description: 'Sulfate-free, gentle foaming cleanser with 2% Salicylic Acid and LHA to remove excess oil and clear pores.',
    ph: '4.5 - 5.0',
    skinType: 'Oily / Combination',
    price: 299,
    rating: 4.8,
    reviews: 1840,
    image: require('@/assets/images/minimalist_cream.png'), // Placeholder using cream jar shape
    keyIngredient: 'Salicylic Acid 2%'
  },
  {
    id: '2',
    name: 'PHA 3% + Biome Toner',
    category: 'Toners',
    concern: 'Dullness & Glow',
    description: 'Gentle exfoliating toner that tightens pores, balances skin microbiome, and renews natural radiance.',
    ph: '3.8 - 4.2',
    skinType: 'All Skin Types',
    price: 399,
    rating: 4.7,
    reviews: 940,
    image: require('@/assets/images/minimalist_serum.png'), // Placeholder using serum shape
    keyIngredient: 'PHA 3%'
  },
  {
    id: '3',
    name: 'Niacinamide 10% + Zinc 1%',
    category: 'Serums',
    concern: 'Acne & Blemishes',
    description: 'Nourishing, hydrating formula to reduce blemishes, acne marks, and control sebum production.',
    ph: '5.5 - 6.5',
    skinType: 'Oily / Combination',
    price: 599,
    rating: 4.8,
    reviews: 1240,
    image: require('@/assets/images/minimalist_serum.png'),
    keyIngredient: 'Niacinamide 10%'
  },
  {
    id: '4',
    name: 'Vitamin C 16% + Ferulic',
    category: 'Serums',
    concern: 'Dullness & Glow',
    description: 'A glow-boosting serum formulated with highly stable Vitamin C derivative to reduce dark spots and hyperpigmentation.',
    ph: '3.0 - 3.5',
    skinType: 'All Skin Types',
    price: 699,
    rating: 4.9,
    reviews: 1510,
    image: require('@/assets/images/minimalist_serum.png'),
    keyIngredient: 'Vitamin C 16%'
  },
  {
    id: '5',
    name: 'Retinol 0.6% in Squalane',
    category: 'Serums',
    concern: 'Anti-Aging',
    description: 'Highly stable water-free solution with pure Retinol to reduce fine lines, wrinkles, and photo-aging.',
    ph: 'Water-free',
    skinType: 'Normal / Dry',
    price: 699,
    rating: 4.6,
    reviews: 840,
    image: require('@/assets/images/minimalist_serum.png'),
    keyIngredient: 'Retinol 0.6%'
  },
  {
    id: '6',
    name: 'SPF 50 Sunscreen (Lightweight)',
    category: 'Sunscreens',
    concern: 'Sun Protection',
    description: 'Broad spectrum SPF 50 protection. Lightweight, zero white cast sunscreen enriched with multivitamins.',
    ph: '6.0 - 6.5',
    skinType: 'All Skin Types',
    price: 399,
    rating: 4.9,
    reviews: 2450,
    image: require('@/assets/images/minimalist_sunscreen.png'),
    keyIngredient: 'SPF 50 PA++++'
  },
  {
    id: '7',
    name: 'Marula Oil Moisturizer 5%',
    category: 'Moisturizers',
    concern: 'Hydration',
    description: 'Rich, hydrating cream with Marula oil, Hyaluronic Acid, and Vitamin F to repair skin barrier and lock hydration.',
    ph: '5.2 - 6.2',
    skinType: 'Dry / Normal',
    price: 499,
    rating: 4.8,
    reviews: 670,
    image: require('@/assets/images/minimalist_cream.png'),
    keyIngredient: 'Marula Oil 5%'
  }
];

interface CartContextType {
  cart: { [id: string]: number };
  addToCart: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  cartTotalItems: number;
  clearCart: () => void;
  products: Product[];
  isLoading: boolean;
  fetchProducts: () => Promise<void>;
  addProduct: (product: Omit<Product, 'id' | 'rating' | 'reviews'>, imageUri?: string, imageUrlField?: string) => Promise<boolean>;
  updateProduct: (id: string, product: Omit<Product, 'id' | 'rating' | 'reviews'>, imageUri?: string, imageUrlField?: string) => Promise<boolean>;
  editingProduct: Product | null;
  setEditingProduct: (product: Product | null) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<{ [id: string]: number }>({});
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [isLoading, setIsLoading] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Fetch products from database
  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase
          .from('skincare_products')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;

        if (data && data.length > 0) {
          // Format DB rows into Product structure
          const dbProducts: Product[] = data.map((item) => ({
            id: item.id,
            name: item.name,
            category: item.category,
            concern: item.concern,
            description: item.description || '',
            ph: item.ph || 'N/A',
            skinType: item.skin_type || 'All Skin Types',
            price: Number(item.price),
            rating: Number(item.rating) || 4.8,
            reviews: item.reviews || 1,
            image: item.image_url || null,
            keyIngredient: item.key_ingredient,
          }));

          // Merge: show custom DB products first, followed by default presets
          const uniqueDefaults = DEFAULT_PRODUCTS.filter(
            (def) => !dbProducts.some((db) => db.name.toLowerCase() === def.name.toLowerCase())
          );
          setProducts([...dbProducts, ...uniqueDefaults]);
        } else {
          setProducts(DEFAULT_PRODUCTS);
        }
      } else {
        // Fallback: load local products
      }
    } catch (err) {
      console.error('Error fetching products from database:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Run on mount
  useEffect(() => {
    fetchProducts();
  }, []);

  // Upload helper
  const handleUploadImage = async (imageUri?: string): Promise<string> => {
    if (!isSupabaseConfigured || !supabase || !imageUri) return '';
    try {
      // If it is a web URL, don't upload it (just use it directly)
      if (imageUri.startsWith('http://') || imageUri.startsWith('https://')) {
        return imageUri;
      }
      
      const filename = `${Date.now()}_product.jpg`;
      const formData = new FormData();
      formData.append('file', {
        uri: imageUri,
        name: filename,
        type: 'image/jpeg',
      } as any);

      // Upload image
      const { data, error } = await supabase.storage
        .from('product-images')
        .upload(filename, formData);

      if (error) {
        console.error('Supabase storage upload error:', error);
        return '';
      } else if (data) {
        // Get public URL
        const { data: publicUrlData } = supabase.storage
          .from('product-images')
          .getPublicUrl(filename);
        return publicUrlData.publicUrl;
      }
    } catch (err) {
      console.error('Failed to upload image to Supabase:', err);
    }
    return '';
  };

  // Add Product to database
  const addProduct = async (
    newProductData: Omit<Product, 'id' | 'rating' | 'reviews'>,
    imageUri?: string,
    imageUrlField?: string
  ): Promise<boolean> => {
    setIsLoading(true);
    try {
      let finalImageUrl = imageUrlField || '';

      // Upload local picker file if URL field is empty
      if (!finalImageUrl && imageUri) {
        finalImageUrl = await handleUploadImage(imageUri);
      }

      // If we don't have an image, default to placeholder
      const productImg = finalImageUrl || require('@/assets/images/minimalist_serum.png');

      const tempId = Math.random().toString(36).substring(7);
      const formattedProduct: Product = {
        ...newProductData,
        id: tempId,
        rating: 5.0,
        reviews: 1,
        image: productImg,
      };

      if (isSupabaseConfigured && supabase) {
        // Insert into database table
        const { data, error } = await supabase
          .from('skincare_products')
          .insert({
            name: newProductData.name,
            category: newProductData.category,
            concern: newProductData.concern,
            description: newProductData.description,
            ph: newProductData.ph,
            skin_type: newProductData.skinType,
            price: newProductData.price,
            key_ingredient: newProductData.keyIngredient,
            image_url: finalImageUrl || null,
          })
          .select();

        if (error) throw error;
        
        if (data && data[0]) {
          formattedProduct.id = data[0].id;
        }
      }

      // Update local state instantly so Home/Shop lists refresh
      setProducts((prev) => [formattedProduct, ...prev]);
      return true;
    } catch (err) {
      console.error('Error inserting product:', err);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Update Product in database
  const updateProduct = async (
    id: string,
    updatedProductData: Omit<Product, 'id' | 'rating' | 'reviews'>,
    imageUri?: string,
    imageUrlField?: string
  ): Promise<boolean> => {
    setIsLoading(true);
    try {
      let finalImageUrl = imageUrlField || '';

      // Check if the image changed (uploaded or pasted link)
      if (!finalImageUrl && imageUri && !imageUri.startsWith('http://') && !imageUri.startsWith('https://')) {
        finalImageUrl = await handleUploadImage(imageUri);
      } else if (!finalImageUrl && imageUri) {
        finalImageUrl = imageUri;
      }

      // Fallback placeholder logic
      const originalProduct = products.find(p => p.id === id);
      const productImg = finalImageUrl || (imageUri ? imageUri : originalProduct?.image || require('@/assets/images/minimalist_serum.png'));

      const formattedProduct: Product = {
        ...updatedProductData,
        id,
        rating: originalProduct?.rating || 5.0,
        reviews: originalProduct?.reviews || 1,
        image: productImg,
      };

      if (isSupabaseConfigured && supabase && !id.startsWith('local_')) {
        // Update row in database table
        const { error } = await supabase
          .from('skincare_products')
          .update({
            name: updatedProductData.name,
            category: updatedProductData.category,
            concern: updatedProductData.concern,
            description: updatedProductData.description,
            ph: updatedProductData.ph,
            skin_type: updatedProductData.skinType,
            price: updatedProductData.price,
            key_ingredient: updatedProductData.keyIngredient,
            image_url: typeof productImg === 'string' ? productImg : null,
          })
          .eq('id', id);

        if (error) throw error;
      }

      // Update local state instantly
      setProducts((prev) => prev.map((p) => (p.id === id ? formattedProduct : p)));
      setEditingProduct(null);
      return true;
    } catch (err) {
      console.error('Error updating product:', err);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const addToCart = (productId: string) => {
    setCart((prev) => ({
      ...prev,
      [productId]: (prev[productId] || 0) + 1,
    }));
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => {
      const updated = { ...prev };
      if (updated[productId] > 1) {
        updated[productId] -= 1;
      } else {
        delete updated[productId];
      }
      return updated;
    });
  };

  const cartTotalItems = useMemo(() => {
    return Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  }, [cart]);

  const clearCart = () => {
    setCart({});
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        cartTotalItems,
        clearCart,
        products,
        isLoading,
        fetchProducts,
        addProduct,
        updateProduct,
        editingProduct,
        setEditingProduct,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
