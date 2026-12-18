import React from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

function DealerScreen({ navigation }) {
  const openWholesale = () => {
    navigation.getParent()?.navigate('WholesaleOrder');
  };

  const openDealerOrders = () => {
    navigation.getParent()?.navigate('DealerOrders');
  };

  const openProducts = () => {
    navigation.getParent()?.navigate('MainTabs', {
      screen: 'Home'
    });
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Dealer Dashboard</Text>
        <Text style={styles.subtitle}>
          Welcome to AquaPure Dealer Portal
        </Text>
      </View>

      <View style={styles.welcomeCard}>
        <Ionicons name="business" size={42} color="#FFFFFF" />

        <Text style={styles.welcomeTitle}>Welcome, Dealer!</Text>

        <Text style={styles.welcomeText}>
          Manage your wholesale purchases and orders from here.
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Dealer Services</Text>

      <TouchableOpacity
        style={styles.card}
        onPress={openWholesale}
      >
        <Ionicons name="cube-outline" size={30} color="#087EAC" />

        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Wholesale Ordering</Text>
          <Text style={styles.cardDescription}>
            Select products and place bulk orders.
          </Text>
        </View>

        <Ionicons name="chevron-forward" size={22} color="#777" />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.card}
        onPress={openProducts}
      >
        <Ionicons name="cart-outline" size={30} color="#087EAC" />

        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Browse Products</Text>
          <Text style={styles.cardDescription}>
            Explore available water purifiers.
          </Text>
        </View>

        <Ionicons name="chevron-forward" size={22} color="#777" />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.card}
        onPress={openDealerOrders}
      >
        <Ionicons name="receipt-outline" size={30} color="#087EAC" />

        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>My Wholesale Orders</Text>
          <Text style={styles.cardDescription}>
            Track your wholesale purchases and order status.
          </Text>
        </View>

        <Ionicons name="chevron-forward" size={22} color="#777" />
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

  header: {
    marginBottom: 22,
    marginTop: 15
  },

  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#123B50'
  },

  subtitle: {
    fontSize: 14,
    color: '#667D89',
    marginTop: 5
  },

  welcomeCard: {
    backgroundColor: '#087EAC',
    borderRadius: 18,
    padding: 25,
    marginBottom: 28
  },

  welcomeTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 15
  },

  welcomeText: {
    fontSize: 14,
    color: '#FFFFFF',
    marginTop: 8,
    lineHeight: 21
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#123B50',
    marginBottom: 15
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2
  },

  cardContent: {
    flex: 1,
    marginLeft: 15
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#123B50'
  },

  cardDescription: {
    fontSize: 12,
    color: '#71818A',
    marginTop: 5
  }
});

export default DealerScreen;