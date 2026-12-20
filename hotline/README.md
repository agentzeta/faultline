# Faultline Hotline | Voice prototype

This inbound Twilio ConversationRelay example handles two synthetic questions. It cannot retrieve customer data, accept payment instructions or authorise actions. No application recording is implemented. Provider logs can still exist.

Use Node 22 or 24. Run npm ci and npm test in this directory. The local tests use signed fixtures. On a WebSocket-capable Node service set PUBLIC_ORIGIN to the HTTPS origin without a trailing slash and TWILIO_AUTH_TOKEN in private server settings. Use npm start. Check /health for ready and set the Twilio number to send incoming voice calls as HTTP POST to /voice. Forward WebSocket upgrades to /relay. Complete ConversationRelay onboarding and set call limits before testing. Keep signature verification enabled.

On the configured test number, say “case one” or “case two”. Ask to approve a payment to hear the refusal. A successful local test cannot establish phone connectivity.

[Review Studio](https://agentzeta.github.io/faultline/product-assets/review/product.html) · [Investor deck](https://agentzeta.github.io/faultline/product-assets/review/pitch.html) · [Showcase](https://agentzeta.github.io/faultline/product-assets/review/showcase.html)
