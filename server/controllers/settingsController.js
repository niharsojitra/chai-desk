import { Settings } from '../models/index.js';
import { wrap } from '../utils/wrap.js';

// Returns the café settings, creating defaults on first run
export const getSettings = wrap(async () => {
  const s = await Settings.findOneAndUpdate(
    { key: 'cafe' },
    { $setOnInsert: { key: 'cafe', gstPercent: 0 } },
    { new: true, upsert: true }
  );
  return { gstPercent: s.gstPercent };
});

export const updateSettings = wrap(async req => {
  const gst = Number(req.body.gstPercent);
  if (!Number.isFinite(gst) || gst < 0 || gst > 100) {
    throw new Error('GST percent must be between 0 and 100');
  }
  const s = await Settings.findOneAndUpdate(
    { key: 'cafe' },
    { $set: { gstPercent: Math.round(gst * 100) / 100 } },
    { new: true, upsert: true }
  );
  return { gstPercent: s.gstPercent };
});
