import React, { useRef } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Animated, Platform } from 'react-native';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useCart } from '@/context/cart-context';
import { router } from 'expo-router';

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
  image: any;
  keyIngredient: string;
}

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  cartQuantity: number;
}

export function ProductCard({ product, onAddToCart, cartQuantity }: ProductCardProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const { setEditingProduct } = useCart();

  // Animation values
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const badgeScaleAnim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (cartQuantity > 0) {
      Animated.spring(badgeScaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }).start();
    } else {
      Animated.timing(badgeScaleAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }).start();
    }
  }, [cartQuantity, badgeScaleAnim]);

  const handlePressPressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressPressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const handleAdd = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onAddToCart(product);
  };

  const handleEdit = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setEditingProduct(product);
    router.push('/add');
  };

  const imageSource = typeof product.image === 'string' && product.image ? { uri: product.image } : product.image;

  return (
    <Animated.View
      style={[
        styles.card,
        {
          backgroundColor: colors.background,
          borderColor: colors.border,
          transform: [{ scale: scaleAnim }],
        },
      ]}
    >
      {/* Product Image Section */}
      <View style={[styles.imageContainer, { backgroundColor: colors.secondaryBackground }]}>
        <Image source={imageSource} style={styles.image} resizeMode="contain" />
        
        {/* Edit Button */}
        <TouchableOpacity
          onPress={handleEdit}
          activeOpacity={0.7}
          style={[styles.editButtonTop, { backgroundColor: colors.background, borderColor: colors.border }]}
        >
          <Feather name="edit-2" size={10} color={colors.text} />
        </TouchableOpacity>
        
        {/* Quantity Badge */}
        {cartQuantity > 0 && (
          <Animated.View
            style={[
              styles.badge,
              {
                backgroundColor: colors.tint,
                transform: [{ scale: badgeScaleAnim }],
              },
            ]}
          >
            <Text style={[styles.badgeText, { color: colors.background }]}>{cartQuantity}</Text>
          </Animated.View>
        )}

        {/* Concern tag */}
        <View style={[styles.concernTag, { backgroundColor: colors.background }]}>
          <Text style={[styles.concernTagText, { color: colors.text }]}>
            {product.concern}
          </Text>
        </View>
      </View>

      {/* Info Section */}
      <View style={styles.infoContainer}>
        {/* Clinical Header */}
        <Text style={[styles.keyIngredient, { color: colors.text }]} numberOfLines={1}>
          {product.keyIngredient}
        </Text>
        
        <Text style={[styles.name, { color: colors.icon }]} numberOfLines={1}>
          {product.name}
        </Text>

        {/* Description */}
        <Text style={[styles.description, { color: colors.icon }]} numberOfLines={2}>
          {product.description}
        </Text>

        {/* Scientific Stats (pH, Skin Type) */}
        <View style={[styles.statsRow, { borderColor: colors.border }]}>
          <View style={styles.statColumn}>
            <Text style={[styles.statLabel, { color: colors.icon }]}>pH LEVEL</Text>
            <Text style={[styles.statValue, { color: colors.text }]}>{product.ph}</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statColumn}>
            <Text style={[styles.statLabel, { color: colors.icon }]}>SKIN TYPE</Text>
            <Text style={[styles.statValue, { color: colors.text }]} numberOfLines={1}>
              {product.skinType}
            </Text>
          </View>
        </View>

        {/* Rating and Price Row */}
        <View style={styles.footerRow}>
          <View>
            <Text style={[styles.price, { color: colors.text }]}>₹{product.price}</Text>
            <View style={styles.ratingRow}>
              <Feather name="star" size={12} color={colors.accent} style={styles.starIcon} />
              <Text style={[styles.ratingText, { color: colors.text }]}>
                {product.rating} <Text style={{ color: colors.icon, fontSize: 10 }}>({product.reviews})</Text>
              </Text>
            </View>
          </View>

          {/* Quick Add Button */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPressIn={handlePressPressIn}
            onPressOut={handlePressPressOut}
            onPress={handleAdd}
            style={[styles.addButton, { backgroundColor: colors.tint }]}
          >
            <Feather name={cartQuantity > 0 ? 'plus' : 'shopping-bag'} size={16} color={colors.background} />
            <Text style={[styles.addButtonText, { color: colors.background }]}>
              {cartQuantity > 0 ? 'Add' : 'Add to Bag'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    width: 260,
    marginRight: 16,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  imageContainer: {
    height: 180,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    padding: 16,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  badge: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  concernTag: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  concernTagText: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoContainer: {
    padding: 16,
  },
  keyIngredient: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
    marginBottom: 2,
  },
  name: {
    fontSize: 13,
    marginBottom: 8,
  },
  description: {
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    paddingVertical: 8,
    marginBottom: 12,
  },
  statColumn: {
    flex: 1,
  },
  statLabel: {
    fontSize: 8,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  statValue: {
    fontSize: 11,
    fontWeight: '600',
  },
  statDivider: {
    width: 1,
    height: 20,
    marginHorizontal: 12,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 16,
    fontWeight: '700',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  starIcon: {
    marginRight: 3,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '600',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  addButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  editButtonTop: {
    position: 'absolute',
    top: 12,
    left: 12,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
});
