import { createContext } from 'react';

/** Position of the step «Scelte di classe», between «Classe» and «Caratteristiche». */
export const CLASS_CHOICES_STEP = 2.5;

/** True when the chosen class adds that step. */
export const ClassChoicesStepContext = createContext(false);
