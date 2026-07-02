import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useCart, CATEGORIES, CONCERNS } from '@/context/cart-context';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';

export default function AddProductScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  // Context helpers
  const { addProduct, updateProduct, isLoading, editingProduct, setEditingProduct } = useCart();

  // Form State
  const [name, setName] = useState('');
  const [keyIngredient, setKeyIngredient] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [concern, setConcern] = useState(CONCERNS[0]);
  const [ph, setPh] = useState('5.5 - 6.5');
  const [skinType, setSkinType] = useState('All Skin Types');
  const [description, setDescription] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageUrlField, setImageUrlField] = useState(''); // Text input for pasting image URL

  // Listen to editingProduct changes
  useEffect(() => {
    if (editingProduct) {
      setName(editingProduct.name);
      setKeyIngredient(editingProduct.keyIngredient);
      setPrice(String(editingProduct.price));
      setCategory(editingProduct.category);
      setConcern(editingProduct.concern);
      setPh(editingProduct.ph);
      setSkinType(editingProduct.skinType);
      setDescription(editingProduct.description);
      
      // Determine if image is local or web
      if (typeof editingProduct.image === 'string') {
        setImageUri(editingProduct.image);
        setImageUrlField(editingProduct.image);
      } else {
        setImageUri(null);
        setImageUrlField('');
      }
    } else {
      clearForm();
    }
  }, [editingProduct]);

  // Pick image from local gallery
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      alert('Sorry, we need camera roll permissions to select product images.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets[0]) {
      setImageUri(result.assets[0].uri);
      setImageUrlField(''); // Clear text field if they picked locally
    }
  };

  // Clear Form fields
  const clearForm = () => {
    setName('');
    setKeyIngredient('');
    setPrice('');
    setCategory(CATEGORIES[0]);
    setConcern(CONCERNS[0]);
    setPh('5.5 - 6.5');
    setSkinType('All Skin Types');
    setDescription('');
    setImageUri(null);
    setImageUrlField('');
  };

  const handleCancelEdit = () => {
    setEditingProduct(null);
    clearForm();
    router.push('/shop');
  };

  // Submit Product Form
  const handleSubmit = async () => {
    if (!name.trim()) return alert('Please enter product name.');
    if (!keyIngredient.trim()) return alert('Please enter the key active ingredient.');
    if (!price.trim() || isNaN(Number(price))) return alert('Please enter a valid price.');

    const parsedPrice = Math.round(Number(price));
    const productData = {
      name: name.trim(),
      keyIngredient: keyIngredient.trim(),
      category,
      concern,
      ph: ph.trim(),
      skinType: skinType.trim(),
      price: parsedPrice,
      description: description.trim(),
      image: null,
    };

    if (editingProduct) {
      // Update Mode
      const success = await updateProduct(
        editingProduct.id,
        productData,
        imageUri || undefined,
        imageUrlField.trim() || undefined
      );

      if (success) {
        alert('Success! Formulation details updated.');
        clearForm();
        router.push('/shop'); // Redirect back to shop tab
      }
    } else {
      // Create Mode
      const success = await addProduct(
        productData,
        imageUri || undefined,
        imageUrlField.trim() || undefined
      );

      if (success) {
        alert('Success! Custom formulation added to catalog.');
        clearForm();
        router.push('/shop'); // Redirect to shop to see the result
      }
    }
  };

  // Resolve preview image source
  const getPreviewSource = () => {
    if (imageUrlField.trim()) {
      return { uri: imageUrlField.trim() };
    }
    if (imageUri) {
      return { uri: imageUri };
    }
    return null;
  };

  const previewSource = getPreviewSource();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={[styles.header, { borderColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          {editingProduct ? 'e d i t  f o r m u l a' : 'f o r m u l a t e'}
        </Text>
        <Text style={[styles.headerSubtitle, { color: colors.icon }]}>
          {editingProduct ? 'RECONFIGURE ACTIVE COMPONENT METRICS' : 'DECLARE NEW SCIENTIFIC LAB FORMULATIONS'}
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Form Container */}
        <View style={styles.form}>
          
          {/* Image Upload Box */}
          <Text style={[styles.label, { color: colors.text }]}>Product Image Preview</Text>
          <TouchableOpacity
            onPress={pickImage}
            style={[
              styles.imagePickerBox,
              {
                backgroundColor: colors.secondaryBackground,
                borderColor: colors.border,
              },
            ]}
          >
            {previewSource ? (
              <View style={styles.previewContainer}>
                <Image source={previewSource} style={styles.imagePreview} resizeMode="contain" />
                <View style={[styles.changeImageBadge, { backgroundColor: colors.tint }]}>
                  <Feather name="edit-2" size={12} color={colors.background} />
                </View>
              </View>
            ) : (
              <View style={styles.placeholderContainer}>
                <Feather name="image" size={32} color={colors.icon} />
                <Text style={[styles.placeholderText, { color: colors.icon }]}>
                  Tap to select from photo gallery
                </Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Paste Image URL Field */}
          <Text style={[styles.label, { color: colors.text }]}>Or Paste Image URL</Text>
          <TextInput
            placeholder="https://example.com/product-image.jpg"
            placeholderTextColor={colors.icon}
            value={imageUrlField}
            onChangeText={(text) => {
              setImageUrlField(text);
              if (text.trim()) {
                setImageUri(null); // Clear picked image if they entered a web link
              }
            }}
            autoCapitalize="none"
            autoCorrect={false}
            style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.secondaryBackground }]}
          />

          {/* Name */}
          <Text style={[styles.label, { color: colors.text }]}>Product Name *</Text>
          <TextInput
            placeholder="e.g. Niacinamide 10% + Zinc 1%"
            placeholderTextColor={colors.icon}
            value={name}
            onChangeText={setName}
            style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.secondaryBackground }]}
          />

          {/* Key Ingredient */}
          <Text style={[styles.label, { color: colors.text }]}>Key Active Ingredient *</Text>
          <TextInput
            placeholder="e.g. Niacinamide"
            placeholderTextColor={colors.icon}
            value={keyIngredient}
            onChangeText={setKeyIngredient}
            style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.secondaryBackground }]}
          />

          {/* Price */}
          <Text style={[styles.label, { color: colors.text }]}>Price (INR) *</Text>
          <TextInput
            placeholder="e.g. 599"
            placeholderTextColor={colors.icon}
            value={price}
            onChangeText={setPrice}
            keyboardType="numeric"
            style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.secondaryBackground }]}
          />

          {/* Category */}
          <Text style={[styles.label, { color: colors.text }]}>Category</Text>
          <View style={styles.pillsGrid}>
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  onPress={() => setCategory(cat)}
                  style={[
                    styles.pillBtnGrid,
                    {
                      backgroundColor: active ? colors.tint : colors.secondaryBackground,
                      borderColor: active ? colors.tint : colors.border,
                      width: '31%',
                    },
                  ]}
                >
                  <Text style={[styles.pillText, { color: active ? colors.background : colors.text }]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Concern */}
          <Text style={[styles.label, { color: colors.text }]}>Primary Skin Concern</Text>
          <View style={styles.pillsGrid}>
            {CONCERNS.map((con) => {
              const active = concern === con;
              return (
                <TouchableOpacity
                  key={con}
                  onPress={() => setConcern(con)}
                  style={[
                    styles.pillBtnGrid,
                    {
                      backgroundColor: active ? colors.tint : colors.secondaryBackground,
                      borderColor: active ? colors.tint : colors.border,
                      width: '48%',
                    },
                  ]}
                >
                  <Text style={[styles.pillText, { color: active ? colors.background : colors.text, fontSize: 11 }]}>
                    {con}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* pH Level */}
          <Text style={[styles.label, { color: colors.text }]}>Formulation pH Level</Text>
          <TextInput
            placeholder="e.g. 5.5 - 6.5 (or Water-free)"
            placeholderTextColor={colors.icon}
            value={ph}
            onChangeText={setPh}
            style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.secondaryBackground }]}
          />

          {/* Skin Type */}
          <Text style={[styles.label, { color: colors.text }]}>Skin Type Suitability</Text>
          <TextInput
            placeholder="e.g. Oily / Combination"
            placeholderTextColor={colors.icon}
            value={skinType}
            onChangeText={setSkinType}
            style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.secondaryBackground }]}
          />

          {/* Description */}
          <Text style={[styles.label, { color: colors.text }]}>Scientific Description</Text>
          <TextInput
            placeholder="Describe formulation benefits, testing results, and usage directions..."
            placeholderTextColor={colors.icon}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            style={[
              styles.input,
              styles.textArea,
              {
                color: colors.text,
                borderColor: colors.border,
                backgroundColor: colors.secondaryBackground,
              },
            ]}
          />

          {/* Action Buttons */}
          <View style={editingProduct ? styles.actionRow : null}>
            {editingProduct && (
              <TouchableOpacity
                onPress={handleCancelEdit}
                style={[styles.cancelButton, { borderColor: colors.text }]}
              >
                <Text style={[styles.cancelButtonText, { color: colors.text }]}>Cancel</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              disabled={isLoading}
              onPress={handleSubmit}
              style={[
                styles.submitButton,
                {
                  backgroundColor: colors.tint,
                  flex: editingProduct ? 1 : undefined,
                  marginTop: editingProduct ? 0 : 32,
                },
              ]}
            >
              {isLoading ? (
                <ActivityIndicator color={colors.background} size="small" />
              ) : (
                <>
                  <Feather name={editingProduct ? "save" : "check-circle"} size={18} color={colors.background} />
                  <Text style={[styles.submitButtonText, { color: colors.background }]}>
                    {editingProduct ? 'Save Changes' : 'Publish Active Formulation'}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>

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
  scrollContent: {
    paddingBottom: 40,
  },
  form: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 12 : 10,
    fontSize: 14,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  imagePickerBox: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 12,
    height: 160,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    marginBottom: 4,
  },
  placeholderContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  placeholderText: {
    fontSize: 12,
    marginTop: 8,
    fontWeight: '500',
  },
  previewContainer: {
    width: '100%',
    height: '100%',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePreview: {
    width: '100%',
    height: '100%',
  },
  changeImageBadge: {
    position: 'absolute',
    bottom: 10,
    right: 10,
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
  pillBtnGrid: {
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  pillsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  submitButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 8,
    gap: 8,
  },
  submitButtonText: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 32,
    gap: 12,
  },
  cancelButton: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
