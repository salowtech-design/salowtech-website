// Owner-confirmed company availability. This is not a response-time or free-support SLA.
export const AVAILABILITY_LABEL = 'Available 24/7';
export const CONTACT_HOURS = Object.freeze({
  '@type': 'OpeningHoursSpecification',
  dayOfWeek: Object.freeze(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']),
  opens: '00:00',
  closes: '23:59'
});
