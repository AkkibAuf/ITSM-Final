import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Search, Filter, Eye, Calendar, User, Clock, AlertCircle } from 'lucide-react';
import { loadTickets, type Ticket } from '../utils/ticketStorage';
import { useAuth } from '../contexts/AuthContext';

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

const itemVariants = { hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } };

// Static tickets array removed - now using dynamic data from cookies

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    'Pending': 'bg-yellow-100 text-yellow-800 border-yellow-200',
    'In Progress': 'bg-blue-100 text-blue-800 border-blue-200',
    'Approved': 'bg-green-100 text-green-800 border-green-200',
    'Rejected': 'bg-red-100 text-red-800 border-red-200',
    'Closed': 'bg-gray-100 text-gray-700 border-gray-200',
  };
  return <span className={`px-2 py-1 rounded-full border text-xs font-medium ${map[status]}`}>{status}</span>;
}

function PriorityBadge({ priority }: { priority: string }) {
  const map: Record<string, string> = {
    'Critical': 'bg-red-100 text-red-800 border-red-200',
    'High': 'bg-orange-100 text-orange-800 border-orange-200',
    'Medium': 'bg-yellow-100 text-yellow-800 border-yellow-200',
    'Low': 'bg-green-100 text-green-800 border-green-200',
  };
  return <span className={`px-2 py-1 rounded-full border text-xs font-medium ${map[priority]}`}>{priority}</span>;
}

export function TicketsPage() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [tickets, setTickets] = useState<Ticket[]>([]);

      // Load tickets from cookies on component mount
      useEffect(() => {
        const loadTicketsFromStorage = () => {
          const storedTickets = loadTickets();
          console.log('🎫 TicketsPage loading tickets:', storedTickets.length);
          console.log('🎫 All stored tickets:', storedTickets.map(t => ({ id: t.id, title: t.title, assignedGroup: t.assignedGroup, requester: t.requester })));
          setTickets(storedTickets);
        };
    
    loadTicketsFromStorage();
    
        // Listen for storage changes (when new tickets are added)
        const handleStorageChange = (e: StorageEvent) => {
          if (e.key === 'itsm_tickets') {
            loadTicketsFromStorage();
          }
        };
        
        window.addEventListener('storage', handleStorageChange);
        
        // Also check periodically for changes (since localStorage changes in same tab don't trigger storage events)
        const interval = setInterval(loadTicketsFromStorage, 2000);
        
        return () => {
          window.removeEventListener('storage', handleStorageChange);
          clearInterval(interval);
        };
  }, []);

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
    console.log('🎫 TicketsPage - Filtering tickets for user:', user.name, 'role:', user.role, 'allowed departments:', allowedDepartments);
    
    const filteredTickets = tickets.filter(ticket => {
      const isAssignedToUserDepartment = allowedDepartments.includes(ticket.assignedGroup);
      const isCreatedByUser = ticket.requester === user.name;
      const shouldShow = isAssignedToUserDepartment || isCreatedByUser;
      
      if (shouldShow) {
        console.log('✅ TicketsPage - Showing ticket:', ticket.id, 'assigned to:', ticket.assignedGroup, 'created by:', ticket.requester);
      }
      
      return shouldShow;
    });
    
    console.log('📊 TicketsPage - Filtered tickets result:', filteredTickets.length, 'out of', tickets.length);
    return filteredTickets;
  };

  const userTickets = getTicketsForUser(tickets);

  const filteredTickets = userTickets
    .filter(ticket => {
      const matchesSearch = ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           ticket.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           ticket.requester.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'All' || ticket.status === statusFilter;
      const matchesPriority = priorityFilter === 'All' || ticket.priority === priorityFilter;
      
      return matchesSearch && matchesStatus && matchesPriority;
    })
    .sort((a, b) => new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime());

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold gradient-text">All Tickets</h2>
          <p className="text-gray-600 mt-1">Manage and track all your support tickets</p>
        </div>
        <Link to="/tickets/new" className="gradient-btn">Create New Ticket</Link>
      </motion.div>

      {/* Summary Stats */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-gray-900">{userTickets.length}</div>
          <div className="text-sm text-gray-600">Total Tickets</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-yellow-600">{userTickets.filter(t => t.status === 'Pending').length}</div>
          <div className="text-sm text-gray-600">Pending</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-blue-600">{userTickets.filter(t => t.status === 'In Progress').length}</div>
          <div className="text-sm text-gray-600">In Progress</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-green-600">{userTickets.filter(t => t.status === 'Resolved' || t.status === 'Closed').length}</div>
          <div className="text-sm text-gray-600">Resolved</div>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div variants={itemVariants} className="card p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search tickets..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>
          
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="All">All Priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </motion.div>

      {/* Tickets Table */}
      <motion.div variants={itemVariants} className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-gray-700">
              <tr>
                <th className="text-left px-4 py-3">Ticket ID</th>
                <th className="text-left px-4 py-3">Title</th>
                <th className="text-left px-4 py-3">Category</th>
                <th className="text-left px-4 py-3">Priority</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-left px-4 py-3">Assigned To</th>
                <th className="text-left px-4 py-3">Created</th>
                <th className="text-left px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTickets.map((ticket, i) => (
                <motion.tr 
                  key={ticket.id} 
                  variants={itemVariants} 
                  initial="hidden" 
                  animate="visible" 
                  className={`${i % 2 ? 'bg-white' : 'bg-gray-50'} hover:bg-blue-50 transition-colors`}
                >
                  <td className="px-4 py-3 font-medium">
                    <Link className="text-blue-700 hover:text-blue-800 hover:underline" to={`/tickets/${ticket.id}`}>
                      {ticket.id}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <div className="font-medium text-gray-900">{ticket.title}</div>
                      <div className="text-xs text-gray-500 mt-1 line-clamp-2">{ticket.description}</div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">
                      {ticket.category}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <PriorityBadge priority={ticket.priority} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={ticket.status} />
                  </td>
                  <td className="px-4 py-3 text-gray-600">{ticket.assignedTo}</td>
                  <td className="px-4 py-3 text-gray-600">{ticket.createdDate}</td>
                  <td className="px-4 py-3">
                    <Link 
                      to={`/tickets/${ticket.id}`}
                      className="inline-flex items-center gap-1 px-3 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg text-sm font-medium transition-colors"
                    >
                      <Eye className="h-4 w-4" />
                      View Details
                    </Link>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredTickets.length === 0 && (
          <div className="text-center py-12">
            <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No tickets found</h3>
            <p className="text-gray-500">Try adjusting your search or filter criteria.</p>
          </div>
        )}
      </motion.div>

    </motion.div>
  );
}


