// import client from "./client";
 
// export const calculateScore = async ({ answersMap, batchId }) => {
//   const payload = {
//     answers: answersMap,
//     answersMap,
//     batch_id: batchId, 
//   };
//   const { data } = await client.post("/quiz/calculate_score", payload);
//   return data; 
// };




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