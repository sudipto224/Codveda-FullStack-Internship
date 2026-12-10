const fs = require("fs");

// Build Sequelize dialect options for TLS. Enabled only when
// DB_SSL_ENABLED=true (intended for remote managed databases such as
// TiDB Cloud Starter, which require TLS). Local MariaDB keeps working
// unchanged when SSL is disabled.
function buildDialectOptions() {
  if (process.env.DB_SSL_ENABLED !== "true") {
    return {};
  }

  // Trusted certificate validation is mandatory. rejectUnauthorized is always
  // true; it is never disabled, even for self-signed certificates.
  const ssl = {
    rejectUnauthorized: true,
    minVersion: "TLSv1.2",
  };

  // The CA certificate may be provided inline (PEM string) or as a path to a
  // PEM file (e.g. a Render secret file or mounted secret).
  const caSource = process.env.DB_TLS_CA || "";
  if (caSource) {
    try {
      ssl.ca = fs.existsSync(caSource) ? fs.readFileSync(caSource) : caSource;
    } catch (err) {
      throw new Error(`Failed to load TLS CA certificate: ${err.message}`);
    }
  }

  return { ssl };
}

module.exports = { buildDialectOptions };
