import type { Job } from './search.ts';
export let vacancy: Job | undefined;
export function goToCoach(job: Job) {
  vacancy = job;
  location.hash = 'coach';
}
export function clearVacancy() {
  vacancy = undefined;
}
