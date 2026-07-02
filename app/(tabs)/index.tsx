import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Dimensions,
  SafeAreaView,
  StatusBar,
  Animated,
  Platform,
  RefreshControl,
} from 'react-native';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ProductCard, Product } from '@/components/product-card';
import { Feather } from '@expo/vector-icons';
import { useCart } from '@/context/cart-context';

const { width } = Dimensions.get('window');


const CONCERNS = ['All', 'Acne & Blemishes', 'Dullness & Glow', 'Anti-Aging', 'Hydration', 'Sun Protection'];

export default function HomeScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  // State Management
  const [selectedConcern, setSelectedConcern] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const { cart, addToCart, cartTotalItems, clearCart, products, isLoading, fetchProducts } = useCart();
  
  // Interactive routine diagnostic state
  const [quizSkinType, setQuizSkinType] = useState<string | null>(null);
  const [quizConcern, setQuizConcern] = useState<string | null>(null);
  const [showRoutine, setShowRoutine] = useState(false);

  // Accordion state
  const [activeAccordion, setActiveAccordion] = useState<number | null>(null);

  // Handle adding product to cart
  const handleAddToCart = (product: Product) => {
    addToCart(product.id);
  };

  // Handle clearing cart (simulated checkout)
  const handleCheckout = () => {
    if (cartTotalItems === 0) return;
    alert(`Thank you! Processing order of ${cartTotalItems} items.`);
    clearCart();
  };

  // Filtered Products list
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesConcern = selectedConcern === 'All' || product.concern === selectedConcern;
      const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            product.keyIngredient.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            product.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesConcern && matchesSearch;
    });
  }, [selectedConcern, searchQuery, products]);

  // Dynamic Routine recommendations based on Quiz choices
  const recommendedRoutine = useMemo(() => {
    if (!quizSkinType || !quizConcern) return null;

    let amRoutine = '';
    let pmRoutine = '';
    let description = '';

    if (quizConcern === 'Acne / Excess Oil') {
      amRoutine = 'Salicylic Acid 2% Serum + SPF 50 Lightweight Sunscreen';
      pmRoutine = 'Niacinamide 10% Serum + Oil-Free Hydrator';
      description = `For ${quizSkinType.toLowerCase()} skin prone to acne, the goal is gentle exfoliation in the morning and sebum regulation/barrier repair at night.`;
    } else if (quizConcern === 'Dullness / Pigmentation') {
      amRoutine = 'Vitamin C 16% + Ferulic Serum + SPF 50 Sunscreen';
      pmRoutine = 'Hyaluronic Acid 2% Serum + Marula Oil Moisturizer 5%';
      description = `To brighten ${quizSkinType.toLowerCase()} skin, use stable Vitamin C (antioxidant) in the AM and deep hydration at night to stimulate skin regeneration.`;
    } else if (quizConcern === 'Fine Lines / Aging') {
      amRoutine = 'Hyaluronic Acid 2% Serum + SPF 50 Sunscreen';
      pmRoutine = 'Retinol 0.6% in Squalane (start 2x/week) + Rich Barrier Cream';
      description = `For age defense on ${quizSkinType.toLowerCase()} skin, keep skin plump with hydration in the morning, and accelerate cell turnover with Retinol at night.`;
    } else { // Dehydration
      amRoutine = 'Hyaluronic Acid 2% Serum + Vitamin C 16% + Light Moisturizer + SPF 50';
      pmRoutine = 'Marula Oil Moisturizer 5% (layer thick) + Skin Barrier Balm';
      description = `For dehydrated ${quizSkinType.toLowerCase()} skin, lock down double-layer moisture in the morning and barrier-repairing lipid balms at night.`;
    }

    return { amRoutine, pmRoutine, description };
  }, [quizSkinType, quizConcern]);

  const toggleAccordion = (index: number) => {
    setActiveAccordion((prev) => (prev === index ? null : index));
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} />
      
      {/* Brand Header */}
      <View style={[styles.header, { borderColor: colors.border }]}>
        <View style={styles.headerLeft}>
          <Text style={[styles.logoText, { color: colors.text }]}>
            m i n i m a l i s t
          </Text>
          <Text style={[styles.logoSubtext, { color: colors.icon }]}>
            SCIENCE • TRANSPARENCY • EFFICACY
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

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={fetchProducts} tintColor={colors.text} />
        }
      >
        
        {/* Search Bar */}
        <View style={[styles.searchContainer, { backgroundColor: colors.secondaryBackground, borderColor: colors.border }]}>
          <Feather name="search" size={18} color={colors.icon} style={styles.searchIcon} />
          <TextInput
            placeholder="Search active ingredients, concerns..."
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

        {/* Hero Editorial Showcase */}
        {searchQuery === '' && (
          <View style={[styles.heroCard, { backgroundColor: colors.secondaryBackground }]}>
            <View style={styles.heroTextContainer}>
              <Text style={[styles.heroTag, { color: colors.icon }]}>NEW LAUNCH</Text>
              <Text style={[styles.heroTitle, { color: colors.text }]}>
                Retinol 0.6%{"\n"}in Squalane
              </Text>
              <Text style={[styles.heroDesc, { color: colors.icon }]}>
                Highly stable water-free solution to lift wrinkles, target fine lines & resurface texture.
              </Text>
              <TouchableOpacity
                onPress={() => setSelectedConcern('Anti-Aging')}
                style={[styles.heroBtn, { backgroundColor: colors.tint }]}
              >
                <Text style={[styles.heroBtnText, { color: colors.background }]}>
                  Explore Anti-Aging
                </Text>
                <Feather name="arrow-right" size={14} color={colors.background} />
              </TouchableOpacity>
            </View>
            <View style={styles.heroImageContainer}>
              <Animated.Image
                source={require('@/assets/images/minimalist_serum.png')}
                style={styles.heroImage}
                resizeMode="contain"
              />
            </View>
          </View>
        )}

        {/* Skin Concern Filter Section */}
        <View style={styles.sectionHeaderContainer}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Shop by Skin Concern</Text>
          <Text style={[styles.sectionSubtitle, { color: colors.icon }]}>Targeted formulations based on skin needs</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.concernPillsContainer}
        >
          {CONCERNS.map((concern) => {
            const isSelected = selectedConcern === concern;
            return (
              <TouchableOpacity
                key={concern}
                onPress={() => setSelectedConcern(concern)}
                style={[
                  styles.concernPill,
                  {
                    backgroundColor: isSelected ? colors.tint : colors.secondaryBackground,
                    borderColor: isSelected ? colors.tint : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.concernPillText,
                    {
                      color: isSelected ? colors.background : colors.text,
                      fontWeight: isSelected ? '700' : '500',
                    },
                  ]}
                >
                  {concern}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Products Horizontal list */}
        <View style={styles.productsListContainer}>
          {filteredProducts.length > 0 ? (
            <FlatList
              horizontal
              data={filteredProducts}
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ paddingLeft: 20, paddingRight: 4 }}
              renderItem={({ item }) => (
                <ProductCard
                  product={item}
                  onAddToCart={handleAddToCart}
                  cartQuantity={cart[item.id] || 0}
                />
              )}
            />
          ) : (
            <View style={styles.emptyContainer}>
              <Feather name="info" size={24} color={colors.icon} />
              <Text style={[styles.emptyText, { color: colors.icon }]}>
                No products found matching your filter.
              </Text>
            </View>
          )}
        </View>

        {/* Skin Routine Builder Quiz Widget */}
        <View style={[styles.quizSection, { backgroundColor: colors.secondaryBackground, borderColor: colors.border }]}>
          <View style={styles.quizHeader}>
            <Feather name="activity" size={20} color={colors.accent} />
            <Text style={[styles.quizTitle, { color: colors.text }]}>Routine Diagnostics</Text>
          </View>
          <Text style={[styles.quizSubtitleText, { color: colors.icon }]}>
            Select your skin profile to build an instantly customized daily skincare schedule.
          </Text>

          {/* Step 1: Skin Type */}
          <Text style={[styles.quizStepLabel, { color: colors.text }]}>1. Choose Skin Type</Text>
          <View style={styles.quizOptionsRow}>
            {['Dry', 'Oily', 'Combination', 'Normal'].map((type) => {
              const active = quizSkinType === type;
              return (
                <TouchableOpacity
                  key={type}
                  onPress={() => {
                    setQuizSkinType(type);
                    setShowRoutine(false);
                  }}
                  style={[
                    styles.quizOptionBtn,
                    {
                      backgroundColor: active ? colors.tint : colors.background,
                      borderColor: active ? colors.tint : colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.quizOptionText, { color: active ? colors.background : colors.text }]}>
                    {type}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Step 2: Main Concern */}
          <Text style={[styles.quizStepLabel, { color: colors.text }]}>2. Select Primary Concern</Text>
          <View style={styles.quizOptionsGrid}>
            {[
              'Acne / Excess Oil',
              'Dullness / Pigmentation',
              'Fine Lines / Aging',
              'Dehydration'
            ].map((concern) => {
              const active = quizConcern === concern;
              return (
                <TouchableOpacity
                  key={concern}
                  onPress={() => {
                    setQuizConcern(concern);
                    setShowRoutine(false);
                  }}
                  style={[
                    styles.quizOptionBtnGrid,
                    {
                      backgroundColor: active ? colors.tint : colors.background,
                      borderColor: active ? colors.tint : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.quizOptionText,
                      { color: active ? colors.background : colors.text, fontSize: 12 },
                    ]}
                  >
                    {concern}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Submit diagnostics */}
          <TouchableOpacity
            disabled={!quizSkinType || !quizConcern}
            onPress={() => setShowRoutine(true)}
            style={[
              styles.quizGenerateBtn,
              {
                backgroundColor: quizSkinType && quizConcern ? colors.tint : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.quizGenerateBtnText,
                { color: quizSkinType && quizConcern ? colors.background : colors.icon },
              ]}
            >
              Analyze Skin & Generate Routine
            </Text>
          </TouchableOpacity>

          {/* Result routine display */}
          {showRoutine && recommendedRoutine && (
            <View style={[styles.routineResultCard, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <Text style={[styles.routineHeading, { color: colors.text }]}>Your Recommended Routine</Text>
              <Text style={[styles.routineDesc, { color: colors.icon }]}>
                {recommendedRoutine.description}
              </Text>
              
              <View style={[styles.routineItem, { borderColor: colors.border }]}>
                <View style={styles.routineTimeHeader}>
                  <Feather name="sun" size={14} color="#D97706" />
                  <Text style={[styles.routineTimeText, { color: colors.text }]}>Morning Routine (AM)</Text>
                </View>
                <Text style={[styles.routineValue, { color: colors.text }]}>
                  {recommendedRoutine.amRoutine}
                </Text>
              </View>

              <View style={styles.routineItem}>
                <View style={styles.routineTimeHeader}>
                  <Feather name="moon" size={14} color="#4F46E5" />
                  <Text style={[styles.routineTimeText, { color: colors.text }]}>Night Routine (PM)</Text>
                </View>
                <Text style={[styles.routineValue, { color: colors.text }]}>
                  {recommendedRoutine.pmRoutine}
                </Text>
              </View>

              <TouchableOpacity
                onPress={() => {
                  // Prepopulate search or concern filter based on choices
                  if (quizConcern === 'Acne / Excess Oil') {
                    setSelectedConcern('Acne & Blemishes');
                  } else if (quizConcern === 'Dullness / Pigmentation') {
                    setSelectedConcern('Dullness & Glow');
                  } else if (quizConcern === 'Fine Lines / Aging') {
                    setSelectedConcern('Anti-Aging');
                  } else {
                    setSelectedConcern('Hydration');
                  }
                  // Scroll slightly to products
                  alert('Filtered products for your concern!');
                }}
                style={[styles.routineShopBtn, { borderColor: colors.text }]}
              >
                <Text style={[styles.routineShopText, { color: colors.text }]}>Shop Recommended Ingredients</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Education & Transparency Section */}
        <View style={styles.educationSection}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Clean Science Standard</Text>
          <Text style={[styles.sectionSubtitle, { color: colors.icon }]}>
            Transparent skincare means full disclosure of ingredients & active concentrations.
          </Text>

          {/* Accordion 1 */}
          <View style={[styles.accordionItem, { borderColor: colors.border }]}>
            <TouchableOpacity
              onPress={() => toggleAccordion(0)}
              style={styles.accordionHeader}
              activeOpacity={0.7}
            >
              <Text style={[styles.accordionHeaderText, { color: colors.text }]}>
                1. What role does formulation pH play?
              </Text>
              <Feather
                name={activeAccordion === 0 ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={colors.text}
              />
            </TouchableOpacity>
            {activeAccordion === 0 && (
              <View style={styles.accordionContent}>
                <Text style={[styles.accordionBodyText, { color: colors.icon }]}>
                  pH levels dictate how deep active ingredients penetrate the skin and how stable they remain in the bottle. For instance, Salicylic Acid requires an acidic pH (3.5 - 4.0) to exfoliate pores effectively, while Niacinamide functions best closer to the skin&apos;s natural pH (5.5 - 6.5) to avoid irritation. We transparently publish formulation pH on every single box.
                </Text>
              </View>
            )}
          </View>

          {/* Accordion 2 */}
          <View style={[styles.accordionItem, { borderColor: colors.border }]}>
            <TouchableOpacity
              onPress={() => toggleAccordion(1)}
              style={styles.accordionHeader}
              activeOpacity={0.7}
            >
              <Text style={[styles.accordionHeaderText, { color: colors.text }]}>
                2. Why are your formulations 100% fragrance-free?
              </Text>
              <Feather
                name={activeAccordion === 1 ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={colors.text}
              />
            </TouchableOpacity>
            {activeAccordion === 1 && (
              <View style={styles.accordionContent}>
                <Text style={[styles.accordionBodyText, { color: colors.icon }]}>
                  Fragrance (whether synthetic or natural essential oils) is the number one cause of allergic contact dermatitis and invisible inflammation over time. Since active ingredients like Retinol and acids already sensitize the skin barrier, we ensure zero fragrance or essential oils are added to prevent irritation.
                </Text>
              </View>
            )}
          </View>

          {/* Accordion 3 */}
          <View style={[styles.accordionItem, { borderColor: colors.border }]}>
            <TouchableOpacity
              onPress={() => toggleAccordion(2)}
              style={styles.accordionHeader}
              activeOpacity={0.7}
            >
              <Text style={[styles.accordionHeaderText, { color: colors.text }]}>
                3. What does &quot;active concentration transparency&quot; mean?
              </Text>
              <Feather
                name={activeAccordion === 2 ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={colors.text}
              />
            </TouchableOpacity>
            {activeAccordion === 2 && (
              <View style={styles.accordionContent}>
                <Text style={[styles.accordionBodyText, { color: colors.icon }]}>
                  Many brands advertise &quot;collagen&quot; or &quot;vitamin C&quot; but contain less than 0.1% of the actual active ingredient. At Minimalist, we declare the exact percentage of the active ingredient (e.g. 10% Niacinamide, 2% Salicylic Acid) so you know exactly what dose you are applying to your skin.
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Footer Brand Notes */}
        <View style={[styles.footerContainer, { borderTopWidth: 1, borderColor: colors.border }]}>
          <Text style={[styles.footerTitle, { color: colors.text }]}>m i n i m a l i s t</Text>
          <Text style={[styles.footerText, { color: colors.icon }]}>
            © 2026 Minimalist Skincare. Science-backed, clean-label ingredients. 100% Cruelty Free. Dermatologist Tested.
          </Text>
        </View>

      </ScrollView>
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
  headerLeft: {
    flexDirection: 'column',
  },
  logoText: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  logoSubtext: {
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
  scrollContent: {
    paddingBottom: 40,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 8,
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
  heroCard: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 24,
    borderRadius: 16,
    overflow: 'hidden',
    padding: 20,
  },
  heroTextContainer: {
    flex: 1.2,
    justifyContent: 'center',
  },
  heroTag: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 6,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '800',
    lineHeight: 28,
    marginBottom: 8,
  },
  heroDesc: {
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 16,
  },
  heroBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    gap: 6,
  },
  heroBtnText: {
    fontSize: 11,
    fontWeight: '600',
  },
  heroImageContainer: {
    flex: 0.8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroImage: {
    width: '100%',
    height: 140,
  },
  sectionHeaderContainer: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.1,
  },
  sectionSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  concernPillsContainer: {
    paddingLeft: 20,
    paddingRight: 8,
    marginBottom: 20,
  },
  concernPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
  },
  concernPillText: {
    fontSize: 12,
  },
  productsListContainer: {
    marginBottom: 24,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    width: width,
  },
  emptyText: {
    fontSize: 14,
    marginTop: 8,
  },
  quizSection: {
    marginHorizontal: 20,
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    marginBottom: 28,
  },
  quizHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  quizTitle: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  quizSubtitleText: {
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 16,
  },
  quizStepLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  quizOptionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  quizOptionBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  quizOptionText: {
    fontSize: 12,
    fontWeight: '500',
  },
  quizOptionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  quizOptionBtnGrid: {
    width: '48%',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quizGenerateBtn: {
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  quizGenerateBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  routineResultCard: {
    marginTop: 20,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  routineHeading: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  routineDesc: {
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 12,
  },
  routineItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  routineTimeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  routineTimeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  routineValue: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
  },
  routineShopBtn: {
    marginTop: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  routineShopText: {
    fontSize: 12,
    fontWeight: '700',
  },
  educationSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  accordionItem: {
    borderBottomWidth: 1,
    paddingVertical: 14,
  },
  accordionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  accordionHeaderText: {
    fontSize: 13,
    fontWeight: '600',
    flex: 0.95,
  },
  accordionContent: {
    marginTop: 10,
    paddingRight: 10,
  },
  accordionBodyText: {
    fontSize: 12,
    lineHeight: 18,
  },
  footerContainer: {
    marginHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 16,
    alignItems: 'center',
  },
  footerTitle: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  footerText: {
    fontSize: 10,
    textAlign: 'center',
    lineHeight: 14,
  },
});
