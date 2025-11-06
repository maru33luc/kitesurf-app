const { Pool } = require('pg');
let url = process.env.DATABASE_URL || '';
url = url.toString().trim();

if (!url) {
  console.warn('DATABASE_URL not set. Please ensure .env or environment variable is configured.');
}

// ---------------------------------------------------------------------
// Lógica para determinar si se necesita SSL
// El código revisa si la URL es local (localhost) o si está vacía.
// Neon y otros servicios en la nube siempre requieren SSL.
// ---------------------------------------------------------------------
const isLocal = url.includes('localhost') || url.includes('127.0.0.1');
const useSSL = !isLocal && url; // Si no es local Y la URL existe, usamos SSL.

const pool = new Pool({
  connectionString: url,
  // === CONFIGURACIÓN SSL CONDICIONAL ===
  ssl: useSSL ? { 
      // Necesario para Neon y Render/otros hosts remotos
      rejectUnauthorized: false 
  } : false 
  // ======================================
});

// Mensaje de estado para depuración
if (useSSL) {
    console.log("DB: Conectando a BBDD remota con SSL.");
} else if (isLocal) {
    console.log("DB: Conectando a BBDD local (SSL desactivado).");
} else {
    console.log("DB: Conexión no configurada.");
}


module.exports = {
  query: (text, params) => pool.query(text, params),
  getClient: () => pool.connect()
};