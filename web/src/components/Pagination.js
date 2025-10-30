// web/src/components/Pagination.js
import React from 'react';
import './Pagination.css';

const Pagination = ({ currentPage, hasNextPage, onPageChange }) => {
  const handlePrev = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (hasNextPage) {
      onPageChange(currentPage + 1);
    }
  };

  return (
    <div className="pagination">
      <button 
        onClick={handlePrev} 
        disabled={currentPage === 1}
        className="pagination-btn"
        aria-label="Previous page"
      >
        ← Previous
      </button>
      
      <span className="page-info">Page {currentPage}</span>
      
      <button 
        onClick={handleNext} 
        disabled={!hasNextPage}
        className="pagination-btn"
        aria-label="Next page"
      >
        Next →
      </button>
    </div>
  );
};

export default Pagination;