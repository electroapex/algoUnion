const API_BASE = "http://127.0.0.1:8000/admin/api/website";

const fetchWithAuth = async (endpoint: string, options: RequestInit = {}) => {
  let token = "";
  try {
    const session = JSON.parse(localStorage.getItem("au-admin-session") || "{}");
    token = session?.token || session?.access_token || "";
  } catch(e) {}

  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
  };

  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    headers["Accept"] = "application/json";
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      ...headers,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Request failed");
  }

  return response.json();
};

export const CmsApi = {
  // Hero Banners
  getHeroBanners: () => fetchWithAuth("/hero-banners"),
  createHeroBanner: (data: FormData | any) =>
    fetchWithAuth("/hero-banners", {
      method: "POST",
      body: data instanceof FormData ? data : JSON.stringify(data),
    }),
  updateHeroBanner: (id: number | string, data: FormData | any) =>
    fetchWithAuth(`/hero-banners/${id}`, {
      method: "POST",
      body: data instanceof FormData ? data : JSON.stringify(data),
    }),
  deleteHeroBanner: (id: number | string) =>
    fetchWithAuth(`/hero-banners/${id}`, { method: "DELETE" }),

  // Team Members
  getTeamMembers: () => fetchWithAuth("/team"),
  createTeamMember: (data: FormData | any) =>
    fetchWithAuth("/team", {
      method: "POST",
      body: data instanceof FormData ? data : JSON.stringify(data),
    }),
  updateTeamMember: (id: number | string, data: FormData | any) =>
    fetchWithAuth(`/team/${id}`, {
      method: "POST",
      body: data instanceof FormData ? data : JSON.stringify(data),
    }),
  deleteTeamMember: (id: number | string) =>
    fetchWithAuth(`/team/${id}`, { method: "DELETE" }),

  // Timeline Events
  getTimelineEvents: () => fetchWithAuth("/timeline"),
  createTimelineEvent: (data: any) =>
    fetchWithAuth("/timeline", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateTimelineEvent: (id: number | string, data: any) =>
    fetchWithAuth(`/timeline/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteTimelineEvent: (id: number | string) =>
    fetchWithAuth(`/timeline/${id}`, { method: "DELETE" }),

  // Sections
  getSections: () => fetchWithAuth("/sections"),
  updateSections: (data: any) =>
    fetchWithAuth("/sections", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // Testimonials
  getTestimonials: () => fetchWithAuth("/testimonials"),
  createTestimonial: (data: FormData) =>
    fetchWithAuth("/testimonials", { method: "POST", body: data }),
  updateTestimonial: (id: number | string, data: FormData) =>
    fetchWithAuth(`/testimonials/${id}`, { method: "POST", body: data }),
  deleteTestimonial: (id: number | string) =>
    fetchWithAuth(`/testimonials/${id}`, { method: "DELETE" }),

  // FAQs
  getFaqs: () => fetchWithAuth("/faqs"),
  createFaq: (data: any) =>
    fetchWithAuth("/faqs", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateFaq: (id: number | string, data: any) =>
    fetchWithAuth(`/faqs/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteFaq: (id: number | string) =>
    fetchWithAuth(`/faqs/${id}`, { method: "DELETE" }),

  // Features
  getFeatures: () => fetchWithAuth("/features"),
  createFeature: (data: any) =>
    fetchWithAuth("/features", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateFeature: (id: number | string, data: any) =>
    fetchWithAuth(`/features/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteFeature: (id: number | string) =>
    fetchWithAuth(`/features/${id}`, { method: "DELETE" }),

  // Page Copy
  getPageCopy: () => fetchWithAuth("/page-copy"),
  updatePageCopy: (data: any) =>
    fetchWithAuth("/page-copy", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};
