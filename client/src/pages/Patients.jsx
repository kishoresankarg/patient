import React, { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { patientsAPI, therapistsAPI, authAPI } from '../services/api'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import {
  PlusIcon,
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  UserPlusIcon,
  EyeIcon
} from '@heroicons/react/24/outline'

const Patients = () => {
  const { user } = useAuth()
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false)
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterRole, setFilterRole] = useState('all')
  const queryClient = useQueryClient()

  // Fetch patients data
  const { data: patientsData, isLoading: patientsLoading } = useQuery(
    ['patients'],
    () => patientsAPI.getAll(),
    { enabled: ['supervisor', 'therapist'].includes(user?.role) }
  )

  // Fetch therapists for assignment
  const { data: therapists } = useQuery(
    ['therapists'],
    async () => {
      const response = await therapistsAPI.getAll();
      // The actual therapist data is nested under response.data.data
      return response.data?.data || [];
    },
    { 
      enabled: user?.role === 'supervisor',
      initialData: [] 
    }
  )

  // Mutations


  const createPatientMutation = useMutation(
    (patientData) => patientsAPI.create(patientData),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['patients']);
        toast.success('Patient created successfully!');
        setIsAddModalOpen(false);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to create patient');
      },
    }
  );

  const updatePatientMutation = useMutation(
    ({ id, data }) => patientsAPI.update(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['patients'])
        toast.success('Patient updated successfully!')
        setIsEditModalOpen(false)
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to update patient')
      }
    }
  )

  const assignTherapistMutation = useMutation(
    ({ id, therapistId }) => patientsAPI.assignTherapist(id, therapistId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['patients'])
        toast.success('Therapist assigned successfully!')
        setIsAssignModalOpen(false)
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to assign therapist')
      }
    }
  )

  const deactivatePatientMutation = useMutation(
    (id) => patientsAPI.deactivate(id),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['patients'])
        toast.success('Patient deactivated successfully!')
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to deactivate patient')
      }
    }
  )

  // Filter and search patients
  const filteredPatients = Array.isArray(patientsData?.data)
    ? patientsData.data.filter(patient => {
        const matchesSearch = patient.user?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             patient.user?.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             patient.user?.email?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRole = filterRole === 'all' || patient.assignedTherapist?._id === filterRole;
        return matchesSearch && matchesRole;
      })
    : [];

  const handleAddPatient = async (formData) => {
    try {
      // Generate username and password
      const username = `${formData.firstName.toLowerCase()}.${formData.lastName.toLowerCase()}.${Math.floor(1000 + Math.random() * 9000)}`;
      const password = `Pt@${Math.floor(100000 + Math.random() * 900000)}`;
      
      // 1. Register the user
      const userPayload = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password,
        role: 'patient',
        username,
        phone: formData.contactNumber,
        dateOfBirth: formData.dateOfBirth,
        status: formData.status
      };
      const userRes = await authAPI.register(userPayload);
      const userId = userRes.data?.user?._id || userRes.data?.user?.id;

      if (!userId) {
        throw new Error("User registration failed, user ID not found.");
      }

      // 2. Create the patient with the new user ID
      const patientPayload = {
        user: userId,
        ...formData
      };
      
      // Use the createPatientMutation for creating a patient
      await createPatientMutation.mutateAsync(patientPayload);
      
      return { username, password };
    } catch (err) {
      const errors = err.response?.data?.errors;
      if (errors && Array.isArray(errors)) {
        const errorMessages = errors.map(error => error.msg).join('\n');
        toast.error(errorMessages);
      } else {
        toast.error(err.response?.data?.message || 'Failed to add patient');
      }
      return null;
    }
  };

  const handleEditPatient = (formData) => {
    updatePatientMutation.mutate({ id: selectedPatient._id, data: formData })
  }

  const handleAssignTherapist = (therapistId) => {
    assignTherapistMutation.mutate({ id: selectedPatient._id, therapistId })
  }

  const handleDeactivatePatient = (patientId) => {
    if (window.confirm('Are you sure you want to deactivate this patient?')) {
      deactivatePatientMutation.mutate(patientId)
    }
  }

  if (patientsLoading) {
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
          <h1 className="text-2xl font-bold text-gray-900">Patients Management</h1>
          <p className="text-gray-600">Manage all patients and their assignments</p>
        </div>
        {user?.role === 'supervisor' && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="btn-primary flex items-center gap-2"
          >
            <PlusIcon className="h-5 w-5" />
            Add Patient
          </button>
        )}
      </div>

      {/* Filters and Search */}
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search patients..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>
          <div className="sm:w-48">
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="input-field"
            >
              <option value="all">All Therapists</option>
              {Array.isArray(therapists) && therapists.map(therapist => (
                <option key={therapist._id} value={therapist._id}>
                  {therapist.firstName} {therapist.lastName}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Patients Table */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Patient
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Assigned Therapist
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Diagnosis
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
              {Array.isArray(patientsData?.data) && filteredPatients.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center py-8 text-gray-500">
                    No patients found.
                  </td>
                </tr>
              )}
              {(!Array.isArray(patientsData?.data) && patientsData && patientsData.success === false) && (
                <tr>
                  <td colSpan="5" className="text-center py-8 text-red-500">
                    {patientsData.message || 'Failed to load patients.'}
                  </td>
                </tr>
              )}
              {filteredPatients.map((patient) => (
                <tr key={patient._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                          <span className="text-sm font-medium text-primary-600">
                            {patient.user?.firstName?.[0]}{patient.user?.lastName?.[0]}
                          </span>
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {patient.user?.firstName} {patient.user?.lastName}
                        </div>
                        <div className="text-sm text-gray-500">{patient.user?.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {patient.assignedTherapist ? (
                        `${patient.assignedTherapist.firstName} ${patient.assignedTherapist.lastName}`
                      ) : (
                        <span className="text-red-500">Not Assigned</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{patient.diagnosis}</div>
                    <div className="text-sm text-gray-500 capitalize">{patient.speechDisorder}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`badge badge-${patient.isActive ? 'success' : 'error'}`}>
                      {patient.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => {
                          setSelectedPatient(patient)
                          setIsEditModalOpen(true)
                        }}
                        className="text-primary-600 hover:text-primary-900"
                      >
                        <PencilIcon className="h-4 w-4" />
                      </button>
                      {user?.role === 'supervisor' && (
                        <>
                          <button
                            onClick={() => {
                              setSelectedPatient(patient)
                              setIsAssignModalOpen(true)
                            }}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <UserPlusIcon className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeactivatePatient(patient._id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Patient Modal */}
      {isAddModalOpen && (
        <AddPatientModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSubmit={handleAddPatient}
          therapists={therapists || []}
        />
      )}

      {/* Edit Patient Modal */}
      {isEditModalOpen && selectedPatient && (
        <EditPatientModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onSubmit={handleEditPatient}
          patient={selectedPatient}
          therapists={therapists || []}
        />
      )}

      {/* Assign Therapist Modal */}
      {isAssignModalOpen && selectedPatient && (
        <AssignTherapistModal
          isOpen={isAssignModalOpen}
          onClose={() => setIsAssignModalOpen(false)}
          onSubmit={handleAssignTherapist}
          patient={selectedPatient}
          therapists={therapists || []}
        />
      )}
    </div>
  )
}

// Add Patient Modal Component
const AddPatientModal = ({ isOpen, onClose, onSubmit, therapists }) => {
  const safeTherapists = Array.isArray(therapists) ? therapists : [];
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    dateOfBirth: '',
    contactNumber: '',
    assignedTherapist: '',
    diagnosis: '',
    speechDisorder: '',
    severity: '',
    age: '',
    guardianName: '',
    guardianPhone: '',
    guardianEmail: '',
    status: 'Active',
  });
  const [generatedCredentials, setGeneratedCredentials] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await onSubmit(formData);
    if (result && result.username && result.password) {
      setGeneratedCredentials(result);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Add New Patient</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="First Name"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                className="input-field"
                required
              />
              <input
                type="text"
                placeholder="Last Name"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                className="input-field"
                required
              />
            </div>
            <input
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="input-field"
              required
            />
            <input
              type="date"
              placeholder="Date of Birth"
              value={formData.dateOfBirth}
              onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
              className="input-field"
              required
            />
            <input
              type="number"
              placeholder="Age"
              value={formData.age}
              onChange={(e) => setFormData({ ...formData, age: e.target.value })}
              className="input-field"
              required
            />
            <input
              type="text"
              placeholder="Contact Number"
              value={formData.contactNumber}
              onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
              className="input-field"
              required
            />
            <select
              value={formData.assignedTherapist}
              onChange={(e) => setFormData({ ...formData, assignedTherapist: e.target.value })}
              className="input-field"
              required
              disabled={safeTherapists.length === 0}
            >
              <option value="">{safeTherapists.length === 0 ? 'No therapists available' : 'Select Therapist'}</option>
              {safeTherapists.map((therapist) => (
                <option key={therapist._id} value={therapist._id}>
                  {therapist.firstName} {therapist.lastName}
                </option>
              ))}
            </select>
            {safeTherapists.length === 0 && (
              <div className="text-red-600 text-sm mt-1">No therapists found. Please add a therapist user first.</div>
            )}
            <input
              type="text"
              placeholder="Diagnosis"
              value={formData.diagnosis}
              onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
              className="input-field"
              required
            />
            <select
              value={formData.speechDisorder}
              onChange={(e) => setFormData({ ...formData, speechDisorder: e.target.value })}
              className="input-field"
              required
            >
              <option value="">Select Speech Disorder</option>
              <option value="articulation">Articulation</option>
              <option value="fluency">Fluency</option>
              <option value="voice">Voice</option>
              <option value="language">Language</option>
              <option value="cognitive-communication">Cognitive-Communication</option>
              <option value="swallowing">Swallowing</option>
              <option value="multiple">Multiple</option>
              <option value="other">Other</option>
            </select>
            <select
              value={formData.severity}
              onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
              className="input-field"
              required
            >
              <option value="">Select Severity</option>
              <option value="mild">Mild</option>
              <option value="moderate">Moderate</option>
              <option value="severe">Severe</option>
            </select>
            <input
              type="text"
              placeholder="Guardian Name"
              value={formData.guardianName}
              onChange={(e) => setFormData({ ...formData, guardianName: e.target.value })}
              className="input-field"
              required
            />
            <input
              type="text"
              placeholder="Guardian Phone"
              value={formData.guardianPhone}
              onChange={(e) => setFormData({ ...formData, guardianPhone: e.target.value })}
              className="input-field"
              required
            />
            <input
              type="email"
              placeholder="Guardian Email"
              value={formData.guardianEmail}
              onChange={(e) => setFormData({ ...formData, guardianEmail: e.target.value })}
              className="input-field"
              required
            />
            <input
              type="text"
              placeholder="Status"
              value={formData.status}
              disabled
              className="input-field bg-gray-100"
            />
            <div className="flex space-x-4">
              <button type="submit" className="btn-primary flex-1">
                Add Patient
              </button>
              <button type="button" onClick={onClose} className="btn-secondary flex-1">
                Cancel
              </button>
            </div>
          </form>
          {generatedCredentials && (
            <div className="mt-4 p-3 bg-green-100 rounded">
              <div className="font-semibold text-green-700">Patient Created!</div>
              <div>Username: <span className="font-mono">{generatedCredentials.username}</span></div>
              <div>Password: <span className="font-mono">{generatedCredentials.password}</span></div>
              <div className="text-xs text-gray-500">Share these credentials with the patient for login.</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Edit Patient Modal Component
const EditPatientModal = ({ isOpen, onClose, onSubmit, patient, therapists }) => {
  const [formData, setFormData] = useState({
    diagnosis: patient.diagnosis || '',
    speechDisorder: patient.speechDisorder || '',
    severity: patient.severity || '',
    assignedTherapist: patient.assignedTherapist?._id || ''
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
          <h3 className="text-lg font-medium text-gray-900 mb-4">Edit Patient</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <select
              value={formData.assignedTherapist}
              onChange={(e) => setFormData({...formData, assignedTherapist: e.target.value})}
              className="input-field"
              required
            >
              <option value="">Select Therapist</option>
              {therapists.map(therapist => (
                <option key={therapist._id} value={therapist._id}>
                  {therapist.firstName} {therapist.lastName}
                </option>
              ))}
            </select>
            <div className="flex space-x-4">
              <button type="submit" className="btn-primary flex-1">
                Update Patient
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

// Assign Therapist Modal Component
const AssignTherapistModal = ({ isOpen, onClose, onSubmit, patient, therapists }) => {
  const [selectedTherapist, setSelectedTherapist] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (selectedTherapist) {
      onSubmit(selectedTherapist)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Assign Therapist</h3>
          <p className="text-gray-600 mb-4">
            Assign a therapist to {patient.user?.firstName} {patient.user?.lastName}
          </p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <select
              value={selectedTherapist}
              onChange={(e) => setSelectedTherapist(e.target.value)}
              className="input-field"
              required
            >
              <option value="">Select Therapist</option>
              {therapists.map(therapist => (
                <option key={therapist._id} value={therapist._id}>
                  {therapist.firstName} {therapist.lastName}
                </option>
              ))}
            </select>
            <div className="flex space-x-4">
              <button type="submit" className="btn-primary flex-1">
                Assign Therapist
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

export default Patients
