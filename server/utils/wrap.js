// Runs a controller function, sends its result as JSON, and turns any error into a clean message
export const wrap = fn => async (req, res) => {
  try { res.json(await fn(req)); }
  catch (e) { res.status(400).json({ error: e.message }); }
};
