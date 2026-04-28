import { Request, Response } from 'express';
import { db } from '../config/firebase';

export const getOrders = async (req: Request, res: Response) => {
  try {
    const ordersSnap = await db.collection('orders').orderBy('orderDate', 'desc').get();
    
    // Tạo map user để giảm thiểu truy vấn
    const userCache = new Map<string, string>();
    
    const ordersData = [];
    
    for (const doc of ordersSnap.docs) {
      const data = doc.data();
      let customerName = 'Unknown';
      
      if (data.userId) {
        if (userCache.has(data.userId)) {
          customerName = userCache.get(data.userId)!;
        } else {
          const userDoc = await db.collection('users').doc(data.userId).get();
          if (userDoc.exists) {
            customerName = userDoc.data()?.fullName || 'Unknown';
            userCache.set(data.userId, customerName);
          }
        }
      }
      
      const firstItemName = data.items && data.items.length > 0 ? data.items[0].productName : '';
      let derivedType = 'Other';
      const nameLower = String(firstItemName).toLowerCase();
      if (nameLower.includes('screen')) derivedType = 'Screen';
      else if (nameLower.includes('laptop') || nameLower.includes('mac')) derivedType = 'Laptop';
      else if (nameLower.includes('phone')) derivedType = 'Smartphone';
      else if (nameLower.includes('watch')) derivedType = 'Watch';
      else derivedType = firstItemName.split(' ')[1] || firstItemName.split(' ')[0] || 'Other';

      // Xử lý format timestamp -> number/string
      let orderDate = '';
      if (data.orderDate) {
         // Chuyển Firebase Timestamp sang string ISO để FE parse lại
         orderDate = data.orderDate.toDate ? data.orderDate.toDate().toISOString() : new Date(data.orderDate).toISOString();
      }

      ordersData.push({
        key: doc.id,
        orderId: data.orderId || doc.id,
        userId: data.userId,
        customerName,
        orderDate,
        status: data.status || 'Completed',
        items: data.items || [],
        summary: data.summary || { totalAmount: 0 },
        shippingAddress: data.shippingAddress || { fullAddress: '' },
        paymentMethod: data.paymentMethod || '',
        type: derivedType
      });
    }
    
    res.json(ordersData);
  } catch (error) {
    console.error('Error fetching orders: ', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};
