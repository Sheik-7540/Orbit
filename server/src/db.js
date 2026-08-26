const { v4: uuidv4 } = require('uuid');

// Let's build a highly robust mock Firestore-compatible database.
const db = {
  users: [],
  workspaces: [],
  members: [],
  documents: [],
  documentEdits: [],
  messages: [],
  notifications: [],
  activityLogs: []
};

// We will pre-generate mock data:
// 20 Users, 10 Workspaces, 50 Documents, 100 Messages, Notifications, ActivityLogs

// Names & Avatar colors
const names = [
  "Farook", "Alice", "Bob", "Charlie", "Diana", "Ethan", "Fiona", "George", "Hannah", "Ian",
  "Julia", "Kevin", "Laura", "Marcus", "Nadia", "Oliver", "Penelope", "Quincy", "Rachel", "Sophia"
];
const colors = [
  "#EF4444", "#F59E0B", "#10B981", "#3B82F6", "#6366F1", "#8B5CF6", "#EC4899", "#14B8A6",
  "#F43F5E", "#84CC16", "#06B6D4", "#A855F7", "#F97316", "#64748B", "#E2E8F0", "#D946EF",
  "#059669", "#2563EB", "#7C3AED", "#DB2777"
];

// Pre-create Users
for (let i = 0; i < 20; i++) {
  const username = names[i].toLowerCase();
  db.users.push({
    id: `user-${i + 1}`,
    email: `${username}@orbit.com`,
    password: "password123", // standard mock password for testing
    displayName: names[i],
    photoURL: `https://api.dicebear.com/7.x/initials/svg?seed=${names[i]}&backgroundColor=${colors[i].replace('#', '')}`,
    color: colors[i],
    createdAt: new Date(Date.now() - (20 - i) * 24 * 60 * 60 * 1000).toISOString()
  });
}

// Pre-create 10 Workspaces
const workspaceNames = [
  "General Workspace", "Product Team", "Design System", "Marketing Campaign",
  "Engineering Sprint", "Customer Success", "SaaS Launch Plan", "Research & Dev",
  "HR & Operations", "Executive Strategy"
];
const workspaceSlugs = [
  "general", "product-team", "design-system", "marketing",
  "engineering", "success", "saas-launch", "research",
  "hr-ops", "strategy"
];

for (let i = 0; i < 10; i++) {
  const wsId = `ws-${i + 1}`;
  const ownerId = `user-${(i % 5) + 1}`; // owners distributed among first 5 users
  db.workspaces.push({
    id: wsId,
    name: workspaceNames[i],
    slug: workspaceSlugs[i],
    ownerId: ownerId,
    description: `Real-time collaboration hub for ${workspaceNames[i]}. Build awesome things together.`,
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
  });

  // Workspace members
  // Owner is member
  db.members.push({
    id: `member-${wsId}-${ownerId}`,
    workspaceId: wsId,
    userId: ownerId,
    role: "owner",
    joinedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
  });

  // Assign other members (randomly 4-7 more members per workspace)
  const numMembers = 5 + (i % 3);
  const potentialMemberIds = db.users.map(u => u.id).filter(id => id !== ownerId);
  // shuffle potential
  const shuffled = [...potentialMemberIds].sort(() => 0.5 - Math.random());
  for (let m = 0; m < numMembers; m++) {
    const memberId = shuffled[m];
    db.members.push({
      id: `member-${wsId}-${memberId}`,
      workspaceId: wsId,
      userId: memberId,
      role: "member",
      joinedAt: new Date(Date.now() - (10 - m) * 24 * 60 * 60 * 1000).toISOString()
    });
  }
}

// Pre-create 50 Documents (5 per workspace)
const docTitles = [
  ["Project Roadmap", "Product Spec v1", "Weekly Sync Agenda", "Team Guidelines", "Competitor Analysis"],
  ["UI Component Library", "Design Tokens Schema", "Brand Style Guide", "UX Research Notes", "Icon Set Spec"],
  ["Typography Standard", "Color Palette Rules", "Design QA Checklist", "Framer Prototypes", "Asset Export Guide"],
  ["Q3 Marketing Strategy", "Social Media Plan", "Newsletter Copy", "Launch Event Prep", "Ad Campaign Creative"],
  ["Sprint Planning Doc", "API Design Spec", "Infrastructure Setup", "Database Schema", "CI/CD Deployment Flow"],
  ["Customer Feedback Log", "Support Playbook", "Churn Prevention Tactics", "Onboarding Checklist", "FAQ Draft"],
  ["Feature Release Notes", "Pricing Architecture", "Landing Page Copy", "Affiliate Program Outline", "Press Kit Draft"],
  ["Patent Application Outline", "Next-Gen AI Research", "Algorithm Flowcharts", "Tech Stack Comparison", "Legacy Code Auditing"],
  ["Employee Handbooks", "Quarterly Budget", "Hiring Targets 2024", "Remote Work Policy", "Internal Expense Rules"],
  ["Board Presentation Draft", "Fundraising Strategy", "Equity Allocations", "Partnership Outlines", "Annual Summary Report"]
];

let docCounter = 1;
for (let w = 0; w < 10; w++) {
  const wsId = `ws-${w + 1}`;
  for (let d = 0; d < 5; d++) {
    const docId = `doc-${docCounter++}`;
    const creatorId = `user-${(d % 5) + 1}`;
    const title = docTitles[w][d] || `Document ${d + 1}`;

    // Some mock rich content
    const content = `<h1>${title}</h1><p>Welcome to <strong>${title}</strong> under the workspace <em>${workspaceNames[w]}</em>.</p><p>This document is ready for real-time collaboration. Edit this text, add checklists, headers, and bullet points to organize your team's workflow.</p><h2>Project Scope</h2><ul><li>Identify targets and project deliverables.</li><li>Establish core milestones and track through the recent activity feed.</li><li>Review layout adjustments in real time with team members.</li></ul><p>Feel free to leave notes and use the built-in Chat window to synchronize in real-time!</p>`;

    db.documents.push({
      id: docId,
      workspaceId: wsId,
      title: title,
      content: content,
      createdBy: creatorId,
      favorite: d === 0, // Make the first document of each workspace favorite
      createdAt: new Date(Date.now() - (12 - d) * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - (d + 1) * 60 * 60 * 1000).toISOString(),
      lastEditedBy: `user-${((d + 1) % 5) + 1}`
    });

    // Mock history
    db.documentEdits.push({
      id: `edit-${uuidv4()}`,
      documentId: docId,
      userId: `user-${((d + 1) % 5) + 1}`,
      editedAt: new Date(Date.now() - (d + 1) * 60 * 60 * 1000).toISOString(),
      summary: "Updated scope and formatting"
    });
  }
}

// Pre-create 100 Messages across 10 workspaces
const chatMessages = [
  "Hey team, how's the progress on the main documents?",
  "I've updated the Project Roadmap under workspace documents. Check it out!",
  "Looks great! I am currently editing the second section.",
  "Can someone review the database schema document?",
  "I'm on it! Let's schedule a call if we see any bottlenecks.",
  "Just joined the workspace! Looking forward to collaborating with everyone here.",
  "Don't forget to toggle the theme between light and dark mode!",
  "Is the newsletter copy ready for final approval?",
  "Yes, I just favorited that document for easy access.",
  "Let's sync up on the Design System components later today."
];

let messageCounter = 1;
for (let w = 0; w < 10; w++) {
  const wsId = `ws-${w + 1}`;
  const wsMembers = db.members.filter(m => m.workspaceId === wsId);

  for (let m = 0; m < 10; m++) {
    const msgId = `msg-${messageCounter++}`;
    const randomMember = wsMembers[m % wsMembers.length];
    const userObj = db.users.find(u => u.id === randomMember.userId) || db.users[0];

    db.messages.push({
      id: msgId,
      workspaceId: wsId,
      senderId: userObj.id,
      senderName: userObj.displayName,
      senderPhoto: userObj.photoURL,
      senderColor: userObj.color,
      text: chatMessages[(w + m) % chatMessages.length],
      timestamp: new Date(Date.now() - (10 - m) * 4 * 60 * 60 * 1000).toISOString()
    });
  }
}

// Pre-create Notifications
db.notifications.push(
  {
    id: `notif-1`,
    userId: "user-1",
    workspaceId: "ws-1",
    title: "New document created",
    message: "Bob created 'Weekly Sync Agenda' in General Workspace.",
    read: false,
    createdAt: new Date().toISOString()
  },
  {
    id: `notif-2`,
    userId: "user-1",
    workspaceId: "ws-2",
    title: "Workspace Invitation",
    message: "You have been added as an owner to Design System.",
    read: true,
    createdAt: new Date(Date.now() - 3600000).toISOString()
  }
);

// Pre-create Activity Logs
const activityTypes = ["document_created", "document_edited", "member_joined", "message_sent"];
for (let i = 0; i < 20; i++) {
  const randomWs = db.workspaces[i % 10];
  const randomUser = db.users[i % 20];
  const type = activityTypes[i % activityTypes.length];

  let actionText = "";
  if (type === "document_created") actionText = `created a new document in ${randomWs.name}`;
  else if (type === "document_edited") actionText = `edited a document in ${randomWs.name}`;
  else if (type === "member_joined") actionText = `joined ${randomWs.name}`;
  else actionText = `sent a message in ${randomWs.name} chat`;

  db.activityLogs.push({
    id: `act-${i + 1}`,
    workspaceId: randomWs.id,
    userId: randomUser.id,
    userName: randomUser.displayName,
    userPhoto: randomUser.photoURL,
    type: type,
    action: actionText,
    timestamp: new Date(Date.now() - i * 2 * 60 * 60 * 1000).toISOString()
  });
}

// Database helper operations to mimic real queries
const getCollection = (colName) => db[colName] || [];

const getDocumentById = (colName, id) => {
  return db[colName].find(item => item.id === id);
};

const createDocument = (colName, data) => {
  const newItem = { id: uuidv4(), ...data, createdAt: new Date().toISOString() };
  db[colName].push(newItem);
  return newItem;
};

const updateDocument = (colName, id, updateData) => {
  const index = db[colName].findIndex(item => item.id === id);
  if (index !== -1) {
    db[colName][index] = { ...db[colName][index], ...updateData, updatedAt: new Date().toISOString() };
    return db[colName][index];
  }
  return null;
};

const deleteDocument = (colName, id) => {
  const index = db[colName].findIndex(item => item.id === id);
  if (index !== -1) {
    const deleted = db[colName].splice(index, 1);
    return deleted[0];
  }
  return null;
};

module.exports = {
  db,
  getCollection,
  getDocumentById,
  createDocument,
  updateDocument,
  deleteDocument
};
