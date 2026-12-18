import React, { useState, useEffect } from 'react';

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
  addDoc,
  serverTimestamp,
  query,
  where,
  onSnapshot
} from 'firebase/firestore';

import { auth, db } from '../../firebase';

function ServiceBookingScreen() {
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [productName, setProductName] = useState('');
  const [issue, setIssue] = useState('');

  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [serviceBookings, setServiceBookings] = useState([]);

  useEffect(() => {
    const user = auth.currentUser;

    if (!user) {
      setHistoryLoading(false);
      return;
    }

    const bookingsQuery = query(
      collection(db, 'serviceBookings'),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(
      bookingsQuery,
      snapshot => {
        const bookings = snapshot.docs.map(document => ({
          id: document.id,
          ...document.data()
        }));

        bookings.sort((a, b) => {
          const dateA = a.createdAt?.toMillis?.() || 0;
          const dateB = b.createdAt?.toMillis?.() || 0;
          return dateB - dateA;
        });

        setServiceBookings(bookings);
        setHistoryLoading(false);
      },
      error => {
        console.log('Service history error:', error);
        Alert.alert('History Error', error.message);
        setHistoryLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const bookService = async () => {
    if (
      !phone.trim() ||
      !address.trim() ||
      !city.trim() ||
      !productName.trim() ||
      !issue.trim()
    ) {
      Alert.alert('Missing Details', 'Please fill in all fields.');
      return;
    }

    if (!/^[0-9]{10}$/.test(phone.trim())) {
      Alert.alert('Invalid Phone', 'Enter a valid 10-digit phone number.');
      return;
    }

    const user = auth.currentUser;

    if (!user) {
      Alert.alert('Login Required', 'Please log in to book a service.');
      return;
    }

    try {
      setLoading(true);

      await addDoc(collection(db, 'serviceBookings'), {
        userId: user.uid,
        customerEmail: user.email,
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim(),
        productName: productName.trim(),
        issue: issue.trim(),
        status: 'Pending',
        createdAt: serverTimestamp()
      });

      Alert.alert('Success', 'Your service request has been submitted.');

      setPhone('');
      setAddress('');
      setCity('');
      setProductName('');
      setIssue('');
    } catch (error) {
      console.log('Service booking error:', error);
      Alert.alert('Booking Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusStyle = status => {
    switch (status) {
      case 'Confirmed':
        return styles.confirmedStatus;
      case 'Completed':
        return styles.completedStatus;
      default:
        return styles.pendingStatus;
    }
  };

  const renderBooking = booking => (
    <View style={styles.bookingCard} key={booking.id}>
      <View style={styles.bookingHeader}>
        <Text style={styles.bookingTitle}>
          {booking.productName}
        </Text>

        <View style={[
          styles.statusBadge,
          getStatusStyle(booking.status)
        ]}>
          <Text style={styles.statusText}>
            {booking.status || 'Pending'}
          </Text>
        </View>
      </View>

      <Text style={styles.detailLabel}>Request ID</Text>
      <Text style={styles.detailValue}>
        {booking.id.slice(0, 12)}
      </Text>

      <Text style={styles.detailLabel}>Phone</Text>
      <Text style={styles.detailValue}>
        {booking.phone}
      </Text>

      <Text style={styles.detailLabel}>Address</Text>
      <Text style={styles.detailValue}>
        {[booking.address, booking.city].filter(Boolean).join(', ')}
      </Text>

      <Text style={styles.detailLabel}>Reported Issue</Text>
      <Text style={styles.detailValue}>
        {booking.issue}
      </Text>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Book a Service</Text>

      <Text style={styles.subtitle}>
        Schedule maintenance or repair for your water purifier.
      </Text>

      <View style={styles.form}>
        <Text style={styles.label}>Phone Number</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter 10-digit phone number"
          keyboardType="phone-pad"
          maxLength={10}
          value={phone}
          onChangeText={setPhone}
        />

        <Text style={styles.label}>Product Name</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter purifier model"
          value={productName}
          onChangeText={setProductName}
        />

        <Text style={styles.label}>Address</Text>

        <TextInput
          style={[styles.input, styles.multiline]}
          placeholder="Enter your complete address"
          multiline
          value={address}
          onChangeText={setAddress}
        />

        <Text style={styles.label}>City</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter your city"
          value={city}
          onChangeText={setCity}
        />

        <Text style={styles.label}>Describe the Issue</Text>

        <TextInput
          style={[styles.input, styles.issueInput]}
          placeholder="Describe the problem with your purifier"
          multiline
          value={issue}
          onChangeText={setIssue}
        />

        <TouchableOpacity
          style={styles.button}
          onPress={bookService}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>
              Submit Service Request
            </Text>
          )}
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>
        My Service Requests
      </Text>

      {historyLoading ? (
        <ActivityIndicator size="large" color="#087EAC" />
      ) : serviceBookings.length === 0 ? (
        <Text style={styles.emptyText}>
          You haven't booked any services yet.
        </Text>
      ) : (
        serviceBookings.map(renderBooking)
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
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#123B50',
    marginTop: 15
  },
  subtitle: {
    fontSize: 14,
    color: '#71818A',
    marginTop: 7,
    marginBottom: 20
  },
  form: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 15,
    marginBottom: 25
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#123B50',
    marginBottom: 8,
    marginTop: 12
  },
  input: {
    backgroundColor: '#F2F9FC',
    borderWidth: 1,
    borderColor: '#DCE8ED',
    borderRadius: 9,
    padding: 13,
    fontSize: 14,
    color: '#123B50'
  },
  multiline: {
    height: 85,
    textAlignVertical: 'top'
  },
  issueInput: {
    height: 110,
    textAlignVertical: 'top'
  },
  button: {
    backgroundColor: '#087EAC',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 25
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold'
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#123B50',
    marginBottom: 15
  },
  bookingCard: {
    backgroundColor: '#FFFFFF',
    padding: 17,
    borderRadius: 13,
    marginBottom: 15
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  bookingTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#123B50',
    flex: 1
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 7
  },
  pendingStatus: {
    backgroundColor: '#FFF1D6'
  },
  confirmedStatus: {
    backgroundColor: '#DCEEFF'
  },
  completedStatus: {
    backgroundColor: '#DDF5E4'
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#123B50'
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#71818A',
    marginTop: 10
  },
  detailValue: {
    fontSize: 14,
    color: '#123B50',
    marginTop: 4
  },
  emptyText: {
    color: '#71818A',
    fontSize: 14,
    marginBottom: 25
  }
});

export default ServiceBookingScreen;