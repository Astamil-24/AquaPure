import React from 'react';
import {
  View,
  Text,
  TouchableOpacity
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

function ProductCard({ product, addToCart, onPress }) {
  return (
    <View
      style={{
        backgroundColor: '#FFFFFF',
        width: '48%',
        borderRadius: 15,
        padding: 12,
        marginBottom: 15,
        elevation: 3
      }}
    >
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onPress}
      >
        <View
          style={{
            backgroundColor: '#E8F6FC',
            height: 120,
            borderRadius: 12,
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: 10
          }}
        >
          <Ionicons
            name={product.icon}
            size={55}
            color="#087EAD"
          />
        </View>

        <Text
          style={{
            fontSize: 14,
            fontWeight: 'bold',
            color: '#1E293B'
          }}
        >
          {product.name}
        </Text>

        <Text
          style={{
            fontSize: 12,
            color: '#64748B',
            marginTop: 4
          }}
        >
          {product.category}
        </Text>

        <Text
          style={{
            fontSize: 16,
            fontWeight: 'bold',
            color: '#087EAD',
            marginTop: 8,
            marginBottom: 10
          }}
        >
          ₹{product.price.toLocaleString('en-IN')}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={{
          backgroundColor: '#087EAD',
          padding: 10,
          borderRadius: 8,
          alignItems: 'center'
        }}
        onPress={() => addToCart(product)}
      >
        <Text
          style={{
            color: '#FFFFFF',
            fontWeight: 'bold'
          }}
        >
          Add to Cart
        </Text>
      </TouchableOpacity>
    </View>
  );
}

export default ProductCard;