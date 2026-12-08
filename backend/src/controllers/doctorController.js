import Doctor from '../models/Doctor.js';

export async function listDoctors(req, res, next) {
  try {
    const doctors = await Doctor.find();
    return res.status(200).json({ success: true, data: doctors });
  } catch (error) { return next(error); }
}

export async function updateAvailability(req, res, next) {
  try {
    if (typeof req.body.isAvailable !== 'boolean') {
      return res.status(400).json({ success: false, message: 'isAvailable must be a boolean' });
    }
    const doctor = await Doctor.findByIdAndUpdate(req.params.id, { isAvailable: req.body.isAvailable }, { new: true, runValidators: true });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    return res.status(200).json({ success: true, data: doctor });
  } catch (error) { return next(error); }
}
