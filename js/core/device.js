const mq = matchMedia('(max-width: 600px) and (pointer: coarse)');   // gleiche Grenze wie das CSS (Handy: bis 600 px)

function apply() {
  document.documentElement.dataset.device = mq.matches ? 'mobile' : 'desktop';
}

apply();
mq.addEventListener('change', apply);
