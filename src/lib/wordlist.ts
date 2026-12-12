import source from '../data/goethe-a1-fit1.txt?raw';
import { parseWordList } from './words.ts';

export const WORDS = parseWordList(source);
export const WORDS_BY_ID = new Map(WORDS.map(word => [word.id, word]));
