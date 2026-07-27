import { describe, it, expect } from 'vitest';
import {
  validateManualTriggerConfig,
  validateSlackActionConfig,
  validateNodeConfig,
} from './nodeConfig.js';

describe('validateManualTriggerConfig', () => {
  it('is always valid — manual trigger has no configurable fields', () => {
    expect(validateManualTriggerConfig({})).toEqual({ valid: true, errors: {} });
  });
});

describe('validateSlackActionConfig', () => {
  it('rejects a missing webhook URL', () => {
    const result = validateSlackActionConfig({ webhookUrl: '', message: 'hello' });
    expect(result.valid).toBe(false);
    expect(result.errors.webhookUrl).toMatch(/required/i);
  });

  it('rejects a webhook URL that is not a Slack webhook', () => {
    const result = validateSlackActionConfig({
      webhookUrl: 'https://example.com/not-slack',
      message: 'hello',
    });
    expect(result.valid).toBe(false);
    expect(result.errors.webhookUrl).toMatch(/valid Slack webhook/i);
  });

  it('rejects missing or blank message text', () => {
    const result = validateSlackActionConfig({
      webhookUrl: 'https://hooks.slack.com/services/T000/B000/XXXXXXXXXXXXXXXXXXXXXXXX',
      message: '   ',
    });
    expect(result.valid).toBe(false);
    expect(result.errors.message).toMatch(/required/i);
  });

  it('accepts a valid webhook URL and message', () => {
    const result = validateSlackActionConfig({
      webhookUrl: 'https://hooks.slack.com/services/T000/B000/XXXXXXXXXXXXXXXXXXXXXXXX',
      message: 'Deploy finished',
    });
    expect(result).toEqual({ valid: true, errors: {} });
  });
});

describe('validateNodeConfig', () => {
  it('dispatches to the manual trigger validator', () => {
    expect(validateNodeConfig('manual_trigger', {})).toEqual({ valid: true, errors: {} });
  });

  it('dispatches to the slack action validator', () => {
    const result = validateNodeConfig('slack_action', { webhookUrl: '', message: '' });
    expect(result.valid).toBe(false);
  });
});
