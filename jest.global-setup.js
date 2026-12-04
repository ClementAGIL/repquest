// Run every test in a timezone with daylight-saving changes so date logic is exercised.
module.exports = () => {
  process.env.TZ = 'Europe/Paris';
};
