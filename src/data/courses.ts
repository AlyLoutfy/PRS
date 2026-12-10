// The PRS Academy topics (Studio: "Curriculum"), in the order set there. `id` is the anchor on the curriculum page.
import { site } from '../content';
import type { Course } from '../cms/site';

export const courses: Course[] = site.courses;
