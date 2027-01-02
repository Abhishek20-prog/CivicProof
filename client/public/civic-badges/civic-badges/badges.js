// Paths are relative to this folder.
export const LEVELS = [
  ['civic-newcomer', 'Civic Newcomer', 0, '01'],
  ['civic-observer', 'Civic Observer', 25, '02'],
  ['civic-contributor', 'Civic Contributor', 75, '03'],
  ['active-citizen', 'Active Citizen', 175, '04'],
  ['civic-guardian', 'Civic Guardian', 350, '05'],
  ['civic-champion', 'Civic Champion', 700, '06'],
  ['civic-legend', 'Civic Legend', 1200, '07'],
].map(([id, name, minPoints, n]) => ({ id, name, minPoints, image: `png/levels/${n}-${id}.png` }));

const make = (folder) => ([id, name, stat, target]) =>
  ({ id, name, stat, target, image: `png/${folder}/${id}.png` });

export const ACHIEVEMENTS = [
  ['genuine-reporter', 'Genuine Reporter', 'verifiedComplaints', 5],
  ['evidence-expert', 'Evidence Expert', 'evidenceSubmissions', 5],
  ['community-verifier', 'Community Verifier', 'surveys', 10],
  ['neighborhood-guardian', 'Neighborhood Guardian', 'serviceCategories', 3],
  ['consistent-contributor', 'Consistent Contributor', 'activeMonths', 3],
  ['resolution-ally', 'Resolution Ally', 'resolutionReports', 5],
].map(make('achievements'));

// Optional extra badges. Change or remove the rules as you like.
export const BONUS = [
  ['first-report', 'First Report', 'complaintsFiled', 1],
  ['road-safety-scout', 'Road Safety Scout', 'roadReports', 5],
  ['cleanliness-champion', 'Cleanliness Champion', 'sanitationReports', 5],
  ['water-watcher', 'Water Watcher', 'waterReports', 5],
].map(make('bonus'));

export const getLevel = (points) =>
  [...LEVELS].reverse().find((l) => points >= l.minPoints) ?? LEVELS[0];

export const getNextLevel = (points) =>
  LEVELS.find((l) => l.minPoints > points) ?? null;

export const getEarned = (stats, list = ACHIEVEMENTS) =>
  list.filter((b) => (stats[b.stat] ?? 0) >= b.target);
