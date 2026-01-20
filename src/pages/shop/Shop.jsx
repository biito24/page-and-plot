import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../../firebase/config';
import { collection, getDocs } from 'firebase/firestore';

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const querySnapshot = await getDocs(collection(db, "products"));
        const productsData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setProducts(productsData);
      } catch (error) {
        console.error("Error fetching products: ", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">Loading Shop...</span>
      </div>
    </div>
  );

  return (
    <div className="container my-5">
      <style>
        {`
          .shop-card {
            transition: transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out;
            border-radius: 15px;
            overflow: hidden;
            background: #fff;
          }
          .shop-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 10px 20px rgba(0,0,0,0.08) !important;
          }
          .img-wrapper {
            aspect-ratio: 1 / 1;
            overflow: hidden;
            background-color: #f8f9fa;
          }
          .product-title {
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
            height: 2.5rem; 
            font-size: 0.95rem;
            line-height: 1.25rem;
          }
          .category-badge {
            font-size: 0.7rem;
            letter-spacing: 1px;
            color: #6c757d;
          }
        `}
      </style>

      <div className="text-center mb-5">
        <h2 className="fw-bold display-6">Our Shop</h2>
        <div className="mx-auto bg-primary mt-2" style={{ width: '50px', height: '3px' }}></div>
      </div>
      
      {/* Grid: 2 columns on mobile, 3 on tablets, 4 on desktop */}
      <div className="row g-3 g-md-4 row-cols-2 row-cols-md-3 row-cols-lg-4">
        {products.map((product) => (
          <div key={product.id} className="col">
            <div className="card h-100 shop-card border-0 shadow-sm">
              <Link to={`/product/${product.id}`} className="img-wrapper">
                <img 
                  src={product.imageUrl} 
                  className="card-img-top h-100 w-100" 
                  alt={product.title}
                  style={{ objectFit: 'cover' }}
                />
              </Link>
              
              <div className="card-body d-flex flex-column p-3">
                <span className="category-badge text-uppercase fw-bold mb-1">
                  {product.category || 'General'}
                </span>
                
                <Link to={`/product/${product.id}`} className="text-decoration-none text-dark mb-2">
                  <h5 className="product-title fw-bold mb-0">{product.title}</h5>
                </Link>
                
                <p className="fs-5 fw-bold text-primary mb-3 mt-auto">
                  ${product.price}
                </p>
                
                <div className="d-grid">
                  <Link to={`/product/${product.id}`} className="btn btn-dark btn-sm rounded-pill py-2 fw-bold">
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}