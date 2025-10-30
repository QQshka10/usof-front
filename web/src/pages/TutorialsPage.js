import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { tutorialsService } from '../services/tutorialsService';
import './TutorialsPage.css';

const TutorialsPage = () => {
  const [tutorials, setTutorials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    fetchTutorials();
  }, []);

  const fetchTutorials = async () => {
    try {
      setLoading(true);
      const response = await tutorialsService.getTutorials();
      setTutorials(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load tutorials');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTutorial = async (tutorialId) => {
    if (!window.confirm('Are you sure you want to delete this tutorial?')) {
      return;
    }

    try {
      await tutorialsService.deleteTutorial(tutorialId);
      setTutorials(tutorials.filter(tutorial => tutorial.id !== tutorialId));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete tutorial');
    }
  };

  if (loading) {
    return (
      <div className="tutorials-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading tutorials...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="tutorials-page">
        <div className="error-container">
          <h2>Error</h2>
          <p>{error}</p>
          <button onClick={fetchTutorials} className="retry-button">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="tutorials-page">
      <div className="tutorials-header">
        <h1>Money making tutorials</h1>
        <p>Learn from the best resources and improve your skills</p>
      </div>

      {tutorials.length === 0 ? (
        <div className="no-tutorials">
          <div className="no-tutorials-icon">📚</div>
          <h3>No tutorials available</h3>
          <p>Check back later for new learning resources</p>
        </div>
      ) : (
        <div className="tutorials-grid">
          {tutorials.map((tutorial) => (
            <div key={tutorial.id} className="tutorial-card">
              <div className="tutorial-content">
                <h3 className="tutorial-title">{tutorial.title}</h3>
                {tutorial.description && (
                  <p className="tutorial-description">{tutorial.description}</p>
                )}
                <div className="tutorial-meta">
                  <span className="tutorial-date">
                    Added: {new Date(tutorial.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
              
              <div className="tutorial-actions">
                <a 
                  href={tutorial.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="tutorial-link"
                >
                  Open Tutorial
                </a>
                
                {user?.role === 'admin' && (
                  <button 
                    onClick={() => handleDeleteTutorial(tutorial.id)}
                    className="delete-tutorial-btn"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TutorialsPage;