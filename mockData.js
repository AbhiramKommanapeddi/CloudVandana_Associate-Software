// Field configurations for the 5 Salesforce Standard Objects (minimum 5, maximum 10 fields per object)
export const OBJECT_CONFIGS = {
  Account: {
    name: 'Account',
    label: 'Accounts',
    singular: 'Account',
    description: 'Companies or individuals that you do business with',
    icon: 'Building2',
    color: 'from-blue-600 to-indigo-600',
    primaryField: 'Name',
    fields: [
      { name: 'Name', label: 'Account Name', type: 'text', required: true, inTable: true },
      { 
        name: 'Type', 
        label: 'Type', 
        type: 'select', 
        options: ['Prospect', 'Customer - Direct', 'Customer - Channel', 'Channel Partner', 'Installation Partner', 'Technology Partner', 'Other'],
        inTable: true 
      },
      { 
        name: 'Industry', 
        label: 'Industry', 
        type: 'select', 
        options: ['Agriculture', 'Apparel', 'Banking', 'Biotechnology', 'Chemicals', 'Communications', 'Construction', 'Consulting', 'Education', 'Electronics', 'Energy', 'Engineering', 'Entertainment', 'Finance', 'Healthcare', 'Hospitality', 'Insurance', 'Manufacturing', 'Media', 'Retail', 'Technology', 'Telecommunications', 'Transportation', 'Utilities', 'Other'],
        inTable: true 
      },
      { name: 'Phone', label: 'Phone', type: 'phone', inTable: true },
      { name: 'Website', label: 'Website', type: 'url', inTable: true },
      { name: 'AnnualRevenue', label: 'Annual Revenue ($)', type: 'currency', inTable: true },
      { name: 'BillingCity', label: 'Billing City', type: 'text', inTable: true }
    ]
  },
  Opportunity: {
    name: 'Opportunity',
    label: 'Opportunities',
    singular: 'Opportunity',
    description: 'Pending deals that track sales and revenue pipelines',
    icon: 'TrendingUp',
    color: 'from-emerald-600 to-teal-600',
    primaryField: 'Name',
    fields: [
      { name: 'Name', label: 'Opportunity Name', type: 'text', required: true, inTable: true },
      { 
        name: 'StageName', 
        label: 'Stage', 
        type: 'select', 
        required: true,
        options: ['Prospecting', 'Qualification', 'Needs Analysis', 'Value Proposition', 'Decision Makers', 'Proposal/Price Quote', 'Negotiation/Review', 'Closed Won', 'Closed Lost'],
        inTable: true 
      },
      { name: 'Amount', label: 'Amount ($)', type: 'currency', inTable: true },
      { name: 'CloseDate', label: 'Close Date', type: 'date', required: true, inTable: true },
      { 
        name: 'Type', 
        label: 'Opportunity Type', 
        type: 'select', 
        options: ['Existing Customer - Upgrade', 'Existing Customer - Replacement', 'Existing Customer - Downgrade', 'New Customer'],
        inTable: true 
      },
      { 
        name: 'LeadSource', 
        label: 'Lead Source', 
        type: 'select', 
        options: ['Web', 'Phone Inquiry', 'Partner Referral', 'Purchased List', 'Trade Show', 'Word of mouth', 'Other'],
        inTable: true 
      },
      { name: 'Probability', label: 'Probability (%)', type: 'number', min: 0, max: 100, inTable: true }
    ]
  },
  Lead: {
    name: 'Lead',
    label: 'Leads',
    singular: 'Lead',
    description: 'Potential prospects or prospective customers',
    icon: 'Target',
    color: 'from-amber-600 to-orange-600',
    primaryField: 'LastName',
    fields: [
      { name: 'FirstName', label: 'First Name', type: 'text', inTable: true },
      { name: 'LastName', label: 'Last Name', type: 'text', required: true, inTable: true },
      { name: 'Company', label: 'Company', type: 'text', required: true, inTable: true },
      { name: 'Email', label: 'Email', type: 'email', inTable: true },
      { name: 'Phone', label: 'Phone', type: 'phone', inTable: true },
      { 
        name: 'Status', 
        label: 'Status', 
        type: 'select', 
        required: true,
        options: ['Open - Not Contacted', 'Working - Contacted', 'Closed - Converted', 'Closed - Not Converted'],
        inTable: true 
      },
      { name: 'Title', label: 'Job Title', type: 'text', inTable: true }
    ]
  },
  Contact: {
    name: 'Contact',
    label: 'Contacts',
    singular: 'Contact',
    description: 'Individuals associated with accounts or business partners',
    icon: 'Users',
    color: 'from-purple-600 to-violet-600',
    primaryField: 'LastName',
    fields: [
      { name: 'FirstName', label: 'First Name', type: 'text', inTable: true },
      { name: 'LastName', label: 'Last Name', type: 'text', required: true, inTable: true },
      { name: 'Email', label: 'Email', type: 'email', inTable: true },
      { name: 'Phone', label: 'Phone', type: 'phone', inTable: true },
      { name: 'Title', label: 'Title', type: 'text', inTable: true },
      { name: 'Department', label: 'Department', type: 'text', inTable: true },
      { 
        name: 'LeadSource', 
        label: 'Lead Source', 
        type: 'select', 
        options: ['Web', 'Phone Inquiry', 'Partner Referral', 'Purchased List', 'Employee Referral', 'Other'],
        inTable: true 
      }
    ]
  },
  Case: {
    name: 'Case',
    label: 'Cases',
    singular: 'Case',
    description: 'Customer issues, tickets, and feedback requests',
    icon: 'Briefcase',
    color: 'from-rose-600 to-red-600',
    primaryField: 'Subject',
    fields: [
      { name: 'CaseNumber', label: 'Case Number', type: 'text', readOnly: true, inTable: true },
      { name: 'Subject', label: 'Subject', type: 'text', required: true, inTable: true },
      { 
        name: 'Status', 
        label: 'Status', 
        type: 'select', 
        required: true,
        options: ['New', 'Working', 'Escalated', 'Closed'],
        inTable: true 
      },
      { 
        name: 'Priority', 
        label: 'Priority', 
        type: 'select', 
        options: ['High', 'Medium', 'Low'],
        inTable: true 
      },
      { 
        name: 'Origin', 
        label: 'Case Origin', 
        type: 'select', 
        options: ['Phone', 'Email', 'Web'],
        inTable: true 
      },
      { 
        name: 'Type', 
        label: 'Case Type', 
        type: 'select', 
        options: ['Mechanical', 'Electrical', 'Electronic', 'Structural', 'Software', 'Other'],
        inTable: true 
      },
      { name: 'Description', label: 'Description', type: 'textarea', inTable: false }
    ]
  }
};

// Generate realistic mock records for demo and testing mode (35+ records each for scroll pagination)
const generateMockAccounts = () => {
  const industries = ['Technology', 'Finance', 'Healthcare', 'Manufacturing', 'Consulting', 'Energy', 'Retail', 'Education'];
  const types = ['Customer - Direct', 'Customer - Channel', 'Prospect', 'Technology Partner'];
  const cities = ['San Francisco', 'New York', 'Austin', 'Seattle', 'Chicago', 'Boston', 'London', 'Berlin', 'Tokyo', 'Sydney', 'Bangalore', 'Toronto'];
  const companies = [
    'CloudVandana Solutions', 'Apex Technologies', 'Trailhead Global', 'Lightning Labs', 'Blue Horizon Ventures',
    'Quantum Dynamics', 'Zenith Data Systems', 'NextGen Logistics', 'Silverline Capital', 'Beacon Media',
    'Nova BioTech', 'Pinnacle Aerospace', 'Echo Communications', 'Vanguard Robotics', 'Horizon Retailers',
    'Solaria Clean Energy', 'Aether Networks', 'Prism Analytics', 'Acrobyte Software', 'Starlight Media',
    'Vertex Semiconductor', 'Titan Heavy Industries', 'OmniCorp Global', 'Crestview Health', 'Falcon Logistics',
    'Helix Genomics', 'Synergy Partners', 'Atlas Freight', 'Summit Cloud Services', 'Nexus CyberTech',
    'Centaur Software', 'Ironclad Security', 'Orion Systems', 'Velocity Partners', 'Terra Minerals'
  ];

  return companies.map((name, i) => ({
    Id: `001${String(i + 1).padStart(15, '0')}`,
    Name: name,
    Type: types[i % types.length],
    Industry: industries[i % industries.length],
    Phone: `+1 (555) ${100 + i}-${2000 + i * 3}`,
    Website: `https://www.${name.toLowerCase().replace(/[^a-z]/g, '')}.com`,
    AnnualRevenue: (500000 + i * 275000),
    BillingCity: cities[i % cities.length],
    CreatedDate: new Date(Date.now() - i * 86400000 * 3).toISOString()
  }));
};

const generateMockOpportunities = () => {
  const stages = ['Prospecting', 'Qualification', 'Needs Analysis', 'Value Proposition', 'Proposal/Price Quote', 'Negotiation/Review', 'Closed Won', 'Closed Lost'];
  const types = ['New Customer', 'Existing Customer - Upgrade', 'Existing Customer - Replacement'];
  const oppNames = [
    'Enterprise Cloud Migration Deal', 'Q3 Software License Renewal', 'Global Data Center Infrastructure',
    'AI Implementation Consulting', 'Multi-Region ERP Rollout', 'Security Audit & Compliance Pack',
    'Mobile Application Redesign', 'Annual SLA & Support Agreement', 'API Integration Gateway Contract',
    'Cloud Telephony Modernization', 'FinTech Payment Engine Integration', 'Supply Chain Visibility Suite',
    'Customer Portal Overhaul', 'Disaster Recovery Warm Site', 'Microservices Architecture Re-platform',
    'Automated Testing Framework', 'DevOps Pipeline Modernization', 'IoT Fleet Tracking System',
    'Machine Learning Predictive Pipeline', 'Biometric Authentication Integration', 'Healthcare EHR Sync Module',
    'Smart Warehousing Beacon System', 'Omnichannel eCommerce Suite', 'Telecom 5G Core Expansion',
    'High-Throughput Analytics Cluster', 'Zero-Trust Security Mesh', 'Salesforce Integration Middleware',
    'Automated Billing & Revenue Ops', 'Cloud Compliance Shield', 'Real-time Event Streaming Hub',
    'Enterprise Search Platform', 'Data Lakehouse Migration', 'Identity Provider SSO Rollout',
    'Autonomous Edge Computing Nodes', 'Executive KPI Dashboarding'
  ];

  return oppNames.map((name, i) => {
    const stage = stages[i % stages.length];
    let prob = 10;
    if (stage === 'Closed Won') prob = 100;
    else if (stage === 'Closed Lost') prob = 0;
    else if (stage === 'Negotiation/Review') prob = 90;
    else if (stage === 'Proposal/Price Quote') prob = 75;
    else if (stage === 'Value Proposition') prob = 50;
    else if (stage === 'Needs Analysis') prob = 30;
    else prob = 20;

    const closeDate = new Date(Date.now() + (i - 10) * 86400000 * 7).toISOString().split('T')[0];

    return {
      Id: `006${String(i + 1).padStart(15, '0')}`,
      Name: name,
      StageName: stage,
      Amount: Math.round((25000 + i * 18500) / 1000) * 1000,
      CloseDate: closeDate,
      Type: types[i % types.length],
      LeadSource: ['Web', 'Partner Referral', 'Phone Inquiry', 'Trade Show'][i % 4],
      Probability: prob,
      CreatedDate: new Date(Date.now() - i * 86400000 * 2).toISOString()
    };
  });
};

const generateMockLeads = () => {
  const statuses = ['Open - Not Contacted', 'Working - Contacted', 'Closed - Converted', 'Closed - Not Converted'];
  const titles = ['VP of Engineering', 'Director of IT', 'Chief Information Security Officer', 'Product Manager', 'Operations Lead', 'Chief Financial Officer', 'CTO'];
  const leads = [
    { first: 'Marcus', last: 'Vance', company: 'Acrobyte Software' },
    { first: 'Elena', last: 'Rostova', company: 'Vertex Semiconductor' },
    { first: 'David', last: 'Chen', company: 'NextGen Logistics' },
    { first: 'Sarah', last: 'Jenkins', company: 'Solaria Energy' },
    { first: 'Rajesh', last: 'Kumar', company: 'OmniCorp Global' },
    { first: 'Sophia', last: 'Alvarez', company: 'Beacon Media' },
    { first: 'Alexander', last: 'Wright', company: 'Summit Cloud' },
    { first: 'Olivia', last: 'Taylor', company: 'Zenith Systems' },
    { first: 'Liam', last: 'Nakamura', company: 'Pinnacle Aero' },
    { first: 'Chloe', last: 'Dupont', company: 'Horizon Retail' },
    { first: 'Ethan', last: 'Brown', company: 'Aether Networks' },
    { first: 'Grace', last: 'O\'Connor', company: 'Falcon Logistics' },
    { first: 'Noah', last: 'Schmidt', company: 'Silverline Capital' },
    { first: 'Zoe', last: 'Kowalski', company: 'Helix Genomics' },
    { first: 'Benjamin', last: 'Foster', company: 'Nexus CyberTech' },
    { first: 'Mia', last: 'Rossi', company: 'Titan Heavy Industries' },
    { first: 'Lucas', last: 'Silva', company: 'Crestview Health' },
    { first: 'Amelia', last: 'Wood', company: 'Starlight Media' },
    { first: 'Henry', last: 'Patel', company: 'Terra Minerals' },
    { first: 'Emily', last: 'Zhang', company: 'Ironclad Security' },
    { first: 'Jackson', last: 'Miller', company: 'Centaur Software' },
    { first: 'Charlotte', last: 'Davies', company: 'Prism Analytics' },
    { first: 'Sebastian', last: 'Muller', company: 'Echo Communications' },
    { first: 'Harper', last: 'Wilson', company: 'Vanguard Robotics' },
    { first: 'Jack', last: 'Anderson', company: 'Atlas Freight' },
    { first: 'Aria', last: 'Novak', company: 'Apex Technologies' },
    { first: 'Daniel', last: 'Kim', company: 'Blue Horizon' },
    { first: 'Hannah', last: 'Larsen', company: 'Quantum Dynamics' },
    { first: 'Owen', last: 'Murphy', company: 'Trailhead Global' },
    { first: 'Victoria', last: 'Ivanov', company: 'Lightning Labs' },
    { first: 'Leo', last: 'Santos', company: 'Synergy Partners' },
    { first: 'Lily', last: 'Gomez', company: 'CloudVandana Solutions' },
    { first: 'Mateo', last: 'Moretti', company: 'Nova BioTech' },
    { first: 'Ella', last: 'Fischer', company: 'Velocity Partners' },
    { first: 'Wyatt', last: 'Bell', company: 'Orion Systems' }
  ];

  return leads.map((lead, i) => ({
    Id: `00Q${String(i + 1).padStart(15, '0')}`,
    FirstName: lead.first,
    LastName: lead.last,
    Company: lead.company,
    Email: `${lead.first.toLowerCase()}.${lead.last.toLowerCase()}@${lead.company.toLowerCase().replace(/[^a-z]/g, '')}.com`,
    Phone: `+1 (555) 444-${String(1000 + i).slice(-4)}`,
    Status: statuses[i % statuses.length],
    Title: titles[i % titles.length],
    CreatedDate: new Date(Date.now() - i * 86400000 * 4).toISOString()
  }));
};

const generateMockContacts = () => {
  const titles = ['VP of Product', 'Lead Architect', 'IT Operations Manager', 'Head of Procurement', 'Senior Software Engineer', 'Chief Marketing Officer', 'HR Director'];
  const departments = ['Engineering', 'Information Technology', 'Operations', 'Finance', 'Executive', 'Product Strategy', 'Customer Success'];
  const contacts = [
    { first: 'Arthur', last: 'Dent', dept: 'Executive' },
    { first: 'Ford', last: 'Prefect', dept: 'Product Strategy' },
    { first: 'Trillian', last: 'Astra', dept: 'Engineering' },
    { first: 'Tricia', last: 'McMillan', dept: 'Operations' },
    { first: 'Slartibartfast', last: 'Magrathea', dept: 'Engineering' },
    { first: 'Zaphod', last: 'Beeblebrox', dept: 'Executive' },
    { first: 'Marvin', last: 'Paranoid', dept: 'Information Technology' },
    { first: 'Dirk', last: 'Gently', dept: 'Operations' },
    { first: 'Richard', last: 'MacDuff', dept: 'Engineering' },
    { first: 'Kate', last: 'Schechter', dept: 'Customer Success' },
    { first: 'Howard', last: 'Wolowitz', dept: 'Engineering' },
    { first: 'Bernadette', last: 'Rostenkowski', dept: 'Operations' },
    { first: 'Leonard', last: 'Hofstadter', dept: 'Engineering' },
    { first: 'Penny', last: 'Teller', dept: 'Customer Success' },
    { first: 'Sheldon', last: 'Cooper', dept: 'Executive' },
    { first: 'Amy', last: 'Farrah', dept: 'Operations' },
    { first: 'Rajesh', last: 'Koothrappali', dept: 'Engineering' },
    { first: 'Stuart', last: 'Bloom', dept: 'Finance' },
    { first: 'Beverly', last: 'Hofstadter', dept: 'Executive' },
    { first: 'Mary', last: 'Cooper', dept: 'Customer Success' },
    { first: 'Priya', last: 'Koothrappali', dept: 'Finance' },
    { first: 'Leslie', last: 'Winkle', dept: 'Engineering' },
    { first: 'Barry', last: 'Kripke', dept: 'Engineering' },
    { first: 'Wil', last: 'Wheaton', dept: 'Executive' },
    { first: 'Zack', last: 'Johnson', dept: 'Customer Success' },
    { first: 'Emily', last: 'Sweeney', dept: 'Operations' },
    { first: 'Claire', last: 'Miller', dept: 'Product Strategy' },
    { first: 'Bert', last: 'Kibbler', dept: 'Engineering' },
    { first: 'Janine', last: 'Davis', dept: 'Human Resources' },
    { first: 'Alex', last: 'Jensen', dept: 'Information Technology' },
    { first: 'Lucy', last: 'Smith', dept: 'Customer Success' },
    { first: 'Anu', last: 'Choudhury', dept: 'Operations' },
    { first: 'Denise', last: 'Vance', dept: 'Engineering' },
    { first: 'Arthur', last: 'Jeffries', dept: 'Executive' },
    { first: 'Halley', last: 'Wolowitz', dept: 'Product Strategy' }
  ];

  return contacts.map((c, i) => ({
    Id: `003${String(i + 1).padStart(15, '0')}`,
    FirstName: c.first,
    LastName: c.last,
    Email: `${c.first.toLowerCase()}.${c.last.toLowerCase()}@example-corp.com`,
    Phone: `+1 (555) 321-${String(3000 + i).slice(-4)}`,
    Title: titles[i % titles.length],
    Department: c.dept || departments[i % departments.length],
    LeadSource: ['Web', 'Partner Referral', 'Purchased List', 'Employee Referral'][i % 4],
    CreatedDate: new Date(Date.now() - i * 86400000 * 3).toISOString()
  }));
};

const generateMockCases = () => {
  const statuses = ['New', 'Working', 'Escalated', 'Closed'];
  const priorities = ['High', 'Medium', 'Low'];
  const origins = ['Phone', 'Email', 'Web'];
  const caseTypes = ['Mechanical', 'Electrical', 'Electronic', 'Structural', 'Software', 'Other'];
  const subjects = [
    'System timeout during bulk data export',
    'Unable to authenticate via OAuth 2.0 PKCE flow',
    'Printer driver failure on network subnet 10.0.4.x',
    'Database replication latency exceeding SLA threshold',
    'SSL certificate renewal pending on staging load balancer',
    'User permission escalation bug in Admin dashboard',
    'Missing webhook notifications for closed opportunities',
    'Single Sign-On SAML assertion mismatch',
    'REST API 500 error on batch composite requests',
    'Custom report export generating blank PDF',
    'Email service routing loop in customer care inbox',
    'Mobile app crashing on iOS 17 startup',
    'Invoice generation failing for multi-currency accounts',
    'High memory utilization on worker node 04',
    'Audit logs missing IP addresses for external logins',
    'Two-factor authentication SMS delivery delayed',
    'Sandbox refresh process stuck in pending status',
    'Data migration duplicate record conflict detection',
    'Automated email trigger firing repeatedly for leads',
    'Dashboard widget not updating in real-time view',
    'File attachment upload size limit restriction warning',
    'Chat widget disconnects during active agent session',
    'Scheduled nightly backup job failed with error code 103',
    'Dark mode color contrast accessibility defect',
    'API rate limit reached ahead of anticipated peak',
    'Payment gateway webhook signature validation error',
    'Search index rebuild needed after schema alteration',
    'Lead assignment rule routing to inactive queue',
    'Opportunity stage rollback without supervisor override',
    'Custom field formula calculation returning null',
    'CSV import parsing error on special characters',
    'Browser compatibility glitch on Safari 18',
    'Session cookie expiration unexpectedly dropping users',
    'GraphQL mutation returning partial schema response',
    'Notification badge count desynchronized from read state'
  ];

  return subjects.map((subj, i) => ({
    Id: `500${String(i + 1).padStart(15, '0')}`,
    CaseNumber: `000${1040 + i}`,
    Subject: subj,
    Status: statuses[i % statuses.length],
    Priority: priorities[i % priorities.length],
    Origin: origins[i % origins.length],
    Type: caseTypes[i % caseTypes.length],
    Description: `Customer reported: ${subj}. Investigating root cause and verifying reproducible steps across environments. Priority assigned based on impact matrix.`,
    CreatedDate: new Date(Date.now() - i * 86400000 * 2).toISOString()
  }));
};

// Global in-memory storage for mock data
export const mockStore = {
  Account: generateMockAccounts(),
  Opportunity: generateMockOpportunities(),
  Lead: generateMockLeads(),
  Contact: generateMockContacts(),
  Case: generateMockCases()
};
