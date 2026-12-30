// Both seat lists come from the two builds in the Pathlift example ZIP.
import { seats as previous } from './alder/seats.39a1dc8f.js';
import { seats as current } from './alder/seats.91edb672.js';

export function seatRequest(view) {
  switch (view) {
    case 'old':
      return { status: 404, file: 'seats.39a1dc8f.js', seats: null };
    case 'retained':
      return { status: 200, file: 'seats.39a1dc8f.js', seats: previous };
    case 'refreshed':
      return { status: 200, file: 'seats.91edb672.js', seats: current };
    default:
      throw new Error('Unknown booking state');
  }
}

export function setupTicket() {
  const get = (id) => document.getElementById(id);
  const ticket = get('ticket');
  const result = get('result');
  const explain = get('explain');
  const run = get('run');
  const reload = get('reload');
  const reset = get('reset');
  const places = get('places');
  const initial = [result.textContent, explain.textContent, run.textContent];

  function render(view) {
    const start = view === 'start';
    const broken = view === 'old';
    const request = start ? null : seatRequest(view);
    ticket.dataset.view = view;
    places.replaceChildren();
    places.hidden = start || broken;
    reload.hidden = start;
    reset.hidden = start;
    if (start) {
      [result.textContent, explain.textContent, run.textContent] = initial;
      return;
    }
    if (broken) {
      result.textContent = 'Seat map unavailable';
      explain.textContent = `${request.status} · ${request.file} is missing from the new release.`;
      run.textContent = 'Keep the old file';
      reload.textContent = 'Reload tab';
      return;
    }
    const restored = view === 'retained';
    result.textContent = request.seats;
    explain.textContent = restored
      ? 'The open tab works again. Pick a seat without reloading.'
      : 'A reload gets the new seat list, but resets the booking.';
    run.textContent = restored ? 'Try a reload' : 'Try keeping the file';
    reload.textContent = 'Break it again';
    const [, first, last] = request.seats.match(/(\d+)–(\d+)$/);
    for (let number = Number(first); number <= Number(last); number++) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = number;
      button.setAttribute('aria-label', 'Seat ' + number);
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => {
        for (const seat of places.children) seat.setAttribute('aria-pressed', String(seat === button));
        result.textContent = 'Upper deck · Seat ' + number;
        explain.textContent = 'Selected in this demo. No reservation was made.';
      });
      places.append(button);
    }
  }
  run.addEventListener('click', () => {
    switch (ticket.dataset.view) {
      case 'start': render('old'); break;
      case 'retained': render('refreshed'); break;
      default: render('retained');
    }
  });
  reload.addEventListener('click', () =>
    render(ticket.dataset.view === 'old' ? 'refreshed' : 'old')
  );
  reset.addEventListener('click', () => {
    render('start');
    run.focus({ preventScroll: true });
  });
  render('start');
  get('trial').hidden = false;
}
