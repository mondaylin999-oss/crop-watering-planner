const view = { data: null, plotId: 'plot-tomato' };

async function api(path, options) {
  const response = await fetch(path, options);
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || 'Request failed');
  return body;
}

function selectedPlot() {
  return view.data.plots.find((plot) => plot.id === view.plotId) || view.data.plots[0];
}

function sessionDone(plot, date) {
  return plot.sessions.some((session) => session.date === date && session.done);
}

function renderFarm() {
  const farm = view.data.farm;
  document.getElementById('farm-panel').innerHTML =
    '<h2>' + farm.name + '</h2>' +
    '<p class="muted">' + farm.location + '</p>' +
    '<p>Week starting ' + farm.weekStart + '. Rain figures come from the seed file.</p>';
}

function renderPlots() {
  document.getElementById('plot-panel').innerHTML =
    '<h2>Plots</h2>' +
    view.data.plots.map((plot) => {
      const active = plot.id === view.plotId ? ' active' : '';
      return '<button class="plot-btn' + active + '" data-id="' + plot.id + '"><strong>' + plot.name + '</strong><div class="muted">' + plot.crop + ' · ' + plot.soil + ' · ' + plot.areaM2 + ' m²</div></button>';
    }).join('');
}

function renderPlan() {
  const plot = selectedPlot();
  view.plotId = plot.id;
  const rows = plot.plan.map((day) => {
    const done = sessionDone(plot, day.date);
    const action = done
      ? '<span class="done">Watered</span>'
      : (day.litres === 0
        ? '<span class="muted">No watering needed</span>'
        : '<button class="water" data-date="' + day.date + '">Mark watered · ' + day.litres + ' L</button>');
    return '<tr><td>' + day.day + '<div class="muted">' + day.date + '</div></td><td>' + day.rainMm + ' mm<div class="muted">' + day.note + '</div></td><td>' + day.dailyNeedLitres + ' L</td><td>' + day.action + '</td><td>' + action + '</td></tr>';
  }).join('');
  document.getElementById('plan-panel').innerHTML =
    '<h2>' + plot.name + '</h2>' +
    '<p class="muted">' + plot.crop + ' on ' + plot.soil + '. Last watered ' + plot.lastWatered + '.</p>' +
    '<table><thead><tr><th>Day</th><th>Rain</th><th>Need</th><th>Plan</th><th>Log</th></tr></thead><tbody>' + rows + '</tbody></table>';
}

function render() {
  renderFarm();
  renderPlots();
  renderPlan();
}

async function load() {
  view.data = await api('/api/state');
  render();
}

document.addEventListener('click', async (event) => {
  const plotBtn = event.target.closest('.plot-btn');
  if (plotBtn) {
    view.plotId = plotBtn.dataset.id;
    render();
    return;
  }
  const waterBtn = event.target.closest('button.water');
  if (waterBtn) {
    view.data = await api('/api/water', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plotId: view.plotId, date: waterBtn.dataset.date }),
    });
    render();
  }
});

document.getElementById('reset-btn').addEventListener('click', async () => {
  view.data = await api('/api/reset', { method: 'POST' });
  view.plotId = 'plot-tomato';
  render();
});

load().catch((err) => {
  document.getElementById('plan-panel').textContent = err.message;
});
