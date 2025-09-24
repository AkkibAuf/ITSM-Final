import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { Ticket, updateTicket } from '../utils/ticketStorage';
import { 
  ArrowLeft, 
  Calendar, 
  User, 
  Clock, 
  Tag, 
  MessageSquare, 
  CheckCircle, 
  AlertCircle,
  FileText,
  Download,
  Edit,
  Play,
  Pause,
  X,
  ThumbsUp,
  ThumbsDown,
  MoreHorizontal
} from 'lucide-react';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1, 
    transition: { 
      staggerChildren: 0.1,
      delayChildren: 0.2
    } 
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

// Mock ticket data - in real app, this would come from API
const getTicketData = (id: string) => {
  const tickets = [
    {
      id: 'INC-0001',
      title: 'Email not syncing across devices',
      status: 'In Progress',
      priority: 'High',
      category: 'Incident',
      impact: 'High',
      source: 'Call',
      requester: 'John Smith',
      requesterEmail: 'john.smith@company.com',
      assignedTo: 'Application Support',
      assignedToEmail: 'john.smith@company.com',
      createdDate: '2025-09-15',
      lastUpdated: '2025-09-16',
      dueDate: '2025-09-18',
      description: 'Email client not syncing properly after password change. Affecting productivity across all devices including mobile, laptop, and desktop. Users are unable to receive emails on some devices while others work fine.',
      tags: ['email', 'sync', 'productivity', 'mobile'],
      attachments: [
        { name: 'email-sync-error.png', size: '2.3 MB', type: 'image' },
        { name: 'device-list.pdf', size: '1.1 MB', type: 'document' }
      ],
      
      // Resolution Assignment
      resolutionAssignment: {
        assignedGroup: 'Application Support',
        assignedTechnician: 'John Smith',
        technicianEmail: 'john.smith@company.com',
        escalationLevel: 1,
        reassignHistory: [
          { from: 'IT Support Team', to: 'Application Support', date: '2025-09-15 10:30', reason: 'Specialized knowledge required' }
        ]
      },
      
      // Work Tracking
      workTracking: {
        workLog: [
          { date: '2025-09-15 10:30', technician: 'John Smith', action: 'Initial investigation started', timeSpent: 30 },
          { date: '2025-09-15 14:00', technician: 'John Smith', action: 'Identified root cause - password policy change', timeSpent: 45 },
          { date: '2025-09-16 09:00', technician: 'John Smith', action: 'Testing solution on test environment', timeSpent: 60 }
        ],
        totalTimeSpent: 135, // minutes
        currentStatus: 'In Progress',
        dependencies: ['CHG-2025-001'], // Related change request
        temporaryWorkaround: true,
        workaroundDetails: 'Users can access email via web client until fix is deployed'
      },
      
      // Resolution Details
      resolutionDetails: {
        resolutionType: 'Permanent Fix',
        resolutionSummary: 'Email client configuration updated to work with new 2FA authentication. All devices will need to be reconfigured with new settings.',
        rootCause: 'Recent password policy change requiring 2FA authentication broke existing email client configurations',
        resolutionCategory: 'Software Configuration',
        dateResolved: null,
        resolvedBy: null
      },
      
      // Closure
      closure: {
        closureNotes: null,
        requesterFeedback: null,
        closedBy: null,
        closureDate: null,
        finalStatus: null
      },
      
      // SLA Tracking
      slaTracking: {
        slaDueDate: '2025-09-18 17:00',
        actualResolutionTime: null,
        slaStatus: 'On Track',
        escalationReason: null,
        slaBreachDate: null
      },
      activity: [
        {
          id: 1,
          action: 'Ticket created',
          user: 'Alex Johnson',
          timestamp: '2025-09-15 09:15:00',
          details: 'Initial ticket submission with detailed description'
        },
        {
          id: 2,
          action: 'Assigned to IT Support Team',
          user: 'System',
          timestamp: '2025-09-15 09:20:00',
          details: 'Automatically assigned based on category and priority'
        },
        {
          id: 3,
          action: 'Status changed to In Progress',
          user: 'John Smith (IT Support)',
          timestamp: '2025-09-15 10:30:00',
          details: 'Started investigating the email sync issue'
        },
        {
          id: 4,
          action: 'Comment added',
          user: 'John Smith (IT Support)',
          timestamp: '2025-09-15 14:45:00',
          details: 'Found the issue is related to the recent password policy change. Working on a solution.'
        },
        {
          id: 5,
          action: 'Priority updated to High',
          user: 'Sarah Wilson (IT Manager)',
          timestamp: '2025-09-16 08:15:00',
          details: 'Escalated due to impact on multiple users'
        }
      ],
      comments: [
        {
          id: 1,
          user: 'John Smith (IT Support)',
          timestamp: '2025-09-15 14:45:00',
          message: 'I\'ve identified the root cause. The issue is related to the recent password policy change that requires 2FA. The email clients need to be reconfigured to work with the new authentication method. I\'m working on a step-by-step guide for users.'
        },
        {
          id: 2,
          user: 'Alex Johnson',
          timestamp: '2025-09-15 16:20:00',
          message: 'Thanks for the update. When do you expect to have the solution ready? This is really affecting my work productivity.'
        },
        {
          id: 3,
          user: 'John Smith (IT Support)',
          timestamp: '2025-09-16 09:30:00',
          message: 'I should have the solution ready by end of day today. I\'ll send you the configuration steps and can also schedule a remote session to help you set it up if needed.'
        }
      ]
    }
  ];
  
  return tickets.find(t => t.id === id) || tickets[0];
};

function StatusBadge({ status }: { status: string }) {
  const statusConfig = {
    'Pending': { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-200' },
    'In Progress': { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-200' },
    'Resolved': { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-200' },
    'Closed': { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-200' }
  };
  
  const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.Pending;
  
  return (
    <span className={`px-3 py-1 rounded-full border text-sm font-medium ${config.bg} ${config.text} ${config.border}`}>
      {status}
    </span>
  );
}

function PriorityBadge({ priority }: { priority: string }) {
  const priorityConfig = {
    'Critical': { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-200' },
    'High': { bg: 'bg-orange-100', text: 'text-orange-800', border: 'border-orange-200' },
    'Medium': { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-200' },
    'Low': { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-200' }
  };
  
  const config = priorityConfig[priority as keyof typeof priorityConfig] || priorityConfig.Medium;
  
  return (
    <span className={`px-3 py-1 rounded-full border text-sm font-medium ${config.bg} ${config.text} ${config.border}`}>
      {priority}
    </span>
  );
}

function ImpactBadge({ impact }: { impact: string }) {
  const impactConfig = {
    'High': { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-200' },
    'Medium': { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-200' },
    'Low': { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-200' }
  };
  
  const config = impactConfig[impact as keyof typeof impactConfig] || impactConfig.Medium;
  
  return (
    <span className={`px-3 py-1 rounded-full border text-sm font-medium ${config.bg} ${config.text} ${config.border}`}>
      {impact}
    </span>
  );
}

function SourceBadge({ source }: { source: string }) {
  const sourceConfig = {
    'Call': { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-200' },
    'Email': { bg: 'bg-purple-100', text: 'text-purple-800', border: 'border-purple-200' },
    'Verbal': { bg: 'bg-gray-100', text: 'text-gray-800', border: 'border-gray-200' }
  };
  
  const config = sourceConfig[source as keyof typeof sourceConfig] || sourceConfig.Call;
  
  return (
    <span className={`px-3 py-1 rounded-full border text-sm font-medium ${config.bg} ${config.text} ${config.border}`}>
      {source}
    </span>
  );
}

export function TicketDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(getTicketData(id || ''));
  const [showActionModal, setShowActionModal] = useState(false);
  const [selectedAction, setSelectedAction] = useState('');
  const [actionComment, setActionComment] = useState('');

  // SLA violation: due date more than 2 hours in the past
  const slaDueMs = ticket?.slaTracking?.slaDueDate ? new Date(ticket.slaTracking.slaDueDate).getTime() : NaN;
  const isSlaViolated = Number.isFinite(slaDueMs) && (Date.now() - slaDueMs > 2 * 60 * 60 * 1000);

  const handleStatusUpdate = (newStatus: string, action: string) => {
    const now = new Date();
    const timestamp = now.toLocaleString();
    const dateString = now.toISOString().split('T')[0];
    
    const updatedTicket = {
      ...ticket,
      status: newStatus,
      lastUpdated: dateString,
      workTracking: {
        ...ticket.workTracking,
        currentStatus: newStatus,
        workLog: [
          ...ticket.workTracking.workLog,
          {
            date: timestamp,
            technician: 'Current User',
            action: `Status changed to ${newStatus}`,
            timeSpent: 0
          }
        ]
      },
      resolutionDetails: newStatus === 'Resolved' ? {
        ...ticket.resolutionDetails,
        dateResolved: dateString,
        resolvedBy: 'Current User'
      } : ticket.resolutionDetails,
      closure: newStatus === 'Closed' ? {
        ...ticket.closure,
        finalStatus: 'Closed - Resolved',
        closureNotes: actionComment || 'Ticket closed by user action',
        closedBy: 'Current User',
        closedDate: timestamp
      } : ticket.closure,
      slaTracking: {
        ...ticket.slaTracking,
        actualResolutionTime: newStatus === 'Resolved' ? timestamp : ticket.slaTracking.actualResolutionTime,
        slaStatus: newStatus === 'Resolved' ? 'Met' : ticket.slaTracking.slaStatus
      },
      activity: [
        ...ticket.activity,
        {
          id: ticket.activity.length + 1,
          action: `Status changed to ${newStatus}`,
          user: 'Current User',
          timestamp: timestamp,
          details: actionComment || `Ticket ${action.toLowerCase()} by user`
        }
      ],
      comments: actionComment ? [
        ...ticket.comments,
        {
          id: ticket.comments.length + 1,
          user: 'Current User',
          timestamp: timestamp,
          message: actionComment
        }
      ] : ticket.comments
    };
    
    setTicket(updatedTicket as any);
    // Persist to storage so dashboard table reflects the new status
    try {
      updateTicket(ticket.id, {
        status: newStatus as Ticket['status'],
        lastUpdated: dateString
      });
    } catch (e) {
      console.error('Failed to persist ticket update:', e);
    }
    setShowActionModal(false);
    setActionComment('');
    setSelectedAction('');
    // Redirect to dashboard after confirming action
    navigate('/dashboard');
  };

  const actionButtons = [
    {
      id: 'resolved',
      label: 'Mark Resolved',
      icon: CheckCircle,
      status: 'Resolved',
      color: 'bg-emerald-600 hover:bg-emerald-700',
      description: 'Mark ticket as resolved and ready for testing'
    }
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link 
            to="/tickets" 
            className="p-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h2 className="text-2xl font-bold gradient-text">{ticket.id}</h2>
            <p className="text-gray-600 mt-1">{ticket.title}</p>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <motion.div variants={itemVariants} className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Description
            </h3>
            <p className="text-gray-700 leading-relaxed">{ticket.description}</p>
          </motion.div>

          {/* Attachments */}
          {ticket.attachments && ticket.attachments.length > 0 && (
            <motion.div variants={itemVariants} className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Download className="h-5 w-5" />
                Attachments
              </h3>
              <div className="space-y-3">
                {ticket.attachments.map((attachment, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <FileText className="h-4 w-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{attachment.name}</p>
                        <p className="text-sm text-gray-500">{attachment.size}</p>
                      </div>
                    </div>
                    <button className="p-2 text-gray-400 hover:text-gray-600">
                      <Download className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Comments */}
          <motion.div variants={itemVariants} className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Comments
            </h3>
            <div className="space-y-4">
              {ticket.comments.map((comment) => (
                <div key={comment.id} className="border-l-4 border-blue-200 pl-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-medium text-gray-900">{comment.user}</span>
                    <span className="text-sm text-gray-500">{comment.timestamp}</span>
                  </div>
                  <p className="text-gray-700">{comment.message}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 pt-4 border-t border-gray-200">
              <textarea
                placeholder="Add a comment..."
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
              />
              <div className="mt-3 flex justify-end">
                <button className="gradient-btn">Add Comment</button>
              </div>
            </div>
          </motion.div>





          {/* Activity Timeline */}
          <motion.div variants={itemVariants} className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Activity Timeline
            </h3>
            <div className="space-y-4">
              {ticket.activity.map((activity) => (
                <div key={activity.id} className="flex gap-4">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      {activity.action.includes('created') ? <AlertCircle className="h-4 w-4 text-blue-600" /> :
                       activity.action.includes('assigned') ? <User className="h-4 w-4 text-blue-600" /> :
                       activity.action.includes('Status') ? <CheckCircle className="h-4 w-4 text-green-600" /> :
                       <MessageSquare className="h-4 w-4 text-gray-600" />}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-gray-900">{activity.action}</span>
                      <span className="text-sm text-gray-500">by {activity.user}</span>
                    </div>
                    <p className="text-sm text-gray-600 mb-1">{activity.details}</p>
                    <p className="text-xs text-gray-500">{activity.timestamp}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Ticket Details */}
          <motion.div variants={itemVariants} className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Ticket Details</h3>
            <dl className="space-y-3">
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Status</dt>
                <dd><StatusBadge status={ticket.status} /></dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Priority</dt>
                <dd><PriorityBadge priority={ticket.priority} /></dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Source</dt>
                <dd><SourceBadge source={ticket.source || 'Call'} /></dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Impact</dt>
                <dd><ImpactBadge impact={ticket.impact || 'Medium'} /></dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Requester</dt>
                <dd className="text-sm font-medium text-gray-900">{ticket.requester}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Assigned To</dt>
                <dd className="text-sm font-medium text-gray-900">{ticket.assignedTo}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Created</dt>
                <dd className="text-sm text-gray-900">{ticket.createdDate}</dd>
              </div>
            </dl>
          </motion.div>


          {/* Closure Section */}
          {ticket.closure.finalStatus && (
            <motion.div variants={itemVariants} className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <CheckCircle className="h-5 w-5" />
                Closure Details
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Final Status</label>
                  <StatusBadge status={ticket.closure.finalStatus} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Closure Notes</label>
                  <p className="text-gray-600">{ticket.closure.closureNotes}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Closed By</label>
                  <p className="text-gray-900">{ticket.closure.closedBy}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Closure Date</label>
                  <p className="text-gray-900">{ticket.closure.closureDate}</p>
                </div>
                {ticket.closure.requesterFeedback && (ticket.closure.requesterFeedback as any).rating !== null && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Requester Feedback</label>
                    <div className="flex items-center gap-2">
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <span key={star} className="text-yellow-400">★</span>
                        ))}
                      </div>
                      <span className="text-sm text-gray-600">({(ticket.closure.requesterFeedback as any).rating || 0}/5)</span>
                    </div>
                    {(ticket.closure.requesterFeedback as any).comments && (
                      <p className="text-sm text-gray-600 mt-1">{(ticket.closure.requesterFeedback as any).comments}</p>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Actions */}
          <motion.div variants={itemVariants} className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Ticket Actions</h3>
            <div className="space-y-3">
              {actionButtons.map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.id}
                    onClick={() => {
                      setSelectedAction(action.id);
                      setShowActionModal(true);
                    }}
                    className={`w-full flex items-center justify-center gap-2 px-4 py-3 text-white rounded-lg font-medium transition-colors ${action.color}`}
                  >
                    <Icon className="h-4 w-4" />
                    {action.label}
                  </button>
                );
              })}
              
              <div className="pt-4 border-t border-gray-200">
                <h4 className="text-sm font-medium text-gray-900 mb-3">Other Actions</h4>
                <div className="space-y-2">
                  <button className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm">
                    Add Work Log Entry
                  </button>
                  <button className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm">
                    Add Attachment
                  </button>
                  <button className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm">
                    Reassign Ticket
                  </button>
                  <button className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm">
                    Escalate Ticket
                  </button>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Resolution Assignment */}
          <motion.div variants={itemVariants} className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <User className="h-5 w-5" />
              Resolution Assignment
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Assigned Group</label>
                <p className="text-gray-900">{ticket.resolutionAssignment.assignedGroup}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Assigned Technician</label>
                <p className="text-gray-900">{ticket.resolutionAssignment.assignedTechnician}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Escalation Level</label>
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  Level {ticket.resolutionAssignment.escalationLevel}
                </span>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Resolution Category</label>
                <p className="text-gray-900">{ticket.resolutionDetails.resolutionCategory}</p>
              </div>
            </div>
          </motion.div>

          {/* SLA Tracking */}
          <motion.div variants={itemVariants} className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              SLA Tracking
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">SLA Status</label>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                  isSlaViolated
                    ? 'bg-red-100 text-red-800'
                    : ticket.slaTracking.slaStatus === 'On Track' ? 'bg-green-100 text-green-800'
                    : ticket.slaTracking.slaStatus === 'At Risk' ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-red-100 text-red-800'
                }`}>
                  {isSlaViolated ? 'SLA Violated' : ticket.slaTracking.slaStatus}
                </span>
              </div>
              {ticket.slaTracking.actualResolutionTime && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Actual Resolution Time</label>
                  <p className="text-gray-900">{ticket.slaTracking.actualResolutionTime}</p>
                </div>
              )}
              {ticket.slaTracking.escalationReason && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Escalation Reason</label>
                  <p className="text-gray-600">{ticket.slaTracking.escalationReason}</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Action Modal */}
      {showActionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-white rounded-xl p-6 w-full max-w-md"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                {actionButtons.find(a => a.id === selectedAction)?.label}
              </h3>
              <button
                onClick={() => setShowActionModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <p className="text-gray-600 mb-4">
              {actionButtons.find(a => a.id === selectedAction)?.description}
            </p>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Add Comment (Optional)
              </label>
              <textarea
                value={actionComment}
                onChange={(e) => setActionComment(e.target.value)}
                placeholder="Add a comment about this action..."
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
              />
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => setShowActionModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const action = actionButtons.find(a => a.id === selectedAction);
                  if (action) {
                    handleStatusUpdate(action.status, action.label);
                  }
                }}
                className={`flex-1 px-4 py-2 text-white rounded-lg font-medium transition-colors ${
                  actionButtons.find(a => a.id === selectedAction)?.color || 'bg-blue-500 hover:bg-blue-600'
                }`}
              >
                Confirm Action
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}


