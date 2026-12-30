import { setupPatches } from './patches.js';
import { setupTheme } from './scene.js';
import { setupTicket } from './ticket.js';
import { setupLog } from './log.js';
import { setupDemos } from './demos.js';

setupTheme();
setupDemos();
setupTicket();
setupPatches();
setupLog();
