import React, { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { progressReportsAPI } from '../../services/api'
import toast from 'react-hot-toast'
import {
  PlusIcon,
  MagnifyingGlassIcon,
  EyeIcon,
  PencilIcon,
  DocumentTextIcon,
  ChartBarIcon,
  CalendarIcon,
  UserIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  MinusIcon
} from '@heroicons/react/24/outline'

const MyProgressReports = () => {
  const { user } = useAuth()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedReport, setSelectedReport] = useState(null)
  const [showDetails, setShowDetails] = useState(false)
  const [filterStatus, setFilterStatus] = useState('all')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const queryClient = useQueryClient()

  const { data: reportsData, isLoading } = useQuery(
    ['my-progress-reports'],
    () => progressReportsAPI.getMyReports(),
    { enabled: user?.role === 'therapist' }
  )

  const createReportMutation = useMutation(
    (reportData) => progressReportsAPI.create(reportData),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['my-progress-reports'])
        toast.success('Progress report created successfully!')
        setIsAddModalOpen(false)
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to create progress report')
      }
    }
  )

  const reportsArray = Array.isArray(reportsData?.data) ? reportsData.data : [];
  const filteredReports = reportsArray.filter(report => {
    const patientName = `${report.patient?.user?.firstName} ${report.patient?.user?.lastName}`.toLowerCase()
    const matchesSearch = patientName.includes(searchTerm.toLowerCase()) ||
                         report.title?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || report.status === filterStatus
    return matchesSearch && matchesStatus
  });

  const handleViewDetails = (report) => {
    setSelectedReport(report)
    setShowDetails(true)
  }

  const getStatusBadge = (status) => {
    const statusConfig = {
      draft: { bg: 'bg-gray-100', text: 'text-gray-800', icon: PencilIcon },
      submitted: { bg: 'bg-blue-100', text: 'text-blue-800', icon: DocumentTextIcon },
      approved: { bg: 'bg-success-100', text: 'text-success-800', icon: ChartBarIcon },
      rejected: { bg: 'bg-error-100', text: 'text-error-800', icon: DocumentTextIcon }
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

  const getProgressIndicator = (progress) => {
    if (progress > 0) {
      return (
        <div className="flex items-center text-success-600">
          <ArrowUpIcon className="h-4 w-4 mr-1" />
          <span className="text-sm font-medium">+{progress}%</span>
        </div>
      )
    } else if (progress < 0) {
      return (
        <div className="flex items-center text-error-600">
          <ArrowDownIcon className="h-4 w-4 mr-1" />
          <span className="text-sm font-medium">{progress}%</span>
        </div>
      )
    } else {
      return (
        <div className="flex items-center text-gray-600">
          <MinusIcon className="h-4 w-4 mr-1" />
          <span className="text-sm font-medium">No change</span>
        </div>
      )
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="card">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">My Progress Reports</h1>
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
            <h1 className="text-2xl font-bold text-gray-900">My Progress Reports</h1>
            <p className="text-gray-600 mt-1">View and manage progress reports for your patients</p>
          </div>
          <div className="mt-4 sm:mt-0 flex space-x-2">
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="btn-primary flex items-center"
            >
              <PlusIcon className="h-4 w-4 mr-2" />
              Create Report
            </button>
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search reports..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="draft">Draft</option>
              <option value="submitted">Submitted</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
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
                <DocumentTextIcon className="h-5 w-5 text-primary-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Reports</p>
              <p className="text-2xl font-semibold text-gray-900">{filteredReports.length}</p>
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
              <p className="text-sm font-medium text-gray-500">Approved</p>
              <p className="text-2xl font-semibold text-gray-900">
                {filteredReports.filter(r => r.status === 'approved').length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <DocumentTextIcon className="h-5 w-5 text-blue-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Submitted</p>
              <p className="text-2xl font-semibold text-gray-900">
                {filteredReports.filter(r => r.status === 'submitted').length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                <PencilIcon className="h-5 w-5 text-gray-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Draft</p>
              <p className="text-2xl font-semibold text-gray-900">
                {filteredReports.filter(r => r.status === 'draft').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Reports List */}
      <div className="card">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Progress Reports</h2>
        
        {filteredReports.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <DocumentTextIcon className="h-8 w-8 text-gray-400" />
            </div>
            <p className="text-gray-500 text-lg">No progress reports found</p>
            <p className="text-gray-400 text-sm mt-1">
              {searchTerm || filterStatus !== 'all' 
                ? 'Try adjusting your search or filter criteria'
                : 'Create your first progress report to get started'
              }
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredReports.map((report) => (
              <div key={report._id} className="card hover:shadow-lg transition-shadow duration-200">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                      <UserIcon className="h-4 w-4 text-primary-600" />
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-900">
                        {report.patient?.user?.firstName} {report.patient?.user?.lastName}
                      </h3>
                      <p className="text-xs text-gray-500">Patient</p>
                    </div>
                  </div>
                  {getStatusBadge(report.status)}
                </div>
                
                <div className="mb-4">
                  <h4 className="text-lg font-medium text-gray-900 mb-2">{report.title}</h4>
                  <p className="text-sm text-gray-600 line-clamp-2">{report.summary}</p>
                </div>
                
                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-500">
                    <CalendarIcon className="h-4 w-4 mr-2" />
                    <span>Created: {new Date(report.createdAt).toLocaleDateString()}</span>
                  </div>
                  {report.progress && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Progress:</span>
                      {getProgressIndicator(report.progress)}
                    </div>
                  )}
                </div>
                
                <div className="pt-3 border-t border-gray-100">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleViewDetails(report)}
                      className="flex-1 btn-primary text-sm py-2"
                    >
                      <EyeIcon className="h-4 w-4 mr-1" />
                      View Details
                    </button>
                    <button className="flex-1 btn-secondary text-sm py-2">
                      <PencilIcon className="h-4 w-4 mr-1" />
                      Edit
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Report Details Modal */}
      {showDetails && selectedReport && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Progress Report Details</h3>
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
                  <h4 className="font-medium text-gray-900">{selectedReport.title}</h4>
                  <p className="text-sm text-gray-500">{selectedReport.summary}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Patient:</span>
                    <p className="font-medium">
                      {selectedReport.patient?.user?.firstName} {selectedReport.patient?.user?.lastName}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-500">Status:</span>
                    <div className="mt-1">{getStatusBadge(selectedReport.status)}</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Created:</span>
                    <p className="font-medium">{new Date(selectedReport.createdAt).toLocaleDateString()}</p>
                  </div>
                  {selectedReport.progress && (
                    <div>
                      <span className="text-gray-500">Progress:</span>
                      <div className="mt-1">{getProgressIndicator(selectedReport.progress)}</div>
                    </div>
                  )}
                </div>
                
                <div className="pt-4 border-t">
                  <div className="flex space-x-2">
                    <button className="flex-1 btn-primary text-sm py-2">
                      Edit Report
                    </button>
                    <button className="flex-1 btn-secondary text-sm py-2">
                      View Full Report
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Report Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Create Progress Report</h3>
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
                  <label className="form-label">Report Title</label>
                  <input
                    type="text"
                    placeholder="Enter report title"
                    className="input-field"
                  />
                </div>
                
                <div>
                  <label className="form-label">Patient</label>
                  <select className="input-field">
                    <option value="">Select a patient</option>
                    <option value="patient1">John Doe</option>
                    <option value="patient2">Jane Smith</option>
                  </select>
                </div>
                
                <div>
                  <label className="form-label">Progress (%)</label>
                  <input
                    type="number"
                    placeholder="Enter progress percentage"
                    className="input-field"
                  />
                </div>
                
                <div>
                  <label className="form-label">Summary</label>
                  <textarea
                    placeholder="Enter report summary"
                    rows="3"
                    className="input-field"
                  />
                </div>
                
                <div className="pt-4 border-t">
                  <div className="flex space-x-2">
                    <button className="flex-1 btn-primary text-sm py-2">
                      Create Report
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

export default MyProgressReports
