import { Migration20261130045225 } from './migrations/Migration20261130045225.js';
import { Migration20261130045256 } from './migrations/Migration20261130045256.js';
import { Migration20261130224338 } from './migrations/Migration20261130224338.js';
import { Migration20261219024459 } from './migrations/Migration20261219024459.js';
import { Migration20261219071430 } from './migrations/Migration20261219071430.js';
import { Migration20261219200750 } from './migrations/Migration20261219200750.js';
import { Migration20261224185155 } from './migrations/Migration20261224185155.js';
import { Migration20261225060720 } from './migrations/Migration20261225060720.js';
import { Migration20261228053835 } from './migrations/Migration20261228053835.js';

// The production build is bundled, so migrations cannot be discovered from disk.
export const migrationsList = [
  { name: 'Migration20261130045225', class: Migration20261130045225 },
  { name: 'Migration20261130045256', class: Migration20261130045256 },
  { name: 'Migration20261130224338', class: Migration20261130224338 },
  { name: 'Migration20261219024459', class: Migration20261219024459 },
  { name: 'Migration20261219071430', class: Migration20261219071430 },
  { name: 'Migration20261219200750', class: Migration20261219200750 },
  { name: 'Migration20261224185155', class: Migration20261224185155 },
  { name: 'Migration20261225060720', class: Migration20261225060720 },
  { name: 'Migration20261228053835', class: Migration20261228053835 },
];
