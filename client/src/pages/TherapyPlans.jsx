import React, { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { therapyPlansAPI, patientsAPI, therapistsAPI, authAPI } from '../services/api'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import {
  EyeIcon,
  CheckIcon,
  XMarkIcon,
  ClockIcon,
  ClipboardDocumentListIcon,
  UserIcon,
  CalendarIcon
} from '@heroicons/react/24/outline'

const TherapyPlans = () => {
  const { user } = useAuth()
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [isApproveModalOpen, setIsApproveModalOpen] = useState(false)
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false)
  const [isAddTherapistModalOpen, setIsAddTherapistModalOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const queryClient = useQueryClient()

  // Fetch therapy plans data
  const { data: plansData, isLoading: plansLoading } = useQuery(
    ['therapyPlans'],
    () => therapyPlansAPI.getAll(),
    { enabled: !!user }
  )

  // Fetch patients data for reference
  const { data: patientsData } = useQuery(
    ['patients'],
    () => patientsAPI.getAll(),
    { enabled: ['supervisor', 'therapist'].includes(user?.role) }
  )

  // Fetch therapists data for reference
  const { data: therapistsData } = useQuery(
    ['therapists'],
    () => therapistsAPI.getAll(),
    { enabled: ['supervisor', 'therapist'].includes(user?.role) }
  )

  // Mutations
  const approvePlanMutation = useMutation(
    ({ id, notes }) => therapyPlansAPI.approve(id, notes),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['therapyPlans'])
        toast.success('Therapy plan approved successfully!')
        setIsApproveModalOpen(false)
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to approve plan')
      }
    }
  )

  const rejectPlanMutation = useMutation(
    ({ id, rejectionReason }) => therapyPlansAPI.reject(id, rejectionReason),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['therapyPlans'])
        toast.success('Therapy plan rejected successfully!')
        setIsRejectModalOpen(false)
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to reject plan')
      }
    }
  )

  // Filter and search plans
  const plansArray = Array.isArray(plansData?.data) ? plansData.data : [];
  const filteredPlans = plansArray.filter(plan => {
    const matchesSearch = plan.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         plan.patient?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         plan.patient?.lastName?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || plan.status === statusFilter
    return matchesSearch && matchesStatus
  });

  const handleApprovePlan = (notes) => {
    approvePlanMutation.mutate({ id: selectedPlan._id, notes })
  }

  const handleRejectPlan = (rejectionReason) => {
    rejectPlanMutation.mutate({ id: selectedPlan._id, rejectionReason })
  }

  const getStatusBadge = (status) => {
    const statusConfig = {
      'pending-approval': { color: 'warning', text: 'Pending Approval' },
      'approved': { color: 'success', text: 'Approved' },
      'rejected': { color: 'error', text: 'Rejected' },
      'active': { color: 'info', text: 'Active' },
      'completed': { color: 'success', text: 'Completed' }
    }
    
    const config = statusConfig[status] || { color: 'info', text: status }
    return <span className={`badge badge-${config.color}`}>{config.text}</span>
  }

  if (plansLoading) {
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
          <h1 className="text-2xl font-bold text-gray-900">Therapy Plans</h1>
          <p className="text-gray-600">Review and manage therapy plans</p>
        </div>
        {user?.role === 'supervisor' && (
          <button
            onClick={() => setIsAddTherapistModalOpen(true)}
            className="btn-primary"
          >
            Add Therapist
          </button>
        )}
      </div>

      {/* Therapists List for Supervisors */}
      {user?.role === 'supervisor' && (
        <div className="card mb-4">
          <h2 className="text-lg font-semibold mb-2">Available Therapists</h2>
          <ul className="list-disc pl-5">
            {therapistsData?.data?.data?.length > 0 ? (
              therapistsData.data.data.map(t => (
                <li key={t._id} className="mb-1">
                  <span className="font-medium">{t.firstName} {t.lastName}</span> <span className="text-gray-500">({t.email})</span>
                </li>
              ))
            ) : (
              <li className="text-gray-500">No therapists found.</li>
            )}
          </ul>
        </div>
      )}

      {/* Filters and Search */}
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search plans by title or patient name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field"
            />
          </div>
          <div className="sm:w-48">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field"
            >
              <option value="all">All Statuses</option>
              <option value="pending-approval">Pending Approval</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Therapy Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPlans.map((plan) => (
          <div key={plan._id} className="card hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{plan.title}</h3>
                <div className="flex items-center text-sm text-gray-500 mb-2">
                  <UserIcon className="h-4 w-4 mr-1" />
                  {plan.patient?.firstName} {plan.patient?.lastName}
                </div>
                <div className="flex items-center text-sm text-gray-500 mb-2">
                  <ClipboardDocumentListIcon className="h-4 w-4 mr-1" />
                  {plan.therapist?.firstName} {plan.therapist?.lastName}
                </div>
                <div className="flex items-center text-sm text-gray-500 mb-3">
                  <CalendarIcon className="h-4 w-4 mr-1" />
                  {new Date(plan.createdAt).toLocaleDateString()}
                </div>
              </div>
              <div className="ml-2">
                {getStatusBadge(plan.status)}
              </div>
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-600 line-clamp-3">{plan.description}</p>
            </div>

            <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
              <span>Duration: {plan.duration} weeks</span>
              <span>{plan.goals?.length || 0} goals</span>
            </div>

            <div className="flex space-x-2">
              <button
                onClick={() => {
                  setSelectedPlan(plan)
                  setIsViewModalOpen(true)
                }}
                className="btn-secondary flex-1 flex items-center justify-center gap-2"
              >
                <EyeIcon className="h-4 w-4" />
                View Details
              </button>
              
              {user?.role === 'supervisor' && plan.status === 'pending-approval' && (
                <>
                  <button
                    onClick={() => {
                      setSelectedPlan(plan)
                      setIsApproveModalOpen(true)
                    }}
                    className="text-green-600 hover:text-green-800 p-2"
                    title="Approve Plan"
                  >
                    <CheckIcon className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => {
                      setSelectedPlan(plan)
                      setIsRejectModalOpen(true)
                    }}
                    className="text-red-600 hover:text-red-800 p-2"
                    title="Reject Plan"
                  >
                    <XMarkIcon className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* View Plan Modal */}
      {isViewModalOpen && selectedPlan && (
        <ViewPlanModal
          isOpen={isViewModalOpen}
          onClose={() => setIsViewModalOpen(false)}
          plan={selectedPlan}
        />
      )}

      {/* Approve Plan Modal */}
      {isApproveModalOpen && selectedPlan && (
        <ApprovePlanModal
          isOpen={isApproveModalOpen}
          onClose={() => setIsApproveModalOpen(false)}
          onSubmit={handleApprovePlan}
          plan={selectedPlan}
        />
      )}

      {/* Reject Plan Modal */}
      {isRejectModalOpen && selectedPlan && (
        <RejectPlanModal
          isOpen={isRejectModalOpen}
          onClose={() => setIsRejectModalOpen(false)}
          onSubmit={handleRejectPlan}
          plan={selectedPlan}
        />
      )}

      {/* Add Therapist Modal */}
      {isAddTherapistModalOpen && (
        <AddTherapistModal
          isOpen={isAddTherapistModalOpen}
          onClose={() => setIsAddTherapistModalOpen(false)}
        />
      )}
    </div>
  )
}

// View Plan Modal Component
const ViewPlanModal = ({ isOpen, onClose, plan }) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-medium text-gray-900">{plan.title}</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Plan Details</h4>
              <div className="space-y-2 text-sm text-gray-600">
                <p><strong>Description:</strong> {plan.description}</p>
                <p><strong>Duration:</strong> {plan.duration} weeks</p>
                <p><strong>Status:</strong> {plan.status}</p>
                <p><strong>Created:</strong> {new Date(plan.createdAt).toLocaleDateString()}</p>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-2">Patient & Therapist</h4>
              <div className="space-y-2 text-sm text-gray-600">
                <p><strong>Patient:</strong> {plan.patient?.firstName} {plan.patient?.lastName}</p>
                <p><strong>Therapist:</strong> {plan.therapist?.firstName} {plan.therapist?.lastName}</p>
                <p><strong>Patient Email:</strong> {plan.patient?.email}</p>
              </div>
            </div>
          </div>

          {plan.goals && plan.goals.length > 0 && (
            <div className="mt-6">
              <h4 className="font-medium text-gray-900 mb-2">Goals</h4>
              <div className="space-y-2">
                {plan.goals.map((goal, index) => (
                  <div key={index} className="p-3 bg-gray-50 rounded-lg">
                    <p className="font-medium text-gray-900">{goal.title}</p>
                    <p className="text-sm text-gray-600">{goal.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {plan.activities && plan.activities.length > 0 && (
            <div className="mt-6">
              <h4 className="font-medium text-gray-900 mb-2">Activities</h4>
              <div className="space-y-2">
                {plan.activities.map((activity, index) => (
                  <div key={index} className="p-3 bg-gray-50 rounded-lg">
                    <p className="font-medium text-gray-900">{activity.name}</p>
                    <p className="text-sm text-gray-600">{activity.description}</p>
                    <p className="text-xs text-gray-500">Frequency: {activity.frequency}</p>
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

// Approve Plan Modal Component
const ApprovePlanModal = ({ isOpen, onClose, onSubmit, plan }) => {
  const [notes, setNotes] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(notes)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Approve Therapy Plan</h3>
          <p className="text-gray-600 mb-4">
            Approve the therapy plan for {plan.patient?.firstName} {plan.patient?.lastName}
          </p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <textarea
              placeholder="Approval notes (optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="input-field"
              rows="3"
            />
            <div className="flex space-x-4">
              <button type="submit" className="btn-primary flex-1">
                Approve Plan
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

// Reject Plan Modal Component
const RejectPlanModal = ({ isOpen, onClose, onSubmit, plan }) => {
  const [rejectionReason, setRejectionReason] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (rejectionReason.trim()) {
      onSubmit(rejectionReason)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Reject Therapy Plan</h3>
          <p className="text-gray-600 mb-4">
            Reject the therapy plan for {plan.patient?.firstName} {plan.patient?.lastName}
          </p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <textarea
              placeholder="Rejection reason (required)"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="input-field"
              rows="3"
              required
            />
            <div className="flex space-x-4">
              <button type="submit" className="btn-danger flex-1">
                Reject Plan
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

// Add Therapist Modal Component
function AddTherapistModal({ isOpen, onClose }) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const queryClient = useQueryClient();
  
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }
    if (formData.password.length < 6) {
      toast.error("Password must be at least 6 characters long.");
      return;
    }

    setIsLoading(true);
    try {
      await authAPI.register({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        role: 'therapist',
      });
      // Invalidate and refetch therapists data
      queryClient.invalidateQueries(['therapists']);
      toast.success('Therapist added successfully!');
      onClose();
    } catch (err) {
      const errors = err.response?.data?.errors;
      if (errors && Array.isArray(errors)) {
        const errorMessages = errors.map(error => error.msg).join('\n');
        toast.error(errorMessages);
      } else {
        toast.error(err.response?.data?.message || 'Failed to add therapist');
      }
    } finally {
      setIsLoading(false);
    }
  };
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Add Therapist</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              placeholder="First Name"
              value={formData.firstName}
              onChange={e => setFormData({ ...formData, firstName: e.target.value })}
              className="input-field"
              required
            />
            <input
              type="text"
              placeholder="Last Name"
              value={formData.lastName}
              onChange={e => setFormData({ ...formData, lastName: e.target.value })}
              className="input-field"
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={e => setFormData({ ...formData, email: e.target.value })}
              className="input-field"
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={formData.password}
              onChange={e => setFormData({ ...formData, password: e.target.value })}
              className="input-field"
              required
            />
            <input
              type="password"
              placeholder="Confirm Password"
              value={formData.confirmPassword}
              onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })}
              className="input-field"
              required
            />
            <div className="flex space-x-4">
              <button type="submit" className="btn-primary flex-1" disabled={isLoading}>
                {isLoading ? 'Adding...' : 'Add Therapist'}
              </button>
              <button type="button" onClick={onClose} className="btn-secondary flex-1">
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default TherapyPlans
