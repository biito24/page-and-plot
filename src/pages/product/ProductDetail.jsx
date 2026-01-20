import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { db, auth } from "../../firebase/config";
import { doc, getDoc, setDoc, updateDoc, increment, deleteDoc, onSnapshot } from "firebase/firestore";

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const docRef = doc(db, "products", id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProduct({ id: docSnap.id, ...docSnap.data() });
        }
      } catch (error) {
        console.error("Error fetching product:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();

    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      if (user) {
        const favRef = doc(db, "users", user.uid, "favorites", id);
        const unsubFav = onSnapshot(favRef, (doc) => {
          setIsFavorite(doc.exists());
        });
        return () => unsubFav();
      }
    });
    return () => unsubscribeAuth();
  }, [id]);

  const handleAddToCart = async () => {
    const user = auth.currentUser;
    if (!user) { navigate("/login"); return; }
    try {
      setIsAdding(true);
      const cartItemRef = doc(db, "carts", user.uid, "items", id);
      const cartSnap = await getDoc(cartItemRef);
      if (cartSnap.exists()) {
        await updateDoc(cartItemRef, { quantity: increment(quantity) });
      } else {
        await setDoc(cartItemRef, {
          productId: id,
          title: product.title,
          price: product.price,
          imageUrl: product.imageUrl,
          quantity: quantity,
          addedAt: new Date()
        });
      }
    } catch (error) {
      console.error("Error adding to cart:", error);
    } finally {
      setIsAdding(false);
    }
  };

  const handleToggleFavorite = async () => {
    const user = auth.currentUser;
    if (!user) { navigate("/login"); return; }
    const favRef = doc(db, "users", user.uid, "favorites", id);
    try {
      if (isFavorite) { await deleteDoc(favRef); } 
      else {
        await setDoc(favRef, {
          productId: id,
          title: product.title,
          price: product.price,
          imageUrl: product.imageUrl,
          addedAt: new Date()
        });
      }
    } catch (error) { console.error("Error toggling favorite:", error); }
  };

  if (loading) return <div className="container my-5 text-center p-5">Loading product...</div>;
  if (!product) return <div className="container my-5 text-center">Product not found.</div>;

  return (
    <main className="container my-5">
      <style>
        {`
          .product-image-container {
            background-color: #f8f9fa;
            border-radius: 16px;
            overflow: hidden;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .main-product-img {
            width: 100%;
            height: auto;
            aspect-ratio: 1/1;
            object-fit: contain;
            transition: transform 0.3s ease;
          }
          @media (min-width: 768px) {
            .main-product-img { aspect-ratio: 4/5; }
          }
          .qty-input {
            width: 60px;
            border: 1px solid #dee2e6;
            border-radius: 8px;
            text-align: center;
            font-weight: bold;
          }
        `}
      </style>

      {/* Breadcrumb - Hidden on very small screens for clean look */}
      <nav aria-label="breadcrumb" className="mb-4 d-none d-sm-block">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link to="/" className="text-decoration-none text-muted">Home</Link></li>
          <li className="breadcrumb-item active">{product.title}</li>
        </ol>
      </nav>

      <div className="row g-4 g-lg-5">
        {/* Left Side: Image */}
        <div className="col-md-6">
          <div className="product-image-container shadow-sm">
            <img src={product.imageUrl} alt={product.title} className="main-product-img" />
          </div>
        </div>

        {/* Right Side: Details */}
        <div className="col-md-6">
          <div className="h-100 d-flex flex-column justify-content-center py-2">
            <span className="badge bg-light text-primary text-uppercase mb-2 align-self-start border">
              {product.category || 'Premium Collection'}
            </span>
            <h1 className="fw-bold mb-2 h2 h1-md">{product.title}</h1>
            <h3 className="text-primary fw-bold mb-4">${product.price}</h3>
            
            <p className="text-muted mb-4 lead" style={{ fontSize: '0.95rem' }}>
              {product.description}
            </p>

            {/* Action Row */}
            <div className="d-flex flex-wrap gap-2 mb-4">
              <div className="d-flex align-items-center bg-light rounded-pill px-2 border">
                <button 
                  className="btn btn-link text-dark text-decoration-none px-2"
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                >−</button>
                <input readOnly value={quantity} className="qty-input bg-transparent border-0" />
                <button 
                  className="btn btn-link text-dark text-decoration-none px-2"
                  onClick={() => setQuantity(q => q + 1)}
                >+</button>
              </div>

              <div className="flex-grow-1">
                <button 
                  className="btn btn-dark w-100 py-2 rounded-pill fw-bold" 
                  disabled={product.stock <= 0 || isAdding}
                  onClick={handleAddToCart}
                >
                  {isAdding ? <span className="spinner-border spinner-border-sm me-2"></span> : <i className="bi bi-bag-plus me-2"></i>}
                  {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                </button>
              </div>

              <button 
                className={`btn ${isFavorite ? 'btn-danger' : 'btn-outline-secondary'} rounded-circle d-flex align-items-center justify-content-center`}
                style={{ width: '45px', height: '45px' }}
                onClick={handleToggleFavorite}
              >
                <i className={`bi ${isFavorite ? 'bi-heart-fill' : 'bi-heart'}`}></i>
              </button>
            </div>

            {/* Features Info */}
            <div className="bg-light p-3 rounded-3 border-start border-primary border-4">
              <div className="row g-2">
                <div className="col-6">
                  <div className="small text-muted"><i className="bi bi-box me-1"></i> Stock</div>
                  <div className="fw-bold">{product.stock} units</div>
                </div>
                <div className="col-6">
                  <div className="small text-muted"><i className="bi bi-truck me-1"></i> Shipping</div>
                  <div className="fw-bold">Fast Delivery</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}