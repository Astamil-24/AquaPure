import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert
} from 'react-native';

import {
  collection,
  addDoc,
  doc,
  getDoc,
  serverTimestamp
} from 'firebase/firestore';

import { auth, db } from '../../firebase';
import { getProducts } from '../services/productService';

function WholesaleOrderScreen() {
  const [products, setProducts] = useState([]);
  const [quantities, setQuantities] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const result = await getProducts();
      setProducts(result);
    } catch (error) {
      Alert.alert('Error', 'Unable to load products.');
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = (id, value) => {
    const quantity = value.replace(/[^0-9]/g, '');

    setQuantities(previous => ({
      ...previous,
      [id]: quantity
    }));
  };

  const selectedItems = products
    .filter(product => Number(quantities[product.id]) > 0)
    .map(product => ({
      productId: product.id,
      name: product.name,
      category: product.category,
      price: Number(product.price),
      quantity: Number(quantities[product.id]),
      subtotal: Number(product.price) * Number(quantities[product.id])
    }));

  const totalItems = selectedItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const totalAmount = selectedItems.reduce(
    (total, item) => total + item.subtotal,
    0
  );

  const placeWholesaleOrder = async () => {
    if (selectedItems.length === 0) {
      Alert.alert('Notice', 'Please select at least one product.');
      return;
    }

    const currentUser = auth.currentUser;

    if (!currentUser) {
      Alert.alert('Error', 'Please log in again.');
      return;
    }

    try {
      setSubmitting(true);

      const userRef = doc(db, 'users', currentUser.uid);
      const userSnapshot = await getDoc(userRef);

      if (!userSnapshot.exists()) {
        Alert.alert('Error', 'Dealer profile not found.');
        return;
      }

      const dealer = userSnapshot.data();

      if (dealer.role !== 'dealer') {
        Alert.alert('Access Denied', 'This account is not registered as a dealer.');
        return;
      }

      await addDoc(collection(db, 'orders'), {
        userId: currentUser.uid,
        customerName: dealer.name || 'Dealer',
        customerEmail: currentUser.email,
        items: selectedItems,
        totalItems,
        totalAmount,
        orderType: 'wholesale',
        status: 'Pending',
        createdAt: serverTimestamp()
      });

      setQuantities({});

      Alert.alert(
        'Order Submitted',
        'Your wholesale order has been saved successfully.'
      );

    } catch (error) {
      console.log('Wholesale order error:', error);
      Alert.alert('Error', error.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#087EAC" />
        <Text>Loading products...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Wholesale Orders</Text>

      <Text style={styles.subtitle}>
        Select products and enter bulk quantities.
      </Text>

      <View style={styles.summary}>
        <Text style={styles.summaryText}>
          Total Items: {totalItems}
        </Text>

        <Text style={styles.amount}>
          Estimated Total: ₹{totalAmount.toLocaleString('en-IN')}
        </Text>
      </View>

      {products.map(product => (
        <View key={product.id} style={styles.card}>
          <View style={styles.productInfo}>
            <Text style={styles.productName}>{product.name}</Text>

            <Text style={styles.category}>{product.category}</Text>

            <Text style={styles.price}>
              ₹{Number(product.price).toLocaleString('en-IN')} / unit
            </Text>
          </View>

          <View style={styles.quantityContainer}>
            <Text style={styles.quantityLabel}>Quantity</Text>

            <TextInput
              style={styles.input}
              keyboardType="number-pad"
              placeholder="0"
              value={quantities[product.id] || ''}
              onChangeText={value => updateQuantity(product.id, value)}
            />
          </View>
        </View>
      ))}

      <TouchableOpacity
        style={styles.button}
        onPress={placeWholesaleOrder}
        disabled={submitting}
      >
        {submitting ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>Place Wholesale Order</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F9FC',
    padding: 18
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },

  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#123B50',
    marginTop: 15
  },

  subtitle: {
    color: '#71818A',
    marginTop: 6,
    marginBottom: 20
  },

  summary: {
    backgroundColor: '#087EAC',
    padding: 18,
    borderRadius: 14,
    marginBottom: 20
  },

  summaryText: {
    color: '#FFFFFF',
    fontSize: 15
  },

  amount: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
    marginTop: 8
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 13,
    padding: 15,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center'
  },

  productInfo: {
    flex: 1
  },

  productName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#123B50'
  },

  category: {
    color: '#71818A',
    fontSize: 12,
    marginTop: 4
  },

  price: {
    color: '#087EAC',
    fontWeight: 'bold',
    marginTop: 7
  },

  quantityContainer: {
    alignItems: 'center'
  },

  quantityLabel: {
    fontSize: 12,
    color: '#71818A',
    marginBottom: 5
  },

  input: {
    width: 75,
    height: 42,
    borderWidth: 1,
    borderColor: '#B8D3DF',
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 16,
    backgroundColor: '#FFFFFF'
  },

  button: {
    backgroundColor: '#087EAC',
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 35
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16
  }
});

export default WholesaleOrderScreen;