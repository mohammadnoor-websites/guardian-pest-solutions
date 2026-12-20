/* Guardian Pest Solutions – site behaviour (no dependencies) */
(function () {
  'use strict';

  /* Footer year */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* Lead form: validates natively, then shows the demo confirmation (nothing is sent anywhere) */
  document.querySelectorAll('[data-lead-form]').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (form.querySelector('.form-success')) return;
      var box = document.createElement('div');
      box.className = 'form-success';
      box.setAttribute('role', 'status');
      box.innerHTML =
        '<svg xmlns="http://www.w3.org/2000/svg" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>' +
        '<span><strong>Thanks — we’ve got your request.</strong>This demo form does not send anywhere. A real Guardian team member would follow up shortly.</span>';
      form.appendChild(box);
    });
  });

  /* Pest identifier */
  var root = document.getElementById('pest-identifier');
  if (!root) return;

  var matches = {
    'Kitchen|Small and crawling': { pest: 'Ants', risk: 'Low · common nuisance', plan: 'Essential', note: 'Ant trails often lead to a small entry point near food or moisture.' },
    'Bathroom|Small and crawling': { pest: 'Cockroaches', risk: 'Moderate · act soon', plan: 'Complete', note: 'Warm, damp spaces can attract roaches. A careful inspection can find the source.' },
    'Basement|Small and crawling': { pest: 'Spiders', risk: 'Low · usually seasonal', plan: 'Essential', note: 'Spiders often follow other insects indoors through small gaps.' },
    'Attic|Furry': { pest: 'Mice', risk: 'Moderate · act soon', plan: 'Complete', note: 'Scratching sounds and nesting material can point to mice in quiet spaces.' },
    'Basement|Droppings only': { pest: 'Mice', risk: 'Moderate · act soon', plan: 'Complete', note: 'Small droppings near walls or stored items may indicate rodent activity.' },
    'Attic|Droppings only': { pest: 'Rats', risk: 'Elevated · inspect promptly', plan: 'Complete', note: 'Larger droppings or persistent noises deserve a professional inspection.' },
    'Yard|Has wings': { pest: 'Mosquitoes', risk: 'Low · seasonal nuisance', plan: 'Total Home', note: 'Standing water and shaded foliage can make a comfortable mosquito habitat.' },
    'Kitchen|Has wings': { pest: 'Wasps', risk: 'Elevated · keep distance', plan: 'Complete', note: 'If you see a nest near an entry, keep your distance and let us take a look.' },
    'Bedroom|Small and crawling': { pest: 'Bed bugs', risk: 'Elevated · inspect promptly', plan: 'Complete', note: 'Bites alone do not confirm bed bugs. A proper inspection is the best next step.' },
    'Yard|Small and crawling': { pest: 'Fleas', risk: 'Moderate · act soon', plan: 'Complete', note: 'Fleas tend to thrive in shaded outdoor areas where pets spend time.' },
    'Attic|Wood damage': { pest: 'Termites', risk: 'Elevated · inspect promptly', plan: 'Total Home', note: 'Mud tubes, hollow-sounding wood, or discarded wings merit a closer look.' },
    'Basement|Wood damage': { pest: 'Termites', risk: 'Elevated · inspect promptly', plan: 'Total Home', note: 'Moisture near wood can create conditions termites favor. We can inspect it.' }
  };

  function findMatch(place, look) {
    return matches[place + '|' + look] ||
      (look === 'Furry' || look === 'Droppings only'
        ? { pest: 'Mice or rats', risk: 'Moderate · act soon', plan: 'Complete', note: 'Rodent clues can be easy to miss. A technician can identify the source and entry point.' }
        : look === 'Wood damage'
          ? { pest: 'Termites', risk: 'Elevated · inspect promptly', plan: 'Total Home', note: 'Wood damage can have a few causes. A professional inspection can help clarify.' }
          : place === 'Yard'
            ? { pest: 'Mosquitoes or wasps', risk: 'Seasonal · take a closer look', plan: 'Total Home', note: 'Outdoor pest activity changes with the season. Tell us what you noticed for a better match.' }
            : { pest: 'Ants or spiders', risk: 'Low · common nuisance', plan: 'Essential', note: 'Small crawling pests often enter through gaps around windows, doors, and pipes.' });
  }

  function svg(name, size, paths) {
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-' + name + '" aria-hidden="true">' + paths + '</svg>';
  }
  var BUG = svg('bug', 30, '<path d="M12 20v-9"/><path d="M14 7a4 4 0 0 1 4 4v3a6 6 0 0 1-12 0v-3a4 4 0 0 1 4-4z"/><path d="M14.12 3.88 16 2"/><path d="M21 21a4 4 0 0 0-3.81-4"/><path d="M21 5a4 4 0 0 1-3.55 3.97"/><path d="M22 13h-4"/><path d="M3 21a4 4 0 0 1 3.81-4"/><path d="M3 5a4 4 0 0 0 3.55 3.97"/><path d="M6 13H2"/><path d="m8 2 1.88 1.88"/><path d="M9 7.13V6a3 3 0 1 1 6 0v1.13"/>');
  var CHECK = svg('check', 13, '<path d="M20 6 9 17l-5-5"/>');
  var ARROW = svg('arrow-right', 15, '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>');
  var RESET = svg('rotate-ccw', 13, '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>');

  var state = { place: '', look: '' };
  var steps = root.querySelectorAll('.identifier-progress span');
  var chips = root.querySelectorAll('.choice-chip');
  var panel = root.querySelector('.identifier-result');

  function render() {
    var place = state.place, look = state.look;

    steps[0].className = place ? 'active' : '';
    steps[1].className = look ? 'active' : '';

    chips.forEach(function (chip) {
      var group = chip.parentNode.getAttribute('data-group');
      var on = state[group] === chip.getAttribute('data-value');
      chip.className = 'choice-chip' + (on ? ' selected' : '');
      chip.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    panel.className = 'identifier-result' + (place && look ? ' result-ready' : '');

    if (place && look) {
      var r = findMatch(place, look);
      panel.innerHTML =
        '<span class="result-emoji" aria-hidden="true">' + BUG + '</span>' +
        '<span class="result-kicker">' + CHECK + ' YOUR BEST MATCH</span>' +
        '<h3>' + r.pest + '</h3>' +
        '<span class="risk-pill">' + r.risk + '</span>' +
        '<p>' + r.note + '</p>' +
        '<a href="plans.html#' + r.plan.toLowerCase().replace(' ', '-') + '" class="text-link">See the ' + r.plan + ' plan ' + ARROW + '</a>' +
        '<button class="reset-button" data-reset>' + RESET + ' Start over</button>';
    } else {
      panel.innerHTML =
        '<span class="result-illustration" aria-hidden="true">' + BUG + '</span>' +
        '<h3>' + (place ? 'One more clue…' : 'Let’s figure it out together.') + '</h3>' +
        '<p>' + (place ? 'Choose the description that comes closest to what you saw.' : 'Pick a spot and a description. We’ll share a likely match and a good next step.') + '</p>' +
        '<div class="result-step-note">' + (place ? 'STEP 2 OF 2' : 'TWO QUICK QUESTIONS') + '</div>';
    }
  }

  root.addEventListener('click', function (event) {
    var chip = event.target.closest('.choice-chip');
    if (chip) {
      var group = chip.parentNode.getAttribute('data-group');
      state[group] = chip.getAttribute('data-value');
      if (group === 'place') state.look = '';   // choosing a new place clears the description
      render();
      return;
    }
    if (event.target.closest('[data-reset]')) {
      state.place = '';
      state.look = '';
      render();
    }
  });
})();
