"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDashboardStats = void 0;
const firebase_1 = require("../config/firebase");
const getDashboardStats = async (req, res) => {
    try {
        const data = {
            totalRevenue: 0,
            newOrders: 0,
            paymentSuccess: 0,
            paymentFailed: 0,
            chartData: [],
            recentOrders: [],
            lowStockProducts: [],
            topProducts: []
        };
        // 1. Fetch Orders (For Revenue, New Orders count, Chart, and Recent Orders table)
        const ordersSnap = await firebase_1.db.collection('orders').orderBy('orderDate', 'desc').limit(100).get();
        let revenue = 0;
        const recent = [];
        const revenueByDate = {};
        ordersSnap.docs.forEach((doc, index) => {
            const orderData = doc.data();
            const amount = orderData.summary?.totalAmount || 0;
            revenue += amount;
            let dateStr = '';
            if (orderData.orderDate) {
                const dateObj = orderData.orderDate.toDate ? orderData.orderDate.toDate() : new Date(orderData.orderDate);
                dateStr = dateObj.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
            }
            if (dateStr) {
                revenueByDate[dateStr] = (revenueByDate[dateStr] || 0) + amount;
            }
            if (index < 5) {
                recent.push({
                    key: doc.id,
                    orderId: orderData.orderId || doc.id,
                    date: dateStr,
                    amount: amount,
                    status: orderData.status || 'Pending'
                });
            }
        });
        const chart = Object.keys(revenueByDate).map(date => ({
            name: date,
            revenue: revenueByDate[date]
        })).reverse();
        // 2. Fetch Payments (For Success/Failed stats)
        const paymentsSnap = await firebase_1.db.collection('lich_su_thanh_toans').orderBy('createdAt', 'desc').limit(100).get();
        let successCount = 0;
        let failedCount = 0;
        paymentsSnap.docs.forEach(doc => {
            const status = doc.data().paymentStatus;
            if (status === 'Succeeded')
                successCount++;
            if (status === 'Failed' || status === 'Canceled')
                failedCount++;
        });
        // 3. Fetch Low Stock Products
        const lowStockSnap = await firebase_1.db.collection('products').orderBy('stockQuantity', 'asc').limit(5).get();
        const lowStock = lowStockSnap.docs.map(doc => ({
            key: doc.id,
            name: doc.data().productName,
            stock: doc.data().stockQuantity,
            price: doc.data().basePrice
        }));
        // 4. Fetch Top Products (Best Sellers)
        const topProdSnap = await firebase_1.db.collection('products').where('isBestSeller', '==', true).limit(5).get();
        const topProd = topProdSnap.docs.map(doc => ({
            key: doc.id,
            name: doc.data().productName,
            price: doc.data().basePrice,
            rating: doc.data().rating || 0
        }));
        data.totalRevenue = revenue;
        data.newOrders = ordersSnap.size;
        data.paymentSuccess = successCount;
        data.paymentFailed = failedCount;
        data.chartData = chart;
        data.recentOrders = recent;
        data.lowStockProducts = lowStock;
        data.topProducts = topProd;
        res.json(data);
    }
    catch (error) {
        console.error('Error fetching dashboard stats: ', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};
exports.getDashboardStats = getDashboardStats;
