import log from 'loglevel';

// Do not show any logs in production, otherwise show trace and above
if (import.meta.env.PROD) {
  log.setLevel('silent');
} else {
  log.setLevel('trace');
}

export default log;
