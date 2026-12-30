const filter = document.getElementById('project-filter');
const count = document.getElementById('result-count');
const projects = document.querySelectorAll('.project');

filter.closest('.filter-control').hidden = false;
filter.addEventListener('change', () => {
  let visible = 0;
  for (const project of projects) {
    project.hidden = filter.value !== 'all' && project.dataset.category !== filter.value;
    if (!project.hidden) visible++;
  }
  count.textContent = visible === 1 ? '1 projeto' : visible + ' projetos';
});

const preview = document.getElementById('preview-modal');
const frame = document.getElementById('preview-iframe');
const title = document.getElementById('modal-app-title');
const external = document.getElementById('modal-external-btn');

if (typeof preview.showModal === 'function') {
  for (const button of document.querySelectorAll('.preview-trigger-btn')) {
    button.hidden = false;
    button.addEventListener('click', () => {
      title.textContent = button.dataset.appTitle;
      frame.title = 'Prévia de ' + button.dataset.appTitle;
      external.href = button.dataset.appUrl;
      frame.src = external.href;
      preview.showModal();
    });
  }
}

document.getElementById('modal-reload-btn').addEventListener('click', () => {
  frame.src = external.href;
});

preview.addEventListener('close', () => {
  if (!preview.open) frame.removeAttribute('src');
});
