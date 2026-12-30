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

function cropInitial(crop) {
  return String(crop || '?').trim().charAt(0).toUpperCase();
}

function weekLitres(plot) {
  return plot.plan.reduce((sum, day) => sum + day.litres, 0);
}

function remainingLitres(plot) {
  return plot.plan.reduce((sum, day) => {
    if (day.litres === 0 || sessionDone(plot, day.date)) return sum;
    return sum + day.litres;
  }, 0);
}

function gardenTotals() {
  return view.data.plots.reduce((totals, plot) => {
    totals.week += weekLitres(plot);
    totals.remaining += remainingLitres(plot);
    totals.logged += plot.plan.filter((day) => sessionDone(plot, day.date)).length;
    return totals;
  }, { week: 0, remaining: 0, logged: 0 });
}

function renderFarm() {
  const farm = view.data.farm;
  const totals = gardenTotals();
  document.getElementById('farm-panel').innerHTML =
    '<div class="farm-top">' +
      '<div>' +
        '<p class="farm-kicker">Practice garden</p>' +
        '<h2>' + farm.name + '</h2>' +
        '<p class="muted farm-location">' + farm.location + '</p>' +
      '</div>' +
      '<p class="muted">Week starting ' + farm.weekStart + '. Rain figures come from the seed file.</p>' +
    '</div>' +
    '<div class="stat-grid">' +
      '<div class="stat"><strong>' + view.data.plots.length + '</strong><span>Plots in this demo</span></div>' +
      '<div class="stat"><strong>' + totals.week + ' L</strong><span>Litres planned this week</span></div>' +
      '<div class="stat"><strong>' + totals.remaining + ' L</strong><span>Still to apply</span></div>' +
      '<div class="stat"><strong>' + totals.logged + '</strong><span>Sessions marked watered</span></div>' +
    '</div>';
}

function renderPlots() {
  document.getElementById('plot-panel').innerHTML =
    '<div class="panel-heading"><h2>Plots</h2><span class="muted">Choose a bed</span></div>' +
    '<div class="plot-list">' +
    view.data.plots.map((plot) => {
      const active = plot.id === view.plotId ? ' active' : '';
      const pressed = plot.id === view.plotId ? 'true' : 'false';
      return '<button class="plot-btn' + active + '" data-id="' + plot.id + '" data-crop="' + plot.crop + '" aria-pressed="' + pressed + '">' +
        '<span class="crop-mark" aria-hidden="true">' + cropInitial(plot.crop) + '</span>' +
        '<span class="plot-copy"><strong>' + plot.name + '</strong>' +
        '<span class="plot-meta">' + plot.crop + ' · ' + plot.soil + ' · ' + plot.areaM2 + ' m²</span>' +
        '<span class="plot-litres">' + weekLitres(plot) + ' L this week</span></span>' +
        '</button>';
    }).join('') +
    '</div>';
}

function logControl(plot, day) {
  const done = sessionDone(plot, day.date);
  if (done) return '<span class="done">Watered</span>';
  if (day.litres === 0) return '<span class="muted">No watering needed</span>';
  return '<button class="water" data-date="' + day.date + '">Mark watered · ' + day.litres + ' L</button>';
}

function rainPill(day) {
  const dry = day.rainMm === 0 ? ' dry' : '';
  return '<span class="rain-pill' + dry + '">' + day.rainMm + ' mm · ' + day.note + '</span>';
}

function actionPill(day) {
  const kind = day.litres === 0 ? 'skip' : 'water';
  return '<span class="action-pill ' + kind + '">' + day.action + '</span>';
}

function renderPlan() {
  const plot = selectedPlot();
  view.plotId = plot.id;
  const waterDays = plot.plan.filter((day) => day.litres > 0).length;
  const skipDays = plot.plan.filter((day) => day.litres === 0).length;
  const logged = plot.plan.filter((day) => sessionDone(plot, day.date)).length;

  const rows = plot.plan.map((day) => {
    return '<tr>' +
      '<td><div class="day-name">' + day.day + '</div><div class="muted">' + day.date + '</div></td>' +
      '<td>' + rainPill(day) + '</td>' +
      '<td>' + day.dailyNeedLitres + ' L</td>' +
      '<td>' + actionPill(day) + '</td>' +
      '<td>' + logControl(plot, day) + '</td>' +
      '</tr>';
  }).join('');

  const cards = plot.plan.map((day) => {
    return '<article class="day-card">' +
      '<div class="day-card-top"><div><div class="day-name">' + day.day + '</div><div class="muted">' + day.date + '</div></div>' + rainPill(day) + '</div>' +
      '<dl>' +
        '<div><dt>Need</dt><dd>' + day.dailyNeedLitres + ' L</dd></div>' +
        '<div><dt>Plan</dt><dd>' + actionPill(day) + '</dd></div>' +
      '</dl>' +
      logControl(plot, day) +
      '</article>';
  }).join('');

  document.getElementById('plan-panel').innerHTML =
    '<div class="panel-heading"><h2>' + plot.name + '</h2><span class="muted">7-day watering plan</span></div>' +
    '<p class="muted">' + plot.crop + ' on ' + plot.soil + '. Last watered ' + plot.lastWatered + '.</p>' +
    '<div class="plan-meta">' +
      '<span class="chip">' + plot.areaM2 + ' m²</span>' +
      '<span class="chip">' + plot.cropMmPerDay + ' mm/day crop need</span>' +
      '<span class="chip">Soil factor ' + plot.soilFactor + '</span>' +
    '</div>' +
    '<div class="summary-row">' +
      '<div class="stat"><strong>' + remainingLitres(plot) + ' L</strong><span>Still to apply on this plot</span></div>' +
      '<div class="stat"><strong>' + waterDays + ' / ' + skipDays + '</strong><span>Water days / rain-skip days</span></div>' +
      '<div class="stat"><strong>' + logged + '</strong><span>Days marked watered</span></div>' +
    '</div>' +
    '<div class="table-wrap"><table><thead><tr><th>Day</th><th>Rain</th><th>Need</th><th>Plan</th><th>Log</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<div class="plan-cards">' + cards + '</div>';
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
  document.getElementById('plan-panel').innerHTML = '<p class="error">' + err.message + '</p>';
});
