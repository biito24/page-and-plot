import React, { useEffect, useState } from 'react';
import { db, auth } from '../../firebase/config';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { Link } from 'react-router-dom';

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Check for authenticated user
    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      if (user) {
        // 2. Query orders: Filter by userId and sort by newest first
        const ordersRef = collection(db, "orders");
        const q = query(
          ordersRef, 
          where("userId", "==", user.uid),
          orderBy("createdAt", "desc")
        );

        // 3. Real-time listener
        const unsubscribeOrders = onSnapshot(q, (snapshot) => {
          const fetchedOrders = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          setOrders(fetchedOrders);
          setLoading(false);
        });

        return () => unsubscribeOrders();
      } else {
        setOrders([]);
        setLoading(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Delivered': return 'bg-success';
      case 'Shipped': return 'bg-primary';
      case 'pending': return 'bg-warning text-dark';
      case 'Cancelled': return 'bg-danger';
      default: return 'bg-secondary';
    }
  };

  if (loading) return <div className="container py-5 text-center">Loading orders...</div>;

  return (
    <div className="container py-5" style={{ minHeight: "80vh" }}>
      <div className="row">
        <div className="col-12 mb-4">
          <h2 className="fw-bold">My Orders</h2>
          <p className="text-muted">View and track your recent purchases</p>
        </div>
      </div>

      <div className="row mt-3">
        {orders.length === 0 ? (
          <div className="text-center py-5">
            <i className="bi bi-box-seize mb-3 d-block text-muted" style={{ fontSize: "3rem" }}></i>
            <p className="text-muted">You haven't placed any orders yet.</p>
            <Link to="/shop" className="btn btn-primary rounded-0">Start Shopping</Link>
          </div>
        ) : (
          orders.map((order) => (
            <div className="col-12 mb-4" key={order.id}>
              <div className="card shadow-sm border-0">
                {/* Order Header */}
                <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center border-bottom">
                  <div>
                    <span className="text-muted me-2">Order ID:</span>
                    <span className="fw-bold small text-uppercase">#{order.id.slice(0, 8)}</span>
                    <span className="ms-3 text-muted small">
                      {order.createdAt?.toDate().toLocaleDateString('en-US', {
                        month: 'short', day: 'numeric', year: 'numeric'
                      })}
                    </span>
                  </div>
                  <span className={`badge rounded-pill ${getStatusBadge(order.status || 'pending')}`}>
                    {order.status || 'pending'}
                  </span>
                </div>

                {/* Order Body */}
                <div className="card-body">
                  <div className="table-responsive">
                    <table className="table table-borderless align-middle mb-0">
                      <thead>
                        <tr className="text-muted" style={{ fontSize: '0.9rem' }}>
                          <th colSpan="2">Product</th>
                          <th>Quantity</th>
                          <th className="text-end">Price</th>
                        </tr>
                      </thead>
                      <tbody>
                        {order.items && order.items.map((item, index) => (
                          <tr key={index}>
                            <td style={{ width: '60px' }}>
                              <img 
                                src={item.imageUrl} 
                                alt={item.title} 
                                className="rounded" 
                                style={{ width: '50px', height: '50px', objectFit: 'cover' }} 
                              />
                            </td>
                            <td>
                              <p className="mb-0 fw-semibold">{item.title}</p>
                            </td>
                            <td>x{item.quantity}</td>
                            <td className="text-end fw-bold">${item.price}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Order Footer */}
                <div className="card-footer bg-light py-3 d-flex justify-content-between align-items-center">
                  <span className="small text-muted">Items: {order.items?.length}</span>
                  <div className="text-end">
                    <span className="text-muted me-2">Total Amount:</span>
                    <span className="h5 fw-bold mb-0 text-primary">${order.total?.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}