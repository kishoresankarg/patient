import React, { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { progressReportsAPI, patientsAPI } from '../services/api'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import {
  EyeIcon,
  ChartBarIcon,
  UserIcon,
  CalendarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  MinusIcon,
  XCircleIcon
} from '@heroicons/react/24/outline'

const ProgressReports = () => {
  const { user } = useAuth()
  const [selectedReport, setSelectedReport] = useState(null)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [patientFilter, setPatientFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('all')
  const queryClient = useQueryClient()

  // Fetch progress reports data
  const { data: reportsData, isLoading: reportsLoading } = useQuery(
    ['progressReports'],
    () => progressReportsAPI.getAll(),
    { enabled: !!user }
  )

  // Fetch patients for reference
  const { data: patientsData } = useQuery(
    ['patients'],
    () => patientsAPI.getAll(),
    { enabled: ['supervisor', 'therapist'].includes(user?.role) }
  )

  // Mutations
  const createReportMutation = useMutation(
    (reportData) => progressReportsAPI.create(reportData),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['progressReports'])
        toast.success('Progress report created successfully!')
        setIsCreateModalOpen(false)
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to create report')
      }
    }
  )

  // Filter and search reports
  const reportsArray = Array.isArray(reportsData?.data) ? reportsData.data : [];
  const filteredReports = reportsArray.filter(report => {
    const matchesSearch = report.patient?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         report.patient?.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         report.therapist?.firstName?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesPatient = patientFilter === 'all' || report.patient?._id === patientFilter
    let matchesDate = true
    if (dateFilter !== 'all') {
      const reportDate = new Date(report.createdAt)
      const today = new Date()
      const lastWeek = new Date(today)
      lastWeek.setDate(lastWeek.getDate() - 7)
      const lastMonth = new Date(today)
      lastMonth.setMonth(lastMonth.getMonth() - 1)
      switch (dateFilter) {
        case 'this-week':
          matchesDate = reportDate >= lastWeek
          break
        case 'this-month':
          matchesDate = reportDate >= lastMonth
          break
        case 'older':
          matchesDate = reportDate < lastMonth
          break
      }
    }
    return matchesSearch && matchesPatient && matchesDate
  });

  const handleCreateReport = (formData) => {
    createReportMutation.mutate(formData)
  }

  const getProgressIndicator = (progress) => {
    if (progress > 0) {
      return (
        <div className="flex items-center text-green-600">
            <ArrowTrendingUpIcon className="h-4 w-4 mr-1" />
          <span>+{progress}%</span>
        </div>
      )
    } else if (progress < 0) {
      return (
        <div className="flex items-center text-red-600">
            <ArrowTrendingDownIcon className="h-4 w-4 mr-1" />
          <span>{progress}%</span>
        </div>
      )
    } else {
      return (
        <div className="flex items-center text-gray-600">
          <MinusIcon className="h-4 w-4 mr-1" />
          <span>No change</span>
        </div>
      )
    }
  }

  if (reportsLoading) {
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
          <h1 className="text-2xl font-bold text-gray-900">Progress Reports</h1>
          <p className="text-gray-600">Monitor patient progress and review reports</p>
        </div>
        {user?.role === 'therapist' && (
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="btn-primary"
          >
            Create Report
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
              value={patientFilter}
              onChange={(e) => setPatientFilter(e.target.value)}
              className="input-field"
            >
              <option value="all">All Patients</option>
              {(Array.isArray(patientsData?.data) ? patientsData.data : []).map(patient => (
                <option key={patient._id} value={patient._id}>
                  {patient.user?.firstName} {patient.user?.lastName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="input-field"
            >
              <option value="all">All Dates</option>
              <option value="this-week">This Week</option>
              <option value="this-month">This Month</option>
              <option value="older">Older</option>
            </select>
          </div>
        </div>
      </div>

      {/* Progress Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredReports.map((report) => (
          <div key={report._id} className="card hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Progress Report
                </h3>
                <div className="flex items-center text-sm text-gray-500 mb-2">
                  <UserIcon className="h-4 w-4 mr-1" />
                  {report.patient?.firstName} {report.patient?.lastName}
                </div>
                <div className="flex items-center text-sm text-gray-500 mb-2">
                  <ChartBarIcon className="h-4 w-4 mr-1" />
                  {report.therapist?.firstName} {report.therapist?.lastName}
                </div>
                <div className="flex items-center text-sm text-gray-500 mb-3">
                  <CalendarIcon className="h-4 w-4 mr-1" />
                  {new Date(report.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-600 line-clamp-3">
                {report.summary || 'No summary provided'}
              </p>
            </div>

            <div className="mb-4">
              <div className="flex items-center justify-between text-sm text-gray-500 mb-2">
                <span>Overall Progress:</span>
                {getProgressIndicator(report.overallProgress || 0)}
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-primary-600 h-2 rounded-full" 
                  style={{ width: `${Math.min(Math.max((report.overallProgress || 0) + 50, 0), 100)}%` }}
                ></div>
              </div>
            </div>

            <div className="flex space-x-2">
              <button
                onClick={() => {
                  setSelectedReport(report)
                  setIsViewModalOpen(true)
                }}
                className="btn-secondary flex-1 flex items-center justify-center gap-2"
              >
                <EyeIcon className="h-4 w-4" />
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* View Report Modal */}
      {isViewModalOpen && selectedReport && (
        <ViewReportModal
          isOpen={isViewModalOpen}
          onClose={() => setIsViewModalOpen(false)}
          report={selectedReport}
        />
      )}

      {/* Create Report Modal */}
      {isCreateModalOpen && (
        <CreateReportModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onSubmit={handleCreateReport}
          patients={patientsData?.data || []}
        />
      )}
    </div>
  )
}

// View Report Modal Component
const ViewReportModal = ({ isOpen, onClose, report }) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-medium text-gray-900">Progress Report Details</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <XCircleIcon className="h-6 w-6" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Report Information</h4>
              <div className="space-y-2 text-sm text-gray-600">
                <p><strong>Date:</strong> {new Date(report.createdAt).toLocaleDateString()}</p>
                <p><strong>Period:</strong> {report.reportPeriod || 'N/A'}</p>
                <p><strong>Overall Progress:</strong> {report.overallProgress || 0}%</p>
                <p><strong>Status:</strong> {report.status || 'Active'}</p>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-2">Participants</h4>
              <div className="space-y-2 text-sm text-gray-600">
                <p><strong>Patient:</strong> {report.patient?.firstName} {report.patient?.lastName}</p>
                <p><strong>Patient Age:</strong> {report.patient?.age || 'N/A'}</p>
                <p><strong>Therapist:</strong> {report.therapist?.firstName} {report.therapist?.lastName}</p>
                <p><strong>Therapist Email:</strong> {report.therapist?.email}</p>
              </div>
            </div>
          </div>

          {report.summary && (
            <div className="mt-6">
              <h4 className="font-medium text-gray-900 mb-2">Summary</h4>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">{report.summary}</p>
              </div>
            </div>
          )}

          {report.goals && report.goals.length > 0 && (
            <div className="mt-6">
              <h4 className="font-medium text-gray-900 mb-2">Goal Progress</h4>
              <div className="space-y-2">
                {report.goals.map((goal, index) => (
                  <div key={index} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-medium text-gray-900">{goal.title}</p>
                      <span className="text-sm text-gray-500">{goal.progress || 0}%</span>
                    </div>
                    <p className="text-sm text-gray-600">{goal.description}</p>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                      <div 
                        className="bg-primary-600 h-2 rounded-full" 
                        style={{ width: `${goal.progress || 0}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {report.activities && report.activities.length > 0 && (
            <div className="mt-6">
              <h4 className="font-medium text-gray-900 mb-2">Activities Completed</h4>
              <div className="space-y-2">
                {report.activities.map((activity, index) => (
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

// Create Report Modal Component
const CreateReportModal = ({ isOpen, onClose, onSubmit, patients }) => {
  const [formData, setFormData] = useState({
    patient: '',
    reportType: 'monthly',
    reportPeriod: {
      startDate: '',
      endDate: ''
    },
    summary: '',
    goalsProgress: [
      {
        goalId: 'goal1',
        description: 'Articulation improvement',
        baseline: 0,
        currentProgress: 0,
        targetProgress: 80,
        status: 'on-track',
        notes: ''
      }
    ],
    activitiesCompleted: [
      {
        name: 'Speech exercises',
        frequency: 'Daily',
        completionRate: 0,
        effectiveness: 'good',
        notes: ''
      }
    ],
    functionalImprovements: [
      {
        area: 'articulation',
        description: '',
        improvementLevel: 'moderate',
        examples: ['']
      }
    ],
    challenges: [
      {
        description: '',
        impact: 'medium',
        strategies: ['']
      }
    ],
    recommendations: {
      shortTerm: [''],
      longTerm: [''],
      modifications: ['']
    },
    nextSteps: ['']
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(formData)
  }

  const addGoal = () => {
    setFormData({
      ...formData,
      goalsProgress: [
        ...formData.goalsProgress,
        {
          goalId: `goal${formData.goalsProgress.length + 1}`,
          description: '',
          baseline: 0,
          currentProgress: 0,
          targetProgress: 80,
          status: 'on-track',
          notes: ''
        }
      ]
    })
  }

  const updateGoal = (index, field, value) => {
    const updatedGoals = formData.goalsProgress.map((goal, i) => 
      i === index ? { ...goal, [field]: value } : goal
    )
    setFormData({ ...formData, goalsProgress: updatedGoals })
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <h3 className="text-xl font-medium text-gray-900 mb-4">Create Progress Report</h3>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              
              <select
                value={formData.reportType}
                onChange={(e) => setFormData({...formData, reportType: e.target.value})}
                className="input-field"
                required
              >
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="annual">Annual</option>
                <option value="custom">Custom</option>
              </select>
            </div>

            {/* Report Period */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                <input
                  type="date"
                  value={formData.reportPeriod.startDate}
                  onChange={(e) => setFormData({
                    ...formData,
                    reportPeriod: { ...formData.reportPeriod, startDate: e.target.value }
                  })}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                <input
                  type="date"
                  value={formData.reportPeriod.endDate}
                  onChange={(e) => setFormData({
                    ...formData,
                    reportPeriod: { ...formData.reportPeriod, endDate: e.target.value }
                  })}
                  className="input-field"
                  required
                />
              </div>
            </div>

            {/* Summary */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Report Summary</label>
              <textarea
                value={formData.summary}
                onChange={(e) => setFormData({...formData, summary: e.target.value})}
                className="input-field"
                rows="3"
                placeholder="Brief summary of the reporting period..."
              />
            </div>

            {/* Goals Progress */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">Goals Progress</label>
                <button type="button" onClick={addGoal} className="btn-secondary text-sm">
                  Add Goal
                </button>
              </div>
              {formData.goalsProgress.map((goal, index) => (
                <div key={index} className="border rounded-lg p-4 mb-4 bg-gray-50">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Goal description"
                      value={goal.description}
                      onChange={(e) => updateGoal(index, 'description', e.target.value)}
                      className="input-field"
                    />
                    <select
                      value={goal.status}
                      onChange={(e) => updateGoal(index, 'status', e.target.value)}
                      className="input-field"
                    >
                      <option value="on-track">On Track</option>
                      <option value="behind">Behind</option>
                      <option value="ahead">Ahead</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-3 gap-4 mt-2">
                    <div>
                      <label className="block text-xs text-gray-500">Baseline %</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={goal.baseline}
                        onChange={(e) => updateGoal(index, 'baseline', parseInt(e.target.value))}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500">Current %</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={goal.currentProgress}
                        onChange={(e) => updateGoal(index, 'currentProgress', parseInt(e.target.value))}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500">Target %</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={goal.targetProgress}
                        onChange={(e) => updateGoal(index, 'targetProgress', parseInt(e.target.value))}
                        className="input-field"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex space-x-4">
              <button type="submit" className="btn-primary flex-1">
                Create Report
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

export default ProgressReports
