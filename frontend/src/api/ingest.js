// frontend/src/api/ingest.js
import client from "./client";

// Generate MCQs from uploaded file
// options: { topic?: string, num?: number, difficulty?: string }
export const uploadAndGenerate = async (file, options = {}) => {
  const formData = new FormData();
  formData.append("file", file);

  if (options.topic && options.topic.trim()) {
    formData.append("topic", options.topic.trim());
  }

  const num = Number(options.num) || 10;
  formData.append("num", String(num));

  if (options.difficulty && options.difficulty.trim()) {
    formData.append("difficulty", options.difficulty.trim().toLowerCase());
  }

  const { data } = await client.post("/ingest/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return data;
};

// Generate summary
export const uploadAndSummarize = async (file, options = {}) => {
  const formData = new FormData();
  formData.append("file", file);

  if (options.topic && options.topic.trim()) {
    formData.append("topic", options.topic.trim());
  }

  const { data } = await client.post("/ingest/summary", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return data;
};
