/**
 * @file
 * Global JavaScript for SOE Theme (dist/js/global.js, "global" library).
 *
 * Component-specific JavaScript lives with each single directory component in
 * components/<name>/src/ and only loads on pages that render that component.
 */

// Decanter alert dismiss and accordion. Alert markup also comes from modules
// and content, so this stays global rather than in the alert component.
import 'decanter/core/src/js/components/alert/alert.js';
import 'decanter/core/src/js/components/accordion/accordion.js';

import './behaviors/soe-theme.behavior.js';
import './behaviors/soe-spotlight.behavior.js';
