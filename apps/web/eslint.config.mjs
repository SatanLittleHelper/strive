// ai-dev-kit:imports:start
import { fileURLToPath as kitFileURLToPath } from 'node:url';
import { angular as kitAngular } from '../../.shared-rules/configs/lint/angular.mjs';

const kitRoot = kitFileURLToPath(new URL('../../', import.meta.url));
// ai-dev-kit:imports:end
import base from '../../eslint.config.mjs';

export default [
  ...base,
  // ai-dev-kit:rules:start
  ...kitAngular(kitRoot),
  // ai-dev-kit:rules:end
];
