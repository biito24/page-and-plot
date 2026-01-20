import React, { useEffect, useState } from 'react';
import { Link } from "react-router-dom";
import { db } from '../firebase/config';
import { doc, getDoc } from 'firebase/firestore';

export default function Footer() {
    const [socials, setSocials] = useState({
        facebook: "https://www.facebook.com/si.to.215585",
        telegram: "#",
        tiktok: "#"
    });

    useEffect(() => {
        const fetchSocials = async () => {
            try {
                // Assuming you have a collection 'settings' and a document 'socialMedia'
                const docRef = doc(db, "settings", "socialMedia");
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    setSocials(docSnap.data());
                }
            } catch (error) {
                console.error("Error fetching social links:", error);
            }
        };

        fetchSocials();
    }, []);

    return (
        <footer className="bg-dark text-white py-5 mt-5">
            <style>
                {`
                    .footer-link {
                        color: rgba(255,255,255,0.7);
                        transition: color 0.3s ease;
                        display: block;
                        margin-bottom: 0.75rem;
                    }
                    .footer-link:hover {
                        color: #0d6efd;
                    }
                `}
            </style>
            <div className="container">
                <div className="row g-4">
                    {/* Brand Section */}
                    <div className="col-md-4">
                        <h5 className="fw-bold mb-4">PAGE & PLOT</h5>
                        <p className="text-light" style={{ lineHeight: '1.8' }}>
                            High-quality products delivered to your doorstep. We pride ourselves on customer satisfaction and quality service.
                        </p>
                    </div>

                    {/* Social Links Section */}
                    <div className="col-md-3 offset-md-1">
                        <h6 className="fw-bold mb-4 text-uppercase">Connect With Us</h6>
                        <ul className="list-unstyled">
                            <li>
                                <a href={socials.facebook} target="_blank" rel="noreferrer" className="text-decoration-none footer-link">
                                    <i className="bi bi-facebook me-2"></i> Facebook
                                </a>
                            </li>
                            <li>
                                <a href={socials.telegram} target="_blank" rel="noreferrer" className="text-decoration-none footer-link">
                                    <i className="bi bi-telegram me-2"></i> Telegram
                                </a>
                            </li>
                            <li>
                                <a href={socials.tiktok} target="_blank" rel="noreferrer" className="text-decoration-none footer-link">
                                    <i className="bi bi-tiktok me-2"></i> Tiktok
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Newsletter Section */}
                    <div className="col-md-4">
                        <h6 className="fw-bold mb-4 text-uppercase">Newsletter</h6>
                        <p className="small text-muted mb-3">Subscribe to get special offers and updates.</p>
                        <div className="input-group">
                            <input type="email" className="form-control bg-transparent text-white border-secondary" placeholder="Email Address shadow-none" />
                            <button className="btn btn-primary px-4">Join</button>
                        </div>
                    </div>
                </div>

                <hr className="my-5 opacity-25" />
                
                <div className="row align-items-center">
                    <div className="col-md-6 text-center text-md-start">
                        <p className="small text-muted mb-0">&copy; 2026 Page & Plot Inc. All rights reserved.</p>
                    </div>
                    <div className="col-md-6 text-center text-md-end mt-3 mt-md-0">
                        <Link to="/privacy" className="text-muted small text-decoration-none me-3">Privacy Policy</Link>
                        <Link to="/terms" className="text-muted small text-decoration-none">Terms of Service</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
