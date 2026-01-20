import React, { useEffect, useRef, useState } from 'react';
import { Carousel } from 'bootstrap';
import { db } from '../../firebase/config';
import { collection, getDocs } from 'firebase/firestore';

export default function Slide() {
  const carouselRef = useRef(null);
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSlides = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "slide"));
        const slidesData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setSlides(slidesData);
      } catch (error) {
        console.error("Error fetching slides: ", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSlides();
  }, []);

  useEffect(() => {
    let bsCarousel = null;
    if (carouselRef.current && slides.length > 0) {
      bsCarousel = new Carousel(carouselRef.current, {
        interval: 5000,
        pause: false
      });
    }
    return () => { if (bsCarousel) bsCarousel.dispose(); };
  }, [slides]);

  if (loading) return <div className="text-center p-5">Loading...</div>;

  return (
    <header ref={carouselRef} id="heroCarousel" className="carousel slide" data-bs-ride="carousel">
      <style>
        {`
          .carousel-item {
            height: 70vh; /* Better for mobile viewing */
            min-height: 400px;
            background-color: #000;
          }
          .slide-img {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            object-fit: cover;
            opacity: 0.6; /* Darkens image so text pops */
          }
          .carousel-caption {
            bottom: 20%;
            text-shadow: 0 2px 10px rgba(0,0,0,0.8);
          }
          @media (min-width: 992px) {
            .carousel-item { height: 85vh; }
          }
        `}
      </style>

      <div className="carousel-inner">
        {slides.map((slide, index) => (
          <div key={slide.id} className={`carousel-item ${index === 0 ? 'active' : ''}`}>
            {/* Background Image */}
            <img 
              src={slide.imageUrl} 
              className="slide-img" 
              alt={slide.title} 
            />
            
            {/* Text Overlay */}
            <div className="carousel-caption container">
              <div className="row justify-content-center">
                <div className="col-12 col-md-8 col-lg-6">
                  <h1 className="display-4 fw-bold mb-2" style={{ letterSpacing: '2px' }}>
                    {slide.title.toUpperCase()}
                  </h1>
                  <p className="lead mb-4 d-none d-sm-block">
                    {slide.description}
                  </p>
                  <a href={slide.link || "#"} className="btn btn-outline-light btn-lg px-5 rounded-0">
                    {slide.buttonText || 'DISCOVER'}
                  </a>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <button className="carousel-control-prev" type="button" data-bs-target="#heroCarousel" data-bs-slide="prev">
        <span className="carousel-control-prev-icon" aria-hidden="true"></span>
      </button>
      <button className="carousel-control-next" type="button" data-bs-target="#heroCarousel" data-bs-slide="next">
        <span className="carousel-control-next-icon" aria-hidden="true"></span>
      </button>
    </header>
  );
}