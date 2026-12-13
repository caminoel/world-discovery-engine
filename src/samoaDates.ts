// Freeze the two Apia transitions in this issue. Browser time zone databases
// differ in pre-1970 coverage. Check both pairs against tzdb in the Node tests.
export const midnights = {
  2011: [
    { weekday: 'พฤหัสบดี', day: 29, time: '23:59:59', bangkok: '16:59:59' },
    { weekday: 'เสาร์', day: 31, time: '00:00:00', bangkok: '17:00:00' },
  ],
  1892: [
    { weekday: 'จันทร์', day: 4, time: '23:59:59' },
    { weekday: 'จันทร์', day: 4, time: '00:00:00' },
  ],
} as const
