import React, { useState, useEffect } from 'react';

import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ActivityIndicator
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import ProductCard from '../components/ProductCard';
import styles from '../styles/HomeStyles';
import { getProducts } from '../services/productService';

function HomeScreen({ navigation, addToCart }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError('');

      const productList = await getProducts();

      setProducts(productList);
    } catch (error) {
      console.log('Home products error:', error);
      setError('Unable to load products. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === 'All' || product.category === category;

    return matchesSearch && matchesCategory;
  });

  const openProductDetails = product => {
    navigation.navigate('ProductDetails', { product });
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>AquaPure</Text>
          <Text style={styles.location}>
            Pure Water. Healthy Life.
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => navigation.navigate('Profile')}
        >
          <Ionicons
            name="person-circle-outline"
            size={35}
            color="#087EAD"
          />
        </TouchableOpacity>
      </View>

      <Text style={styles.welcome}>
        Welcome to AquaPure!
      </Text>

      <Text style={styles.subtitle}>
        Find the right purifier for your home.
      </Text>

      <View style={styles.searchBox}>
        <Ionicons name="search" size={20} color="#64748B" />

        <TextInput
          placeholder="Search water purifiers..."
          value={search}
          onChangeText={setSearch}
          style={styles.searchInput}
        />
      </View>

      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>
          Pure Water, Better Living
        </Text>

        <Text style={styles.bannerText}>
          Explore our water purification solutions.
        </Text>
      </View>

      <Text style={styles.sectionTitle}>
        Categories
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
      >
        {[
          'All',
          'RO Purifier',
          'UV Purifier',
          'Copper Purifier'
        ].map(item => (
          <TouchableOpacity
            key={item}
            style={[
              styles.category,
              category === item && styles.activeCategory
            ]}
            onPress={() => setCategory(item)}
          >
            <Text
              style={[
                styles.categoryText,
                category === item && styles.activeCategoryText
              ]}
            >
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: 20,
          marginBottom: 12
        }}
      >
        <Text style={styles.sectionTitle}>
          All Products
        </Text>

        <Text style={{ color: '#087EAD', fontWeight: 'bold' }}>
          {filteredProducts.length} Products
        </Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#087EAD" />

          <Text style={styles.subtitle}>
            Loading products...
          </Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>{error}</Text>

          <TouchableOpacity onPress={loadProducts}>
            <Text style={{ color: '#087EAD', marginTop: 15 }}>
              Try Again
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <View style={styles.productGrid}>
            {filteredProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                addToCart={addToCart}
                onPress={() => openProductDetails(product)}
              />
            ))}
          </View>

          {filteredProducts.length === 0 && (
            <Text style={styles.emptyText}>
              No products found.
            </Text>
          )}
        </>
      )}
    </ScrollView>
  );
}

export default HomeScreen;