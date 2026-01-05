import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useQuery } from 'react-query'
import { patientsAPI, therapistsAPI, therapyPlansAPI, sessionsAPI, progressReportsAPI, feedbackAPI } from '../services/api'
import {
  UsersIcon,
  ClipboardDocumentListIcon,
  ClockIcon,
  ChartBarIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  StarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon
} from '@heroicons/react/24/outline'

const Dashboard = () => {
  const { user } = useAuth()
  const navigate = useNavigate()

  // Fetch data based on user role
  const { data: patientsData } = useQuery(
    ['patients'],
    () => patientsAPI.getAll(),
    { enabled: ['supervisor', 'therapist'].includes(user?.role) }
  )

  const { data: therapistsData } = useQuery(
    ['therapists'],
    () => therapistsAPI.getAll(),
    { enabled: user?.role === 'supervisor' }
  )

  const { data: therapyPlansData } = useQuery(
    ['therapyPlans'],
    () => therapyPlansAPI.getAll(),
    { enabled: !!user }
  )

  const { data: sessionsData } = useQuery(
    ['sessions'],
    () => sessionsAPI.getAll(),
    { enabled: !!user }
  )

  const { data: progressReportsData } = useQuery(
    ['progressReports'],
    () => progressReportsAPI.getAll(),
    { enabled: !!user }
  )

  const { data: feedbackData } = useQuery(
    ['feedback'],
    () => feedbackAPI.getAll(),
    { enabled: !!user }
  )

  const getRoleBasedContent = () => {
    switch (user?.role) {
      case 'supervisor':
        const totalPatients = Array.isArray(patientsData?.data) ? patientsData.data.length : 0
        const totalTherapists = Array.isArray(therapistsData?.data) ? therapistsData.data.length : 0
        const pendingApprovals = Array.isArray(therapyPlansData?.data) 
          ? therapyPlansData.data.filter(plan => plan.status === 'pending-approval').length 
          : 0
        const activePlans = Array.isArray(therapyPlansData?.data) 
          ? therapyPlansData.data.filter(plan => plan.status === 'approved' || plan.status === 'active').length 
          : 0
        const totalSessions = Array.isArray(sessionsData?.data) ? sessionsData.data.length : 0
        const totalReports = Array.isArray(progressReportsData?.data) ? progressReportsData.data.length : 0
        const totalFeedback = Array.isArray(feedbackData?.data) ? feedbackData.data.length : 0

        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="card">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <UsersIcon className="h-8 w-8 text-primary-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Patients</p>
                  <p className="text-2xl font-semibold text-gray-900">{totalPatients}</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ClipboardDocumentListIcon className="h-8 w-8 text-warning-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Pending Approvals</p>
                  <p className="text-2xl font-semibold text-gray-900">{pendingApprovals}</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ChartBarIcon className="h-8 w-8 text-success-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Active Plans</p>
                  <p className="text-2xl font-semibold text-gray-900">{activePlans}</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ClockIcon className="h-8 w-8 text-info-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Sessions</p>
                  <p className="text-2xl font-semibold text-gray-900">{totalSessions}</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <UsersIcon className="h-8 w-8 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Therapists</p>
                  <p className="text-2xl font-semibold text-gray-900">{totalTherapists}</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ChartBarIcon className="h-8 w-8 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Progress Reports</p>
                  <p className="text-2xl font-semibold text-gray-900">{totalReports}</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <StarIcon className="h-8 w-8 text-yellow-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Feedback</p>
                  <p className="text-2xl font-semibold text-gray-900">{totalFeedback}</p>
                </div>
              </div>
            </div>
          </div>
        )

      case 'therapist':
        const assignedPatients = Array.isArray(patientsData?.data) 
          ? patientsData.data.filter(patient => patient.assignedTherapist?._id === user?._id).length 
          : 0
        const upcomingSessions = Array.isArray(sessionsData?.data) 
          ? sessionsData.data.filter(session => 
              new Date(session.sessionDate) > new Date() && session.status === 'scheduled'
            ).length 
          : 0
        const completedSessions = Array.isArray(sessionsData?.data) 
          ? sessionsData.data.filter(session => session.status === 'completed').length 
          : 0
        const myProgressReports = Array.isArray(progressReportsData?.data) ? progressReportsData.data.length : 0
        const therapistFeedback = Array.isArray(feedbackData?.data) ? feedbackData.data.length : 0
        const averageRating = Array.isArray(feedbackData?.data) && feedbackData.data.length > 0 
          ? (feedbackData.data.reduce((sum, fb) => sum + fb.rating, 0) / feedbackData.data.length).toFixed(1)
          : 0

        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="card">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <UsersIcon className="h-8 w-8 text-primary-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Assigned Patients</p>
                  <p className="text-2xl font-semibold text-gray-900">{assignedPatients}</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ClockIcon className="h-8 w-8 text-warning-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Upcoming Sessions</p>
                  <p className="text-2xl font-semibold text-gray-900">{upcomingSessions}</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CheckCircleIcon className="h-8 w-8 text-success-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Completed Sessions</p>
                  <p className="text-2xl font-semibold text-gray-900">{completedSessions}</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ChartBarIcon className="h-8 w-8 text-info-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Progress Reports</p>
                  <p className="text-2xl font-semibold text-gray-900">{myProgressReports}</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <StarIcon className="h-8 w-8 text-yellow-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Average Rating</p>
                  <p className="text-2xl font-semibold text-gray-900">{averageRating}/5</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ClipboardDocumentListIcon className="h-8 w-8 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Feedback</p>
                  <p className="text-2xl font-semibold text-gray-900">{therapistFeedback}</p>
                </div>
              </div>
            </div>
          </div>
        )

      case 'patient':
        const myTherapyPlans = Array.isArray(therapyPlansData?.data) 
          ? therapyPlansData.data.filter(plan => plan.patient?._id === user?._id).length 
          : 0
        const mySessions = Array.isArray(sessionsData?.data) ? sessionsData.data.length : 0
        const myReports = Array.isArray(progressReportsData?.data) ? progressReportsData.data.length : 0
        const patientFeedback = Array.isArray(feedbackData?.data) ? feedbackData.data.length : 0
        const nextSession = Array.isArray(sessionsData?.data) 
          ? sessionsData.data.filter(session => 
              new Date(session.sessionDate) > new Date() && session.status === 'scheduled'
            ).sort((a, b) => new Date(a.sessionDate) - new Date(b.sessionDate))[0]
          : null

        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="card">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ClipboardDocumentListIcon className="h-8 w-8 text-primary-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Therapy Plans</p>
                  <p className="text-2xl font-semibold text-gray-900">{myTherapyPlans}</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ClockIcon className="h-8 w-8 text-warning-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Sessions</p>
                  <p className="text-2xl font-semibold text-gray-900">{mySessions}</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ChartBarIcon className="h-8 w-8 text-success-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Progress Reports</p>
                  <p className="text-2xl font-semibold text-gray-900">{myReports}</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <StarIcon className="h-8 w-8 text-yellow-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Feedback Given</p>
                  <p className="text-2xl font-semibold text-gray-900">{patientFeedback}</p>
                </div>
              </div>
            </div>
          </div>
        )

      default:
        return (
          <div className="card">
            <p className="text-gray-600">Loading user information...</p>
          </div>
        )
    }
  }

  const getQuickActions = () => {
    switch (user?.role) {
      case 'supervisor':
        return (
          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button 
                onClick={() => navigate('/patients')}
                className="btn-primary w-full"
              >
                Manage Patients
              </button>
              <button 
                onClick={() => navigate('/therapy-plans')}
                className="btn-secondary w-full"
              >
                Review Therapy Plans
              </button>
              <button 
                onClick={() => navigate('/progress-reports')}
                className="btn-secondary w-full"
              >
                View Reports
              </button>
              <button 
                onClick={() => navigate('/feedback')}
                className="btn-secondary w-full"
              >
                View Feedback
              </button>
            </div>
          </div>
        )

      case 'therapist':
        return (
          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button 
                onClick={() => navigate('/therapy-plans')}
                className="btn-primary w-full"
              >
                Manage Therapy Plans
              </button>
              <button 
                onClick={() => navigate('/sessions')}
                className="btn-secondary w-full"
              >
                Manage Sessions
              </button>
              <button 
                onClick={() => navigate('/progress-reports')}
                className="btn-secondary w-full"
              >
                Progress Reports
              </button>
              <button 
                onClick={() => navigate('/patients')}
                className="btn-secondary w-full"
              >
                View My Patients
              </button>
            </div>
          </div>
        )

      case 'patient':
        return (
          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button 
                onClick={() => navigate('/patient/my-therapy-plan')}
                className="btn-primary w-full"
              >
                View Therapy Plan
              </button>
              <button 
                onClick={() => navigate('/patient/my-progress')}
                className="btn-secondary w-full"
              >
                Check Progress
              </button>
              <button 
                onClick={() => navigate('/patient/my-feedback')}
                className="btn-secondary w-full"
              >
                My Feedback
              </button>
              <button 
                onClick={() => navigate('/patient/my-sessions')}
                className="btn-secondary w-full"
              >
                My Sessions
              </button>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  if (!user) {
    return (
        <div className="card">
          <p className="text-gray-600">Loading user information...</p>
        </div>
    )
  }

  // Show loading state while data is being fetched
  const isLoading = !patientsData && !therapistsData && !therapyPlansData && !sessionsData && !progressReportsData && !feedbackData
  
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Welcome back, {user?.firstName || 'User'}!
              </h1>
              <p className="text-gray-600 mt-1">
                Loading your {user?.role || 'account'} dashboard...
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    )
  }

  return (
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Welcome back, {user?.firstName || 'User'}!
              </h1>
              <p className="text-gray-600 mt-1">
                Here's what's happening with your {user?.role || 'account'} dashboard today.
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-success-500 rounded-full"></div>
              <span className="text-sm text-gray-500">System Online</span>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        {getRoleBasedContent()}

        {/* Quick Actions */}
        {getQuickActions()}

        {/* Recent Activity */}
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Activity</h3>
          <div className="space-y-4">
            <div className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
              <div className="flex-shrink-0">
                <ClipboardDocumentListIcon className="h-5 w-5 text-primary-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  Welcome to Speech Therapy Platform
                </p>
                <p className="text-sm text-gray-500">
                  Status: <span className="badge badge-success">Active</span>
                </p>
              </div>
              <div className="text-sm text-gray-500">
                {new Date().toLocaleDateString()}
              </div>
            </div>
          </div>
        </div>
      </div>
  )
}

export default Dashboard
