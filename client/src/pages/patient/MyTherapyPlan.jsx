import React, { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { useQuery } from 'react-query'
import { therapyPlansAPI } from '../../services/api'
import {
  EyeIcon,
  CalendarIcon,
  ClockIcon,
  UserIcon,
  ClipboardDocumentListIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ChartBarIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline'

const MyTherapyPlan = () => {
  const { user } = useAuth()
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [showDetails, setShowDetails] = useState(false)

  const { data: planData, isLoading } = useQuery(
    ['my-therapy-plan'],
    () => therapyPlansAPI.getMyPlan(),
    { 
      enabled: user?.role === 'patient',
      // Add fallback data for testing
      initialData: {
        data: {
          _id: '1',
          title: 'Speech Therapy Plan',
          description: 'Comprehensive plan to improve speech clarity and communication skills',
          status: 'active',
          startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          duration: '12 weeks',
          progress: '25%',
          therapist: {
            user: {
              firstName: 'Dr. Sarah',
              lastName: 'Johnson'
            }
          },
          goals: [
            {
              title: 'Improve Speech Clarity',
              description: 'Work on pronunciation and articulation'
            },
            {
              title: 'Enhance Communication',
              description: 'Build confidence in speaking situations'
            }
          ],
          exercises: [
            {
              name: 'Tongue Twisters',
              description: 'Practice difficult sound combinations',
              duration: 10
            },
            {
              name: 'Breathing Exercises',
              description: 'Improve breath control for speech',
              duration: 15
            }
          ]
        }
      }
    }
  )

  const handleViewDetails = (plan) => {
    setSelectedPlan(plan)
    setShowDetails(true)
  }

  const getStatusBadge = (status) => {
    const statusConfig = {
      active: { bg: 'bg-success-100', text: 'text-success-800', icon: CheckCircleIcon },
      pending: { bg: 'bg-warning-100', text: 'text-warning-800', icon: ExclamationTriangleIcon },
      completed: { bg: 'bg-primary-100', text: 'text-primary-800', icon: CheckCircleIcon },
      draft: { bg: 'bg-gray-100', text: 'text-gray-800', icon: DocumentTextIcon }
    }
    
    const config = statusConfig[status] || statusConfig.draft
    const Icon = config.icon
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        <Icon className="h-3 w-3 mr-1" />
        {status}
      </span>
    )
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="card">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">My Therapy Plan</h1>
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
            <div className="h-32 bg-gray-200 rounded mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Therapy Plan</h1>
            <p className="text-gray-600 mt-1">View your personalized therapy plan and progress</p>
          </div>
          <div className="mt-4 sm:mt-0">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-success-500 rounded-full"></div>
              <span className="text-sm text-gray-500">Plan Status: Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* Plan Overview */}
      {planData?.data ? (
        <div className="card">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">{planData.data.title}</h2>
              <p className="text-gray-600">{planData.data.description}</p>
            </div>
            {getStatusBadge(planData.data.status)}
          </div>

          {/* Plan Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="bg-primary-50 rounded-lg p-4">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                    <CalendarIcon className="h-5 w-5 text-primary-600" />
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Start Date</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {new Date(planData.data.startDate).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-success-50 rounded-lg p-4">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-success-100 rounded-lg flex items-center justify-center">
                    <ClockIcon className="h-5 w-5 text-success-600" />
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Duration</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {planData.data.duration || '12 weeks'}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-warning-50 rounded-lg p-4">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-warning-100 rounded-lg flex items-center justify-center">
                    <ChartBarIcon className="h-5 w-5 text-warning-600" />
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Progress</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {planData.data.progress || '25%'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Therapist Information */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-3">Assigned Therapist</h3>
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                <span className="text-primary-600 font-semibold text-lg">
                  {planData.data.therapist?.user?.firstName?.[0]}{planData.data.therapist?.user?.lastName?.[0]}
                </span>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">
                  {planData.data.therapist?.user?.firstName} {planData.data.therapist?.user?.lastName}
                </h4>
                <p className="text-sm text-gray-500">{planData.data.therapist?.user?.email}</p>
                <p className="text-xs text-gray-400">Speech Therapist</p>
              </div>
            </div>
          </div>

          {/* Goals and Objectives */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-3">Goals & Objectives</h3>
            <div className="space-y-3">
              {planData.data.goals?.map((goal, index) => (
                <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                  <CheckCircleIcon className="h-5 w-5 text-success-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{goal.title}</p>
                    <p className="text-sm text-gray-600">{goal.description}</p>
                  </div>
                </div>
              )) || (
                <div className="text-center py-4">
                  <p className="text-gray-500">No specific goals defined yet</p>
                </div>
              )}
            </div>
          </div>

          {/* Exercises and Activities */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-3">Recommended Exercises</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {planData.data.exercises?.map((exercise, index) => (
                <div key={index} className="card">
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                      <ClipboardDocumentListIcon className="h-4 w-4 text-primary-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{exercise.name}</h4>
                      <p className="text-sm text-gray-600">{exercise.description}</p>
                      <div className="mt-2 flex items-center text-xs text-gray-500">
                        <ClockIcon className="h-3 w-3 mr-1" />
                        <span>{exercise.duration} minutes</span>
                      </div>
                    </div>
                  </div>
                </div>
              )) || (
                <div className="col-span-2 text-center py-4">
                  <p className="text-gray-500">No exercises assigned yet</p>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <button
              onClick={() => handleViewDetails(planData.data)}
              className="btn-primary flex items-center"
            >
              <EyeIcon className="h-4 w-4 mr-2" />
              View Full Plan
            </button>
            <button className="btn-secondary flex items-center">
              <DocumentTextIcon className="h-4 w-4 mr-2" />
              Download Plan
            </button>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <ClipboardDocumentListIcon className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Therapy Plan Assigned</h3>
            <p className="text-gray-500 mb-4">
              You don't have a therapy plan assigned yet. Your therapist will create one for you.
            </p>
            <div className="flex justify-center space-x-3">
              <button className="btn-primary">
                Contact Therapist
              </button>
              <button className="btn-secondary">
                View Progress
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Plan Details Modal */}
      {showDetails && selectedPlan && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Therapy Plan Details</h3>
                <button
                  onClick={() => setShowDetails(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <span className="sr-only">Close</span>
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900">{selectedPlan.title}</h4>
                  <p className="text-sm text-gray-500">{selectedPlan.description}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Status:</span>
                    <div className="mt-1">{getStatusBadge(selectedPlan.status)}</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Start Date:</span>
                    <p className="font-medium">{new Date(selectedPlan.startDate).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Duration:</span>
                    <p className="font-medium">{selectedPlan.duration || '12 weeks'}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Progress:</span>
                    <p className="font-medium">{selectedPlan.progress || '25%'}</p>
                  </div>
                </div>
                
                <div className="pt-4 border-t">
                  <div className="flex space-x-2">
                    <button className="flex-1 btn-primary text-sm py-2">
                      View Sessions
                    </button>
                    <button className="flex-1 btn-secondary text-sm py-2">
                      Contact Therapist
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MyTherapyPlan
