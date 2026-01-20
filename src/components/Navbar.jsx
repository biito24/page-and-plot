import React, { useEffect, useState } from "react";
import logo from "../img/logo.jpg";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { db, auth } from '../firebase/config'
import { collection, onSnapshot } from "firebase/firestore";
import { signOut } from "firebase/auth";

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [cartCount, setCartCount] = useState(0);
  const [isAnimate, setIsAnimate] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      setCurrentUser(user);
      if (user) {
        const cartRef = collection(db, "carts", user.uid, "items");
        const unsubscribeCart = onSnapshot(cartRef, (snapshot) => {
          const newCount = snapshot.docs.length;
          if (newCount > cartCount) {
            setIsAnimate(true);
            setTimeout(() => setIsAnimate(false), 500);
          }
          setCartCount(newCount);
        });
        return () => unsubscribeCart();
      } else {
        setCartCount(0);
      }
    });
    return () => unsubscribeAuth();
  }, [cartCount]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  return (
    <>
      <style>
        {`
          @keyframes cartBounce {
            0% { transform: scale(1); }
            50% { transform: scale(1.4) rotate(-10deg); }
            100% { transform: scale(1); }
          }
          .animate-cart { animation: cartBounce 0.5s ease-in-out; display: inline-block; }
          
          /* Custom fix for mobile logo size */
          @media (max-width: 768px) {
            .navbar-brand img { width: 120px !important; height: auto !important; }
          }
        `}
      </style>
      <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm sticky-top">
        <div className="container">
          {/* Logo */}
          <Link className="navbar-brand fw-bold" to="/">
            <img src={logo} style={{ width: "200px", height: "150px", objectFit: "contain" }} alt="logo" />
          </Link>
          
          {/* 1. Mobile Icons & Toggle (Grouped together on mobile) */}
          <div className="d-flex align-items-center gap-4 order-lg-3">
            {/* Cart Icon - Always visible next to toggle on mobile */}
            <Link to="/cart" className={`text-dark position-relative ${isAnimate ? 'animate-cart' : ''} me-2`}>
              <i className="bi bi-cart3 fs-4"></i>
              {cartCount > 0 && (
                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{ fontSize: '0.65rem' }}>
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Hamburger Button */}
            <button 
              className="navbar-toggler border-0" 
              type="button" 
              data-bs-toggle="collapse" 
              data-bs-target="#navbarNav" 
              aria-controls="navbarNav" 
              aria-expanded="false" 
              aria-label="Toggle navigation"
            >
              <span className="navbar-toggler-icon"></span>
            </button>
          </div>

          {/* 2. Collapsible Menu */}
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav mx-auto text-center text-lg-start py-3 py-lg-0">
              <li className="nav-item">
                <Link className={`nav-link ${location.pathname === "/" ? "active fw-bold text-primary" : ""}`} to="/">Home</Link>
              </li>
              <li className="nav-item">
                <Link className={`nav-link ${location.pathname === "/shop" ? "active fw-bold text-primary" : ""}`} to="/shop">Shop</Link>
              </li>
              <li className="nav-item">
                <Link className={`nav-link ${location.pathname === "/order" ? "active fw-bold text-primary" : ""}`} to="/order">My Order</Link>
              </li>
              <li className="nav-item">
                <Link className={`nav-link ${location.pathname === "/favorite" ? "active fw-bold text-primary" : ""}`} to="/favorite">My Favorite</Link>
              </li>
            </ul>

            {/* 3. Auth Buttons (Inside collapse on mobile, right-aligned on desktop) */}
            <div className="d-grid d-lg-flex align-items-center gap-3 pb-3 pb-lg-0 me-3">
              {currentUser ? (
                <button onClick={handleLogout} className="btn btn-danger btn-sm w-100">Logout</button>
              ) : (
                <>
                  <Link to="/signup" className="btn btn-outline-dark btn-sm">Signup</Link>
                  <Link to="/login" className="btn btn-dark btn-sm">Login</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}