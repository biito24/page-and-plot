import React, { useEffect, useState } from 'react';
import { db, auth } from '../../firebase/config.js';
import { collection, getDocs, doc, getDoc, setDoc, updateDoc, increment } from 'firebase/firestore';
import { Link, useNavigate } from 'react-router-dom';

export default function Slide() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "products"));
        const productList = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setProducts(productList);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching products: ", error);
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleAddToCart = async (product) => {
    const user = auth.currentUser;
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      setAddingId(product.id);
      const cartItemRef = doc(db, "carts", user.uid, "items", product.id);
      const cartSnap = await getDoc(cartItemRef);

      if (cartSnap.exists()) {
        await updateDoc(cartItemRef, { quantity: increment(1) });
      } else {
        await setDoc(cartItemRef, {
          title: product.title,
          price: product.price,
          imageUrl: product.imageUrl,
          quantity: 1,
          addedAt: new Date()
        });
      }
    } catch (error) {
      console.error("Error adding to cart:", error);
    } finally {
      setAddingId(null);
    }
  };

  if (loading) return <div className="container my-5 text-center p-5">Loading Products...</div>;

  return (
    <main className="container my-5">
      <style>
        {`
          .product-card {
            transition: transform 0.3s ease, box-shadow 0.3s ease;
            border-radius: 12px;
            overflow: hidden;
          }
          .product-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 10px 20px rgba(0,0,0,0.1) !important;
          }
          .product-img-wrapper {
            aspect-ratio: 1 / 1; /* Keeps images perfectly square */
            overflow: hidden;
            background-color: #f8f9fa;
          }
          .product-title {
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
            height: 2.4em; /* Ensures alignment even with short titles */
          }
        `}
      </style>

      <div className="d-flex justify-content-between align-items-end mb-4 px-2">
        <div>
          <h2 className="fw-bold mb-0">Featured Products</h2>
          <p className="text-muted small d-none d-md-block">Curated selection for your journey</p>
        </div>
        <Link to="/shop" className="btn btn-outline-dark btn-sm rounded-pill px-3">View All</Link>
      </div>

      {/* Grid Breakpoints:
          row-cols-2: 2 items per row on mobile 
          row-cols-md-3: 3 items per row on tablets
          row-cols-lg-4: 4 items per row on desktop
      */}
      <div className="row g-3 g-md-4 row-cols-2 row-cols-md-3 row-cols-lg-4">
        {products.map((product) => (
          <div className="col" key={product.id}>
            <div className="card h-100 product-card border-0 shadow-sm">
              <Link to={`/product/${product.id}`} className="text-decoration-none">
                <div className="product-img-wrapper">
                  <img 
                    src={product.imageUrl} 
                    className="card-img-top h-100 w-100" 
                    style={{ objectFit: 'cover' }} 
                    alt={product.title} 
                  />
                </div>
              </Link>
              
              <div className="card-body d-flex flex-column p-3">
                <Link to={`/product/${product.id}`} className="text-decoration-none text-dark">
                  <h5 className="product-title h6 fw-bold mb-1">{product.title}</h5>
                </Link>
                <p className="card-text fw-bold text-dark mb-3">${product.price}</p>
                
                <button 
                  className="btn btn-dark btn-sm mt-auto rounded-pill py-2"
                  onClick={() => handleAddToCart(product)}
                  disabled={addingId === product.id}
                >
                  {addingId === product.id ? (
                    <span className="spinner-border spinner-border-sm"></span>
                  ) : (
                    <>
                      <i className="bi bi-plus-lg me-1"></i>
                      <span className="small fw-bold">Add to Cart</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}