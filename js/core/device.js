const mq = matchMedia('(max-width: 599px) and (pointer: coarse)');

function apply() {
  document.documentElement.dataset.device = mq.matches ? 'mobile' : 'desktop';
}

apply();
mq.addEventListener('change', apply);
