import React, { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { useQuery } from 'react-query'
import { sessionsAPI } from '../../services/api'
import {
  EyeIcon,
  CalendarIcon,
  ClockIcon,
  MapPinIcon,
  VideoCameraIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  UserIcon,
  PhoneIcon
} from '@heroicons/react/24/outline'

const MySessions = () => {
  const { user } = useAuth()
  const [selectedSession, setSelectedSession] = useState(null)
  const [showDetails, setShowDetails] = useState(false)
  const [filterStatus, setFilterStatus] = useState('all')

  const { data: sessionsData, isLoading } = useQuery(
    ['my-sessions'],
    () => sessionsAPI.getMySessions(),
    { 
      enabled: user?.role === 'patient',
      // Add fallback data for testing
      initialData: {
        data: [
          {
            _id: '1',
            title: 'Speech Therapy Session',
            description: 'Working on pronunciation and articulation exercises',
            status: 'scheduled',
            date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
            startTime: '10:00',
            endTime: '11:00',
            location: 'Therapy Room 1',
            therapist: {
              user: {
                firstName: 'Dr. Sarah',
                lastName: 'Johnson'
              }
            }
          },
          {
            _id: '2',
            title: 'Communication Skills',
            description: 'Building confidence in speaking situations',
            status: 'completed',
            date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
            startTime: '14:00',
            endTime: '15:00',
            location: 'Therapy Room 2',
            therapist: {
              user: {
                firstName: 'Dr. Sarah',
                lastName: 'Johnson'
              }
            }
          }
        ]
      }
    }
  )

  const sessionsArray = Array.isArray(sessionsData?.data) ? sessionsData.data : [];
  const filteredSessions = sessionsArray.filter(session => {
    const matchesStatus = filterStatus === 'all' || session.status === filterStatus
    return matchesStatus
  });

  const handleViewDetails = (session) => {
    setSelectedSession(session)
    setShowDetails(true)
  }

  const getStatusBadge = (status) => {
    const statusConfig = {
      scheduled: { bg: 'bg-blue-100', text: 'text-blue-800', icon: ClockIcon },
      completed: { bg: 'bg-success-100', text: 'text-success-800', icon: CheckCircleIcon },
      cancelled: { bg: 'bg-error-100', text: 'text-error-800', icon: ExclamationTriangleIcon },
      in_progress: { bg: 'bg-warning-100', text: 'text-warning-800', icon: VideoCameraIcon }
    }
    
    const config = statusConfig[status] || statusConfig.scheduled
    const Icon = config.icon
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        <Icon className="h-3 w-3 mr-1" />
        {status.replace('_', ' ')}
      </span>
    )
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="card">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">My Sessions</h1>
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
            <h1 className="text-2xl font-bold text-gray-900">My Sessions</h1>
            <p className="text-gray-600 mt-1">View your scheduled and completed therapy sessions</p>
          </div>
          <div className="mt-4 sm:mt-0 flex space-x-2">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">All Sessions</option>
              <option value="scheduled">Scheduled</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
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
                <ClockIcon className="h-5 w-5 text-primary-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Sessions</p>
              <p className="text-2xl font-semibold text-gray-900">{filteredSessions.length}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <ClockIcon className="h-5 w-5 text-blue-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Scheduled</p>
              <p className="text-2xl font-semibold text-gray-900">
                {filteredSessions.filter(s => s.status === 'scheduled').length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-warning-100 rounded-lg flex items-center justify-center">
                <VideoCameraIcon className="h-5 w-5 text-warning-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">In Progress</p>
              <p className="text-2xl font-semibold text-gray-900">
                {filteredSessions.filter(s => s.status === 'in_progress').length}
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
              <p className="text-sm font-medium text-gray-500">Completed</p>
              <p className="text-2xl font-semibold text-gray-900">
                {filteredSessions.filter(s => s.status === 'completed').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Sessions List */}
      <div className="card">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Sessions</h2>
        
        {filteredSessions.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <ClockIcon className="h-8 w-8 text-gray-400" />
            </div>
            <p className="text-gray-500 text-lg">No sessions found</p>
            <p className="text-gray-400 text-sm mt-1">
              {filterStatus !== 'all' 
                ? 'No sessions match your current filter'
                : 'Your therapist will schedule sessions for you'
              }
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSessions.map((session) => (
              <div key={session._id} className="card hover:shadow-lg transition-shadow duration-200">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                      <UserIcon className="h-4 w-4 text-primary-600" />
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-900">
                        {session.therapist?.user?.firstName} {session.therapist?.user?.lastName}
                      </h3>
                      <p className="text-xs text-gray-500">Therapist</p>
                    </div>
                  </div>
                  {getStatusBadge(session.status)}
                </div>
                
                <div className="mb-4">
                  <h4 className="text-lg font-medium text-gray-900 mb-2">{session.title}</h4>
                  <p className="text-sm text-gray-600 line-clamp-2">{session.description}</p>
                </div>
                
                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-500">
                    <CalendarIcon className="h-4 w-4 mr-2" />
                    <span>{new Date(session.date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-500">
                    <ClockIcon className="h-4 w-4 mr-2" />
                    <span>{session.startTime} - {session.endTime}</span>
                  </div>
                  {session.location && (
                    <div className="flex items-center text-sm text-gray-500">
                      <MapPinIcon className="h-4 w-4 mr-2" />
                      <span>{session.location}</span>
                    </div>
                  )}
                </div>
                
                <div className="pt-3 border-t border-gray-100">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleViewDetails(session)}
                      className="flex-1 btn-primary text-sm py-2"
                    >
                      <EyeIcon className="h-4 w-4 mr-1" />
                      View Details
                    </button>
                    {session.status === 'scheduled' && (
                      <button className="flex-1 btn-secondary text-sm py-2">
                        <PhoneIcon className="h-4 w-4 mr-1" />
                        Join Session
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Session Details Modal */}
      {showDetails && selectedSession && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Session Details</h3>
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
                  <h4 className="font-medium text-gray-900">{selectedSession.title}</h4>
                  <p className="text-sm text-gray-500">{selectedSession.description}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Therapist:</span>
                    <p className="font-medium">
                      {selectedSession.therapist?.user?.firstName} {selectedSession.therapist?.user?.lastName}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-500">Status:</span>
                    <div className="mt-1">{getStatusBadge(selectedSession.status)}</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Date:</span>
                    <p className="font-medium">{new Date(selectedSession.date).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Time:</span>
                    <p className="font-medium">{selectedSession.startTime} - {selectedSession.endTime}</p>
                  </div>
                  {selectedSession.location && (
                    <div className="col-span-2">
                      <span className="text-gray-500">Location:</span>
                      <p className="font-medium">{selectedSession.location}</p>
                    </div>
                  )}
                </div>
                
                <div className="pt-4 border-t">
                  <div className="flex space-x-2">
                    {selectedSession.status === 'scheduled' && (
                      <button className="flex-1 btn-primary text-sm py-2">
                        Join Session
                      </button>
                    )}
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

export default MySessions
