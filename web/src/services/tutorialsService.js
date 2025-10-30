import api from './api';

export const tutorialsService = {
  getTutorials: () => api.get('/tutorials'),
  createTutorial: (tutorialData) => api.post('/tutorials', tutorialData),
  deleteTutorial: (tutorialId) => api.delete(`/tutorials/${tutorialId}`)
};