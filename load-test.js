import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter, Rate } from 'k6/metrics';

// Custom metric counters
const failedLogins = new Counter('failed_logins');
const successfulLogins = new Counter('successful_logins');
const httpErrors = new Rate('http_errors');

export const options = {
  scenarios: {
    hydra_20_users_simulation: {
      executor: 'ramping-vus',
      startVUs: 1,
      stages: [
        { duration: '15s', target: 20 }, // Ramp up to 20 users
        { duration: '2m', target: 20 },  // 20 students actively attacking concurrently
        { duration: '15s', target: 0 },  // Ramp down
      ],
      gracefulRampDown: '5s',
    },
  },
  thresholds: {
    // 95% of requests should respond under 500ms
    http_req_duration: ['p(95)<500'],
    // Network/HTTP 5xx failure rate should be less than 1%
    http_errors: ['rate<0.01'],
  },
};

const TARGET_URL = 'http://16.171.134.81/api/login';

// Wordlist sample cycling through various candidate passwords
const samplePasswords = [
  'admin',
  '123456',
  'password123',
  'welcome2024',
  'shift_pass',
  'letmein',
  'sunshine',
  'football',
  'dragon',
  'Pippey_1995', // Real CTF password for Marisol_Dev
  'Bella2004',   // Workshop fallback password
  'system_admin',
  'supersecret',
  'qwertyuiop',
];

export default function () {
  // Pick random password from the wordlist
  const randomPassword = samplePasswords[Math.floor(Math.random() * samplePasswords.length)];

  // Form-encoded body matching Hydra's http-post-form module
  const payload = {
    username: 'Marisol_Dev',
    password: randomPassword,
  };

  const params = {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'User-Agent': 'Hydra-k6-LoadTest/1.0',
    },
    // Don't throw errors on 4xx/5xx so metrics capture everything
    throwHttpErrors: false,
  };

  const res = http.post(TARGET_URL, payload, params);

  // Check HTTP response status
  const statusOk = check(res, {
    'status is 200': (r) => r.status === 200,
    'body is non-empty': (r) => r.body && r.body.length > 0,
  });

  if (!statusOk) {
    httpErrors.add(1);
  } else {
    httpErrors.add(0);
    try {
      const json = JSON.parse(res.body);
      if (json.success === true) {
        successfulLogins.add(1);
      } else {
        failedLogins.add(1);
      }
    } catch {
      httpErrors.add(1);
    }
  }

  // Pacing: simulates high-speed multi-threaded tool requests with minimal jitter
  sleep(0.08); // 80ms sleep between attempts per virtual user
}
