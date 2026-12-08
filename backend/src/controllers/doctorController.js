import Doctor from '../models/Doctor.js';
import { DOCTOR_LIST_CACHE_KEY, doctorCache, invalidateDoctorCache } from '../cache/doctorCache.js';

export async function listDoctors(req, res, next) {
  try {
    const cachedResponse = doctorCache.get(DOCTOR_LIST_CACHE_KEY);
    if (cachedResponse) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json(cachedResponse);
    }
    const doctors = await Doctor.find().lean();
    const response = { success: true, data: doctors };
    doctorCache.set(DOCTOR_LIST_CACHE_KEY, response);
    res.set('X-Cache', 'MISS');
    return res.status(200).json(response);
  } catch (error) { return next(error); }
}

export async function updateAvailability(req, res, next) {
  try {
    if (typeof req.body.isAvailable !== 'boolean') {
      return res.status(400).json({ success: false, message: 'isAvailable must be a boolean' });
    }
    const doctor = await Doctor.findByIdAndUpdate(req.params.id, { isAvailable: req.body.isAvailable }, { new: true, runValidators: true });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    invalidateDoctorCache();
    return res.status(200).json({ success: true, data: doctor });
  } catch (error) { return next(error); }
}
