// Runs before the first paint, so the page doesn't flash the wrong theme.
// A file rather than an inline script, so the security policy can forbid inline ones
var fixedDark = /^\/(login|superadmin)?\/?$/.test(location.pathname);
if (fixedDark || localStorage.getItem('bms-theme') === 'dark') document.documentElement.classList.add('dark');
