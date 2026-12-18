import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator
} from 'react-native';

import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  addDoc
} from 'firebase/firestore';

import { db } from '../../firebase';

export default function ManageProductsScreen() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('RO Purifier');
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'products'),
      snapshot => {
        const productList = snapshot.docs.map(item => ({
          id: item.id,
          ...item.data()
        }));

        productList.sort((a, b) => Number(a.id) - Number(b.id));

        setProducts(productList);
        setLoading(false);
      },
      error => {
        Alert.alert('Error', error.message);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const resetForm = () => {
    setName('');
    setPrice('');
    setCategory('RO Purifier');
    setEditingId(null);
  };

  const saveProduct = async () => {
    if (!name.trim() || !price.trim()) {
      Alert.alert('Validation', 'Enter product name and price.');
      return;
    }

    const numericPrice = Number(price);

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      Alert.alert('Validation', 'Enter a valid product price.');
      return;
    }

    try {
      if (editingId) {
        await updateDoc(doc(db, 'products', editingId), {
          name: name.trim(),
          price: numericPrice,
          category
        });

        Alert.alert('Success', 'Product updated successfully.');
      } else {
        await addDoc(collection(db, 'products'), {
          name: name.trim(),
          price: numericPrice,
          category,
          icon: category === 'UV Purifier'
            ? 'sunny'
            : category === 'Copper Purifier'
              ? 'leaf'
              : 'water',
          description: `${name.trim()} is a household water purifier.`,
          technology: category,
          features: [
            'Designed for household use',
            'Modern design',
            'Easy operation'
          ],
          availability: 'In Stock',
          rating: 4.5,
          createdAt: new Date()
        });

        Alert.alert('Success', 'Product added successfully.');
      }

      resetForm();
    } catch (error) {
      Alert.alert('Save Failed', error.message);
    }
  };

  const editProduct = product => {
    setEditingId(product.id);
    setName(product.name);
    setPrice(String(product.price));
    setCategory(product.category);
  };

  const removeProduct = product => {
    Alert.alert(
      'Delete Product',
      `Are you sure you want to delete ${product.name}?`,
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDoc(doc(db, 'products', product.id));
              Alert.alert('Deleted', 'Product removed successfully.');

              if (editingId === product.id) {
                resetForm();
              }
            } catch (error) {
              Alert.alert('Delete Failed', error.message);
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#087EAD" />
        <Text>Loading products...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Manage Products</Text>

      <View style={styles.form}>
        <Text style={styles.heading}>
          {editingId ? 'Edit Product' : 'Add New Product'}
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Product Name"
          value={name}
          onChangeText={setName}
        />

        <TextInput
          style={styles.input}
          placeholder="Product Price"
          keyboardType="numeric"
          value={price}
          onChangeText={setPrice}
        />

        <Text style={styles.label}>Category</Text>

        {['RO Purifier', 'UV Purifier', 'Copper Purifier'].map(item => (
          <TouchableOpacity
            key={item}
            style={[
              styles.categoryButton,
              category === item && styles.selectedCategory
            ]}
            onPress={() => setCategory(item)}
          >
            <Text
              style={[
                styles.categoryText,
                category === item && styles.selectedCategoryText
              ]}
            >
              {item}
            </Text>
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          style={styles.saveButton}
          onPress={saveProduct}
        >
          <Text style={styles.saveText}>
            {editingId ? 'Update Product' : 'Add Product'}
          </Text>
        </TouchableOpacity>

        {editingId && (
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={resetForm}
          >
            <Text style={styles.cancelText}>Cancel Editing</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.heading}>
        Products ({products.length})
      </Text>

      {products.map(product => (
        <View style={styles.productCard} key={product.id}>
          <View style={{ flex: 1 }}>
            <Text style={styles.productName}>{product.name}</Text>

            <Text style={styles.productCategory}>
              {product.category}
            </Text>

            <Text style={styles.productPrice}>
              ₹{Number(product.price).toLocaleString('en-IN')}
            </Text>
          </View>

          <View>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => editProduct(product)}
            >
              <Text style={styles.actionText}>Edit</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => removeProduct(product)}
            >
              <Text style={styles.actionText}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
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
    color: '#123047',
    marginBottom: 20
  },

  form: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 14,
    marginBottom: 25
  },

  heading: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#123047',
    marginBottom: 15
  },

  input: {
    backgroundColor: '#F1F5F9',
    padding: 14,
    borderRadius: 10,
    marginBottom: 12
  },

  label: {
    fontWeight: 'bold',
    marginVertical: 10,
    color: '#334155'
  },

  categoryButton: {
    padding: 12,
    borderRadius: 9,
    backgroundColor: '#F1F5F9',
    marginBottom: 8
  },

  selectedCategory: {
    backgroundColor: '#087EAD'
  },

  categoryText: {
    color: '#334155'
  },

  selectedCategoryText: {
    color: '#FFFFFF',
    fontWeight: 'bold'
  },

  saveButton: {
    backgroundColor: '#087EAD',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10
  },

  saveText: {
    color: '#FFFFFF',
    fontWeight: 'bold'
  },

  cancelButton: {
    padding: 12,
    alignItems: 'center'
  },

  cancelText: {
    color: '#64748B'
  },

  productCard: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center'
  },

  productName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#123047'
  },

  productCategory: {
    color: '#64748B',
    marginTop: 5
  },

  productPrice: {
    color: '#087EAD',
    fontWeight: 'bold',
    marginTop: 6
  },

  editButton: {
    backgroundColor: '#087EAD',
    padding: 9,
    borderRadius: 7,
    marginBottom: 8,
    minWidth: 70,
    alignItems: 'center'
  },

  deleteButton: {
    backgroundColor: '#DC2626',
    padding: 9,
    borderRadius: 7,
    minWidth: 70,
    alignItems: 'center'
  },

  actionText: {
    color: '#FFFFFF',
    fontWeight: 'bold'
  }
});