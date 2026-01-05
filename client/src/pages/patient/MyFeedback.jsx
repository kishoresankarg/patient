import React, { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { feedbackAPI } from '../../services/api'
import toast from 'react-hot-toast'
import {
  PlusIcon,
  EyeIcon,
  PencilIcon,
  ChatBubbleLeftRightIcon,
  StarIcon,
  CalendarIcon,
  DocumentTextIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  PaperAirplaneIcon
} from '@heroicons/react/24/outline'

const MyFeedback = () => {
  const { user } = useAuth()
  const [selectedFeedback, setSelectedFeedback] = useState(null)
  const [showDetails, setShowDetails] = useState(false)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [filterStatus, setFilterStatus] = useState('all')
  const queryClient = useQueryClient()

  const { data: feedbackData, isLoading } = useQuery(
    ['my-feedback'],
    () => feedbackAPI.getMyFeedback(),
    { 
      enabled: user?.role === 'patient',
      // Add fallback data for testing
      initialData: {
        data: [
          {
            _id: '1',
            title: 'Session Feedback',
            message: 'Great session today! The exercises were very helpful.',
            status: 'submitted',
            rating: 5,
            createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          },
          {
            _id: '2',
            title: 'Therapy Experience',
            message: 'The therapy plan is working well for me.',
            status: 'reviewed',
            rating: 4,
            createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
          }
        ]
      }
    }
  )

  const createFeedbackMutation = useMutation(
    (feedbackData) => feedbackAPI.create(feedbackData),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['my-feedback'])
        toast.success('Feedback submitted successfully!')
        setIsAddModalOpen(false)
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to submit feedback')
      }
    }
  )

  const feedbackArray = Array.isArray(feedbackData?.data) ? feedbackData.data : [];
  const filteredFeedback = feedbackArray.filter(feedback => {
    const matchesStatus = filterStatus === 'all' || feedback.status === filterStatus
    return matchesStatus
  });

  const handleViewDetails = (feedback) => {
    setSelectedFeedback(feedback)
    setShowDetails(true)
  }

  const getStatusBadge = (status) => {
    const statusConfig = {
      submitted: { bg: 'bg-blue-100', text: 'text-blue-800', icon: PaperAirplaneIcon },
      reviewed: { bg: 'bg-success-100', text: 'text-success-800', icon: CheckCircleIcon },
      pending: { bg: 'bg-warning-100', text: 'text-warning-800', icon: ExclamationTriangleIcon },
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

  const renderStars = (rating) => {
    return (
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <StarIcon
            key={star}
            className={`h-4 w-4 ${
              star <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
            }`}
          />
        ))}
        <span className="ml-2 text-sm text-gray-600">({rating}/5)</span>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="card">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">My Feedback</h1>
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="card">
                  <div className="h-20 bg-gray-200 rounded mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              ))}
            </div>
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
            <h1 className="text-2xl font-bold text-gray-900">My Feedback</h1>
            <p className="text-gray-600 mt-1">Submit feedback about your therapy experience</p>
          </div>
          <div className="mt-4 sm:mt-0 flex space-x-2">
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="btn-primary flex items-center"
            >
              <PlusIcon className="h-4 w-4 mr-2" />
              Submit Feedback
            </button>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">All Feedback</option>
              <option value="submitted">Submitted</option>
              <option value="reviewed">Reviewed</option>
              <option value="pending">Pending</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                <ChatBubbleLeftRightIcon className="h-5 w-5 text-primary-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Feedback</p>
              <p className="text-2xl font-semibold text-gray-900">{filteredFeedback.length}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <PaperAirplaneIcon className="h-5 w-5 text-blue-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Submitted</p>
              <p className="text-2xl font-semibold text-gray-900">
                {filteredFeedback.filter(f => f.status === 'submitted').length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-success-100 rounded-lg flex items-center justify-center">
                <CheckCircleIcon className="h-5 w-5 text-success-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Reviewed</p>
              <p className="text-2xl font-semibold text-gray-900">
                {filteredFeedback.filter(f => f.status === 'reviewed').length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-warning-100 rounded-lg flex items-center justify-center">
                <StarIcon className="h-5 w-5 text-warning-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Avg Rating</p>
              <p className="text-2xl font-semibold text-gray-900">
                {filteredFeedback.length > 0 
                  ? (filteredFeedback.reduce((sum, f) => sum + (f.rating || 0), 0) / filteredFeedback.length).toFixed(1)
                  : '0.0'
                }
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Feedback List */}
      <div className="card">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Feedback</h2>
        
        {filteredFeedback.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <ChatBubbleLeftRightIcon className="h-8 w-8 text-gray-400" />
            </div>
            <p className="text-gray-500 text-lg">No feedback found</p>
            <p className="text-gray-400 text-sm mt-1">
              {filterStatus !== 'all' 
                ? 'No feedback matches your current filter'
                : 'Submit your first feedback to get started'
              }
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFeedback.map((feedback) => (
              <div key={feedback._id} className="card hover:shadow-lg transition-shadow duration-200">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                      <ChatBubbleLeftRightIcon className="h-4 w-4 text-primary-600" />
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-900">Feedback</h3>
                      <p className="text-xs text-gray-500">#{feedback._id.slice(-6)}</p>
                    </div>
                  </div>
                  {getStatusBadge(feedback.status)}
                </div>
                
                <div className="mb-4">
                  <h4 className="text-lg font-medium text-gray-900 mb-2">{feedback.title}</h4>
                  <p className="text-sm text-gray-600 line-clamp-2">{feedback.message}</p>
                </div>
                
                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-500">
                    <CalendarIcon className="h-4 w-4 mr-2" />
                    <span>Submitted: {new Date(feedback.createdAt).toLocaleDateString()}</span>
                  </div>
                  {feedback.rating && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Rating:</span>
                      {renderStars(feedback.rating)}
                    </div>
                  )}
                </div>
                
                <div className="pt-3 border-t border-gray-100">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleViewDetails(feedback)}
                      className="flex-1 btn-primary text-sm py-2"
                    >
                      <EyeIcon className="h-4 w-4 mr-1" />
                      View Details
                    </button>
                    {feedback.status === 'draft' && (
                      <button className="flex-1 btn-secondary text-sm py-2">
                        <PencilIcon className="h-4 w-4 mr-1" />
                        Edit
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Feedback Details Modal */}
      {showDetails && selectedFeedback && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Feedback Details</h3>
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
                  <h4 className="font-medium text-gray-900">{selectedFeedback.title}</h4>
                  <p className="text-sm text-gray-500">{selectedFeedback.message}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Status:</span>
                    <div className="mt-1">{getStatusBadge(selectedFeedback.status)}</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Submitted:</span>
                    <p className="font-medium">{new Date(selectedFeedback.createdAt).toLocaleDateString()}</p>
                  </div>
                  {selectedFeedback.rating && (
                    <div className="col-span-2">
                      <span className="text-gray-500">Rating:</span>
                      <div className="mt-1">{renderStars(selectedFeedback.rating)}</div>
                    </div>
                  )}
                </div>
                
                <div className="pt-4 border-t">
                  <div className="flex space-x-2">
                    <button className="flex-1 btn-primary text-sm py-2">
                      Edit Feedback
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

      {/* Add Feedback Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Submit Feedback</h3>
                <button
                  onClick={() => setIsAddModalOpen(false)}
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
                  <label className="form-label">Feedback Title</label>
                  <input
                    type="text"
                    placeholder="Enter feedback title"
                    className="input-field"
                  />
                </div>
                
                <div>
                  <label className="form-label">Rating</label>
                  <div className="flex items-center space-x-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        className="text-gray-300 hover:text-yellow-400"
                      >
                        <StarIcon className="h-6 w-6" />
                      </button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="form-label">Message</label>
                  <textarea
                    placeholder="Share your feedback about the therapy experience"
                    rows="4"
                    className="input-field"
                  />
                </div>
                
                <div className="pt-4 border-t">
                  <div className="flex space-x-2">
                    <button className="flex-1 btn-primary text-sm py-2">
                      Submit Feedback
                    </button>
                    <button 
                      onClick={() => setIsAddModalOpen(false)}
                      className="flex-1 btn-secondary text-sm py-2"
                    >
                      Cancel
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

export default MyFeedback
