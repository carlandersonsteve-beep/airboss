import { AppError } from './errors.js';

export function validateExpectedArrival(body) {
  const tail = String(body?.tail || '').trim().toUpperCase();
  const day = String(body?.day || '');
  const time = String(body?.time || '');
  const aircraftType = typeof body?.aircraftType === 'string' ? body.aircraftType.trim() : '';
  const pilotName = typeof body?.pilotName === 'string' ? body.pilotName.trim() : '';
  const phone = typeof body?.phone === 'string' ? body.phone.trim() : '';
  if (!aircraftType || aircraftType.length > 80 || !pilotName || pilotName.length > 100
    || !/^[+0-9 ().-]+$/.test(phone) || phone.length > 30 || !/^\d{7,15}$/.test(phone.replace(/\D/g, ''))) {
    throw new AppError('Enter an aircraft type, pilot name and valid callback number', 400);
  }
  const parsed = new Date(day + 'T00:00:00Z');
  if (!/^[A-Z0-9][A-Z0-9-]{1,11}$/.test(tail)
    || !/^[2-9]\d{3}-\d{2}-\d{2}$/.test(day)
    || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== day
    || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    throw new AppError('Enter a valid tail number, arrival date and local time', 400);
  }
  return { tail, day, time, aircraftType, pilotName, phone };
}
