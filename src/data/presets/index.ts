import { Course } from '../../types';
import { calculusCourse } from './calculus';
import { linearAlgebraCourse } from './linearAlgebra';
import { physicsCourse } from './physics';

export const PRESET_COURSES: Course[] = [
  calculusCourse,
  linearAlgebraCourse,
  physicsCourse,
];
