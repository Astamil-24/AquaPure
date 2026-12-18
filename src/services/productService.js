import {
  collection,
  doc,
  writeBatch,
  getDocs
} from 'firebase/firestore';

import { db } from '../../firebase';
import products from '../data/products';

export const uploadProducts = async () => {
  try {
    const productsRef = collection(db, 'products');
    const existingProducts = await getDocs(productsRef);

    if (!existingProducts.empty) {
      return {
        success: false,
        message: 'Products already exist in Firestore.'
      };
    }

    const batch = writeBatch(db);

    products.forEach((product) => {
      const productRef = doc(db, 'products', product.id);

      batch.set(productRef, {
        ...product,
        createdAt: new Date()
      });
    });

    await batch.commit();

    return {
      success: true,
      message: `${products.length} products uploaded successfully.`
    };

  } catch (error) {
    console.log('Product upload error:', error);

    return {
      success: false,
      message: error.message
    };
  }
};
export const getProducts = async () => {
  try {
    const productsRef = collection(db, 'products');
    const snapshot = await getDocs(productsRef);

    const productList = snapshot.docs.map(document => ({
      id: document.id,
      ...document.data()
    }));

    productList.sort((a, b) => Number(a.id) - Number(b.id));

    return productList;

  } catch (error) {
    console.log('Fetch products error:', error);
    throw error;
  }
};