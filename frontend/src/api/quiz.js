// frontend/src/api/quiz.js
import client from "./client";

// Fetch questions by batch_id
export const getQuizByBatch = async (batchId) => {
  const { data } = await client.get(`/quiz/${batchId}`);
  return data;
};

// Submit quiz and get score
export const submitQuiz = async (batchId, payload) => {
  const { data } = await client.post(`/quiz/${batchId}/submit`, payload);
  return data;
};
