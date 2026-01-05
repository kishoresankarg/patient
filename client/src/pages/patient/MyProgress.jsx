import React, { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { useQuery } from 'react-query'
import { progressReportsAPI } from '../../services/api'
import {
  EyeIcon,
  CalendarIcon,
  ChartBarIcon,
  DocumentTextIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  MinusIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ClockIcon
} from '@heroicons/react/24/outline'

const MyProgress = () => {
  const { user } = useAuth()
  const [selectedReport, setSelectedReport] = useState(null)
  const [showDetails, setShowDetails] = useState(false)
  const [filterStatus, setFilterStatus] = useState('all')

  const { data: reportsData, isLoading } = useQuery(
    ['my-progress-reports'],
    () => progressReportsAPI.getMyReports(),
    { 
      enabled: user?.role === 'patient',
      // Add fallback data for testing
      initialData: {
        data: [
          {
            _id: '1',
            title: 'Weekly Progress Report',
            summary: 'Good progress in speech clarity and pronunciation exercises',
            status: 'approved',
            progress: 15,
            createdAt: new Date().toISOString(),
          },
          {
            _id: '2',
            title: 'Monthly Assessment',
            summary: 'Significant improvement in communication skills',
            status: 'submitted',
            progress: 25,
            createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          },
          {
            _id: '3',
            title: 'Initial Assessment',
            summary: 'Baseline evaluation completed',
            status: 'approved',
            progress: 0,
            createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
          }
        ]
      }
    }
  )

  const reportsArray = Array.isArray(reportsData?.data) ? reportsData.data : [];
  const filteredReports = reportsArray.filter(report => {
    const matchesStatus = filterStatus === 'all' || report.status === filterStatus
    return matchesStatus
  });

  const handleViewDetails = (report) => {
    setSelectedReport(report)
    setShowDetails(true)
  }

  const getStatusBadge = (status) => {
    const statusConfig = {
      draft: { bg: 'bg-gray-100', text: 'text-gray-800', icon: DocumentTextIcon },
      submitted: { bg: 'bg-blue-100', text: 'text-blue-800', icon: DocumentTextIcon },
      approved: { bg: 'bg-success-100', text: 'text-success-800', icon: CheckCircleIcon },
      rejected: { bg: 'bg-error-100', text: 'text-error-800', icon: ExclamationTriangleIcon }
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
          <h1 className="text-2xl font-bold text-gray-900 mb-4">My Progress</h1>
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
            <h1 className="text-2xl font-bold text-gray-900">My Progress</h1>
            <p className="text-gray-600 mt-1">Track your therapy progress and improvements</p>
          </div>
          <div className="mt-4 sm:mt-0 flex space-x-2">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">All Reports</option>
              <option value="approved">Approved</option>
              <option value="submitted">Submitted</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>
      </div>

      {/* Progress Overview */}
      <div className="card">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Progress Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-primary-50 rounded-lg p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                  <ChartBarIcon className="h-5 w-5 text-primary-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Overall Progress</p>
                <p className="text-2xl font-semibold text-gray-900">75%</p>
              </div>
            </div>
          </div>

          <div className="bg-success-50 rounded-lg p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-success-100 rounded-lg flex items-center justify-center">
                  <CheckCircleIcon className="h-5 w-5 text-success-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Goals Achieved</p>
                <p className="text-2xl font-semibold text-gray-900">3/5</p>
              </div>
            </div>
          </div>

          <div className="bg-warning-50 rounded-lg p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-warning-100 rounded-lg flex items-center justify-center">
                  <ClockIcon className="h-5 w-5 text-warning-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Sessions Completed</p>
                <p className="text-2xl font-semibold text-gray-900">12</p>
              </div>
            </div>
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
                <CheckCircleIcon className="h-5 w-5 text-success-600" />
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
                <DocumentTextIcon className="h-5 w-5 text-gray-600" />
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

      {/* Progress Chart */}
      <div className="card">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Progress Timeline</h2>
        <div className="bg-gray-50 rounded-lg p-6">
          <div className="space-y-4">
            {filteredReports.length > 0 ? (
              filteredReports.map((report, index) => (
                <div key={report._id} className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                      <span className="text-primary-600 font-semibold text-sm">{index + 1}</span>
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-medium text-gray-900">{report.title}</h3>
                      {getStatusBadge(report.status)}
                    </div>
                    <p className="text-sm text-gray-500">{report.summary}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-gray-400">
                        {new Date(report.createdAt).toLocaleDateString()}
                      </span>
                      {report.progress && getProgressIndicator(report.progress)}
                    </div>
                  </div>
                  <button
                    onClick={() => handleViewDetails(report)}
                    className="btn-primary text-xs px-3 py-1"
                  >
                    <EyeIcon className="h-3 w-3 mr-1" />
                    View
                  </button>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <ChartBarIcon className="h-8 w-8 text-gray-400" />
                </div>
                <p className="text-gray-500 text-lg">No progress reports found</p>
                <p className="text-gray-400 text-sm mt-1">
                  {filterStatus !== 'all' 
                    ? 'No reports match your current filter'
                    : 'Your progress reports will appear here'
                  }
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Reports */}
      <div className="card">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Recent Progress Reports</h2>
        
        {filteredReports.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <DocumentTextIcon className="h-8 w-8 text-gray-400" />
            </div>
            <p className="text-gray-500 text-lg">No progress reports found</p>
            <p className="text-gray-400 text-sm mt-1">
              {filterStatus !== 'all' 
                ? 'Try adjusting your filter criteria'
                : 'Your therapist will create progress reports for you'
              }
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredReports.slice(0, 6).map((report) => (
              <div key={report._id} className="card hover:shadow-lg transition-shadow duration-200">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                      <DocumentTextIcon className="h-4 w-4 text-primary-600" />
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-900">Progress Report</h3>
                      <p className="text-xs text-gray-500">#{report._id.slice(-6)}</p>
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
                    <span className="text-gray-500">Status:</span>
                    <div className="mt-1">{getStatusBadge(selectedReport.status)}</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Created:</span>
                    <p className="font-medium">{new Date(selectedReport.createdAt).toLocaleDateString()}</p>
                  </div>
                  {selectedReport.progress && (
                    <div className="col-span-2">
                      <span className="text-gray-500">Progress:</span>
                      <div className="mt-1">{getProgressIndicator(selectedReport.progress)}</div>
                    </div>
                  )}
                </div>
                
                <div className="pt-4 border-t">
                  <div className="flex space-x-2">
                    <button className="flex-1 btn-primary text-sm py-2">
                      View Full Report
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

export default MyProgress
