// src/components/Loader.jsx
import React from 'react';
import './loader.css'; // We'll define styles here

const Loader = () => {
  return (
    <div className="loader-overlay">
      <div className="spinner"></div>
    </div>
  );
};

export default Loader;
