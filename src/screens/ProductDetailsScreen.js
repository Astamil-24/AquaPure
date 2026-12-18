import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

export default function ProductDetailsScreen({ route, navigation, addToCart }) {
  const { product } = route.params;

  const handleAddToCart = () => {
    addToCart(product);

    navigation.navigate('MainTabs', {
      screen: 'Cart'
    });
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.imageContainer}>
        <Ionicons
          name={product.icon || 'water'}
          size={110}
          color="#087EAD"
        />
      </View>

      <View style={styles.content}>
        <Text style={styles.category}>
          {product.category}
        </Text>

        <Text style={styles.name}>
          {product.name}
        </Text>

        <Text style={styles.price}>
          ₹{product.price.toLocaleString('en-IN')}
        </Text>

        <Text style={styles.stock}>
          ● {product.availability}
        </Text>

        <View style={styles.divider} />

        <Text style={styles.heading}>
          Product Description
        </Text>

        <Text style={styles.description}>
          {product.description}
        </Text>

        <Text style={styles.heading}>
          Purification Technology
        </Text>

        <Text style={styles.technology}>
          {product.technology}
        </Text>

        <Text style={styles.heading}>
          Key Features
        </Text>

        {product.features.map((feature, index) => (
          <View key={index} style={styles.feature}>
            <Ionicons
              name="checkmark-circle"
              size={20}
              color="#087EAD"
            />

            <Text style={styles.featureText}>
              {feature}
            </Text>
          </View>
        ))}

        <View style={styles.ratingContainer}>
          <Ionicons name="star" size={20} color="#F59E0B" />

          <Text style={styles.rating}>
            {product.rating} / 5
          </Text>
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={handleAddToCart}
        >
          <Ionicons name="cart" size={21} color="#FFFFFF" />

          <Text style={styles.buttonText}>
            Add to Cart
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F9FC'
  },

  imageContainer: {
    height: 260,
    backgroundColor: '#E0F2FE',
    justifyContent: 'center',
    alignItems: 'center'
  },

  content: {
    padding: 20
  },

  category: {
    color: '#087EAD',
    fontSize: 14,
    fontWeight: '600'
  },

  name: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#123047',
    marginTop: 8
  },

  price: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#087EAD',
    marginTop: 12
  },

  stock: {
    color: '#16A34A',
    marginTop: 10,
    fontWeight: '600'
  },

  divider: {
    height: 1,
    backgroundColor: '#DCE7EF',
    marginVertical: 22
  },

  heading: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#123047',
    marginTop: 20,
    marginBottom: 10
  },

  description: {
    color: '#64748B',
    fontSize: 15,
    lineHeight: 23
  },

  technology: {
    color: '#334155',
    fontSize: 15
  },

  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12
  },

  featureText: {
    marginLeft: 10,
    color: '#475569',
    fontSize: 14
  },

  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 25
  },

  rating: {
    marginLeft: 8,
    fontWeight: 'bold',
    color: '#334155'
  },

  button: {
    backgroundColor: '#087EAD',
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 25,
    marginBottom: 30
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10
  }
});