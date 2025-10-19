import chalk from "chalk"
import createLogger from '../logger.js';
const logger = createLogger('config:mgr');


export default function start(config){
  logger.highlight('  Starting the app  ');
  logger.debug('Received configuration', config);
  
}