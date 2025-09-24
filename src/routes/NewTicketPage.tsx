import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  User, 
  Clock, 
  CheckCircle, 
  Calendar, 
  Tag, 
  FileText,
  Users,
  AlertCircle,
  Settings,
  Star,
  Paperclip,
  X
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNotifications } from '../contexts/NotificationContext';
import { getNotificationRecipients, getTeamMembers, sendEmailNotification } from '../contexts/NotificationContext';
import { addTicket, generateTicketId, getCurrentUser, type Ticket } from '../utils/ticketStorage';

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

export function NewTicketPage() {
  const { user } = useAuth();
  const { addNotification } = useNotifications();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    // Basic Information
    title: '',
    description: '',
    category: 'Incident',
    priority: 'Medium',
    // Classification
    tags: '',
    urgency: 'Low',
    impact: 'Low',
    source: 'Call',
    onBehalf: '',
    assets: '',
    attachments: [] as File[],
    
    // Resolution Assignment
    assignedGroup: '',
    assignedTechnician: '',
    escalationLevel: 1,
    
    
    // Resolution Details
    resolutionType: 'Permanent Fix',
    resolutionCategory: 'Software',
    
    // Closure
    closureNotes: '',
    
    // SLA Tracking
    slaDueDate: '',
    escalationReason: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Mock function to get assets based on user
  const getUserAssets = (userId: string) => {
    const userAssets: Record<string, string[]> = {
      'john.doe': ['Laptop-001', 'Monitor-001', 'Phone-001'],
      'jane.smith': ['Laptop-002', 'Monitor-002', 'Tablet-001'],
      'mike.johnson': ['Desktop-001', 'Monitor-003', 'Printer-001'],
      'sarah.wilson': ['Laptop-003', 'Monitor-004', 'Headset-001'],
      'alex.chen': ['Laptop-004', 'Monitor-005', 'Webcam-001'],
      'david.lee': ['Desktop-002', 'Monitor-006', 'Scanner-001']
    };
    return userAssets[userId] || [];
  };

  // Handle file uploads
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setFormData(prev => ({
      ...prev,
      attachments: [...prev.attachments, ...files]
    }));
  };

  // Remove attachment
  const removeAttachment = (index: number) => {
    setFormData(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index)
    }));
  };

  const isBasicInfoValid = formData.title.trim().length >= 4 && formData.description.trim().length >= 10;
  const isFormValid = isBasicInfoValid && formData.assignedGroup.trim().length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitAttempted(true);
    console.log('🚀 Form submission started:', {
      title: formData.title,
      description: formData.description,
      assignedGroup: formData.assignedGroup,
      isBasicInfoValid,
      isFormValid
    });
    
    if (isFormValid) {
      setIsSubmitting(true);
      // Generate ticket ID
      const ticketId = generateTicketId();
      const currentUser = getCurrentUser();
      const currentDate = new Date().toISOString();

      // Create the ticket object
      const newTicket: Ticket = {
        id: ticketId,
        title: formData.title,
        description: formData.description,
        status: 'Open',
        priority: formData.priority as 'Low' | 'Medium' | 'High' | 'Critical',
        category: formData.category as 'Incident' | 'Service Request' | 'Access Request' | 'Change Request' | 'Problem',
        requester: currentUser?.name || 'Unknown User',
        requesterEmail: currentUser?.email || 'unknown@company.com',
        assignedTo: formData.assignedGroup,
        assignedToEmail: formData.assignedTechnician || 'Auto-assignment',
        assignedGroup: formData.assignedGroup,
        assignedTechnician: formData.assignedTechnician || 'Auto-assignment',
        createdDate: currentDate,
        lastUpdated: currentDate,
        tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()) : [],
        urgency: formData.urgency as 'Low' | 'Medium' | 'High',
        impact: formData.impact as 'Low' | 'Medium' | 'High',
        source: formData.source as 'Call' | 'Email' | 'Verbal',
        slaDueDate: formData.slaDueDate,
        slaStatus: 'On Track',
        
        resolutionAssignment: {
          assignedGroup: formData.assignedGroup,
          assignedTechnician: formData.assignedTechnician || 'Auto-assignment',
          escalationLevel: formData.escalationLevel,
          reassignHistory: []
        },
        
        workTracking: {
          currentStatus: 'Open',
          workLog: [],
          totalTimeSpent: 0,
          dependencies: [],
          temporaryWorkaround: false,
          workaroundDetails: ''
        },
        
        resolutionDetails: {
          resolutionType: formData.resolutionType,
          resolutionSummary: '',
          rootCause: '',
          resolutionCategory: formData.resolutionCategory,
          dateResolved: null,
          resolvedBy: null
        },
        
        closure: {
          finalStatus: null,
          closureNotes: formData.closureNotes,
          closedBy: null,
          closedDate: null,
          requesterFeedback: {
            rating: null,
            comments: null
          }
        },
        
        slaTracking: {
          slaDueDate: formData.slaDueDate,
          escalationReason: formData.escalationReason,
          escalationDate: null
        },
        
        activity: [{
          id: `activity-${Date.now()}`,
          type: 'status_change',
          user: currentUser?.name || 'System',
          timestamp: currentDate,
          description: 'Ticket created',
          details: { status: 'Open' }
        }],
        
        comments: []
      };

      // Save ticket to cookies
      addTicket(newTicket);
      console.log('💾 New ticket created:', {
        id: newTicket.id,
        title: newTicket.title,
        assignedGroup: newTicket.assignedGroup,
        requester: newTicket.requester,
        status: newTicket.status
      });

      // Create notification for assigned team
      if (formData.assignedGroup) {
        const notification = {
          type: 'ticket_assigned' as const,
          title: 'New Ticket Assigned',
          message: `A new ${formData.priority.toLowerCase()} priority ticket has been assigned to your team: "${formData.title}"`,
          ticketId: ticketId,
          ticketTitle: formData.title,
          assignedTeam: formData.assignedGroup,
          assignedTo: formData.assignedTechnician || 'Auto-assignment',
          priority: formData.priority as 'Low' | 'Medium' | 'High' | 'Critical',
          actionUrl: `/tickets/${ticketId}`
        };
        
        addNotification(notification);
        console.log('🔔 Notification created for team:', formData.assignedGroup, 'ticket:', ticketId);

        // Send email notifications to team members
        const teamMembers = getTeamMembers(formData.assignedGroup);
        if (teamMembers.length > 0) {
          const emailPromises = teamMembers.map(async (member) => {
            const subject = `🚨 New Ticket Assigned: ${ticketId} - ${formData.title}`;
            const body = `
Dear ${member.name},

A new ticket has been assigned to your team:

📋 Ticket Details:
• Ticket ID: ${ticketId}
• Title: ${formData.title}
• Priority: ${formData.priority}
• Category: ${formData.category}
• Assigned Team: ${formData.assignedGroup}
• Assigned To: ${formData.assignedTechnician || 'Auto-assignment'}

📝 Description:
${formData.description}

🔗 Please log into the ITSM system to view and work on this ticket:
http://localhost:5173/tickets/${ticketId}

Best regards,
ITSM System
            `;
            
            return sendEmailNotification(member.email, subject, body);
          });

          try {
            await Promise.all(emailPromises);
            console.log(`📧 Email notifications sent to ${teamMembers.length} team members in ${formData.assignedGroup}`);
          } catch (error) {
            console.error('Failed to send email notifications:', error);
          }
        } else {
          console.warn(`⚠️ No team members found for ${formData.assignedGroup}`);
        }
      }
      
      // Handle form submission
      console.log('Ticket saved to cookies:', newTicket);
      alert(`Ticket ${ticketId} created successfully! Email notifications sent to team members.`);
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        category: 'Incident',
        priority: 'Medium',
        // Classification
        tags: '',
        urgency: 'Low',
        impact: 'Low',
        source: 'Call',
        onBehalf: '',
        assets: '',
        attachments: [],
        assignedGroup: '',
        assignedTechnician: '',
        escalationLevel: 1,
        resolutionType: 'Permanent Fix',
        resolutionCategory: 'Software',
        closureNotes: '',
        slaDueDate: '',
        escalationReason: ''
      });
      setSubmitAttempted(false);
      setIsSubmitting(false);
      // Redirect to dashboard after successful creation
      navigate('/dashboard');
    } else {
      console.error('❌ Form validation failed:', {
        title: formData.title,
        description: formData.description,
        assignedGroup: formData.assignedGroup,
        isBasicInfoValid,
        isFormValid
      });
      // Keep form values and show inline guidance; avoid disruptive alert
    }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="min-h-screen bg-gray-50 py-8"
    >
      <div className="w-full px-4">
        <motion.div variants={itemVariants} className="bg-white rounded-xl shadow-lg p-8">
          {/* Header Section */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-gradient-to-r from-slate-600 to-blue-600 rounded-lg flex items-center justify-center">
                <FileText className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">Create New Ticket</h1>
            </div>
            <p className="text-gray-600">Fill in the details and submit for processing</p>
          </div>


          <form onSubmit={handleSubmit}>
            {submitAttempted && !isFormValid && (
              <div className="mb-4 rounded-md border border-amber-300 bg-amber-50 p-3 text-amber-800">
                Please complete required fields: Subject (min 4 chars), Description (min 10 chars), and select Assigned Group.
              </div>
            )}
            {/* Basic Information Section */}
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <User className="h-4 w-4" />
                    On Behalf Of
                  </label>
                  <select
                    value={formData.onBehalf}
                    onChange={(e) => {
                      handleInputChange('onBehalf', e.target.value);
                      handleInputChange('assets', ''); // Reset assets when user changes
                    }}
                    className="w-full rounded-lg border border-gray-300 focus:ring-0 focus:outline-none shadow-sm bg-white px-4 py-3"
                  >
                    <option value="">Select User</option>
                    <option value="john.doe">John Doe</option>
                    <option value="jane.smith">Jane Smith</option>
                    <option value="mike.johnson">Mike Johnson</option>
                    <option value="sarah.wilson">Sarah Wilson</option>
                    <option value="alex.chen">Alex Chen</option>
                    <option value="david.lee">David Lee</option>
                  </select>

                  {/* Read-only user details row */}
                  <div className="mt-2 text-sm text-gray-600">
                    {!formData.onBehalf ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <span>Job Title : -</span>
                        <span className="text-gray-300">|</span>
                        <span>Department : -</span>
                        <span className="text-gray-300">|</span>
                        <span>E-mail : -</span>
                        <span className="text-gray-300">|</span>
                        <span>Contact number : -</span>
                        <span className="text-gray-300">|</span>
                        <span>Site : -</span>
                        <span className="text-gray-300">|</span>
                        <span className="text-blue-600 cursor-default">More</span>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <span>Job Title : Software Engineer</span>
                        <span className="text-gray-300">|</span>
                        <span>Department : IT</span>
                        <span className="text-gray-300">|</span>
                        <span>E-mail : support@company.com</span>
                        <span className="text-gray-300">|</span>
                        <span>Contact number : +91 9876543210</span>
                        <span className="text-gray-300">|</span>
                        <span>Site : HQ</span>
                        <span className="text-gray-300">|</span>
                        <span className="text-blue-600 cursor-default">More</span>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Settings className="h-4 w-4" />
                    Assets
                  </label>
                  <div className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-3 shadow-sm">
                    {!formData.onBehalf ? (
                      <p className="text-sm text-gray-500">Select a user to view their assets.</p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {getUserAssets(formData.onBehalf).length === 0 ? (
                          <span className="text-sm text-gray-500">No assets found for the selected user.</span>
                        ) : (
                          getUserAssets(formData.onBehalf).map((asset) => (
                            <span
                              key={asset}
                              className="inline-flex items-center rounded-md bg-white border border-gray-200 px-2.5 py-1 text-xs font-medium text-gray-700"
                              aria-readonly="true"
                            >
                              {asset}
                            </span>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Subject *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    className={`w-full rounded-lg border ${submitAttempted && formData.title.length < 4 ? 'border-red-300' : 'border-gray-300'} focus:ring-0 focus:outline-none bg-white px-4 py-3`}
                    placeholder="Brief summary of the issue"
                    aria-invalid={submitAttempted && formData.title.length < 4}
                    aria-describedby="subject-help"
                    required
                  />
                  <div className="mt-1 flex items-center justify-between text-xs">
                    <p id="subject-help" className={`${formData.title && formData.title.length < 4 ? 'text-red-600' : 'text-gray-500'}`}>
                      {formData.title && formData.title.length < 4 ? 'Minimum 4 characters' : 'Describe the issue briefly'}
                    </p>
                    <span className="text-gray-400">{formData.title.length}/4</span>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Description *
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    rows={4}
                    className={`w-full rounded-lg border ${submitAttempted && formData.description.length < 10 ? 'border-red-300' : 'border-gray-300'} focus:ring-0 focus:outline-none bg-white px-4 py-3`}
                    placeholder="Detailed description, steps to reproduce, expected vs actual behavior..."
                    aria-invalid={submitAttempted && formData.description.length < 10}
                    aria-describedby="description-help"
                    required
                  />
                  <div className="mt-1 flex items-center justify-between text-xs">
                    <p id="description-help" className={`${formData.description && formData.description.length < 10 ? 'text-red-600' : 'text-gray-500'}`}>
                      {formData.description && formData.description.length < 10 ? 'Minimum 10 characters' : 'Provide enough detail for proper triage'}
                    </p>
                    <span className="text-gray-400">{formData.description.length}/10</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Tag className="h-4 w-4" />
                    Status
                  </label>
                  <select
                    value={"Open"}
                    className="w-full rounded-lg border border-gray-300 focus:ring-0 focus:outline-none shadow-sm bg-gray-50 px-4 py-3"
                    disabled
                    aria-readonly="true"
                  >
                    <option value="Open">Open</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4" />
                    Priority
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) => handleInputChange('priority', e.target.value)}
                    className="w-full rounded-lg border border-gray-300 focus:ring-0 focus:outline-none shadow-sm bg-white px-4 py-3"
                  >
                    <option value="Low">1 - Low</option>
                    <option value="Medium">2 - Medium</option>
                    <option value="High">3 - High</option>
                    <option value="Critical">4 - Critical</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4" />
                    Urgency
                  </label>
                  <select
                    value={formData.urgency}
                    onChange={(e) => handleInputChange('urgency', e.target.value)}
                    className="w-full rounded-lg border border-gray-300 focus:ring-0 focus:outline-none shadow-sm bg-white px-4 py-3"
                  >
                    <option value="Low">1 - Low</option>
                    <option value="Medium">2 - Medium</option>
                    <option value="High">3 - High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4" />
                    Impact
                  </label>
                  <select
                    value={formData.impact}
                    onChange={(e) => handleInputChange('impact', e.target.value)}
                    className="w-full rounded-lg border border-gray-300 focus:ring-0 focus:outline-none shadow-sm bg-white px-4 py-3"
                  >
                    <option value="Low">1 - Low</option>
                    <option value="Medium">2 - Medium</option>
                    <option value="High">3 - High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Tag className="h-4 w-4" />
                    Source
                  </label>
                  <select
                    value={formData.source}
                    onChange={(e) => handleInputChange('source', e.target.value)}
                    className="w-full rounded-lg border border-gray-300 focus:ring-0 focus:outline-none shadow-sm bg-white px-4 py-3"
                  >
                    <option value="Call">Call</option>
                    <option value="Email">Email</option>
                    <option value="Verbal">Verbal</option>
                  </select>
                </div>


                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Paperclip className="h-4 w-4" />
                    Attachments
                  </label>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <input
                        type="file"
                        multiple
                        onChange={handleFileUpload}
                        className="hidden"
                        id="file-upload"
                        accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.zip,.rar"
                      />
                      <label
                        htmlFor="file-upload"
                        className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-slate-100 to-blue-100 hover:from-slate-200 hover:to-blue-200 text-slate-700 rounded-lg border border-slate-300 cursor-pointer transition-colors"
                      >
                        <Paperclip className="h-4 w-4" />
                        Choose Files
                      </label>
                      <span className="text-sm text-gray-500">
                        Max 10MB per file (PDF, DOC, images, archives)
                      </span>
                    </div>
                    
                    {formData.attachments.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-sm font-medium text-gray-700">Attached Files:</p>
                        {formData.attachments.map((file, index) => (
                          <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg border border-gray-200">
                            <div className="flex items-center gap-2">
                              <Paperclip className="h-4 w-4 text-gray-500" />
                              <span className="text-sm text-gray-700">{file.name}</span>
                              <span className="text-xs text-gray-500">
                                ({(file.size / 1024 / 1024).toFixed(2)} MB)
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeAttachment(index)}
                              className="p-1 hover:bg-gray-200 rounded transition-colors"
                            >
                              <X className="h-4 w-4 text-gray-500" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Resolution Assignment */}
            <div className="border-t border-gray-200 pt-8">
              <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2 mb-6">
                <Users className="h-5 w-5" />
                Resolution Assignment
              </h4>
            
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Assigned Group/Team
                  </label>
                  <select
                    value={formData.assignedGroup}
                    onChange={(e) => handleInputChange('assignedGroup', e.target.value)}
                    className="w-full rounded-lg border border-gray-300 focus:ring-0 focus:outline-none shadow-sm bg-white px-4 py-3"
                  >
                    <option value="">Select Team</option>
                    <option value="Network Team">Network Team</option>
                    <option value="Application Support">Application Support</option>
                    <option value="Hardware Team">Hardware Team</option>
                    <option value="Security Team">Security Team</option>
                    <option value="IT Support Team">IT Support Team</option>
                    <option value="Database Team">Database Team</option>
                    <option value="Software Team">Software Team</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Assigned Technician/Engineer
                  </label>
                  <select
                    value={formData.assignedTechnician}
                    onChange={(e) => handleInputChange('assignedTechnician', e.target.value)}
                    className="w-full rounded-lg border border-gray-300 focus:ring-0 focus:outline-none shadow-sm bg-white px-4 py-3"
                  >
                    <option value="">Select Technician (Auto-assignment if empty)</option>
                    {getTeamMembers(formData.assignedGroup).map((member) => (
                      <option key={member.id} value={member.name}>
                        {member.name} ({member.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4" />
                    Escalation Level
                  </label>
                  <select
                    value={formData.escalationLevel}
                    onChange={(e) => handleInputChange('escalationLevel', parseInt(e.target.value))}
                    className="w-full rounded-lg border border-gray-300 focus:ring-0 focus:outline-none shadow-sm bg-white px-4 py-3"
                  >
                    <option value={1}>Level 1 - Standard</option>
                    <option value={2}>Level 2 - Escalated</option>
                    <option value={3}>Level 3 - Management</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Tag className="h-4 w-4" />
                    Resolution Category
                  </label>
                  <select
                    value={formData.resolutionCategory}
                    onChange={(e) => handleInputChange('resolutionCategory', e.target.value)}
                    className="w-full rounded-lg border border-gray-300 focus:ring-0 focus:outline-none shadow-sm bg-white px-4 py-3"
                  >
                    <option value="Hardware">Hardware</option>
                    <option value="Software">Software</option>
                    <option value="Network">Network</option>
                    <option value="User Error">User Error</option>
                    <option value="Configuration">Configuration</option>
                    <option value="Security">Security</option>
                  </select>
                </div>
              </div>
            </div>

            

            {/* Form Actions */}
            <div className="border-t border-gray-200 pt-8 mt-8">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  Ticket will be processed according to the workflow above.
                </p>
                <div className="flex gap-3">
                  <button 
                    type="button" 
                    className="px-6 py-3 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors font-medium"
                  >
                    Save Draft
                  </button>
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    type="submit"
                    disabled={!isFormValid || isSubmitting}
                    title={!isFormValid ? 'Complete required fields to enable' : isSubmitting ? 'Submitting...' : ''}
                    className={`px-8 py-3 rounded-lg font-semibold text-white transition-all ${
                      (!isFormValid || isSubmitting)
                        ? 'bg-gray-400 cursor-not-allowed' 
                        : 'bg-gradient-to-r from-slate-600 to-blue-600 hover:from-slate-700 hover:to-blue-700 shadow-lg'
                    }`}
                  >
                    {isSubmitting ? 'Creating…' : 'Create Ticket'}
                  </motion.button>
                </div>
              </div>
            </div>
          </form>
        </motion.div>
      </div>
    </motion.div>
  );
}


