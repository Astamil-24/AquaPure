import React, { useState, useEffect } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator
} from 'react-native';

import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useFonts } from 'expo-font';

import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from 'firebase/auth';

import {
  collection,
  addDoc,
  serverTimestamp,
  doc,
  setDoc,
  onSnapshot,
  query,
  where,
  getDoc,
  updateDoc
} from 'firebase/firestore';

import { auth, db } from './firebase';

import HomeScreen from './src/screens/HomeScreen';
import ProductDetailsScreen from './src/screens/ProductDetailsScreen';
import ManageProductsScreen from './src/screens/ManageProductsScreen';
import DealerScreen from './src/screens/DealerScreen';
import WholesaleOrderScreen from './src/screens/WholesaleOrderScreen';
import DealerOrdersScreen from './src/screens/DealerOrdersScreen';
import ServiceBookingScreen from './src/screens/ServiceBookingScreen';

import { uploadProducts } from './src/services/productService';
import { registerForPushNotifications } from './src/services/notificationService';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function AuthScreen() {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuth = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing Details', 'Enter your email and password.');
      return;
    }

    if (isRegister && !name.trim()) {
      Alert.alert('Missing Name', 'Enter your full name.');
      return;
    }

    if (password.length < 6) {
      Alert.alert(
        'Invalid Password',
        'Password must contain at least 6 characters.'
      );
      return;
    }

    try {
      setLoading(true);

      if (isRegister) {
        const result = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );

        await setDoc(doc(db, 'users', result.user.uid), {
          name: name.trim(),
          email: email.trim(),
          role: 'customer',
          createdAt: serverTimestamp()
        });

        Alert.alert('Success', 'Your account has been created.');
      } else {
        await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
      }
    } catch (error) {
      Alert.alert('Authentication Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.authContainer}>
      <Ionicons name="water" size={65} color="#087EAD" />

      <Text style={styles.brand}>AquaPure</Text>

      <Text style={styles.authSubtitle}>
        Pure Water. Healthy Life.
      </Text>

      <Text style={styles.authTitle}>
        {isRegister ? 'Create Account' : 'Welcome Back'}
      </Text>

      {isRegister && (
        <TextInput
          style={styles.input}
          placeholder="Full Name"
          value={name}
          onChangeText={setName}
        />
      )}

      <TextInput
        style={styles.input}
        placeholder="Email Address"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity
        style={styles.primaryButton}
        onPress={handleAuth}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>
            {isRegister ? 'Register' : 'Login'}
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setIsRegister(!isRegister)}>
        <Text style={styles.switchText}>
          {isRegister
            ? 'Already have an account? Login'
            : "Don't have an account? Register"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

function CartScreen({
  cart,
  updateQuantity,
  removeFromCart,
  navigation
}) {
  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.sectionTitle}>My Cart</Text>

      {cart.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="cart-outline" size={70} color="#087EAD" />
          <Text style={styles.pageTitle}>Your cart is empty</Text>
          <Text style={styles.subtitle}>
            Add products to get started.
          </Text>
        </View>
      ) : (
        <>
          {cart.map(item => (
            <View style={styles.cartCard} key={item.id}>
              <View style={styles.cartInfo}>
                <Text style={styles.productName}>
                  {item.name}
                </Text>

                <Text style={styles.productCategory}>
                  {item.category}
                </Text>

                <Text style={styles.price}>
                  ₹{item.price.toLocaleString('en-IN')}
                </Text>
              </View>

              <View style={styles.quantityControls}>
                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={() => updateQuantity(item.id, -1)}
                >
                  <Text style={styles.quantityText}>−</Text>
                </TouchableOpacity>

                <Text style={styles.quantity}>
                  {item.quantity}
                </Text>

                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={() => updateQuantity(item.id, 1)}
                >
                  <Text style={styles.quantityText}>+</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                onPress={() => removeFromCart(item.id)}
              >
                <Ionicons
                  name="trash-outline"
                  size={22}
                  color="#DC3545"
                />
              </TouchableOpacity>
            </View>
          ))}

          <View style={styles.totalCard}>
            <Text style={styles.totalLabel}>Total Amount</Text>

            <Text style={styles.totalPrice}>
              ₹{total.toLocaleString('en-IN')}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.checkoutButton}
            onPress={() => navigation.navigate('Checkout')}
          >
            <Text style={styles.buttonText}>
              Proceed to Checkout
            </Text>
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
}

function CheckoutScreen({ cart, clearCart, navigation }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [loading, setLoading] = useState(false);

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const placeOrder = async () => {
    if (
      !name.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !city.trim() ||
      !pincode.trim()
    ) {
      Alert.alert('Missing Details', 'Please fill in all delivery details.');
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      Alert.alert('Invalid Phone', 'Enter a valid 10-digit mobile number.');
      return;
    }

    if (!/^\d{6}$/.test(pincode.trim())) {
      Alert.alert('Invalid Pincode', 'Enter a valid 6-digit pincode.');
      return;
    }

    if (cart.length === 0) {
      Alert.alert('Empty Cart', 'Please add products before checkout.');
      return;
    }

    const user = auth.currentUser;

    if (!user) {
      Alert.alert('Login Required', 'Please sign in again.');
      return;
    }

    try {
      setLoading(true);

      const orderData = {
        userId: user.uid,
        customerEmail: user.email,
        customerName: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim(),
        pincode: pincode.trim(),

        items: cart.map(item => ({
          productId: item.id,
          name: item.name,
          category: item.category,
          price: item.price,
          quantity: item.quantity
        })),

        totalAmount: total,
        paymentMethod: paymentMethod,
        paymentStatus: 'Pending',
        status: 'Pending',
        createdAt: serverTimestamp()
      };

      const orderRef = await addDoc(
        collection(db, 'orders'),
        orderData
      );

      clearCart();

      Alert.alert(
        'Order Placed!',
        `Your order has been placed successfully.\nPayment: ${paymentMethod}\nOrder ID: ${orderRef.id}`,
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate('Orders')
          }
        ]
      );
    } catch (error) {
      Alert.alert('Order Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.sectionTitle}>Checkout</Text>

      <Text style={styles.formTitle}>Delivery Information</Text>

      <TextInput
        style={styles.input}
        placeholder="Full Name"
        value={name}
        onChangeText={setName}
      />

      <TextInput
        style={styles.input}
        placeholder="10-digit Phone Number"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        maxLength={10}
      />

      <TextInput
        style={[styles.input, styles.addressInput]}
        placeholder="Full Delivery Address"
        value={address}
        onChangeText={setAddress}
        multiline
      />

      <TextInput
        style={styles.input}
        placeholder="City"
        value={city}
        onChangeText={setCity}
      />

      <TextInput
        style={styles.input}
        placeholder="6-digit Pincode"
        value={pincode}
        onChangeText={setPincode}
        keyboardType="number-pad"
        maxLength={6}
      />

      <Text style={styles.formTitle}>Order Summary</Text>

      {cart.map(item => (
        <View style={styles.summaryRow} key={item.id}>
          <Text style={styles.summaryName}>
            {item.name} × {item.quantity}
          </Text>

          <Text style={styles.summaryPrice}>
            ₹{(item.price * item.quantity).toLocaleString('en-IN')}
          </Text>
        </View>
      ))}

      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>Total Amount</Text>
        <Text style={styles.totalPrice}>
          ₹{total.toLocaleString('en-IN')}
        </Text>
      </View>

      <Text style={styles.formTitle}>Payment Method</Text>

      <TouchableOpacity
        style={styles.summaryRow}
        onPress={() => setPaymentMethod('Cash on Delivery')}
      >
        <Text style={styles.summaryName}>
          Cash on Delivery
        </Text>

        <Text style={styles.summaryPrice}>
          {paymentMethod === 'Cash on Delivery' ? '✓ Selected' : 'Select'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.checkoutButton,
          loading && styles.disabledButton
        ]}
        onPress={placeOrder}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>Place Order</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

function OrdersScreen() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = auth.currentUser;

    if (!user) {
      setOrders([]);
      setLoading(false);
      return;
    }

    const ordersQuery = query(
      collection(db, 'orders'),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(
      ordersQuery,
      snapshot => {
        const orderList = snapshot.docs.map(document => ({
          id: document.id,
          ...document.data()
        }));

        orderList.sort((a, b) => {
          const dateA = a.createdAt?.toMillis?.() || 0;
          const dateB = b.createdAt?.toMillis?.() || 0;

          return dateB - dateA;
        });

        setOrders(orderList);
        setLoading(false);
      },
      error => {
        Alert.alert('Orders Error', error.message);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#087EAD" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.sectionTitle}>My Orders</Text>

      {orders.length === 0 ? (
        <View style={styles.center}>
          <Ionicons
            name="receipt-outline"
            size={70}
            color="#087EAD"
          />

          <Text style={styles.pageTitle}>No Orders Yet</Text>

          <Text style={styles.subtitle}>
            Your orders will appear here.
          </Text>
        </View>
      ) : (
        orders.map(order => (
          <View style={styles.orderCard} key={order.id}>
            <Text style={styles.productName}>
              Order #{order.id.slice(0, 8)}
            </Text>

            <Text style={styles.productCategory}>
              {order.items?.length || 0} product(s)
            </Text>

            {order.items?.map((item, index) => (
              <View
                style={styles.summaryRow}
                key={`${order.id}-${index}`}
              >
                <Text style={styles.summaryName}>
                  {item.name} × {item.quantity}
                </Text>

                <Text style={styles.summaryPrice}>
                  ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                </Text>
              </View>
            ))}

            <View style={styles.totalCard}>
              <Text style={styles.totalLabel}>Order Total</Text>

              <Text style={styles.totalPrice}>
                ₹{(order.totalAmount || 0).toLocaleString('en-IN')}
              </Text>
            </View>

            <View style={{
              backgroundColor: '#F0F7FA',
              padding: 12,
              borderRadius: 10,
              marginTop: 12
            }}>
              <Text style={styles.adminLabel}>Payment Information</Text>

              <Text style={styles.adminValue}>
                Method: {order.paymentMethod || 'Not specified'}
              </Text>

              <Text style={styles.adminValue}>
                Payment Status: {order.paymentStatus || 'Pending'}
              </Text>
            </View>

            <Text style={styles.adminLabel}>Delivery Status</Text>

            <Text style={styles.orderStatus}>
              {order.status || 'Pending'}
            </Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

function AdminScreen({ navigation }) {
  const [orders, setOrders] = useState([]);
  const [serviceBookings, setServiceBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [serviceLoading, setServiceLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [serviceUpdatingId, setServiceUpdatingId] = useState(null);
  const [uploadingProducts, setUploadingProducts] = useState(false);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'orders'),
      snapshot => {
        const orderList = snapshot.docs.map(document => ({
          id: document.id,
          ...document.data()
        }));

        orderList.sort((a, b) => {
          const dateA = a.createdAt?.toMillis?.() || 0;
          const dateB = b.createdAt?.toMillis?.() || 0;
          return dateB - dateA;
        });

        setOrders(orderList);
        setLoading(false);
      },
      error => {
        Alert.alert('Admin Orders Error', error.message);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'serviceBookings'),
      snapshot => {
        const bookingList = snapshot.docs.map(document => ({
          id: document.id,
          ...document.data()
        }));

        bookingList.sort((a, b) => {
          const dateA = a.createdAt?.toMillis?.() || 0;
          const dateB = b.createdAt?.toMillis?.() || 0;
          return dateB - dateA;
        });

        setServiceBookings(bookingList);
        setServiceLoading(false);
      },
      error => {
        Alert.alert('Service Bookings Error', error.message);
        setServiceLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const handleUploadProducts = async () => {
    Alert.alert(
      'Upload Products',
      'Upload all 50 products to Firestore?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Upload',
          onPress: async () => {
            try {
              setUploadingProducts(true);
              const result = await uploadProducts();

              Alert.alert(
                result.success ? 'Success' : 'Notice',
                result.message
              );
            } catch (error) {
              Alert.alert('Upload Failed', error.message);
            } finally {
              setUploadingProducts(false);
            }
          }
        }
      ]
    );
  };

  const changeStatus = async (orderId, status) => {
    try {
      setUpdatingId(orderId);

      await updateDoc(doc(db, 'orders', orderId), {
        status
      });

      Alert.alert('Updated', `Order status changed to ${status}.`);
    } catch (error) {
      Alert.alert('Update Failed', error.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const changeServiceStatus = async (bookingId, status) => {
    try {
      setServiceUpdatingId(bookingId);

      await updateDoc(doc(db, 'serviceBookings', bookingId), {
        status
      });

      Alert.alert(
        'Updated',
        `Service booking status changed to ${status}.`
      );
    } catch (error) {
      Alert.alert('Update Failed', error.message);
    } finally {
      setServiceUpdatingId(null);
    }
  };

  const wholesaleOrders = orders.filter(
    order => order.orderType === 'wholesale'
  );

  const customerOrders = orders.filter(
    order => order.orderType !== 'wholesale'
  );

  const renderOrder = order => (
    <View style={styles.orderCard} key={order.id}>
      <View style={{
        backgroundColor: order.orderType === 'wholesale' ? '#E4F3E8' : '#E1F3FA',
        padding: 9,
        borderRadius: 8,
        alignSelf: 'flex-start',
        marginBottom: 12
      }}>
        <Text style={{
          color: order.orderType === 'wholesale' ? '#217A3B' : '#087EAC',
          fontWeight: 'bold'
        }}>
          {order.orderType === 'wholesale'
            ? 'DEALER WHOLESALE ORDER'
            : 'CUSTOMER ORDER'}
        </Text>
      </View>

      <Text style={styles.productName}>
        Order #{order.id.slice(0, 8)}
      </Text>

      <Text style={styles.adminLabel}>Customer / Dealer</Text>

      <Text style={styles.adminValue}>
        {order.customerName || 'Not provided'}
      </Text>

      <Text style={styles.adminValue}>
        {order.customerEmail || 'No email'}
      </Text>

      <Text style={styles.adminValue}>
        Phone: {order.phone || 'Not provided'}
      </Text>

      <Text style={styles.adminLabel}>Delivery Address</Text>

      <Text style={styles.adminValue}>
        {[order.address, order.city, order.pincode]
          .filter(Boolean)
          .join(', ') || 'Not provided'}
      </Text>

      <Text style={styles.adminLabel}>Products</Text>

      {order.items?.map((item, index) => (
        <Text
          style={styles.orderItem}
          key={`${order.id}-${index}`}
        >
          {item.name} × {item.quantity} — ₹
          {(item.price * item.quantity).toLocaleString('en-IN')}
        </Text>
      ))}

      <Text style={styles.adminLabel}>
        Total Quantity: {order.totalItems ||
          order.items?.reduce((sum, item) => sum + item.quantity, 0)}
      </Text>

      <Text style={styles.totalPrice}>
        Total: ₹
        {(order.totalAmount || 0).toLocaleString('en-IN')}
      </Text>

      <View style={{
        backgroundColor: '#F0F7FA',
        padding: 12,
        borderRadius: 10,
        marginTop: 12,
        marginBottom: 12
      }}>
        <Text style={styles.adminLabel}>Payment Details</Text>

        <Text style={styles.adminValue}>
          Payment Method: {order.paymentMethod || 'Not specified'}
        </Text>

        <Text style={styles.adminValue}>
          Payment Status: {order.paymentStatus || 'Pending'}
        </Text>
      </View>

      <Text style={styles.orderStatus}>
        Current Status: {order.status || 'Pending'}
      </Text>

      <Text style={styles.adminLabel}>Update Status</Text>

      <View style={styles.statusButtons}>
        {['Pending', 'Confirmed', 'Shipped', 'Delivered'].map(status => (
          <TouchableOpacity
            key={status}
            style={[
              styles.statusButton,
              order.status === status && styles.activeStatusButton
            ]}
            disabled={
              updatingId === order.id ||
              order.status === status
            }
            onPress={() => changeStatus(order.id, status)}
          >
            <Text
              style={[
                styles.statusButtonText,
                order.status === status && styles.activeStatusButtonText
              ]}
            >
              {updatingId === order.id ? 'Updating...' : status}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderServiceBooking = booking => (
    <View key={booking.id} style={styles.orderCard}>
      <Text style={styles.productName}>
        Service #{booking.id.slice(0, 8)}
      </Text>

      <Text style={styles.adminLabel}>Customer Email</Text>

      <Text style={styles.adminValue}>
        {booking.customerEmail || 'Not provided'}
      </Text>

      <Text style={styles.adminLabel}>Phone Number</Text>

      <Text style={styles.adminValue}>
        {booking.phone || 'Not provided'}
      </Text>

      <Text style={styles.adminLabel}>Product</Text>

      <Text style={styles.adminValue}>
        {booking.productName}
      </Text>

      <Text style={styles.adminLabel}>Address</Text>

      <Text style={styles.adminValue}>
        {[booking.address, booking.city].filter(Boolean).join(', ')}
      </Text>

      <Text style={styles.adminLabel}>Reported Issue</Text>

      <Text style={styles.adminValue}>
        {booking.issue}
      </Text>

      <Text style={styles.orderStatus}>
        Current Status: {booking.status || 'Pending'}
      </Text>

      <Text style={styles.adminLabel}>Update Service Status</Text>

      <View style={styles.statusButtons}>
        {['Pending', 'Confirmed', 'Completed'].map(status => (
          <TouchableOpacity
            key={status}
            style={[
              styles.statusButton,
              booking.status === status && styles.activeStatusButton
            ]}
            disabled={
              serviceUpdatingId === booking.id ||
              booking.status === status
            }
            onPress={() => changeServiceStatus(booking.id, status)}
          >
            <Text
              style={[
                styles.statusButtonText,
                booking.status === status && styles.activeStatusButtonText
              ]}
            >
              {serviceUpdatingId === booking.id ? 'Updating...' : status}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#087EAD" />
        <Text style={styles.subtitle}>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.sectionTitle}>Admin Dashboard</Text>

      <TouchableOpacity
        style={styles.manageProductsButton}
        onPress={() => navigation.navigate('ManageProducts')}
      >
        <Ionicons name="cube-outline" size={20} color="#FFFFFF" />
        <Text style={styles.buttonText}>Manage Products</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={handleUploadProducts}
        disabled={uploadingProducts}
        style={styles.uploadProductsButton}
      >
        <Text style={styles.buttonText}>
          {uploadingProducts ? 'Uploading Products...' : 'Upload 50 Products'}
        </Text>
      </TouchableOpacity>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryText}>
          Total Orders: {orders.length}
        </Text>

        <Text style={styles.summaryText}>
          Customer Orders: {customerOrders.length}
        </Text>

        <Text style={styles.summaryText}>
          Wholesale Orders: {wholesaleOrders.length}
        </Text>

        <Text style={styles.summaryText}>
          Service Requests: {serviceBookings.length}
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Service Desk</Text>

      {serviceLoading ? (
        <ActivityIndicator size="large" color="#087EAD" />
      ) : serviceBookings.length === 0 ? (
        <Text style={styles.subtitle}>No service requests yet.</Text>
      ) : (
        serviceBookings.map(renderServiceBooking)
      )}

      <Text style={styles.sectionTitle}>Dealer Wholesale Orders</Text>

      {wholesaleOrders.length === 0 ? (
        <Text style={styles.subtitle}>No wholesale orders yet.</Text>
      ) : (
        wholesaleOrders.map(renderOrder)
      )}

      <Text style={styles.sectionTitle}>Customer Orders</Text>

      {customerOrders.length === 0 ? (
        <Text style={styles.subtitle}>No customer orders yet.</Text>
      ) : (
        customerOrders.map(renderOrder)
      )}
    </ScrollView>
  );
}

function ProfileScreen() {
  const user = auth.currentUser;
  const [loading, setLoading] = useState(false);

  const logout = async () => {
    try {
      setLoading(true);
      await signOut(auth);
    } catch (error) {
      Alert.alert('Logout Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.center}>
      <Ionicons
        name="person-circle-outline"
        size={85}
        color="#087EAD"
      />

      <Text style={styles.pageTitle}>My Profile</Text>

      <Text style={styles.profileEmail}>
        {user?.email}
      </Text>

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={logout}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.logoutText}>Logout</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

function MainTabs({
  user,
  addToCart,
  cart,
  updateQuantity,
  removeFromCart,
  clearCart,
  role
}) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,

        tabBarActiveTintColor: '#087EAD',
        tabBarInactiveTintColor: '#94A3B8',

        tabBarStyle: {
          height: 65,
          paddingBottom: 8,
          paddingTop: 8
        },

        tabBarIcon: ({ color, size }) => {
          const icons = {
            Home: 'home-outline',
            Cart: 'cart-outline',
            Orders: 'receipt-outline',
            Service: 'construct-outline',
            Admin: 'shield-checkmark-outline',
            Dealer: 'business-outline',
            Profile: 'person-outline'
          };

          return (
            <Ionicons
              name={icons[route.name]}
              size={size}
              color={color}
            />
          );
        }
      })}
    >
      <Tab.Screen name="Home">
        {props => (
          <HomeScreen
            {...props}
            addToCart={addToCart}
          />
        )}
      </Tab.Screen>

      <Tab.Screen name="Cart">
        {props => (
          <CartScreen
            {...props}
            cart={cart}
            updateQuantity={updateQuantity}
            removeFromCart={removeFromCart}
          />
        )}
      </Tab.Screen>

      <Tab.Screen
        name="Orders"
        component={OrdersScreen}
      />

      <Tab.Screen
        name="Service"
        component={ServiceBookingScreen}
        options={{
          title: 'Service'
        }}
      />

      {role === 'admin' && (
        <Tab.Screen
          name="Admin"
          component={AdminScreen}
        />
      )}

      {role === 'dealer' && (
        <Tab.Screen
          name="Dealer"
          component={DealerScreen}
        />
      )}

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
      />

      <Tab.Screen
        name="Checkout"
        options={{
          tabBarButton: () => null
        }}
      >
        {props => (
          <CheckoutScreen
            {...props}
            cart={cart}
            clearCart={clearCart}
          />
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

function AuthenticatedApp({ user }) {
  const [cart, setCart] = useState([]);
  const [role, setRole] = useState('customer');
  const [roleLoading, setRoleLoading] = useState(true);

  useEffect(() => {
    let isActive = true;

    const setupPushNotifications = async () => {
      try {
        const pushToken = await registerForPushNotifications();

        if (pushToken && isActive) {
          await setDoc(
            doc(db, 'users', user.uid),
            {
              expoPushToken: pushToken,
              pushTokenUpdatedAt: serverTimestamp()
            },
            { merge: true }
          );

          console.log('Push notification token saved successfully.');
        }
      } catch (error) {
        console.log('Push notification registration failed:', error.message);
      }
    };

    setupPushNotifications();

    return () => {
      isActive = false;
    };
  }, [user.uid]);

  useEffect(() => {
    const loadUserRole = async () => {
      try {
        const userDocument = await getDoc(
          doc(db, 'users', user.uid)
        );

        if (userDocument.exists()) {
          setRole(userDocument.data().role || 'customer');
        }
      } catch (error) {
        Alert.alert('Account Error', error.message);
      } finally {
        setRoleLoading(false);
      }
    };

    loadUserRole();
  }, [user.uid]);

  const addToCart = product => {
    setCart(currentCart => {
      const existing = currentCart.find(
        item => item.id === product.id
      );

      if (existing) {
        return currentCart.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...currentCart,
        { ...product, quantity: 1 }
      ];
    });

    Alert.alert(
      'Success',
      `${product.name} added to cart.`
    );
  };

  const updateQuantity = (id, change) => {
    setCart(currentCart =>
      currentCart
        .map(item =>
          item.id === id
            ? { ...item, quantity: item.quantity + change }
            : item
        )
        .filter(item => item.quantity > 0)
    );
  };

  const removeFromCart = id => {
    setCart(currentCart =>
      currentCart.filter(item => item.id !== id)
    );
  };

  const clearCart = () => setCart([]);

  if (roleLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#087EAD" />

        <Text style={styles.subtitle}>
          Loading your account...
        </Text>
      </View>
    );
  }

  return (
    <NavigationContainer key={user.uid}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="MainTabs">
          {() => (
            <MainTabs
              user={user}
              role={role}
              cart={cart}
              addToCart={addToCart}
              updateQuantity={updateQuantity}
              removeFromCart={removeFromCart}
              clearCart={clearCart}
            />
          )}
        </Stack.Screen>

        <Stack.Screen
          name="ProductDetails"
          options={{
            headerShown: true,
            title: 'Product Details'
          }}
        >
          {props => (
            <ProductDetailsScreen
              {...props}
              addToCart={addToCart}
            />
          )}
        </Stack.Screen>

        <Stack.Screen
          name="ManageProducts"
          component={ManageProductsScreen}
          options={{
            headerShown: true,
            title: 'Manage Products'
          }}
        />

        <Stack.Screen
          name="WholesaleOrder"
          component={WholesaleOrderScreen}
          options={{
            headerShown: true,
            title: 'Wholesale Ordering'
          }}
        />

        <Stack.Screen
          name="DealerOrders"
          component={DealerOrdersScreen}
          options={{
            headerShown: true,
            title: 'My Wholesale Orders'
          }}
        />

        <Stack.Screen
          name="ServiceBooking"
          component={ServiceBookingScreen}
          options={{
            headerShown: true,
            title: 'Book a Service'
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [fontsLoaded] = useFonts({
    ...Ionicons.font
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      currentUser => {
        setUser(currentUser);
        setCheckingAuth(false);
      }
    );

    return unsubscribe;
  }, []);

  if (!fontsLoaded || checkingAuth) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#087EAD" />

        <Text style={styles.subtitle}>
          Loading AquaPure...
        </Text>
      </View>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return <AuthenticatedApp user={user} />;
}

const styles = StyleSheet.create({
  authContainer: {
    flex: 1,
    backgroundColor: '#F2F9FC',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25
  },

  summaryCard: {
    backgroundColor: '#087EAC',
    padding: 18,
    borderRadius: 14,
    marginVertical: 15
  },

  summaryText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
    marginVertical: 4
  },

  brand: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#087EAD'
  },

  authSubtitle: {
    color: '#64748B',
    marginTop: 5,
    marginBottom: 30
  },

  authTitle: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#123047',
    marginBottom: 20
  },

  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 15,
    marginBottom: 13,
    fontSize: 15,
    width: '100%'
  },

  primaryButton: {
    backgroundColor: '#087EAD',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    width: '100%',
    marginTop: 10
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold'
  },

  switchText: {
    color: '#087EAD',
    marginTop: 22,
    fontWeight: 'bold'
  },

  container: {
    flex: 1,
    backgroundColor: '#F2F9FC',
    padding: 18
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#123047',
    marginTop: 25,
    marginBottom: 14
  },

  productName: {
    fontWeight: 'bold',
    color: '#123047',
    marginTop: 12
  },

  productCategory: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 4
  },

  price: {
    fontWeight: 'bold',
    color: '#087EAD',
    fontSize: 16,
    marginTop: 9
  },

  center: {
    flex: 1,
    backgroundColor: '#F2F9FC',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25
  },

  pageTitle: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#123047',
    marginTop: 15
  },

  subtitle: {
    color: '#64748B',
    marginTop: 7,
    fontSize: 14
  },

  profileEmail: {
    color: '#64748B',
    marginTop: 10
  },

  logoutButton: {
    backgroundColor: '#DC3545',
    paddingHorizontal: 35,
    paddingVertical: 13,
    borderRadius: 10,
    marginTop: 25
  },

  logoutText: {
    color: '#FFFFFF',
    fontWeight: 'bold'
  },

  cartCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },

  cartInfo: {
    flex: 1
  },

  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 10
  },

  quantityButton: {
    backgroundColor: '#E5F5FB',
    width: 30,
    height: 30,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },

  quantityText: {
    fontSize: 20,
    color: '#087EAD',
    fontWeight: 'bold'
  },

  quantity: {
    marginHorizontal: 10,
    fontWeight: 'bold'
  },

  totalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 18,
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between'
  },

  totalLabel: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#123047'
  },

  totalPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#087EAD'
  },

  checkoutButton: {
    backgroundColor: '#087EAD',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    marginTop: 18,
    marginBottom: 30
  },

  addressInput: {
    height: 90,
    textAlignVertical: 'top'
  },

  formTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#123047',
    marginTop: 20,
    marginBottom: 14
  },

  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0'
  },

  summaryName: {
    color: '#334155',
    flex: 1
  },

  summaryPrice: {
    fontWeight: 'bold',
    color: '#087EAD'
  },

  disabledButton: {
    opacity: 0.6
  },

  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 15
  },

  orderItem: {
    color: '#334155',
    marginTop: 8
  },

  orderStatus: {
    color: '#087EAD',
    fontWeight: 'bold',
    marginTop: 10
  },

  adminLabel: {
    color: '#123047',
    fontWeight: 'bold',
    marginTop: 13
  },

  adminValue: {
    color: '#475569',
    marginTop: 4
  },

  statusButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
    gap: 7
  },

  statusButton: {
    backgroundColor: '#E5F5FB',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 9,
    marginBottom: 5
  },

  activeStatusButton: {
    backgroundColor: '#087EAD'
  },

  statusButtonText: {
    color: '#087EAD',
    fontSize: 12,
    fontWeight: 'bold'
  },

  activeStatusButtonText: {
    color: '#FFFFFF'
  },

  manageProductsButton: {
    backgroundColor: '#087EAD',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
    marginVertical: 10
  },

  uploadProductsButton: {
    backgroundColor: '#15966B',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 15
  }
});