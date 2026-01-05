import axios from 'axios'

// Create axios instance
const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (userData) => api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (profileData) => api.put('/auth/profile', profileData),
  changePassword: (currentPassword, newPassword) => 
    api.put('/auth/change-password', { currentPassword, newPassword }),
}

// Patients API
export const patientsAPI = {
  getAll: () => api.get('/patients'),
  getById: (id) => api.get(`/patients/${id}`),
  create: (patientData) => api.post('/patients', patientData),
  update: (id, patientData) => api.put(`/patients/${id}`, patientData),
  assignTherapist: (id, therapistId) => 
    api.put(`/patients/${id}/assign-therapist`, { therapistId }),
  deactivate: (id) => api.delete(`/patients/${id}`),
  getMyPatients: () => api.get('/patients'),
}

// Therapists API
export const therapistsAPI = {
  getAll: () => api.get('/therapists'),
  getById: (id) => api.get(`/therapists/${id}`),
}

// Therapy Plans API
export const therapyPlansAPI = {
  getAll: () => api.get('/therapy-plans'),
  getById: (id) => api.get(`/therapy-plans/${id}`),
  create: (planData) => api.post('/therapy-plans', planData),
  approve: (id, notes) => api.put(`/therapy-plans/${id}/approve`, { notes }),
  reject: (id, rejectionReason) => 
    api.put(`/therapy-plans/${id}/reject`, { rejectionReason }),
  getMyPlan: () => api.get('/therapy-plans'),
  getMyPlans: () => api.get('/therapy-plans'),
}

// Sessions API
export const sessionsAPI = {
  getAll: () => api.get('/sessions'),
  getById: (id) => api.get(`/sessions/${id}`),
  create: (sessionData) => api.post('/sessions', sessionData),
  update: (id, sessionData) => api.put(`/sessions/${id}`, sessionData),
  getMySessions: () => api.get('/sessions'),
}

// Progress Reports API
export const progressReportsAPI = {
  getAll: () => api.get('/progress-reports'),
  getById: (id) => api.get(`/progress-reports/${id}`),
  create: (reportData) => api.post('/progress-reports', reportData),
  getChartData: () => api.get('/progress-reports/charts'),
  getMyReports: () => api.get('/progress-reports'),
}

// Feedback API
export const feedbackAPI = {
  getAll: () => api.get('/feedback'),
  getById: (id) => api.get(`/feedback/${id}`),
  create: (feedbackData) => api.post('/feedback', feedbackData),
  respond: (id, response) => api.put(`/feedback/${id}/respond`, { response }),
  getStats: () => api.get('/feedback/stats'),
  getMyFeedback: () => api.get('/feedback'),
}

export default api
