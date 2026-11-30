import api from "./api.js";

export const aiService = {
  analyzeImage: (imageFile) => {
    const formData = new FormData();
    formData.append("image", imageFile);
    return api.post("/ai/analyze-image", formData);
  },

  chatSearch: ({ query, latitude, longitude }) =>
    api.post("/ai/chat-search", { query, latitude, longitude }),
};

export default aiService;
