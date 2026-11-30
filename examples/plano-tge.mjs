import { buildProvisioningPlan } from '../src/planning.mjs';

const plan = buildProvisioningPlan({
  moodleCourseUrl: 'https://moodle.ifsc.edu.br/course/view.php?id=2615',
  lessonUrl: 'https://luislindner.github.io/moodle-ifsc/tedpro/TGE101/',
  title: 'Semana 1 - Fundamentos: Gestão Educacional na Era Digital (c/ ClassNotlibro)',
  section: 'Semana 1',
  hiddenInitially: true,
  classnotlibro: {
    enabled: true,
    launchUrl: 'https://caderno-aula-lti-homologacao.vercel.app/lti/launch',
  },
}, {
  authenticatedBrowser: true,
  teacherCanManageActivities: true,
});

console.log(JSON.stringify(plan, null, 2));

