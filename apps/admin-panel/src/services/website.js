import { api } from "./api";

// Helper to determine if we need a multipart request
const getHeaders = (data) => {
  if (data instanceof FormData) {
    return { headers: { "Content-Type": "multipart/form-data" } };
  }
  return {};
};

export const CmsApi = {
  // Hero Banners
  getHeroBanners: async () => {
    const res = await api.get("/website/hero-banners");
    return res.data;
  },
  createHeroBanner: async (data) => {
    const res = await api.post("/website/hero-banners", data, getHeaders(data));
    return res.data;
  },
  updateHeroBanner: async (id, data) => {
    const res = await api.post(`/website/hero-banners/${id}`, data, getHeaders(data));
    return res.data;
  },
  deleteHeroBanner: async (id) => {
    const res = await api.delete(`/website/hero-banners/${id}`);
    return res.data;
  },

  // Team Members
  getTeamMembers: async () => {
    const res = await api.get("/website/team");
    return res.data;
  },
  createTeamMember: async (data) => {
    const res = await api.post("/website/team", data, getHeaders(data));
    return res.data;
  },
  updateTeamMember: async (id, data) => {
    const res = await api.post(`/website/team/${id}`, data, getHeaders(data));
    return res.data;
  },
  deleteTeamMember: async (id) => {
    const res = await api.delete(`/website/team/${id}`);
    return res.data;
  },

  // Timeline Events
  getTimelineEvents: async () => {
    const res = await api.get("/website/timeline");
    return res.data;
  },
  createTimelineEvent: async (data) => {
    const res = await api.post("/website/timeline", data);
    return res.data;
  },
  updateTimelineEvent: async (id, data) => {
    const res = await api.put(`/website/timeline/${id}`, data);
    return res.data;
  },
  deleteTimelineEvent: async (id) => {
    const res = await api.delete(`/website/timeline/${id}`);
    return res.data;
  },

  // Sections
  getSections: async () => {
    const res = await api.get("/website/sections");
    return res.data;
  },
  updateSections: async (data) => {
    const res = await api.post("/website/sections", data);
    return res.data;
  },

  // Testimonials
  getTestimonials: async () => {
    const res = await api.get("/website/testimonials");
    return res.data;
  },
  createTestimonial: async (data) => {
    const res = await api.post("/website/testimonials", data, getHeaders(data));
    return res.data;
  },
  updateTestimonial: async (id, data) => {
    const res = await api.post(`/website/testimonials/${id}`, data, getHeaders(data));
    return res.data;
  },
  deleteTestimonial: async (id) => {
    const res = await api.delete(`/website/testimonials/${id}`);
    return res.data;
  },

  // FAQs
  getFaqs: async () => {
    const res = await api.get("/website/faqs");
    return res.data;
  },
  createFaq: async (data) => {
    const res = await api.post("/website/faqs", data);
    return res.data;
  },
  updateFaq: async (id, data) => {
    const res = await api.put(`/website/faqs/${id}`, data);
    return res.data;
  },
  deleteFaq: async (id) => {
    const res = await api.delete(`/website/faqs/${id}`);
    return res.data;
  },

  // Features
  getFeatures: async () => {
    const res = await api.get("/website/features");
    return res.data;
  },
  createFeature: async (data) => {
    const res = await api.post("/website/features", data);
    return res.data;
  },
  updateFeature: async (id, data) => {
    const res = await api.put(`/website/features/${id}`, data);
    return res.data;
  },
  deleteFeature: async (id) => {
    const res = await api.delete(`/website/features/${id}`);
    return res.data;
  },

  // Page Copy
  getPageCopy: async () => {
    const res = await api.get("/website/page-copy");
    return res.data;
  },
  updatePageCopy: async (data) => {
    const res = await api.post("/website/page-copy", data);
    return res.data;
  },

  // Media
  getMediaItems: async () => {
    const res = await api.get("/website/media");
    return res.data;
  },

  // SEO
  getSeoMeta: async () => {
    const res = await api.get("/website/seo");
    return res.data;
  },
  updateSeoMeta: async (data) => {
    const res = await api.post("/website/seo", data);
    return res.data;
  },

  // Hero Section (Settings config, not the Hero Banners table)
  getHeroSection: async () => {
    const res = await api.get("/website/hero");
    return res.data;
  },
  updateHeroSection: async (data) => {
    const res = await api.post("/website/hero", data);
    return res.data;
  },
};
