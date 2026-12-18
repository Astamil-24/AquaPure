import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator
} from 'react-native';

import {
  collection,
  query,
  where,
  onSnapshot
} from 'firebase/firestore';

import { auth, db } from '../../firebase';

function DealerOrdersScreen() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = auth.currentUser;

    if (!user) {
      setLoading(false);
      return;
    }

    const ordersQuery = query(
      collection(db, 'orders'),
      where('userId', '==', user.uid),
      where('orderType', '==', 'wholesale')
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
        console.log('Dealer orders error:', error);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#087EAC" />
        <Text>Loading your wholesale orders...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>My Wholesale Orders</Text>

      <Text style={styles.subtitle}>
        Track your dealer purchases.
      </Text>

      <View style={styles.summary}>
        <Text style={styles.summaryTitle}>
          Total Wholesale Orders
        </Text>

        <Text style={styles.summaryCount}>
          {orders.length}
        </Text>
      </View>

      {orders.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>
            No Wholesale Orders
          </Text>

          <Text style={styles.subtitle}>
            Your wholesale orders will appear here.
          </Text>
        </View>
      ) : (
        orders.map(order => (
          <View style={styles.card} key={order.id}>
            <Text style={styles.orderNumber}>
              Order #{order.id.slice(0, 8)}
            </Text>

            <Text style={styles.status}>
              {order.status || 'Pending'}
            </Text>

            <Text style={styles.label}>Products</Text>

            {order.items?.map((item, index) => (
              <View
                key={`${order.id}-${index}`}
                style={styles.item}
              >
                <Text style={styles.productName}>
                  {item.name}
                </Text>

                <Text style={styles.productDetails}>
                  Quantity: {item.quantity}
                </Text>

                <Text style={styles.productDetails}>
                  Unit Price: ₹
                  {Number(item.price).toLocaleString('en-IN')}
                </Text>

                <Text style={styles.productDetails}>
                  Subtotal: ₹
                  {Number(item.subtotal).toLocaleString('en-IN')}
                </Text>
              </View>
            ))}

            <Text style={styles.total}>
              Total Quantity: {order.totalItems || 0}
            </Text>

            <Text style={styles.total}>
              Total Amount: ₹
              {Number(order.totalAmount).toLocaleString('en-IN')}
            </Text>
          </View>
        ))
      )}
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
    fontSize: 14,
    color: '#71818A',
    marginTop: 6
  },

  summary: {
    backgroundColor: '#087EAC',
    padding: 20,
    borderRadius: 14,
    marginVertical: 20
  },

  summaryTitle: {
    color: '#FFFFFF',
    fontSize: 15
  },

  summaryCount: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: 'bold',
    marginTop: 5
  },

  empty: {
    alignItems: 'center',
    padding: 35,
    backgroundColor: '#FFFFFF',
    borderRadius: 14
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#123B50'
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 17,
    marginBottom: 15,
    elevation: 2
  },

  orderNumber: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#123B50'
  },

  status: {
    color: '#087EAC',
    fontWeight: 'bold',
    marginTop: 8,
    marginBottom: 12
  },

  label: {
    fontWeight: 'bold',
    color: '#123B50',
    marginBottom: 10
  },

  item: {
    backgroundColor: '#F2F9FC',
    padding: 12,
    borderRadius: 9,
    marginBottom: 10
  },

  productName: {
    fontWeight: 'bold',
    color: '#123B50',
    fontSize: 15
  },

  productDetails: {
    color: '#617985',
    fontSize: 13,
    marginTop: 5
  },

  total: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#087EAC',
    marginTop: 9
  }
});

export default DealerOrdersScreen;
