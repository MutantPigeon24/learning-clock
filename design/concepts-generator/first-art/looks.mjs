// The six looks the design canvas was drawn with. The app's looks have moved on
// (paper pictures, and Candyland): see src/look-art.js and design/looks.
import { LOOKS as ALL } from '../../../src/colours.js';

export const LOOK_IDS = Object.freeze(['sky', 'blossom', 'unicorn', 'hero', 'dino', 'space']);
export const LOOKS = Object.freeze(Object.fromEntries(LOOK_IDS.map((id) => [id, ALL[id]])));
