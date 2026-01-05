import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Layout from './components/Layout'

// Supervisor Pages
import Patients from './pages/Patients'
import TherapyPlans from './pages/TherapyPlans'
import ProgressReports from './pages/ProgressReports'
import Feedback from './pages/Feedback'

// Therapist Pages
import MyPatients from './pages/therapist/MyPatients'
import MyTherapyPlans from './pages/therapist/MyTherapyPlans'
import Sessions from './pages/therapist/Sessions'
import MyProgressReports from './pages/therapist/MyProgressReports'

// Patient Pages
import MyTherapyPlan from './pages/patient/MyTherapyPlan'
import MySessions from './pages/patient/MySessions'
import MyProgress from './pages/patient/MyProgress'
import MyFeedback from './pages/patient/MyFeedback'

// Common Pages
import Profile from './pages/Profile'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
  <Route path="/login" element={<Login />} />
  <Route path="/register" element={<Register />} />
      
      {/* Dashboard - Common for all roles */}
      <Route path="/dashboard" element={<Layout><Dashboard /></Layout>} />
      
      {/* Supervisor Routes */}
      <Route path="/patients" element={<Layout><Patients /></Layout>} />
      <Route path="/therapy-plans" element={<Layout><TherapyPlans /></Layout>} />
      <Route path="/progress-reports" element={<Layout><ProgressReports /></Layout>} />
      <Route path="/feedback" element={<Layout><Feedback /></Layout>} />
      
      {/* Therapist Routes */}
      <Route path="/my-patients" element={<Layout><MyPatients /></Layout>} />
      <Route path="/my-therapy-plans" element={<Layout><MyTherapyPlans /></Layout>} />
      <Route path="/sessions" element={<Layout><Sessions /></Layout>} />
      <Route path="/my-progress-reports" element={<Layout><MyProgressReports /></Layout>} />
      
      {/* Patient Routes */}
      <Route path="/my-therapy-plan" element={<Layout><MyTherapyPlan /></Layout>} />
      <Route path="/my-sessions" element={<Layout><MySessions /></Layout>} />
      <Route path="/my-progress" element={<Layout><MyProgress /></Layout>} />
      <Route path="/my-feedback" element={<Layout><MyFeedback /></Layout>} />
      
      {/* Common Routes */}
      <Route path="/profile" element={<Layout><Profile /></Layout>} />
    </Routes>
  )
}

export default App
