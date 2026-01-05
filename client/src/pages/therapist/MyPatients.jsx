import React, { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { useQuery } from 'react-query'
import { patientsAPI } from '../../services/api'
import {
  PlusIcon,
  MagnifyingGlassIcon,
  EyeIcon,
  ClipboardDocumentListIcon,
  ChartBarIcon,
  PhoneIcon,
  EnvelopeIcon,
  UsersIcon
} from '@heroicons/react/24/outline'

const MyPatients = () => {
  const { user } = useAuth()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [showDetails, setShowDetails] = useState(false)

  const { data: patientsData, isLoading } = useQuery(
    ['my-patients'],
    () => patientsAPI.getMyPatients(),
    { 
      enabled: user?.role === 'therapist',
      // Add fallback data for testing
      initialData: {
        data: [
          {
            _id: '1',
            user: {
              firstName: 'John',
              lastName: 'Doe',
              email: 'john.doe@example.com',
              phone: '+1234567890'
            },
            age: 25,
            gender: 'Male',
            diagnosis: 'Speech disorder',
            therapyPlan: {
              status: 'active'
            }
          },
          {
            _id: '2',
            user: {
              firstName: 'Jane',
              lastName: 'Smith',
              email: 'jane.smith@example.com',
              phone: '+1234567891'
            },
            age: 30,
            gender: 'Female',
            diagnosis: 'Communication disorder',
            therapyPlan: {
              status: 'active'
            }
          }
        ]
      }
    }
  )

  const patientsArray = Array.isArray(patientsData?.data) ? patientsData.data : [];
  const filteredPatients = patientsArray.filter(patient => {
    const fullName = `${patient.user?.firstName} ${patient.user?.lastName}`.toLowerCase()
    const email = patient.user?.email?.toLowerCase()
    return fullName.includes(searchTerm.toLowerCase()) || 
           email?.includes(searchTerm.toLowerCase())
  });

  const handleViewDetails = (patient) => {
    setSelectedPatient(patient)
    setShowDetails(true)
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="card">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">My Patients</h1>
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
            <h1 className="text-2xl font-bold text-gray-900">My Patients</h1>
            <p className="text-gray-600 mt-1">Manage your assigned patients and their therapy progress</p>
          </div>
          <div className="mt-4 sm:mt-0">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search patients..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                <ClipboardDocumentListIcon className="h-5 w-5 text-primary-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Patients</p>
              <p className="text-2xl font-semibold text-gray-900">{filteredPatients.length}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-success-100 rounded-lg flex items-center justify-center">
                <ChartBarIcon className="h-5 w-5 text-success-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Active Plans</p>
              <p className="text-2xl font-semibold text-gray-900">
                {filteredPatients.filter(p => p.therapyPlan?.status === 'active').length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-warning-100 rounded-lg flex items-center justify-center">
                <EyeIcon className="h-5 w-5 text-warning-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Recent Sessions</p>
              <p className="text-2xl font-semibold text-gray-900">0</p>
            </div>
          </div>
        </div>
      </div>

      {/* Patients List */}
      <div className="card">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Patient List</h2>
        
        {filteredPatients.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <UsersIcon className="h-8 w-8 text-gray-400" />
            </div>
            <p className="text-gray-500 text-lg">No patients assigned to you yet</p>
            <p className="text-gray-400 text-sm mt-1">Patients will appear here once assigned by a supervisor</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPatients.map((patient) => (
              <div key={patient._id} className="card hover:shadow-lg transition-shadow duration-200">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                      <span className="text-primary-600 font-semibold text-lg">
                        {patient.user?.firstName?.[0]}{patient.user?.lastName?.[0]}
                      </span>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-medium text-gray-900 truncate">
                      {patient.user?.firstName} {patient.user?.lastName}
                    </h3>
                    <p className="text-sm text-gray-500 truncate flex items-center">
                      <EnvelopeIcon className="h-4 w-4 mr-1" />
                      {patient.user?.email}
                    </p>
                    <p className="text-sm text-gray-500 flex items-center mt-1">
                      <PhoneIcon className="h-4 w-4 mr-1" />
                      {patient.user?.phone || 'No phone'}
                    </p>
                    <div className="mt-2 flex items-center">
                      <span className="text-xs text-gray-400">
                        Age: {patient.age} • {patient.gender}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-500">Therapy Plan Status:</span>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      patient.therapyPlan?.status === 'active' 
                        ? 'bg-success-100 text-success-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {patient.therapyPlan?.status || 'No Plan'}
                    </span>
                  </div>
                  
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleViewDetails(patient)}
                      className="flex-1 btn-primary text-sm py-2"
                    >
                      <EyeIcon className="h-4 w-4 mr-1" />
                      View Details
                    </button>
                    <button className="flex-1 btn-secondary text-sm py-2">
                      <ClipboardDocumentListIcon className="h-4 w-4 mr-1" />
                      Plan
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Patient Details Modal */}
      {showDetails && selectedPatient && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Patient Details</h3>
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
                  <h4 className="font-medium text-gray-900">
                    {selectedPatient.user?.firstName} {selectedPatient.user?.lastName}
                  </h4>
                  <p className="text-sm text-gray-500">{selectedPatient.user?.email}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Age:</span>
                    <p className="font-medium">{selectedPatient.age}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Gender:</span>
                    <p className="font-medium">{selectedPatient.gender}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Phone:</span>
                    <p className="font-medium">{selectedPatient.user?.phone || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Diagnosis:</span>
                    <p className="font-medium">{selectedPatient.diagnosis || 'N/A'}</p>
                  </div>
                </div>
                
                <div className="pt-4 border-t">
                  <div className="flex space-x-2">
                    <button className="flex-1 btn-primary text-sm py-2">
                      View Therapy Plan
                    </button>
                    <button className="flex-1 btn-secondary text-sm py-2">
                      Schedule Session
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

export default MyPatients
