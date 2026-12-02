// Valida que el contrato cumpla la especificación OpenAPI que declara su campo openapi (Semana 15).
// Se ejecuta con: npm run validar:contrato
const path = require('node:path');
const SwaggerParser = require('@apidevtools/swagger-parser');

const CONTRATO = path.join(__dirname, '..', 'docs', 'contratos', 'OpenAPI.yaml');

SwaggerParser.validate(CONTRATO)
  .then((api) => {
    console.log(`Contrato válido: openapi ${api.openapi}, info.version ${api.info.version}`);
  })
  .catch((error) => {
    console.error(`Contrato inválido: ${error.message}`);
    process.exitCode = 1;
  });
