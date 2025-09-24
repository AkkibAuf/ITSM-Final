import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Clock, CheckCircle, XCircle, AlertCircle, TrendingUp, Users, Calendar, Eye, Ticket as TicketIcon, PlusCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
// import { useNotifications } from '../contexts/NotificationContext';
import { loadTickets, type Ticket } from '../utils/ticketStorage';
import { useState, useEffect, memo, useMemo, useRef } from 'react';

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

const pendingTickets = [
  { 
    id: 'INC-1001', 
    title: 'Email not syncing across devices', 
    status: 'In Progress', 
    priority: 'High',
    category: 'Incident',
    createdDate: '2025-09-15',
    assignedTo: 'Application Support',
    assignedTechnician: 'John Smith',
    description: 'Email client not syncing properly after password change. Affecting productivity across all devices.',
    tags: ['email', 'sync', 'productivity'],
    slaDueDate: '2025-09-18 17:00',
    slaStatus: 'On Track'
  },
  { 
    id: 'INC-1002', 
    title: 'VPN connection issues', 
    status: 'Pending', 
    priority: 'Medium',
    category: 'Incident',
    createdDate: '2025-09-14',
    assignedTo: 'Network Team',
    assignedTechnician: 'Sarah Wilson',
    description: 'Unable to connect to corporate VPN from home office. Getting timeout errors.',
    tags: ['vpn', 'network', 'remote'],
    slaDueDate: '2025-09-17 17:00',
    slaStatus: 'On Track'
  },
  { 
    id: 'INC-1003', 
    title: 'Software license renewal', 
    status: 'Pending', 
    priority: 'Low',
    category: 'Service Request',
    createdDate: '2025-09-13',
    assignedTo: 'Software Team',
    assignedTechnician: 'Mike Johnson',
    description: 'Need to renew Adobe Creative Suite license for design team. Current license expires next month.',
    tags: ['license', 'software', 'renewal'],
    slaDueDate: '2025-09-20 17:00',
    slaStatus: 'On Track'
  },
  { 
    id: 'INC-1004', 
    title: 'New laptop setup request', 
    status: 'In Progress', 
    priority: 'Medium',
    category: 'Service Request',
    createdDate: '2025-09-12',
    assignedTo: 'IT Support Team',
    assignedTechnician: 'Alex Chen',
    description: 'New employee needs laptop setup with all required software and access.',
    tags: ['laptop', 'setup', 'new-employee'],
    slaDueDate: '2025-09-16 17:00',
    slaStatus: 'At Risk'
  },
  { 
    id: 'INC-1005', 
    title: 'Printer maintenance required', 
    status: 'Pending', 
    priority: 'Low',
    category: 'Service Request',
    createdDate: '2025-09-11',
    assignedTo: 'Hardware Team',
    assignedTechnician: 'David Lee',
    description: 'Office printer showing maintenance warning. Needs servicing and toner replacement.',
    tags: ['printer', 'maintenance', 'hardware'],
    slaDueDate: '2025-09-19 17:00',
    slaStatus: 'On Track'
  }
];

// Mock data for user dashboard
const userStats = {
  totalTickets: pendingTickets.length,
  pendingTickets: pendingTickets.filter(t => t.status === 'Pending').length,
  inProgressTickets: pendingTickets.filter(t => t.status === 'In Progress').length,
  resolvedTickets: 8, // This would come from completed tickets
  avgResolutionTime: '2.5 days'
};

const recentActivity = [
  { id: 1, action: 'Ticket INC-1004 resolved', time: '2 hours ago', type: 'resolved' },
  { id: 2, action: 'New ticket INC-1005 created', time: '1 day ago', type: 'created' },
  { id: 3, action: 'Ticket INC-1002 updated', time: '2 days ago', type: 'updated' },
  { id: 4, action: 'Ticket INC-1001 assigned', time: '3 days ago', type: 'assigned' }
];

function StatusBadge({ status }: { status: string }) {
  const statusConfig = {
    'Pending': { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-200' },
    'In Progress': { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-200' },
    'Resolved': { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-200' },
    'Closed': { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-200' }
  };
  
  const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.Pending;
  
  return (
    <span className={`px-2 py-1 rounded-full border text-xs font-medium ${config.bg} ${config.text} ${config.border}`}>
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
  } as const;
  
  const config = priorityConfig[priority as keyof typeof priorityConfig] || priorityConfig.Medium;
  
  return (
    <span className={`px-2 py-1 rounded-full border text-xs font-medium ${config.bg} ${config.text} ${config.border}`}>
      {priority}
    </span>
  );
}

function StatCard({ icon: Icon, title, value, subtitle, color }: {
  icon: any;
  title: string;
  value: string | number;
  subtitle?: string;
  color: string;
}) {
  return (
    <motion.div 
      variants={itemVariants}
      whileHover={{ y: -2 }}
      className="card p-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
    </motion.div>
  );
}

export function UserDashboard() {
  const { user } = useAuth();
  // const { notifications, clearNotification } = useNotifications();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const ticketsSnapshotRef = useRef<string>('');
  const [ticketsTab, setTicketsTab] = useState<'all' | 'violated'>('all');

  // Load tickets from storage and only update when data changes to avoid unnecessary re-renders
  useEffect(() => {
    const loadTicketsFromStorage = () => {
      const storedTickets = loadTickets();
      const snapshot = JSON.stringify(storedTickets.map(t => ({
        id: t.id,
        status: t.status,
        priority: t.priority,
        assignedGroup: t.assignedGroup,
        requester: t.requester,
        title: t.title
      })));
      if (snapshot !== ticketsSnapshotRef.current) {
        ticketsSnapshotRef.current = snapshot;
        console.log('🏠 Dashboard updating tickets:', storedTickets.length, 'for user:', user?.name);
        setTickets(storedTickets);
      } else {
        // No changes, skip state update
      }
    };

    loadTicketsFromStorage();

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'itsm_tickets') {
        loadTicketsFromStorage();
      }
    };

    window.addEventListener('storage', handleStorageChange);

    // Optional periodic check; won't re-render unless data changed
    const interval = setInterval(loadTicketsFromStorage, 5000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [user]);

  // Team notifications section removed per requirements

  // Filter tickets based on user's department/role
  const getTicketsForUser = (tickets: Ticket[]) => {
    if (!user) return [];
    
    // Admin users can see all tickets
    if (user.role === 'admin') return tickets;
    
    // Map user roles to departments they can see
    const userDepartmentMap: Record<string, string[]> = {
      'networkadmin': ['Network Team'],
      'networkemp': ['Network Team'],
      'itadmin': ['Application Support', 'Hardware Team', 'Security Team', 'IT Support Team', 'Database Team', 'Software Team'],
      'itemp': ['Application Support', 'Hardware Team', 'Security Team', 'IT Support Team', 'Database Team', 'Software Team'],
      'hr': ['HR Team'],
      'user': [] // Regular users don't see department tickets
    };
    
    const allowedDepartments = userDepartmentMap[user.role] || [];
    console.log('🔍 Filtering tickets for user:', user.name, 'role:', user.role, 'allowed departments:', allowedDepartments);
    
    const filteredTickets = tickets.filter(ticket => {
      const isAssignedToUserDepartment = allowedDepartments.includes(ticket.assignedGroup);
      const isCreatedByUser = ticket.requester === user.name;
      const shouldShow = isAssignedToUserDepartment || isCreatedByUser;
      
      if (shouldShow) {
        console.log('✅ Showing ticket:', ticket.id, 'assigned to:', ticket.assignedGroup, 'created by:', ticket.requester);
      }
      
      return shouldShow;
    });
    
    console.log('📊 Filtered tickets result:', filteredTickets.length, 'out of', tickets.length);
    return filteredTickets;
  };

  const userTickets = getTicketsForUser(tickets);
  console.log('👤 User tickets after filtering:', userTickets.length, 'for user role:', user?.role);

  // Get pending tickets from user's tickets
  const pendingTickets = userTickets.filter(ticket => 
    ['Open', 'Pending', 'In Progress'].includes(ticket.status)
  );
  
  // Violated definition: Priority High AND Status Open
  const violatedTickets = userTickets.filter(t =>
    t.priority === 'High' && t.status === 'Open'
  );
  
  console.log('📋 Pending tickets for dashboard:', pendingTickets.length);

  // Calculate user stats from user's tickets
  const userStats = {
    totalTickets: userTickets.length,
    pendingTickets: userTickets.filter(t => t.status === 'Pending').length,
    inProgressTickets: userTickets.filter(t => t.status === 'In Progress').length,
    resolvedTickets: userTickets.filter(t => t.status === 'Resolved' || t.status === 'Closed').length,
    avgResolutionTime: '2.5 days'
  };

  // Donut chart helper (memoized, stable stroke math to avoid flicker)
  const DonutChart = memo(({ percent, size = 160, stroke = 20, color = '#22c55e' }: { percent: number; size?: number; stroke?: number; color?: string }) => {
    const { radius, circumference, offset } = useMemo(() => {
      const r = (size - stroke) / 2;
      const c = 2 * Math.PI * r;
      const clamped = Math.max(0, Math.min(100, isFinite(percent) ? percent : 0));
      const off = c * (1 - clamped / 100);
      return { radius: r, circumference: c, offset: off };
    }, [percent, size, stroke]);

    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#eef2f7" strokeWidth={stroke} vectorEffect="non-scaling-stroke" />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={offset}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </g>
      </svg>
    );
  });

  // Multi-segment donut chart for status breakdown
  const MultiSegmentDonutChart = memo(({ data, size = 160, stroke = 20 }: { 
    data: Array<{ label: string; value: number; color: string }>; 
    size?: number; 
    stroke?: number; 
  }) => {
    const { radius, circumference } = useMemo(() => {
      const r = (size - stroke) / 2;
      const c = 2 * Math.PI * r;
      return { radius: r, circumference: c };
    }, [size, stroke]);

    const total = data.reduce((sum, item) => sum + item.value, 0);
    
    // Calculate segments with proper positioning
    const segments = useMemo(() => {
      let currentOffset = 0;
      return data
        .filter(item => item.value > 0)
        .map((item) => {
          const percentage = (item.value / total) * 100;
          const segmentLength = (percentage / 100) * circumference;
          
          const segment = {
            ...item,
            segmentLength,
            offset: currentOffset,
            percentage
          };
          
          currentOffset += segmentLength;
          return segment;
        });
    }, [data, total, circumference]);

    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
          {/* Background circle */}
          <circle 
            cx={size / 2} 
            cy={size / 2} 
            r={radius} 
            fill="none" 
            stroke="#eef2f7" 
            strokeWidth={stroke} 
            vectorEffect="non-scaling-stroke" 
          />
          {/* Status segments */}
          {segments.map((segment, index) => (
            <circle
              key={index}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={segment.color}
              strokeWidth={stroke}
              strokeDasharray={`${segment.segmentLength} ${circumference}`}
              strokeDashoffset={-segment.offset}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </g>
      </svg>
    );
  });

  const DonutCard = ({ title, total, primaryLabel, secondaryLabel, percent, color = '#22c55e' }: { title: string; total: number; primaryLabel: string; secondaryLabel: string; percent: number; color?: string }) => (
    <div className="card p-6 flex flex-col items-start">
      <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
      <p className="text-3xl font-bold text-gray-900 mt-1">{total}</p>
      <div className="mt-4 self-center">
        <DonutChart percent={percent} color={color} />
      </div>
      <div className="mt-4 flex items-center gap-6 text-sm">
        <div className="flex items-center gap-2">
          <span className="inline-block h-3 w-3 rounded-sm" style={{ backgroundColor: color }}></span>
          <span className="text-gray-700">{primaryLabel}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block h-3 w-3 rounded-sm bg-gray-200"></span>
          <span className="text-gray-500">{secondaryLabel}</span>
        </div>
      </div>
    </div>
  );

  // Status breakdown card component
  const StatusBreakdownCard = ({ title, total, statusData }: { 
    title: string; 
    total: number; 
    statusData: Array<{ label: string; value: number; color: string }> 
  }) => (
    <div className="card p-6 flex flex-col items-start">
      <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
      <p className="text-3xl font-bold text-gray-900 mt-1">{total}</p>
      <div className="mt-4 self-center">
        <MultiSegmentDonutChart data={statusData} />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm w-full">
        {statusData.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-sm" style={{ backgroundColor: item.color }}></span>
            <span className="text-gray-700">{item.label} ({item.value})</span>
          </div>
        ))}
      </div>
    </div>
  );

  // Data for charts - Status breakdown
  const statusCounts = {
    'Open': userTickets.filter(t => t.status === 'Open').length,
    'Pending': userTickets.filter(t => t.status === 'Pending').length,
    'In Progress': userTickets.filter(t => t.status === 'In Progress').length,
    'Reopened': userTickets.filter(t => t.status === 'Reopened').length,
    'Resolved': userTickets.filter(t => t.status === 'Resolved').length,
    'Closed': userTickets.filter(t => t.status === 'Closed').length,
  };
  
  const totalTicketsForChart = Object.values(statusCounts).reduce((sum, count) => sum + count, 0);
  
  // Status colors mapping
  const statusColors = {
    'Open': '#3b82f6',      // Blue
    'Pending': '#f59e0b',   // Amber
    'In Progress': '#8b5cf6', // Purple
    'Reopened': '#ef4444',  // Red
    'Resolved': '#10b981',  // Emerald
    'Closed': '#6b7280',    // Gray
  };

  // Prepare status data for the multi-segment chart
  const statusChartData = Object.entries(statusCounts)
    .filter(([_, count]) => count > 0) // Only show statuses with tickets
    .map(([status, count]) => ({
      label: status,
      value: count,
      color: statusColors[status as keyof typeof statusColors]
    }));

  // Debug logging for chart data
  console.log('📊 Status chart data:', statusChartData);
  console.log('📊 Total tickets for chart:', totalTicketsForChart);
  console.log('📊 Status counts:', statusCounts);
  console.log('📊 User tickets:', userTickets.map(t => ({ id: t.id, status: t.status })));

  const countByPriority = {
    Low: userTickets.filter(t => t.priority === 'Low').length,
    Medium: userTickets.filter(t => t.priority === 'Medium').length,
    High: userTickets.filter(t => t.priority === 'High').length,
    Critical: userTickets.filter(t => t.priority === 'Critical').length,
  };
  const totalPriority = countByPriority.Low + countByPriority.Medium + countByPriority.High + countByPriority.Critical;
  const highCritPercent = totalPriority > 0 ? ((countByPriority.High + countByPriority.Critical) / totalPriority) * 100 : 0;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8 min-h-screen"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold gradient-text">My Dashboard</h2>
          <p className="text-gray-600 mt-1">Overview of your tickets and activity</p>
        </div>
        <Link to="/tickets/new" className="gradient-btn">
          Create New Ticket
        </Link>
      </motion.div>

      {/* Stats Cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={Clock}
          title="Pending Tickets"
          value={userStats.pendingTickets}
          subtitle="Awaiting response"
          color="bg-yellow-500"
        />
        <StatCard
          icon={Users}
          title="In Progress"
          value={userStats.inProgressTickets}
          subtitle="Being worked on"
          color="bg-blue-500"
        />
        <StatCard
          icon={CheckCircle}
          title="Resolved Tickets"
          value={userStats.resolvedTickets}
          subtitle="This month"
          color="bg-green-500"
        />
        <StatCard
          icon={TrendingUp}
          title="Total Tickets"
          value={userStats.totalTickets}
          subtitle="All time"
          color="bg-blue-500"
        />
      </motion.div>

      {/* Donut Charts */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <StatusBreakdownCard
          title="Status breakdown"
          total={totalTicketsForChart}
          statusData={statusChartData}
        />
        <div className="card p-6 flex flex-col items-start">
          <h3 className="text-lg font-semibold text-gray-900">Priority breakdown</h3>
          <p className="text-3xl font-bold text-gray-900 mt-1">{totalPriority}</p>
          <div className="mt-4 self-center">
            {/* Represent proportion of Critical + High for donut fill */}
            <DonutChart percent={highCritPercent} color="#ef4444" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            <div className="flex items-center gap-2">
              <span className="inline-block h-3 w-3 rounded-sm bg-green-500"></span>
              <span className="text-gray-700">Low ({countByPriority.Low})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-3 w-3 rounded-sm bg-yellow-400"></span>
              <span className="text-gray-700">Medium ({countByPriority.Medium})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-3 w-3 rounded-sm bg-orange-500"></span>
              <span className="text-gray-700">High ({countByPriority.High})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-3 w-3 rounded-sm bg-red-500"></span>
              <span className="text-gray-700">Critical ({countByPriority.Critical})</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Team Notifications removed */}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Tickets (Table with Tabs) */}
        <motion.div variants={itemVariants} className="lg:col-span-2 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Tickets</h3>
              <div className="flex items-center gap-6 text-sm">
                <button
                  type="button"
                  onClick={() => setTicketsTab('all')}
                  className={`${ticketsTab === 'all' ? 'text-gray-900 border-b-2 border-gray-900' : 'text-gray-500 hover:text-gray-700'} pb-2`}
                >
                  All tickets
                </button>
                <button
                  type="button"
                  onClick={() => setTicketsTab('violated')}
                  className={`${ticketsTab === 'violated' ? 'text-gray-900 border-b-2 border-gray-900' : 'text-gray-500 hover:text-gray-700'} pb-2`}
                >
                  Violated tickets
                </button>
              </div>
            </div>
            <Link to="/tickets" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
              View All ({userTickets.length})
            </Link>
          </div>

          {(ticketsTab === 'all' ? pendingTickets : violatedTickets).length > 0 ? (
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50 text-gray-600">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium">Ticket</th>
                      <th className="px-4 py-3 text-left font-medium">Subject</th>
                      <th className="px-4 py-3 text-left font-medium">Status</th>
                      <th className="px-4 py-3 text-left font-medium">Priority</th>
                      <th className="px-4 py-3 text-left font-medium">Category</th>
                      <th className="px-4 py-3 text-left font-medium">Assignee</th>
                      <th className="px-4 py-3 text-left font-medium">Created</th>
                      <th className="px-4 py-3 text-right font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(ticketsTab === 'all' ? pendingTickets : violatedTickets).slice(0, 8).map((ticket) => (
                      <tr key={ticket.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <Link 
                            to={`/tickets/${ticket.id}`}
                            className="font-semibold text-blue-700 hover:text-blue-800 hover:underline"
                          >
                            {ticket.id}
                          </Link>
                        </td>
                        <td className="px-4 py-3 max-w-[280px]">
                          <div className="truncate text-gray-900">{ticket.title}</div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <StatusBadge status={ticket.status} />
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <PriorityBadge priority={ticket.priority} />
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-gray-700">{ticket.category}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-gray-700">{ticket.assignedTechnician}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-gray-500">{ticket.createdDate}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-right">
                          <Link
                            to={`/tickets/${ticket.id}`}
                            className="inline-flex items-center px-3 py-1 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg text-xs font-medium transition-colors"
                          >
                            View
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <motion.div
              variants={itemVariants}
              className="card p-8 text-center w-full h-full flex-1 flex items-center justify-center"
            >
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <TicketIcon className="h-8 w-8 text-gray-400" />
                </div>
                <h4 className="text-lg font-medium text-gray-900 mb-2">No tickets to display</h4>
                <p className="text-gray-500 text-sm mb-4">
                  Try switching tabs or create a new ticket to get started.
                </p>
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Recent Activity */}
        <motion.div variants={itemVariants}>
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Recent Activity</h3>
          
          <div className="space-y-4">
            {recentActivity.map((activity) => (
              <motion.div
                key={activity.id}
                variants={itemVariants}
                className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg"
              >
                <div className={`p-2 rounded-full ${
                  activity.type === 'resolved' ? 'bg-green-100' :
                  activity.type === 'created' ? 'bg-blue-100' :
                  activity.type === 'updated' ? 'bg-yellow-100' :
                  'bg-blue-100'
                }`}>
                  {activity.type === 'resolved' ? <CheckCircle className="h-4 w-4 text-green-600" /> :
                   activity.type === 'created' ? <AlertCircle className="h-4 w-4 text-blue-600" /> :
                   activity.type === 'updated' ? <Clock className="h-4 w-4 text-yellow-600" /> :
                   <Users className="h-4 w-4 text-blue-600" />}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                  <p className="text-xs text-gray-500">{activity.time}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Quick Actions */}
          {/* <div className="mt-8">
            <h4 className="text-sm font-semibold text-gray-900 mb-4">Quick Actions</h4>
            <div className="space-y-3">
              <Link 
                to="/tickets/new"
                className="flex items-center gap-3 p-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
              >
                <div className="p-2 bg-blue-100 rounded-lg">
                  <AlertCircle className="h-4 w-4 text-blue-600" />
                </div>
                <span className="text-sm font-medium text-blue-900">Create New Ticket</span>
              </Link>
              
              <Link 
                to="/tickets"
                className="flex items-center gap-3 p-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
              >
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Clock className="h-4 w-4 text-blue-600" />
                </div>
                <span className="text-sm font-medium text-blue-900">View All Tickets</span>
              </Link>
            </div>
          </div> */}
        </motion.div>
      </div>
    </motion.div>
  );
}
