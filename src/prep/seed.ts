import { math } from './content/math.ts';
import { python } from './content/python.ts';
import { data } from './content/data.ts';
import { ml } from './content/ml.ts';
import { systems } from './content/systems.ts';
import { reasoning } from './content/reasoning.ts';

export const seed = [...math, ...python, ...data, ...ml, ...systems, ...reasoning];
