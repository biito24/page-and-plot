import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { db, auth } from '../../firebase/config';
import { collection, onSnapshot, doc, deleteDoc, updateDoc, increment } from 'firebase/firestore';

export default function Cart() {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // 1. Fetch Cart Items Real-time
  useEffect(() => {
    const user = auth.currentUser;
    if (!user) {
      setLoading(false);
      return;
    }

    // Path: carts -> {userId} -> items
    const cartRef = collection(db, "carts", user.uid, "items");
    
    const unsubscribe = onSnapshot(cartRef, (snapshot) => {
      const items = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setCartItems(items);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // 2. Actions: Delete & Update
  const removeItem = async (itemId) => {
    await deleteDoc(doc(db, "carts", auth.currentUser.uid, "items", itemId));
  };

  const updateQty = async (itemId, change) => {
    const itemRef = doc(db, "carts", auth.currentUser.uid, "items", itemId);
    await updateDoc(itemRef, {
      quantity: increment(change)
    });
  };

  // 3. Calculations
  const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const tax = subtotal * 0.02; // 2% estimated tax
  const total = subtotal + tax;

  if (loading) return <div className="container my-5 text-center">Loading your cart...</div>;
  if (cartItems.length === 0) return (
    <div className="container my-5 text-center">
      <h3>Your cart is empty</h3>
      <Link to="/shop" className="btn btn-primary mt-3">Go Shopping</Link>
    </div>
  );

  return (
    <div className="container my-5">
      <h2 className="fw-bold mb-4">Shopping Cart <span className="text-muted fs-5">({cartItems.length} Items)</span></h2>
      
      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm rounded-0">
            <div className="card-body p-4">
              {cartItems.map((item) => (
                <div key={item.id}>
                  <div className="row align-items-center mb-4">
                    <div className="col-3 col-md-2">
                      <img src={item.imageUrl} className="img-fluid rounded" alt={item.title}/>
                    </div>
                    <div className="col-9 col-md-5">
                      <h6 className="fw-bold mb-1">{item.title}</h6>
                      <p className="small text-muted mb-0">Price: ${item.price}</p>
                    </div>
                    <div className="col-5 col-md-3 mt-3 mt-md-0">
                      <div className="input-group input-group-sm border rounded">
                        <button 
                          className="btn btn-link text-dark text-decoration-none px-2" 
                          onClick={() => item.quantity > 1 && updateQty(item.id, -1)}
                        >-</button>
                        <input type="text" className="form-control border-0 text-center bg-transparent" value={item.quantity} readOnly/>
                        <button 
                          className="btn btn-link text-dark text-decoration-none px-2" 
                          onClick={() => updateQty(item.id, 1)}
                        >+</button>
                      </div>
                    </div>
                    <div className="col-4 col-md-2 mt-3 mt-md-0 text-end">
                      <span className="fw-bold">${(item.price * item.quantity).toFixed(2)}</span>
                      <div className="mt-2">
                        <button 
                          onClick={() => removeItem(item.id)}
                          className="btn btn-sm text-muted border-0"
                        ><i className="bi bi-trash"></i></button>
                      </div>
                    </div>
                  </div>
                  <hr/>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-4">
            <Link to="/shop" className="text-dark text-decoration-none small fw-bold">
              <i className="bi bi-arrow-left me-2"></i> Continue Shopping
            </Link>
          </div>
        </div>

        {/* Order Summary Column */}
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm rounded-0 bg-light">
            <div className="card-body p-4">
              <h5 className="fw-bold mb-4">Order Summary</h5>
              <div className="d-flex justify-content-between mb-2">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Shipping</span>
                <span className="text-success">Free</span>
              </div>
              <div className="d-flex justify-content-between mb-3">
                <span>Estimated Tax (2%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <hr/>
              <div className="d-flex justify-content-between mb-4">
                <span className="fw-bold fs-5">Total</span>
                <span className="fw-bold fs-5 text-primary">${total.toFixed(2)}</span>
              </div>
              <Link to="/checkout" className="btn btn-primary w-100 py-3 fw-bold text-uppercase rounded-0">
                Checkout Now
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}