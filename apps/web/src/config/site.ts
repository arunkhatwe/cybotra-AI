export const siteConfig = {
  name: "Cybotra by ReDefen",
  description:
    "AI-powered cybersecurity copilot for threat analysis, incident response, and security intelligence",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  apiUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080",
  links: {
    github: "https://github.com/redefen/cybotra",
    docs: "/docs",
  },
};

export const navigationItems = [
  {
    title: "Dashboard",
    href: "/dashboard",
    description: "Overview of your security workspace",
    icon: "LayoutDashboard",
  },
  {
    title: "Chat",
    href: "/chat",
    description: "Ask Cybotra security questions",
    icon: "MessageSquare",
  },
  {
    title: "Analyze",
    href: "/analyze",
    description: "Upload and analyze security content",
    icon: "BarChart3",
  },
  {
    title: "Documents",
    href: "/documents",
    description: "Manage your knowledge base",
    icon: "FileText",
  },
  {
    title: "Admin",
    href: "/admin",
    description: "Workspace settings and administration",
    icon: "Settings",
  },
];

export const analysisTypes = [
  {
    id: "cve",
    title: "CVE Explainer",
    description: "Understand vulnerabilities and their impact",
    icon: "AlertCircle",
  },
  {
    id: "phishing",
    title: "Phishing Review",
    description: "Analyze suspicious emails and content",
    icon: "AlertTriangle",
  },
  {
    id: "incident",
    title: "Incident Summarizer",
    description: "Summarize security incidents and attacks",
    icon: "Zap",
  },
  {
    id: "mapping",
    title: "ATT&CK Mapper",
    description: "Map threats to MITRE ATT&CK frameworks",
    icon: "Map",
  },
];

export const severityLevels = {
  low: { label: "Low", color: "bg-blue-500" },
  medium: { label: "Medium", color: "bg-yellow-500" },
  high: { label: "High", color: "bg-orange-500" },
  critical: { label: "Critical", color: "bg-red-500" },
  unknown: { label: "Unknown", color: "bg-gray-500" },
};
