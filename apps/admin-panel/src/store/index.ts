import { create } from "zustand";

// Initial seed data for the client-side mock store
const defaultPrograms = [
  { id: "P-01", name: "Web Development Residency", track: "web", location: "Karachi (Hybrid)", seats: 30, applied: 145, starts: "2026-08-01", duration: "16 Weeks", status: "open" },
  { id: "P-02", name: "AI/ML Fellowship", track: "ai", location: "Remote", seats: 15, applied: 92, starts: "2026-08-15", duration: "12 Weeks", status: "open" },
  { id: "P-03", name: "Mobile App Development", track: "mobile", location: "Lahore (Onsite)", seats: 20, applied: 64, starts: "2026-09-01", duration: "16 Weeks", status: "draft" }
];

const defaultApplications = [
  { id: "AU-2847", name: "Muhammad Ali", email: "ali@example.com", program: "Web Development Residency", city: "Karachi", applied: "2026-07-01", status: "pending", score: 85, skills: ["React", "TypeScript", "Node.js"] },
  { id: "AU-2848", name: "Ayesha Khan", email: "ayesha@example.com", program: "AI/ML Fellowship", city: "Lahore", applied: "2026-07-02", status: "shortlisted", score: 92, skills: ["Python", "PyTorch", "NumPy"] },
  { id: "AU-2849", name: "Zainab Fatima", email: "zainab@example.com", program: "Web Development Residency", city: "Islamabad", applied: "2026-07-03", status: "interview", score: 78, skills: ["HTML", "CSS", "JavaScript"] },
  { id: "AU-2850", name: "Hamza Siddiqui", email: "hamza@example.com", program: "Mobile App Development", city: "Karachi", applied: "2026-07-04", status: "approved", score: 88, skills: ["Flutter", "Dart", "Firebase"] }
];

const defaultStudents = [
  { id: "S-1024", name: "Bilal Malik", email: "bilal@example.com", university: "FAST NUCES", degree: "BS Computer Science", batch: "Batch 1", status: "active", cgpa: 3.65, skills: ["C++", "Java", "SQL"] },
  { id: "S-1025", name: "Sara Ahmed", email: "sara@example.com", university: "NUST", degree: "BS Software Engineering", batch: "Batch 1", status: "active", cgpa: 3.82, skills: ["Python", "Docker", "Git"] }
];

const defaultInterviews = [
  { id: "I-401", candidate: "Zainab Fatima", role: "Web Developer", interviewer: "System Admin", date: "2026-07-10", time: "14:00", mode: "remote", status: "scheduled" }
];

const defaultRecruiters = [
  { id: "R-01", name: "Haris Jamil", company: "Systems Limited", email: "haris@systems.com", phone: "0321-1234567", assigned: 5, hired: 2, focus: "Full Stack Development" }
];

const defaultBlogPosts = [
  { id: "B-32", title: "Announcing Cohort 2026 Admissions", author: "System Admin", category: "Announcements", status: "published", views: 245, date: "2026-06-25" }
];

const defaultAnnouncements = [
  { id: "A-14", title: "Pre-residency onboarding details", audience: "Accepted Candidates", sent: 45, opens: 38, date: "2026-07-01", status: "sent" }
];

const defaultNotifications = [
  { id: "N-1", type: "success", title: "New application received", body: "Hamza Siddiqui applied for Mobile App Development track.", time: "10 mins ago", unread: true },
  { id: "N-2", type: "info", title: "System check completed", body: "Mock client database sync successful.", time: "1 hour ago", unread: false }
];

const defaultRolesMatrix = {
  super_admin: { "apps.read": true, "apps.write": true, "students.read": true, "interviews.manage": true, "programs.manage": true, "content.publish": true, "users.manage": true, "billing.manage": true },
  admin: { "apps.read": true, "apps.write": true, "students.read": true, "interviews.manage": true, "programs.manage": true, "content.publish": true, "users.manage": false, "billing.manage": false },
  hr_manager: { "apps.read": true, "apps.write": true, "students.read": true, "interviews.manage": true, "programs.manage": false, "content.publish": false, "users.manage": false, "billing.manage": false },
  recruiter: { "apps.read": true, "apps.write": true, "students.read": true, "interviews.manage": true, "programs.manage": false, "content.publish": false, "users.manage": false, "billing.manage": false },
  interviewer: { "apps.read": true, "apps.write": false, "students.read": true, "interviews.manage": false, "programs.manage": false, "content.publish": false, "users.manage": false, "billing.manage": false },
  content_manager: { "apps.read": false, "apps.write": false, "students.read": false, "interviews.manage": false, "programs.manage": false, "content.publish": true, "users.manage": false, "billing.manage": false }
};

interface StoreState {
  applications: { items: any[] };
  students: { items: any[] };
  interviews: { items: any[] };
  programs: { items: any[] };
  recruiters: { items: any[] };
  blog: { items: any[] };
  announcements: { items: any[] };
  notifications: { items: any[] };
  roles: { matrix: any };
  settings: {
    organization: any;
    appearance: any;
    notifications: any[];
  };
  website: {
    hero: any;
    sections: any[];
    seo: any;
    media: any[];
  };
  dispatch: (action: any) => void;
}

const STORAGE_KEY = "au-admin-zustand-state";

const getInitialState = () => {
  if (typeof window !== "undefined") {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      try {
        return JSON.parse(data);
      } catch {
        // Fallback to defaults
      }
    }
  }
  return {
    applications: { items: defaultApplications },
    students: { items: defaultStudents },
    interviews: { items: defaultInterviews },
    programs: { items: defaultPrograms },
    recruiters: { items: defaultRecruiters },
    blog: { items: defaultBlogPosts },
    announcements: { items: defaultAnnouncements },
    notifications: { items: defaultNotifications },
    roles: { matrix: defaultRolesMatrix },
    settings: {
      organization: {
        name: "Algo Union",
        website: "https://algounion.com",
        contactEmail: "hello@algounion.com",
        supportPhone: "+92 21 1234 5678",
        about: "Algo Union is Pakistan's premier internship pipeline for engineers, designers, and builders.",
        timezone: "pkt",
        defaultLanguage: "en",
      },
      appearance: { theme: "system", compactDensity: false, reduceMotion: false },
      notifications: [
        { title: "Application submitted", desc: "Notify when a new application arrives.", enabled: true },
        { title: "Interview scheduled", desc: "Notify when an interview is booked.", enabled: true },
        { title: "Offer accepted / rejected", desc: "Notify on offer decisions.", enabled: true },
        { title: "Weekly digest", desc: "Recruitment summary every Monday.", enabled: true },
        { title: "System alerts", desc: "Storage, billing, and security alerts.", enabled: true },
      ],
    },
    website: {
      hero: {
        headline: "Build the future with Algo Union",
        subhead: "Pakistan's most rigorous internship pipeline — for engineers, designers, and builders.",
        cta: "Apply now",
        ctaLink: "/apply",
        showStats: true,
      },
      sections: [
        { name: "About", lastEdited: "2 days ago", enabled: true },
        { name: "Programs", lastEdited: "2 days ago", enabled: true },
        { name: "Testimonials", lastEdited: "2 days ago", enabled: true },
        { name: "FAQ", lastEdited: "2 days ago", enabled: true },
        { name: "Footer", lastEdited: "2 days ago", enabled: true },
      ],
      seo: {
        metaTitle: "Algo Union — Pakistan's premier internship pipeline",
        metaDescription: "Join Algo Union to work with elite engineers, designers, and product builders.",
        ogImageUrl: "",
      },
      media: [],
    }
  };
};

export const useStore = create<StoreState>((set) => {
  const initial = getInitialState();
  
  return {
    ...initial,
    dispatch: (action) => set((state) => {
      let nextState = { ...state };
      
      switch (action.type) {
        // Applications
        case "applications/setApplications":
          nextState.applications = { items: action.payload };
          break;
        case "applications/updateApplicationStatus":
          nextState.applications = {
            items: state.applications.items.map((item) =>
              item.id === action.payload.id ? { ...item, status: action.payload.status } : item
            )
          };
          break;
        case "applications/addApplication":
          nextState.applications = { items: [...state.applications.items, action.payload] };
          break;

        // Students
        case "students/setStudents":
          nextState.students = { items: action.payload };
          break;
        case "students/addStudent":
          nextState.students = { items: [...state.students.items, action.payload] };
          break;

        // Interviews
        case "interviews/setInterviews":
          nextState.interviews = { items: action.payload };
          break;
        case "interviews/addInterview":
          nextState.interviews = { items: [...state.interviews.items, action.payload] };
          break;
        case "interviews/updateInterviewStatus":
          nextState.interviews = {
            items: state.interviews.items.map((item) =>
              item.id === action.payload.id ? { ...item, status: action.payload.status } : item
            )
          };
          break;

        // Programs
        case "programs/setPrograms":
          nextState.programs = { items: action.payload };
          break;
        case "programs/addProgram":
          nextState.programs = { items: [...state.programs.items, action.payload] };
          break;
        case "programs/deleteProgram":
          nextState.programs = { items: state.programs.items.filter((p) => p.id !== action.payload) };
          break;

        // Recruiters
        case "recruiters/setRecruiters":
          nextState.recruiters = { items: action.payload };
          break;
        case "recruiters/addRecruiter":
          nextState.recruiters = { items: [...state.recruiters.items, action.payload] };
          break;

        // Blog
        case "blog/setPosts":
          nextState.blog = { items: action.payload };
          break;
        case "blog/addPost":
          nextState.blog = { items: [...state.blog.items, action.payload] };
          break;
        case "blog/updatePost":
          nextState.blog = {
            items: state.blog.items.map((post) =>
              post.id === action.payload.id ? { ...post, ...action.payload.post } : post
            )
          };
          break;
        case "blog/deletePost":
          nextState.blog = { items: state.blog.items.filter((post) => post.id !== action.payload) };
          break;

        // Announcements
        case "announcements/setAnnouncements":
          nextState.announcements = { items: action.payload };
          break;
        case "announcements/addAnnouncement":
          nextState.announcements = { items: [action.payload, ...state.announcements.items] };
          break;

        // Notifications
        case "notifications/setNotifications":
          nextState.notifications = { items: action.payload };
          break;
        case "notifications/markRead":
          nextState.notifications = {
            items: state.notifications.items.map((notif) =>
              notif.id === action.payload ? { ...notif, unread: false } : notif
            )
          };
          break;
        case "notifications/markAllRead":
          nextState.notifications = {
            items: state.notifications.items.map((notif) => ({ ...notif, unread: false }))
          };
          break;

        // Roles
        case "roles/updateRolePermission":
          const { role, perm, enabled } = action.payload;
          if (role === "super_admin") return state;
          nextState.roles = {
            matrix: {
              ...state.roles.matrix,
              [role]: {
                ...state.roles.matrix[role],
                [perm]: enabled
              }
            }
          };
          break;

        // Settings
        case "settings/updateOrganization":
          nextState.settings = { ...state.settings, organization: action.payload };
          break;
        case "settings/updateAppearance":
          nextState.settings = { ...state.settings, appearance: action.payload };
          break;
        case "settings/toggleNotification":
          nextState.settings = {
            ...state.settings,
            notifications: state.settings.notifications.map((item) =>
              item.title === action.payload.title ? { ...item, enabled: action.payload.enabled } : item
            )
          };
          break;

        // Website
        case "website/updateHeroSection":
          nextState.website = { ...state.website, hero: action.payload };
          break;
        case "website/updateSeoMeta":
          nextState.website = { ...state.website, seo: action.payload };
          break;
        case "website/updateSectionStatus":
          nextState.website = {
            ...state.website,
            sections: state.website.sections.map((sec) =>
              sec.name === action.payload.name
                ? { ...sec, enabled: action.payload.enabled, lastEdited: "Just now" }
                : sec
            )
          };
          break;
        case "website/addMediaItem":
          nextState.website = { ...state.website, media: [...state.website.media, action.payload] };
          break;
      }
      
      if (typeof window !== "undefined") {
        const { dispatch, ...persistentState } = nextState;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(persistentState));
      }
      
      return nextState;
    })
  };
});

// React Redux Shims mapping to Zustand
export function useSelector<T>(selector: (state: StoreState) => T): T {
  return useStore(selector);
}

export function useDispatch() {
  return useStore((state) => state.dispatch);
}

// Redux Action Exporters
export const setApplications = (payload: any) => ({ type: "applications/setApplications", payload });
export const updateApplicationStatus = (id: string, status: string) => ({ type: "applications/updateApplicationStatus", payload: { id, status } });
export const addApplication = (payload: any) => ({ type: "applications/addApplication", payload });

export const setStudents = (payload: any) => ({ type: "students/setStudents", payload });
export const addStudent = (payload: any) => ({ type: "students/addStudent", payload });

export const setInterviews = (payload: any) => ({ type: "interviews/setInterviews", payload });
export const addInterview = (payload: any) => ({ type: "interviews/addInterview", payload });
export const updateInterviewStatusAction = (id: string, status: string) => ({ type: "interviews/updateInterviewStatus", payload: { id, status } });

export const setPrograms = (payload: any) => ({ type: "programs/setPrograms", payload });
export const addProgram = (payload: any) => ({ type: "programs/addProgram", payload });
export const deleteProgram = (payload: any) => ({ type: "programs/deleteProgram", payload });

export const setRecruiters = (payload: any) => ({ type: "recruiters/setRecruiters", payload });
export const addRecruiter = (payload: any) => ({ type: "recruiters/addRecruiter", payload });

export const setPosts = (payload: any) => ({ type: "blog/setPosts", payload });
export const addPost = (payload: any) => ({ type: "blog/addPost", payload });
export const updatePost = (id: string, post: any) => ({ type: "blog/updatePost", payload: { id, post } });
export const deletePost = (payload: any) => ({ type: "blog/deletePost", payload });

export const setAnnouncements = (payload: any) => ({ type: "announcements/setAnnouncements", payload });
export const addAnnouncement = (payload: any) => ({ type: "announcements/addAnnouncement", payload });

export const setNotifications = (payload: any) => ({ type: "notifications/setNotifications", payload });
export const markRead = (payload: any) => ({ type: "notifications/markRead", payload });
export const markAllRead = () => ({ type: "notifications/markAllRead" });

export const updateRolePermission = (role: string, perm: string, enabled: boolean) => ({ type: "roles/updateRolePermission", payload: { role, perm, enabled } });

export const updateOrganization = (payload: any) => ({ type: "settings/updateOrganization", payload });
export const updateAppearance = (payload: any) => ({ type: "settings/updateAppearance", payload });
export const toggleNotification = (title: string, enabled: boolean) => ({ type: "settings/toggleNotification", payload: { title, enabled } });

export const updateHeroSection = (payload: any) => ({ type: "website/updateHeroSection", payload });
export const updateSeoMeta = (payload: any) => ({ type: "website/updateSeoMeta", payload });
export const updateSectionStatus = (name: string, enabled: boolean) => ({ type: "website/updateSectionStatus", payload: { name, enabled } });
export const addMediaItem = (payload: any) => ({ type: "website/addMediaItem", payload });

// Dummy Provider and store exports to satisfy Redux root layout imports
export function Provider({ children }: { children: any }) {
  return children;
}
export const store = {};
