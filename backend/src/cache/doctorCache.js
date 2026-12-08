import NodeCache from 'node-cache';

export const doctorCache = new NodeCache({ stdTTL: 60 });
export const DOCTOR_LIST_CACHE_KEY = 'doctor-list';

export function invalidateDoctorCache() {
  doctorCache.del(DOCTOR_LIST_CACHE_KEY);
}
