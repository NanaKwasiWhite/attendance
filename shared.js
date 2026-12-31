const $ = id => document.getElementById(id);
const pause = ms => new Promise(done => setTimeout(done, ms));

async function api(action, data = {}) {
  for (let attempt = 0; attempt < 4; attempt++) {
    if (attempt) await pause(800 * attempt + Math.random() * 1200);
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), 30000);
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        body: JSON.stringify({ action, ...data }),
        signal: stop.signal
      });
      const out = await res.json();
      if (out.status !== 'busy' && out.status !== 'error') return out;
    } catch (err) {
      console.warn(err);
    } finally {
      clearTimeout(timer);
    }
  }
  return { status: 'offline' };
}

const MESSAGES = {
  offline: 'Can’t reach the register. Check your data or Wi-Fi and try again.',
  bad_phone: 'That phone number doesn’t look right. Enter all 10 digits, like 024 123 4567.',
  bad_name: 'Enter both a first name and a surname.',
  bad_request: 'That didn’t work. Refresh the page and try again.',
  wrong_password: 'That password is not correct. The Attendance menu in the Google Sheet shows the current one.',
  duplicate: 'Someone with that name and phone number is already registered.',
  bad_day: 'Choose a day, or a date for a one-off service.',
  bad_times: 'Closing time must be later than opening time, on the same day.',
  same_service: 'There is already a service with that name on that day. Give this one a different name.',
  service_open: 'This service is open now. Rename it after it closes, so today’s attendance stays together.',
  changed: 'This was changed somewhere else. Refresh the page and try again.',
  phone_used: 'This phone has already checked someone in for this service. Ask an usher to mark you present.'
};

function nextText(next) {
  if (!next) return 'No services are listed yet.';
  return `Next: ${next.name}, ${next.day} at ${next.opens}.`;
}

const store = {
  get(key, area = localStorageSafe()) { try { return area.getItem(key); } catch { return null; } },
  set(key, value, area = localStorageSafe()) { try { area.setItem(key, value); } catch {} },
  drop(key, area = localStorageSafe()) { try { area.removeItem(key); } catch {} }
};
function localStorageSafe() { try { return window.localStorage; } catch { return null; } }
function sessionStorageSafe() { try { return window.sessionStorage; } catch { return null; } }

document.querySelectorAll('[data-ministry]').forEach(el => { el.textContent = MINISTRY; });
