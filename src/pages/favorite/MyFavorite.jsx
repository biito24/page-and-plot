import { Link } from 'react-router-dom';
import React, { useState, useEffect } from 'react';
import { db, auth } from '../../firebase/config';
import { collection, onSnapshot, query, orderBy, doc, deleteDoc } from 'firebase/firestore';

export default function MyFavorites() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Listen for Auth State
    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      if (user) {
        // 2. Reference to user's favorites sub-collection
        const favRef = collection(db, "users", user.uid, "favorites");
        const q = query(favRef, orderBy("addedAt", "desc"));

        // 3. Real-time listener
        const unsubscribeFavs = onSnapshot(q, (snapshot) => {
          const favList = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          setFavorites(favList);
          setLoading(false);
        });

        return () => unsubscribeFavs();
      } else {
        setFavorites([]);
        setLoading(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  // 4. Remove Item from Firebase
  const removeItem = async (productId) => {
    const user = auth.currentUser;
    if (user) {
      try {
        const docRef = doc(db, "users", user.uid, "favorites", productId);
        await deleteDoc(docRef);
      } catch (error) {
        console.error("Error removing favorite:", error);
      }
    }
  };

  if (loading) return <div className="container py-5 text-center">Loading your favorites...</div>;

  return (
    <div className="container py-5" style={{ minHeight: "80vh" }}>
      {/* Header */}
      <div className="d-flex justify-content-between align-items-end mb-4 border-bottom pb-3">
        <div>
          <h2 className="fw-bold mb-0">My Favorites</h2>
          <p className="text-muted mb-0">You have {favorites.length} items saved</p>
        </div>
        <Link to="/shop" className="btn btn-outline-primary btn-sm">Continue Shopping</Link>
      </div>

      {favorites.length > 0 ? (
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 row-cols-xl-4 g-4">
          {favorites.map((item) => (
            <div className="col" key={item.id}>
              <div className="card h-100 border-0 shadow-sm position-relative">
                
                {/* Remove Button (Top Right) */}
                <button 
                  onClick={() => removeItem(item.id)}
                  className="btn btn-light btn-sm position-absolute top-0 end-0 m-2 rounded-circle shadow-sm"
                  style={{ zIndex: 10, width: '32px', height: '32px', padding: 0 }}
                  title="Remove from favorites"
                >
                  <i className="bi bi-x"></i>
                </button>

                {/* Product Image */}
                <Link to={`/product/${item.productId}`}>
                  <div style={{ height: '300px', overflow: 'hidden' }}>
                    <img 
                      src={item.imageUrl} 
                      className="card-img-top w-100 h-100" 
                      alt={item.title}
                      style={{ objectFit: 'cover' }} 
                    />
                  </div>
                </Link>

                {/* Card Body */}
                <div className="card-body d-flex flex-column">
                  <h6 className="card-title fw-bold mb-1">{item.title}</h6>
                  <p className="card-text text-primary fw-bold mb-3">${item.price}</p>
                  
                  <div className="mt-auto">
                    <Link to={`/product/${item.productId}`} className="btn btn-dark w-100 rounded-pill">
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="text-center py-5">
          <i className="bi bi-heart text-muted display-1"></i>
          <h3 className="mt-4">Your wishlist is empty</h3>
          <p className="text-muted">Save items you love here to find them easily later.</p>
          <Link to="/shop" className="btn btn-primary px-4 mt-2">Browse Shop</Link>
        </div>
      )}
    </div>
  );
}