import React, { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { sessionsAPI, patientsAPI, therapistsAPI } from '../services/api'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import {
  PlusIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  CalendarIcon,
  ClockIcon,
  UserIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline'

const Sessions = () => {
  const { user } = useAuth()
  const [selectedSession, setSelectedSession] = useState(null)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('all')
  const queryClient = useQueryClient()

  // Fetch sessions data
  const { data: sessionsData, isLoading: sessionsLoading } = useQuery(
    ['sessions'],
    () => sessionsAPI.getAll(),
    { enabled: !!user }
  )

  // Fetch patients and therapists for reference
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

  // Mutations
  const createSessionMutation = useMutation(
    (sessionData) => sessionsAPI.create(sessionData),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['sessions'])
        toast.success('Session created successfully!')
        setIsCreateModalOpen(false)
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to create session')
      }
    }
  )

  const updateSessionMutation = useMutation(
    ({ id, data }) => sessionsAPI.update(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['sessions'])
        toast.success('Session updated successfully!')
        setIsEditModalOpen(false)
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to update session')
      }
    }
  )

  // Filter and search sessions
  const sessionsArray = Array.isArray(sessionsData?.data) ? sessionsData.data : [];
  const filteredSessions = sessionsArray.filter(session => {
    const matchesSearch = session.patient?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         session.patient?.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         session.therapist?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         session.therapist?.lastName?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || session.status === statusFilter
    let matchesDate = true
    if (dateFilter !== 'all') {
      const sessionDate = new Date(session.sessionDate)
      const today = new Date()
      const tomorrow = new Date(today)
      tomorrow.setDate(tomorrow.getDate() + 1)
      const nextWeek = new Date(today)
      nextWeek.setDate(nextWeek.getDate() + 7)
      switch (dateFilter) {
        case 'today':
          matchesDate = sessionDate.toDateString() === today.toDateString()
          break
        case 'tomorrow':
          matchesDate = sessionDate.toDateString() === tomorrow.toDateString()
          break
        case 'this-week':
          matchesDate = sessionDate >= today && sessionDate <= nextWeek
          break
        case 'past':
          matchesDate = sessionDate < today
          break
        case 'upcoming':
          matchesDate = sessionDate > today
          break
      }
    }
    return matchesSearch && matchesStatus && matchesDate
  });

  const handleCreateSession = (formData) => {
    createSessionMutation.mutate(formData)
  }

  const handleUpdateSession = (formData) => {
    updateSessionMutation.mutate({ id: selectedSession._id, data: formData })
  }

  const getStatusBadge = (status) => {
    const statusConfig = {
      'scheduled': { color: 'info', text: 'Scheduled', icon: ClockIcon },
      'in-progress': { color: 'warning', text: 'In Progress', icon: ExclamationTriangleIcon },
      'completed': { color: 'success', text: 'Completed', icon: CheckCircleIcon },
      'cancelled': { color: 'error', text: 'Cancelled', icon: XCircleIcon },
      'no-show': { color: 'error', text: 'No Show', icon: XCircleIcon }
    }
    
    const config = statusConfig[status] || { color: 'info', text: status, icon: ClockIcon }
    const Icon = config.icon
    
    return (
      <span className={`badge badge-${config.color} flex items-center gap-1`}>
        <Icon className="h-3 w-3" />
        {config.text}
      </span>
    )
  }

  const getDateFilterOptions = () => [
    { value: 'all', label: 'All Dates' },
    { value: 'today', label: 'Today' },
    { value: 'tomorrow', label: 'Tomorrow' },
    { value: 'this-week', label: 'This Week' },
    { value: 'past', label: 'Past Sessions' },
    { value: 'upcoming', label: 'Upcoming Sessions' }
  ]

  if (sessionsLoading) {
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
          <h1 className="text-2xl font-bold text-gray-900">Therapy Sessions</h1>
          <p className="text-gray-600">Monitor and manage therapy sessions</p>
        </div>
        {user?.role === 'therapist' && (
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="btn-primary flex items-center gap-2"
          >
            <PlusIcon className="h-5 w-5" />
            Schedule Session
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
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field"
            >
              <option value="all">All Statuses</option>
              <option value="scheduled">Scheduled</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
              <option value="no-show">No Show</option>
            </select>
          </div>
          <div>
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="input-field"
            >
              {getDateFilterOptions().map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Sessions Table */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Session Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Patient
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Therapist
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date & Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredSessions.map((session) => (
                <tr key={session._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {session.title || 'Therapy Session'}
                      </div>
                      <div className="text-sm text-gray-500">
                        Duration: {session.duration || '60'} min
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-8 w-8">
                        <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">
                          <span className="text-xs font-medium text-primary-600">
                            {session.patient?.firstName?.[0]}{session.patient?.lastName?.[0]}
                          </span>
                        </div>
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900">
                          {session.patient?.firstName} {session.patient?.lastName}
                        </div>
                        <div className="text-sm text-gray-500">
                          Age: {session.patient?.age || 'N/A'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {session.therapist?.firstName} {session.therapist?.lastName}
                    </div>
                    <div className="text-sm text-gray-500">
                      {session.therapist?.email}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {new Date(session.sessionDate).toLocaleDateString()}
                    </div>
                    <div className="text-sm text-gray-500">
                      {session.startTime} - {session.endTime}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(session.status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => {
                          setSelectedSession(session)
                          setIsViewModalOpen(true)
                        }}
                        className="text-primary-600 hover:text-primary-900"
                        title="View Details"
                      >
                        <EyeIcon className="h-4 w-4" />
                      </button>
                      {user?.role === 'therapist' && session.status === 'scheduled' && (
                        <button
                          onClick={() => {
                            setSelectedSession(session)
                            setIsEditModalOpen(true)
                          }}
                          className="text-blue-600 hover:text-blue-900"
                          title="Edit Session"
                        >
                          <PencilIcon className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Session Modal */}
      {isViewModalOpen && selectedSession && (
        <ViewSessionModal
          isOpen={isViewModalOpen}
          onClose={() => setIsViewModalOpen(false)}
          session={selectedSession}
        />
      )}

      {/* Edit Session Modal */}
      {isEditModalOpen && selectedSession && (
        <EditSessionModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onSubmit={handleUpdateSession}
          session={selectedSession}
        />
      )}

      {/* Create Session Modal */}
      {isCreateModalOpen && (
        <CreateSessionModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onSubmit={handleCreateSession}
          patients={patientsData?.data || []}
        />
      )}
    </div>
  )
}

// View Session Modal Component
const ViewSessionModal = ({ isOpen, onClose, session }) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-medium text-gray-900">
              {session.title || 'Therapy Session Details'}
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <XCircleIcon className="h-6 w-6" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Session Information</h4>
              <div className="space-y-2 text-sm text-gray-600">
                <p><strong>Date:</strong> {new Date(session.sessionDate).toLocaleDateString()}</p>
                <p><strong>Time:</strong> {session.startTime} - {session.endTime}</p>
                <p><strong>Duration:</strong> {session.duration || '60'} minutes</p>
                <p><strong>Status:</strong> {session.status}</p>
                <p><strong>Type:</strong> {session.sessionType || 'Regular'}</p>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-2">Participants</h4>
              <div className="space-y-2 text-sm text-gray-600">
                <p><strong>Patient:</strong> {session.patient?.firstName} {session.patient?.lastName}</p>
                <p><strong>Patient Age:</strong> {session.patient?.age || 'N/A'}</p>
                <p><strong>Therapist:</strong> {session.therapist?.firstName} {session.therapist?.lastName}</p>
                <p><strong>Therapist Email:</strong> {session.therapist?.email}</p>
              </div>
            </div>
          </div>

          {session.notes && (
            <div className="mt-6">
              <h4 className="font-medium text-gray-900 mb-2">Session Notes</h4>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">{session.notes}</p>
              </div>
            </div>
          )}

          {session.goals && session.goals.length > 0 && (
            <div className="mt-6">
              <h4 className="font-medium text-gray-900 mb-2">Session Goals</h4>
              <div className="space-y-2">
                {session.goals.map((goal, index) => (
                  <div key={index} className="p-3 bg-gray-50 rounded-lg">
                    <p className="font-medium text-gray-900">{goal.title}</p>
                    <p className="text-sm text-gray-600">{goal.description}</p>
                  </div>
                ))}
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

// Edit Session Modal Component
const EditSessionModal = ({ isOpen, onClose, onSubmit, session }) => {
  const [formData, setFormData] = useState({
    sessionDate: session.sessionDate ? new Date(session.sessionDate).toISOString().split('T')[0] : '',
    startTime: session.startTime || '',
    endTime: session.endTime || '',
    duration: session.duration || '60',
    notes: session.notes || '',
    status: session.status || 'scheduled'
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(formData)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Edit Session</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="date"
              value={formData.sessionDate}
              onChange={(e) => setFormData({...formData, sessionDate: e.target.value})}
              className="input-field"
              required
            />
            <div className="grid grid-cols-2 gap-4">
              <input
                type="time"
                value={formData.startTime}
                onChange={(e) => setFormData({...formData, startTime: e.target.value})}
                className="input-field"
                required
              />
              <input
                type="time"
                value={formData.endTime}
                onChange={(e) => setFormData({...formData, endTime: e.target.value})}
                className="input-field"
                required
              />
            </div>
            <select
              value={formData.status}
              onChange={(e) => setFormData({...formData, status: e.target.value})}
              className="input-field"
              required
            >
              <option value="scheduled">Scheduled</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
              <option value="no-show">No Show</option>
            </select>
            <textarea
              placeholder="Session notes"
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
              className="input-field"
              rows="3"
            />
            <div className="flex space-x-4">
              <button type="submit" className="btn-primary flex-1">
                Update Session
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

// Create Session Modal Component
const CreateSessionModal = ({ isOpen, onClose, onSubmit, patients }) => {
  const [formData, setFormData] = useState({
    patient: '',
    sessionDate: '',
    startTime: '',
    endTime: '',
    duration: '60',
    sessionType: 'individual',
    notes: '',
    status: 'scheduled'
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    // Calculate duration if start and end times are provided
    if (formData.startTime && formData.endTime) {
      const start = new Date(`2000-01-01 ${formData.startTime}`)
      const end = new Date(`2000-01-01 ${formData.endTime}`)
      const duration = Math.abs(end - start) / (1000 * 60) // Duration in minutes
      formData.duration = duration
    }
    onSubmit(formData)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Schedule New Session</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <select
              value={formData.patient}
              onChange={(e) => setFormData({...formData, patient: e.target.value})}
              className="input-field"
              required
            >
              <option value="">Select Patient</option>
              {patients.map(patient => (
                <option key={patient._id} value={patient._id}>
                  {patient.user?.firstName} {patient.user?.lastName}
                </option>
              ))}
            </select>
            
            <input
              type="date"
              value={formData.sessionDate}
              onChange={(e) => setFormData({...formData, sessionDate: e.target.value})}
              className="input-field"
              required
            />
            
            <div className="grid grid-cols-2 gap-4">
              <input
                type="time"
                placeholder="Start Time"
                value={formData.startTime}
                onChange={(e) => setFormData({...formData, startTime: e.target.value})}
                className="input-field"
                required
              />
              <input
                type="time"
                placeholder="End Time"
                value={formData.endTime}
                onChange={(e) => setFormData({...formData, endTime: e.target.value})}
                className="input-field"
                required
              />
            </div>
            
            <select
              value={formData.sessionType}
              onChange={(e) => setFormData({...formData, sessionType: e.target.value})}
              className="input-field"
              required
            >
              <option value="individual">Individual</option>
              <option value="group">Group</option>
              <option value="assessment">Assessment</option>
              <option value="evaluation">Evaluation</option>
              <option value="follow-up">Follow-up</option>
            </select>
            
            <textarea
              placeholder="Session notes (optional)"
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
              className="input-field"
              rows="3"
            />
            
            <div className="flex space-x-4">
              <button type="submit" className="btn-primary flex-1">
                Schedule Session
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

export default Sessions
