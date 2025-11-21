import client from './client';

export const fetchAllMcqs = async () => {
  const { data } = await client.get('/mcq/all');
  // backend returns count, items
  return data.items || [];
};

export const addMcq = async (mcq) => {
  const { data } = await client.post('/mcq/add', mcq);
  return data;
};

export const fetchMcqsByBatch = async (batchId) => {
  const safe = encodeURIComponent(batchId);
  const { data } = await client.get(`/mcq/by-batch/${safe}`);
  // backend returns batch_id, count, items
  return data.items || [];
};
