// Visit /api/health after deploying: shows whether the environment variables are set (never shows their values).
module.exports = (req, res) => {
  res.status(200).json({
    ok: true,
    apiKeySet: Boolean(process.env.ANTHROPIC_API_KEY),
    model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5 (default)',
    allowedOriginsSet: Boolean(process.env.ALLOWED_ORIGINS)
  });
};
