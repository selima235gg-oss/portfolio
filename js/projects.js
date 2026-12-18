const projects = [
  {
    title: 'StudyFlow — Student Task Manager', category: 'Productivity', demo: 'projects/studyflow/',
    image: '1440.png', alt: 'StudyFlow — Student Task Manager task dashboard',
    description: 'A responsive productivity application designed to help students organize academic tasks, manage deadlines, prioritize responsibilities and monitor their progress.',
    features: ['Task search', 'Deadline filters', 'Progress tracking']
  },
  {
    title: 'Finora — Personal Expense Tracker', category: 'Finance', demo: 'projects/finora/',
    image: 'desktop.png', alt: 'Finora — Personal Expense Tracker financial dashboard',
    description: 'A personal finance application that helps users manage income and expenses, create budgets, visualize spending and track financial activities in Ethiopian Birr.',
    features: ['Transaction history', 'Budget tracking', 'CSV export']
  },
  {
    title: 'Quizora — Interactive Quiz Application', category: 'Learning', demo: 'projects/quizora/',
    image: '1440.png', alt: 'Quizora — Interactive Quiz Application study dashboard',
    description: 'An educational quiz application featuring 60 questions across six categories, timed assessments, automatic scoring, answer explanations and learning progress tracking.',
    features: ['Optional timer', 'Answer review', 'Score history']
  }
];

const technologies = ['HTML5', 'CSS3', 'JavaScript', 'localStorage'];

const cards = document.querySelector('#cards');
const filters = document.querySelector('#filters');
const dialog = document.querySelector('dialog');

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function projectInfo(project, expanded) {
  const info = document.createElement('div');
  info.append(element('p', project.description));
  const badges = document.createElement('p');
  badges.className = 'badges';
  for (const tool of technologies) badges.append(element('span', tool));
  info.append(badges);
  if (expanded) info.append(element('p', project.features.join(' · ')));
  const demo = element('a', 'Live Demo');
  demo.href = project.demo;
  demo.className = 'btn';
  info.append(demo);
  return info;
}

function render(category) {
  cards.replaceChildren();
  for (const button of filters.children) {
    button.setAttribute('aria-pressed', button.textContent === category);
  }
  for (const project of projects) {
    if (category !== 'All' && category !== project.category) continue;
    const card = document.createElement('article');
    const image = new Image();
    image.loading = 'lazy';
    image.alt = project.alt || '';
    image.src = project.demo + 'docs/screenshots/' + project.image;
    const button = element('button', 'View details ↗');
    button.className = 'btn outline';
    button.addEventListener('click', () => {
      document.querySelector('#detailTitle').textContent = project.title;
      document.querySelector('#details').replaceChildren(projectInfo(project, true));
      dialog.showModal();
    });
    card.append(image, element('small', project.category),
      element('h3', project.title), projectInfo(project, false), button);
    cards.append(card);
  }
}
for (const category of new Set(['All', ...projects.map(project => project.category)])) {
  const button = element('button', category);
  button.addEventListener('click', () => render(category));
  filters.append(button);
}
render('All');
