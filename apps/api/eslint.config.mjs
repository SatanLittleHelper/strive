// ai-dev-kit:imports:start
import { fileURLToPath as kitFileURLToPath } from 'node:url';
import { nestjs as kitNestjs } from '../../.claude/ai-dev-kit/configs/lint/nestjs.mjs';
import kitBase from '../../eslint.config.mjs';

const kitRoot = kitFileURLToPath(new URL('../../', import.meta.url));
// ai-dev-kit:imports:end

export default [
  // ai-dev-kit:rules:start
  ...kitBase,
  ...kitNestjs(kitRoot),
  // ai-dev-kit:rules:end
];
