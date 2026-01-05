import React, { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { feedbackAPI, patientsAPI, therapistsAPI } from '../services/api'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import {
  EyeIcon,
  ChatBubbleLeftRightIcon,
  StarIcon,
  UserIcon,
  CalendarIcon,
  CheckIcon,
  XMarkIcon
} from '@heroicons/react/24/outline'

const Feedback = () => {
  const { user } = useAuth()
  const [selectedFeedback, setSelectedFeedback] = useState(null)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [isRespondModalOpen, setIsRespondModalOpen] = useState(false)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [ratingFilter, setRatingFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const queryClient = useQueryClient()

  // Fetch feedback data
  const { data: feedbackData, isLoading: feedbackLoading } = useQuery(
    ['feedback'],
    () => feedbackAPI.getAll(),
    { enabled: !!user }
  )

  // Fetch patients for reference
  const { data: patientsData } = useQuery(
    ['patients'],
    () => patientsAPI.getAll(),
    { enabled: ['supervisor', 'therapist'].includes(user?.role) }
  )

  // Mutations
  const createFeedbackMutation = useMutation(
    (feedbackData) => feedbackAPI.create(feedbackData),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['feedback'])
        toast.success('Feedback submitted successfully!')
        setIsCreateModalOpen(false)
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to submit feedback')
      }
    }
  )

  const respondToFeedbackMutation = useMutation(
    ({ id, response }) => feedbackAPI.respond(id, response),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['feedback'])
        toast.success('Response sent successfully!')
        setIsRespondModalOpen(false)
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to send response')
      }
    }
  )

  // Filter and search feedback
  const feedbackArray = Array.isArray(feedbackData?.data) ? feedbackData.data : [];
  const filteredFeedback = feedbackArray.filter(feedback => {
    const matchesSearch = feedback.patient?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         feedback.patient?.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         feedback.therapist?.firstName?.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesRating = ratingFilter === 'all' || feedback.rating === parseInt(ratingFilter)
    const matchesStatus = statusFilter === 'all' || feedback.status === statusFilter
    
    return matchesSearch && matchesRating && matchesStatus
  }) || []

  const handleCreateFeedback = (formData) => {
    createFeedbackMutation.mutate(formData)
  }

  const handleRespondToFeedback = (response) => {
    respondToFeedbackMutation.mutate({ id: selectedFeedback._id, response })
  }

  const getRatingStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <StarIcon
        key={i}
        className={`h-4 w-4 ${
          i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
        }`}
      />
    ))
  }

  const getStatusBadge = (status) => {
    const statusConfig = {
      'pending': { color: 'warning', text: 'Pending Response' },
      'responded': { color: 'success', text: 'Responded' },
      'resolved': { color: 'info', text: 'Resolved' }
    }
    
    const config = statusConfig[status] || { color: 'info', text: status }
    return <span className={`badge badge-${config.color}`}>{config.text}</span>
  }

  if (feedbackLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Patient Feedback</h1>
          <p className="text-gray-600">Monitor patient feedback and manage responses</p>
        </div>
        {user?.role === 'patient' && (
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="btn-primary"
          >
            Submit Feedback
          </button>
        )}
      </div>

      {/* Filters and Search */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <input
              type="text"
              placeholder="Search by patient or therapist name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <select
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
              className="input-field"
            >
              <option value="all">All Ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
          </div>
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending Response</option>
              <option value="responded">Responded</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
        </div>
      </div>

      {/* Feedback Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredFeedback.map((feedback) => (
          <div key={feedback._id} className="card hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center mb-2">
                  {getRatingStars(feedback.rating)}
                  <span className="ml-2 text-sm text-gray-600">({feedback.rating}/5)</span>
                </div>
                <div className="flex items-center text-sm text-gray-500 mb-2">
                  <UserIcon className="h-4 w-4 mr-1" />
                  {feedback.patient?.firstName} {feedback.patient?.lastName}
                </div>
                <div className="flex items-center text-sm text-gray-500 mb-2">
                  <ChatBubbleLeftRightIcon className="h-4 w-4 mr-1" />
                  {feedback.therapist?.firstName} {feedback.therapist?.lastName}
                </div>
                <div className="flex items-center text-sm text-gray-500 mb-3">
                  <CalendarIcon className="h-4 w-4 mr-1" />
                  {new Date(feedback.createdAt).toLocaleDateString()}
                </div>
              </div>
              <div className="ml-2">
                {getStatusBadge(feedback.status)}
              </div>
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-600 line-clamp-3">
                {feedback.message || 'No feedback message provided'}
              </p>
            </div>

            <div className="flex space-x-2">
              <button
                onClick={() => {
                  setSelectedFeedback(feedback)
                  setIsViewModalOpen(true)
                }}
                className="btn-secondary flex-1 flex items-center justify-center gap-2"
              >
                <EyeIcon className="h-4 w-4" />
                View Details
              </button>
              
              {user?.role === 'therapist' && feedback.status === 'pending' && (
                <button
                  onClick={() => {
                    setSelectedFeedback(feedback)
                    setIsRespondModalOpen(true)
                  }}
                  className="text-blue-600 hover:text-blue-800 p-2"
                  title="Respond to Feedback"
                >
                  <ChatBubbleLeftRightIcon className="h-5 w-5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* View Feedback Modal */}
      {isViewModalOpen && selectedFeedback && (
        <ViewFeedbackModal
          isOpen={isViewModalOpen}
          onClose={() => setIsViewModalOpen(false)}
          feedback={selectedFeedback}
        />
      )}

      {/* Respond to Feedback Modal */}
      {isRespondModalOpen && selectedFeedback && (
        <RespondFeedbackModal
          isOpen={isRespondModalOpen}
          onClose={() => setIsRespondModalOpen(false)}
          onSubmit={handleRespondToFeedback}
          feedback={selectedFeedback}
        />
      )}

      {/* Create Feedback Modal */}
      {isCreateModalOpen && (
        <CreateFeedbackModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onSubmit={handleCreateFeedback}
        />
      )}
    </div>
  )
}

// View Feedback Modal Component
const ViewFeedbackModal = ({ isOpen, onClose, feedback }) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-medium text-gray-900">Feedback Details</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Feedback Information</h4>
              <div className="space-y-2 text-sm text-gray-600">
                <p><strong>Date:</strong> {new Date(feedback.createdAt).toLocaleDateString()}</p>
                <p><strong>Rating:</strong> {feedback.rating}/5</p>
                <p><strong>Status:</strong> {feedback.status}</p>
                <p><strong>Category:</strong> {feedback.category || 'General'}</p>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-2">Participants</h4>
              <div className="space-y-2 text-sm text-gray-600">
                <p><strong>Patient:</strong> {feedback.patient?.firstName} {feedback.patient?.lastName}</p>
                <p><strong>Patient Email:</strong> {feedback.patient?.email}</p>
                <p><strong>Therapist:</strong> {feedback.therapist?.firstName} {feedback.therapist?.lastName}</p>
                <p><strong>Therapist Email:</strong> {feedback.therapist?.email}</p>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <h4 className="font-medium text-gray-900 mb-2">Feedback Message</h4>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">{feedback.message}</p>
            </div>
          </div>

          {feedback.response && (
            <div className="mt-6">
              <h4 className="font-medium text-gray-900 mb-2">Therapist Response</h4>
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-gray-600">{feedback.response}</p>
                <p className="text-xs text-gray-500 mt-2">
                  Responded on: {new Date(feedback.respondedAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <button onClick={onClose} className="btn-secondary">
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// Respond to Feedback Modal Component
const RespondFeedbackModal = ({ isOpen, onClose, onSubmit, feedback }) => {
  const [response, setResponse] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (response.trim()) {
      onSubmit(response)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Respond to Feedback</h3>
          <p className="text-gray-600 mb-4">
            Respond to feedback from {feedback.patient?.firstName} {feedback.patient?.lastName}
          </p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <textarea
              placeholder="Your response..."
              value={response}
              onChange={(e) => setResponse(e.target.value)}
              className="input-field"
              rows="4"
              required
            />
            <div className="flex space-x-4">
              <button type="submit" className="btn-primary flex-1">
                Send Response
              </button>
              <button type="button" onClick={onClose} className="btn-secondary flex-1">
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

// Create Feedback Modal Component
const CreateFeedbackModal = ({ isOpen, onClose, onSubmit }) => {
  const { user } = useAuth()
  const [formData, setFormData] = useState({
    therapist: '',
    rating: 5,
    comment: '',
    categories: [
      { category: 'communication', score: 5 },
      { category: 'professionalism', score: 5 },
      { category: 'effectiveness', score: 5 },
      { category: 'punctuality', score: 5 }
    ],
    strengths: [''],
    areasForImprovement: [''],
    wouldRecommend: true,
    anonymous: false
  })

  // Fetch therapists for patient to select from
  const { data: therapistsData } = useQuery(
    ['therapists'],
    () => therapistsAPI.getAll(),
    { enabled: isOpen }
  )

  const handleSubmit = (e) => {
    e.preventDefault()
    // Filter out empty strings from arrays
    const cleanedData = {
      ...formData,
      strengths: formData.strengths.filter(s => s.trim() !== ''),
      areasForImprovement: formData.areasForImprovement.filter(a => a.trim() !== '')
    }
    onSubmit(cleanedData)
  }

  const updateCategory = (index, score) => {
    const updatedCategories = formData.categories.map((cat, i) => 
      i === index ? { ...cat, score: parseInt(score) } : cat
    )
    setFormData({ ...formData, categories: updatedCategories })
  }

  const addStrength = () => {
    setFormData({ ...formData, strengths: [...formData.strengths, ''] })
  }

  const updateStrength = (index, value) => {
    const updatedStrengths = formData.strengths.map((strength, i) => 
      i === index ? value : strength
    )
    setFormData({ ...formData, strengths: updatedStrengths })
  }

  const addImprovement = () => {
    setFormData({ ...formData, areasForImprovement: [...formData.areasForImprovement, ''] })
  }

  const updateImprovement = (index, value) => {
    const updatedImprovements = formData.areasForImprovement.map((improvement, i) => 
      i === index ? value : improvement
    )
    setFormData({ ...formData, areasForImprovement: updatedImprovements })
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <h3 className="text-xl font-medium text-gray-900 mb-4">Submit Feedback</h3>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Therapist Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Select Therapist</label>
              <select
                value={formData.therapist}
                onChange={(e) => setFormData({...formData, therapist: e.target.value})}
                className="input-field"
                required
              >
                <option value="">Choose your therapist</option>
                {(therapistsData?.data || []).map(therapist => (
                  <option key={therapist._id} value={therapist._id}>
                    {therapist.firstName} {therapist.lastName}
                  </option>
                ))}
              </select>
            </div>

            {/* Overall Rating */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Overall Rating</label>
              <div className="flex items-center space-x-2">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setFormData({...formData, rating: star})}
                    className={`p-1 ${star <= formData.rating ? 'text-yellow-400' : 'text-gray-300'}`}
                  >
                    <StarIcon className="h-8 w-8 fill-current" />
                  </button>
                ))}
                <span className="ml-2 text-sm text-gray-600">({formData.rating}/5)</span>
              </div>
            </div>

            {/* Category Ratings */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category Ratings</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {formData.categories.map((category, index) => (
                  <div key={category.category} className="flex items-center justify-between p-3 border rounded-lg">
                    <span className="capitalize text-sm font-medium">
                      {category.category.replace('-', ' ')}
                    </span>
                    <select
                      value={category.score}
                      onChange={(e) => updateCategory(index, e.target.value)}
                      className="ml-2 border rounded px-2 py-1"
                    >
                      {[1, 2, 3, 4, 5].map(score => (
                        <option key={score} value={score}>{score}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>

            {/* Comment */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Comments</label>
              <textarea
                value={formData.comment}
                onChange={(e) => setFormData({...formData, comment: e.target.value})}
                className="input-field"
                rows="4"
                placeholder="Share your experience and any additional feedback..."
              />
            </div>

            {/* Strengths */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">Strengths</label>
                <button type="button" onClick={addStrength} className="btn-secondary text-sm">
                  Add Strength
                </button>
              </div>
              {formData.strengths.map((strength, index) => (
                <input
                  key={index}
                  type="text"
                  value={strength}
                  onChange={(e) => updateStrength(index, e.target.value)}
                  className="input-field mb-2"
                  placeholder="What did your therapist do well?"
                />
              ))}
            </div>

            {/* Areas for Improvement */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">Areas for Improvement</label>
                <button type="button" onClick={addImprovement} className="btn-secondary text-sm">
                  Add Area
                </button>
              </div>
              {formData.areasForImprovement.map((improvement, index) => (
                <input
                  key={index}
                  type="text"
                  value={improvement}
                  onChange={(e) => updateImprovement(index, e.target.value)}
                  className="input-field mb-2"
                  placeholder="What could be improved?"
                />
              ))}
            </div>

            {/* Recommendation and Anonymous */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="wouldRecommend"
                  checked={formData.wouldRecommend}
                  onChange={(e) => setFormData({...formData, wouldRecommend: e.target.checked})}
                  className="mr-2"
                />
                <label htmlFor="wouldRecommend" className="text-sm text-gray-700">
                  I would recommend this therapist
                </label>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="anonymous"
                  checked={formData.anonymous}
                  onChange={(e) => setFormData({...formData, anonymous: e.target.checked})}
                  className="mr-2"
                />
                <label htmlFor="anonymous" className="text-sm text-gray-700">
                  Submit anonymously
                </label>
              </div>
            </div>

            <div className="flex space-x-4">
              <button type="submit" className="btn-primary flex-1">
                Submit Feedback
              </button>
              <button type="button" onClick={onClose} className="btn-secondary flex-1">
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Feedback
