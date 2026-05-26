"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateOrderStatus = exports.getOrders = void 0;
const firebase_1 = require("../config/firebase");
const getOrders = async (req, res) => {
    try {
        const ordersSnap = await firebase_1.db.collection('orders').orderBy('orderDate', 'desc').get();
        // Tạo map user để giảm thiểu truy vấn
        const userCache = new Map();
        const ordersData = [];
        for (const doc of ordersSnap.docs) {
            const data = doc.data();
            let customerName = 'Unknown';
            if (data.userId) {
                if (userCache.has(data.userId)) {
                    customerName = userCache.get(data.userId);
                }
                else {
                    const userDoc = await firebase_1.db.collection('users').doc(data.userId).get();
                    if (userDoc.exists) {
                        customerName = userDoc.data()?.fullName || 'Unknown';
                        userCache.set(data.userId, customerName);
                    }
                }
            }
            const firstItemName = data.items && data.items.length > 0 ? data.items[0].productName : '';
            let derivedType = 'Other';
            const nameLower = String(firstItemName).toLowerCase();
            if (nameLower.includes('screen'))
                derivedType = 'Screen';
            else if (nameLower.includes('laptop') || nameLower.includes('mac'))
                derivedType = 'Laptop';
            else if (nameLower.includes('phone'))
                derivedType = 'Smartphone';
            else if (nameLower.includes('watch'))
                derivedType = 'Watch';
            else
                derivedType = firstItemName.split(' ')[1] || firstItemName.split(' ')[0] || 'Other';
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
    }
    catch (error) {
        console.error('Error fetching orders: ', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};
exports.getOrders = getOrders;
// PUT /api/orders/:id/status
const updateOrderStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    try {
        const orderRef = firebase_1.db.collection('orders').doc(id);
        const orderDoc = await orderRef.get();
        if (!orderDoc.exists) {
            return res.status(404).json({ error: 'Order not found' });
        }
        const orderData = orderDoc.data();
        const userId = orderData?.userId;
        // 1. Cập nhật trạng thái đơn hàng
        await orderRef.update({
            status,
            updatedAt: new Date()
        });
        // 2. Tự động tạo thông báo cho User
        if (userId) {
            let title = 'Cập nhật đơn hàng';
            let content = `Đơn hàng ${id} của bạn đã chuyển sang trạng thái: ${status}`;
            // Tùy chỉnh nội dung theo trạng thái
            switch (status) {
                case 'Packing':
                    content = `Đơn hàng ${id} của bạn đang được đóng gói.`;
                    break;
                case 'In Transit':
                    title = 'Đơn hàng đang giao';
                    content = `Đơn hàng ${id} đang trên đường giao đến bạn.`;
                    break;
                case 'Delivered':
                    title = 'Giao hàng thành công';
                    content = `Đơn hàng ${id} đã được giao thành công.`;
                    break;
                case 'Completed':
                    title = 'Đơn hàng hoàn thành';
                    content = `Cảm ơn bạn đã mua sắm! Đơn hàng ${id} đã hoàn thành.`;
                    break;
            }
            await firebase_1.db.collection('notifications').add({
                userId,
                orderId: id,
                title,
                content,
                type: 'Order',
                isRead: false,
                createdAt: new Date()
            });
        }
        res.json({ message: 'Order status updated and notification sent', id, status });
    }
    catch (error) {
        console.error('Error updating order status:', error);
        res.status(500).json({ error: 'Failed to update order status' });
    }
};
exports.updateOrderStatus = updateOrderStatus;
