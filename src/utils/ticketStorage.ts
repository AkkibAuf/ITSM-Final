// Cookie-based ticket storage utility
export interface Ticket {
  id: string;
  title: string;
  description: string;
  status: 'Open' | 'Pending' | 'In Progress' | 'Resolved' | 'Closed' | 'Reopened';
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  category: 'Incident' | 'Service Request' | 'Access Request' | 'Change Request' | 'Problem';
  requester: string;
  requesterEmail: string;
  assignedTo: string;
  assignedToEmail: string;
  assignedGroup: string;
  assignedTechnician: string;
  createdDate: string;
  lastUpdated: string;
  tags: string[];
  // New optional classification fields
  urgency?: 'Low' | 'Medium' | 'High';
  impact?: 'Low' | 'Medium' | 'High';
  source?: 'Call' | 'Email' | 'Verbal';
  slaDueDate?: string;
  slaStatus?: 'On Track' | 'At Risk' | 'Breached';
  
  // ITSM Fields
  resolutionAssignment: {
    assignedGroup: string;
    assignedTechnician: string;
    escalationLevel: number;
    reassignHistory: Array<{
      from: string;
      to: string;
      date: string;
    }>;
  };
  
  workTracking: {
    currentStatus: string;
    workLog: Array<{
      date: string;
      technician: string;
      action: string;
      timeSpent: number;
    }>;
    totalTimeSpent: number;
    dependencies: string[];
    temporaryWorkaround: boolean;
    workaroundDetails: string;
  };
  
  resolutionDetails: {
    resolutionType: string;
    resolutionSummary: string;
    rootCause: string;
    resolutionCategory: string;
    dateResolved: string | null;
    resolvedBy: string | null;
  };
  
  closure: {
    finalStatus: string | null;
    closureNotes: string | null;
    closedBy: string | null;
    closedDate: string | null;
    requesterFeedback: {
      rating: number | null;
      comments: string | null;
    };
  };
  
  slaTracking: {
    slaDueDate: string;
    escalationReason: string | null;
    escalationDate: string | null;
  };
  
  activity: Array<{
    id: string;
    type: 'status_change' | 'comment' | 'assignment' | 'escalation';
    user: string;
    timestamp: string;
    description: string;
    details?: any;
  }>;
  
  comments: Array<{
    id: string;
    user: string;
    message: string;
    timestamp: string;
  }>;
}

// Cookie utility functions
export function setCookie(name: string, value: string, days: number = 30): void {
  const expires = new Date();
  expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
  document.cookie = `${name}=${encodeURIComponent(value)};expires=${expires.toUTCString()};path=/`;
}

export function getCookie(name: string): string | null {
  const nameEQ = name + "=";
  const ca = document.cookie.split(';');
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === ' ') c = c.substring(1, c.length);
    if (c.indexOf(nameEQ) === 0) return decodeURIComponent(c.substring(nameEQ.length, c.length));
  }
  return null;
}

export function deleteCookie(name: string): void {
  document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`;
}

// Ticket storage functions
export function saveTickets(tickets: Ticket[]): void {
  const ticketsJson = JSON.stringify(tickets);
  console.log('💾 Saving tickets to localStorage:', tickets.length, 'tickets');
  
  try {
    localStorage.setItem('itsm_tickets', ticketsJson);
    console.log('✅ Tickets saved to localStorage successfully');
  } catch (error) {
    console.error('❌ Failed to save tickets to localStorage:', error);
    // Fallback to cookie if localStorage fails
    setCookie('itsm_tickets', ticketsJson, 365);
  }
}

export function loadTickets(): Ticket[] {
  // Try localStorage first
  let ticketsJson = localStorage.getItem('itsm_tickets');
  console.log('📋 Loading tickets from localStorage, raw data length:', ticketsJson ? ticketsJson.length : 0);
  
  // Fallback to cookie if localStorage is empty
  if (!ticketsJson) {
    ticketsJson = getCookie('itsm_tickets');
    console.log('📋 Fallback to cookie, raw data length:', ticketsJson ? ticketsJson.length : 0);
  }
  
  if (ticketsJson) {
    try {
      const tickets = JSON.parse(ticketsJson);
      console.log('📋 Loaded tickets from storage:', tickets.length);
      if (tickets.length > 0) {
        console.log('📋 Sample ticket:', {
          id: tickets[0].id,
          title: tickets[0].title,
          assignedGroup: tickets[0].assignedGroup,
          requester: tickets[0].requester
        });
      }
      return tickets;
    } catch (error) {
      console.error('Error parsing tickets from storage:', error);
      return [];
    }
  }
  console.log('📋 No tickets found in storage');
  return [];
}

export function addTicket(ticket: Ticket): void {
  const tickets = loadTickets();
  tickets.unshift(ticket); // Add to beginning (newest first)
  saveTickets(tickets);
  console.log('🎫 Ticket added to storage:', ticket.id, 'Total tickets:', tickets.length);
  console.log('🎫 Ticket details:', {
    id: ticket.id,
    title: ticket.title,
    assignedGroup: ticket.assignedGroup,
    requester: ticket.requester,
    status: ticket.status
  });
  
  // Verify the ticket was saved by loading it back
  const verifyTickets = loadTickets();
  console.log('🎫 Verification - tickets in storage after save:', verifyTickets.length);
}

export function updateTicket(ticketId: string, updates: Partial<Ticket>): void {
  const tickets = loadTickets();
  const index = tickets.findIndex(t => t.id === ticketId);
  if (index !== -1) {
    tickets[index] = { ...tickets[index], ...updates, lastUpdated: new Date().toISOString() };
    saveTickets(tickets);
    console.log('🔄 Ticket updated:', ticketId);
  } else {
    console.error('❌ Ticket not found for update:', ticketId);
  }
}

export function getTicket(ticketId: string): Ticket | null {
  const tickets = loadTickets();
  return tickets.find(t => t.id === ticketId) || null;
}

export function deleteTicket(ticketId: string): void {
  const tickets = loadTickets();
  const filteredTickets = tickets.filter(t => t.id !== ticketId);
  saveTickets(filteredTickets);
  console.log('🗑️ Ticket deleted:', ticketId, 'Remaining tickets:', filteredTickets.length);
}

// Helper function to generate unique ticket ID
export function generateTicketId(): string {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000);
  return `INC-${timestamp}-${random}`;
}

// Helper function to get current user from auth context
export function getCurrentUser(): { id: string; name: string; email: string } | null {
  // Prefer localStorage (used by AuthContext)
  try {
    const lsUser = localStorage.getItem('itsm_user');
    if (lsUser) {
      const user = JSON.parse(lsUser);
      return { id: user.id, name: user.name, email: user.email };
    }
  } catch (e) {
    console.error('Error reading user from localStorage:', e);
  }

  // Fallback to cookie (legacy)
  const userJson = getCookie('itsm_user');
  if (userJson) {
    try {
      const user = JSON.parse(userJson);
      return {
        id: user.id,
        name: user.name,
        email: user.email
      };
    } catch (error) {
      console.error('Error parsing user from cookie:', error);
    }
  }
  return null;
}
