import createLogger from '../logger.js';
const logger = createLogger('config:mgr');
import chalk from 'chalk';
import { cosmiconfigSync } from 'cosmiconfig';
import Ajv from 'ajv';
import betterAjvErrors from 'better-ajv-errors';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const explorer = cosmiconfigSync('tool');

// ✅ Robust JSON load (no import assertions / flags needed)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const schema = JSON.parse(
  readFileSync(path.join(__dirname, 'schema.json'), 'utf8')
);

// ✅ Ajv setup
const ajv = new Ajv({ allErrors: true, jsonPointers: true });
const validate = ajv.compile(schema);

export default function getConfig() {
  const result = explorer.search(process.cwd());

  if (!result) {
    logger.warning('Could not find configuration, using default');
    return { port: 1234 };
  }

  const valid = validate(result.config);
  if (!valid) {
    logger.warning('Invalid configuration was supplied');
    console.log();

    // ✅ Pretty-print errors with better-ajv-errors
    const output = betterAjvErrors(schema, result.config, validate.errors);
    console.log(output);

    process.exit(1);
  }

  logger.debug('Found configuration', result.config);
  return result.config;
}
