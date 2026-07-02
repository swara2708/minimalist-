import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Dimensions,
  SafeAreaView,
  StatusBar,
  Image,
  Platform,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useCart } from '@/context/cart-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';

const { width } = Dimensions.get('window');
const COLUMN_WIDTH = (width - 48) / 2; // Two columns with padding


const CATEGORIES = ['All', 'Cleansers', 'Toners', 'Serums', 'Moisturizers', 'Sunscreens'];

type SortOption = 'default' | 'priceAsc' | 'priceDesc' | 'rating';

export default function ShopScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  // Context Cart
  const { cart, addToCart, cartTotalItems, clearCart, products, isLoading, fetchProducts, setEditingProduct } = useCart();

  // State Management
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [showSortOptions, setShowSortOptions] = useState(false);

  // Handle Simulated checkout
  const handleCheckout = () => {
    if (cartTotalItems === 0) return;
    alert(`Thank you! Processing order of ${cartTotalItems} items.`);
    clearCart();
  };

  // Quick add to cart
  const handleQuickAdd = (productId: string) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    addToCart(productId);
  };

  // Handle Edit product
  const handleEdit = (product: Product) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setEditingProduct(product);
    router.push('/add');
  };

  // Filter & Sort logic
  const processedProducts = useMemo(() => {
    // 1. Filter
    let items = products.filter((product) => {
      const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
      const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            product.keyIngredient.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            product.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });

    // 2. Sort
    if (sortBy === 'priceAsc') {
      items.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'priceDesc') {
      items.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      items.sort((a, b) => b.rating - a.rating);
    }

    return items;
  }, [selectedCategory, searchQuery, sortBy, products]);

  const sortLabelMap: Record<SortOption, string> = {
    default: 'Default Sorting',
    priceAsc: 'Price: Low to High',
    priceDesc: 'Price: High to Low',
    rating: 'Top Rated',
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={[styles.header, { borderColor: colors.border }]}>
        <View>
          <Text style={[styles.headerTitle, { color: colors.text }]}>s h o p</Text>
          <Text style={[styles.headerSubtitle, { color: colors.icon }]}>
            ALL CLINICAL INGREDIENT FORMULAS
          </Text>
        </View>
        <TouchableOpacity
          onPress={handleCheckout}
          activeOpacity={0.7}
          style={styles.cartButton}
        >
          <Feather name="shopping-bag" size={22} color={colors.text} />
          {cartTotalItems > 0 && (
            <View style={[styles.cartBadge, { backgroundColor: colors.accent }]}>
              <Text style={styles.cartBadgeText}>{cartTotalItems}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Search Input */}
      <View style={[styles.searchContainer, { backgroundColor: colors.secondaryBackground, borderColor: colors.border }]}>
        <Feather name="search" size={18} color={colors.icon} style={styles.searchIcon} />
        <TextInput
          placeholder="Search formulations..."
          placeholderTextColor={colors.icon}
          value={searchQuery}
          onChangeText={setSearchQuery}
          style={[styles.searchInput, { color: colors.text }]}
        />
        {searchQuery !== '' && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Feather name="x" size={18} color={colors.text} />
          </TouchableOpacity>
        )}
      </View>

      {/* Category Pills & Sorting Bar */}
      <View style={[styles.controlsRow, { borderColor: colors.border }]}>
        {/* Horizontal Category List */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScroll}
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <TouchableOpacity
                key={category}
                onPress={() => setSelectedCategory(category)}
                style={[
                  styles.categoryPill,
                  {
                    backgroundColor: active ? colors.tint : colors.secondaryBackground,
                    borderColor: active ? colors.tint : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.categoryPillText,
                    {
                      color: active ? colors.background : colors.text,
                      fontWeight: active ? '700' : '500',
                    },
                  ]}
                >
                  {category}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Sort Trigger */}
        <TouchableOpacity
          onPress={() => setShowSortOptions(!showSortOptions)}
          style={[styles.sortBtn, { borderColor: colors.border, backgroundColor: colors.secondaryBackground }]}
        >
          <Feather name="sliders" size={14} color={colors.text} />
          <Text style={[styles.sortBtnText, { color: colors.text }]}>
            {sortBy === 'default' ? 'Sort' : sortLabelMap[sortBy]}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Sort Options Dropdown Drawer */}
      {showSortOptions && (
        <View style={[styles.sortDropdown, { backgroundColor: colors.secondaryBackground, borderColor: colors.border }]}>
          {(Object.keys(sortLabelMap) as SortOption[]).map((option) => {
            const active = sortBy === option;
            return (
              <TouchableOpacity
                key={option}
                onPress={() => {
                  setSortBy(option);
                  setShowSortOptions(false);
                }}
                style={[styles.sortOptionItem, { borderBottomColor: colors.border }]}
              >
                <Text
                  style={[
                    styles.sortOptionText,
                    {
                      color: active ? colors.accent : colors.text,
                      fontWeight: active ? '700' : '500',
                    },
                  ]}
                >
                  {sortLabelMap[option]}
                </Text>
                {active && <Feather name="check" size={14} color={colors.accent} />}
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* Products Grid */}
      {processedProducts.length > 0 ? (
        <FlatList
          data={processedProducts}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={styles.gridContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={fetchProducts} tintColor={colors.text} />
          }
          renderItem={({ item }) => {
            const qty = cart[item.id] || 0;
            const imageSource = typeof item.image === 'string' && item.image ? { uri: item.image } : item.image;
            return (
              <View style={[styles.gridCard, { backgroundColor: colors.background, borderColor: colors.border }]}>
                {/* Image Section */}
                <View style={[styles.cardImageContainer, { backgroundColor: colors.secondaryBackground }]}>
                  <Image source={imageSource} style={styles.cardImage} resizeMode="contain" />
                  
                  {/* Edit Button */}
                  <TouchableOpacity
                    onPress={() => handleEdit(item)}
                    activeOpacity={0.7}
                    style={[styles.editBtnGrid, { backgroundColor: colors.background, borderColor: colors.border }]}
                  >
                    <Feather name="edit-2" size={10} color={colors.text} />
                  </TouchableOpacity>
                  
                  {/* Concern tag */}
                  <View style={[styles.concernTag, { backgroundColor: colors.background }]}>
                    <Text style={[styles.concernTagText, { color: colors.text }]}>
                      {item.concern}
                    </Text>
                  </View>

                  {/* Quantity badge */}
                  {qty > 0 && (
                    <View style={[styles.qtyBadge, { backgroundColor: colors.tint }]}>
                      <Text style={[styles.qtyBadgeText, { color: colors.background }]}>{qty}</Text>
                    </View>
                  )}
                </View>

                {/* Info Section */}
                <View style={styles.cardInfo}>
                  <Text style={[styles.cardKeyIngredient, { color: colors.text }]} numberOfLines={1}>
                    {item.keyIngredient}
                  </Text>
                  <Text style={[styles.cardName, { color: colors.icon }]} numberOfLines={1}>
                    {item.name}
                  </Text>

                  {/* Scientific Stats mini summary */}
                  <View style={[styles.miniStatsRow, { borderColor: colors.border }]}>
                    <Text style={[styles.miniStatLabel, { color: colors.icon }]}>pH {item.ph}</Text>
                    <View style={[styles.miniStatDot, { backgroundColor: colors.border }]} />
                    <Text style={[styles.miniStatLabel, { color: colors.icon }]} numberOfLines={1}>
                      {item.skinType.split(' ')[0]}
                    </Text>
                  </View>

                  {/* Rating & Price */}
                  <View style={styles.cardFooter}>
                    <View>
                      <Text style={[styles.cardPrice, { color: colors.text }]}>₹{item.price}</Text>
                      <View style={styles.ratingRow}>
                        <Feather name="star" size={10} color={colors.accent} />
                        <Text style={[styles.ratingText, { color: colors.text }]}>
                          {item.rating}
                        </Text>
                      </View>
                    </View>

                    {/* Quick Add icon button */}
                    <TouchableOpacity
                      onPress={() => handleQuickAdd(item.id)}
                      style={[styles.cardAddBtn, { backgroundColor: colors.tint }]}
                    >
                      <Feather name="plus" size={14} color={colors.background} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          }}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Feather name="info" size={24} color={colors.icon} />
          <Text style={[styles.emptyText, { color: colors.icon }]}>
            No products match this filter query.
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  headerSubtitle: {
    fontSize: 8,
    fontWeight: '600',
    letterSpacing: 1,
    marginTop: 2,
  },
  cartButton: {
    position: 'relative',
    padding: 6,
  },
  cartBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  cartBadgeText: {
    color: '#FFF',
    fontSize: 9,
    fontWeight: '700',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 14,
    marginBottom: 10,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 10 : 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    padding: 0,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  categoryScroll: {
    paddingRight: 10,
  },
  categoryPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 6,
    borderWidth: 1,
  },
  categoryPillText: {
    fontSize: 11,
  },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    gap: 4,
    marginLeft: 8,
  },
  sortBtnText: {
    fontSize: 11,
    fontWeight: '600',
  },
  sortDropdown: {
    position: 'absolute',
    top: 156,
    right: 20,
    width: 180,
    borderRadius: 8,
    borderWidth: 1,
    zIndex: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  sortOptionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  sortOptionText: {
    fontSize: 12,
  },
  gridContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
  },
  gridRow: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  gridCard: {
    width: COLUMN_WIDTH,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  cardImageContainer: {
    height: 130,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    padding: 12,
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  concernTag: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1,
  },
  concernTagText: {
    fontSize: 8,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.2,
  },
  qtyBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  cardInfo: {
    padding: 12,
  },
  cardKeyIngredient: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.1,
  },
  cardName: {
    fontSize: 11,
    marginTop: 1,
    marginBottom: 6,
  },
  miniStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: 6,
    marginTop: 2,
    marginBottom: 8,
  },
  miniStatLabel: {
    fontSize: 8,
    fontWeight: '600',
  },
  miniStatDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    marginHorizontal: 6,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardPrice: {
    fontSize: 13,
    fontWeight: '700',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 1,
    gap: 3,
  },
  ratingText: {
    fontSize: 9,
    fontWeight: '600',
  },
  cardAddBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editBtnGrid: {
    position: 'absolute',
    top: 8,
    left: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 100,
  },
  emptyText: {
    fontSize: 14,
    marginTop: 8,
  },
});
