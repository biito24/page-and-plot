import React, { useEffect, useState } from 'react';
import { db, auth } from '../../firebase/config';
import { collection, onSnapshot, addDoc, doc, writeBatch } from 'firebase/firestore';
import { useNavigate, Link } from 'react-router-dom';

export default function Checkout() {
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isSuccess, setIsSuccess] = useState(false); // Controls the success view
    const [formData, setFormData] = useState({
        firstName: '', lastName: '', email: '', address: '', country: '', zip: '', paymentMethod: 'credit'
    });
    const navigate = useNavigate();

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((user) => {
            if (user) {
                const cartRef = collection(db, "carts", user.uid, "items");
                return onSnapshot(cartRef, (snapshot) => {
                    const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                    setCartItems(items);
                    setLoading(false);
                });
            } else {
                navigate('/login');
            }
        });
        return () => unsubscribe();
    }, [navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const user = auth.currentUser;

        try {
            const batch = writeBatch(db);
            const orderRef = collection(db, "orders");
            
            // 1. Create Order in Firebase
            await addDoc(orderRef, {
                userId: user.uid,
                customer: formData,
                items: cartItems,
                total: cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0),
                createdAt: new Date()
            });

            // 2. Clear Cart in Firebase
            cartItems.forEach((item) => {
                const itemRef = doc(db, "carts", user.uid, "items", item.id);
                batch.delete(itemRef);
            });
            await batch.commit();

            // 3. Trigger On-Screen Success
            setIsSuccess(true);
            window.scrollTo(0, 0); // Scroll to top to see the message
        } catch (error) {
            console.error("Purchase error:", error);
        }
    };

    if (loading) return <div className="text-center my-5">Loading...</div>;

    return (
        <div className="container my-5">
            {/* SUCCESS VIEW - Shows instead of form when purchase is done */}
            {isSuccess ? (
                <div className="card border-0 shadow-sm p-5 text-center bg-light animate__animated animate__fadeIn">
                    <div className="mb-4">
                        <i className="bi bi-bag-check-fill text-success" style={{ fontSize: "4rem" }}></i>
                    </div>
                    <h2 className="fw-bold">Payment Successful!</h2>
                    <p className="text-muted">Your order has been placed. You can track it in your profile.</p>
                    <div className="mt-4 d-flex justify-content-center gap-2">
                        <Link to="/order" className="btn btn-primary rounded-0 px-4 py-2">My Orders</Link>
                        <Link to="/" className="btn btn-outline-dark rounded-0 px-4 py-2">Home</Link>
                    </div>
                </div>
            ) : (
                /* CHECKOUT FORM - Only shows if not successful yet */
                <div className="row g-5">
                    <div className="col-md-7 col-lg-8">
                        <h4 className="mb-4 fw-bold">Shipping Address</h4>
                        <form onSubmit={handleSubmit}>
                            <div className="row g-3">
                                <div className="col-sm-6">
                                    <label className="form-label small fw-bold text-muted">First name</label>
                                    <input type="text" className="form-control rounded-0" required onChange={(e) => setFormData({...formData, firstName: e.target.value})} />
                                </div>
                                <div className="col-sm-6">
                                    <label className="form-label small fw-bold text-muted">Last name</label>
                                    <input type="text" className="form-control rounded-0" required onChange={(e) => setFormData({...formData, lastName: e.target.value})} />
                                </div>
                                <div className="col-12">
                                    <label className="form-label small fw-bold text-muted">Address</label>
                                    <input type="text" className="form-control rounded-0" required onChange={(e) => setFormData({...formData, address: e.target.value})} />
                                </div>
                            </div>

                            <hr className="my-5" />
                            <h4 className="mb-4 fw-bold">Payment</h4>
                            <div className="row gy-3">
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold text-muted">Name on card</label>
                                    <input type="text" className="form-control rounded-0" required />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold text-muted">Credit card number</label>
                                    <input type="text" className="form-control rounded-0" required />
                                </div>
                            </div>

                            <hr className="my-5" />
                            <button className="w-100 btn btn-primary btn-lg rounded-0 py-3 fw-bold" type="submit">
                                Complete Purchase
                            </button>
                        </form>
                    </div>

                    <div className="col-md-5 col-lg-4">
                        <div className="position-sticky" style={{ top: "100px" }}>
                            <h4 className="d-flex justify-content-between align-items-center mb-4">
                                <span className="fw-bold">Your Summary</span>
                                <span className="badge bg-primary rounded-pill">{cartItems.length}</span>
                            </h4>
                            <ul className="list-group mb-3 rounded-0 shadow-sm">
                                {cartItems.map(item => (
                                    <li key={item.id} className="list-group-item d-flex justify-content-between lh-sm py-3">
                                        <div>
                                            <h6 className="my-0">{item.title}</h6>
                                            <small className="text-muted">Qty: {item.quantity}</small>
                                        </div>
                                        <span className="text-muted">${(item.price * item.quantity).toFixed(2)}</span>
                                    </li>
                                ))}
                                <li className="list-group-item d-flex justify-content-between py-3">
                                    <span className="fw-bold">Total (USD)</span>
                                    <strong className="text-primary fs-5">
                                        ${cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0).toFixed(2)}
                                    </strong>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}