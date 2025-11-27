import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { logout } from "../utills/auth";
import './Navbar.css'

function Navbar() {
    const [isDropdownOpen, setDropdownOpen] = useState(false);
    const navigate = useNavigate();
    const dropdownRef = useRef(null);

    // Close dropdown if clicked outside
    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setDropdownOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleLogout = () => {
        logout();
         navigate("/", { replace: true });
    };

    return (
        <nav className="navbar">
            {/* Logo in the center or wherever */}
            <Link to="/home" className="logo">
                MySocialApp
            </Link>

            {/* Right side nav buttons */}
            <div className="subDiv">
                <Link to="/create-post" className="btn-create-post">
                    Create Post
                </Link>

              <Link to="/my-posts" className="btn-my-post">My Posts</Link>

               {/* ✅ New Follow Requests Button */}
                <Link to="/follow-requests" className="btn-follow-requests">
                    Follow Requests
                </Link>
                
                {/* Dropdown Menu on left */}
                <div className="dropdown" ref={dropdownRef}>
                    <button
                        onClick={() => setDropdownOpen((prev) => !prev)}
                        className="dropdown-toggle"
                    >
                        ☰ {/* Hamburger icon, you can replace with any icon */}
                    </button>

                    {isDropdownOpen && (
                        <div className="dropdown-menu">
                            <Link to="/profile" className="dropdown-item" onClick={() => navigate('/profile')}>
                                Profile
                            </Link>
                            <button className="dropdown-item" onClick={handleLogout}>
                                Logout
                            </button>
                        </div>
                    )}
                </div>
            </div>

        </nav>
    );
}

export default Navbar;
