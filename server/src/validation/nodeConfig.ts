import type { ManualTriggerConfig, NodeType, SlackActionConfig } from '../models/types.js';

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

const SLACK_WEBHOOK_URL_PATTERN = /^https:\/\/hooks\.slack\.com\/services\/[A-Za-z0-9]+\/[A-Za-z0-9]+\/[A-Za-z0-9]+$/;

export function validateManualTriggerConfig(_config: ManualTriggerConfig): ValidationResult {
  return { valid: true, errors: {} };
}

export function validateSlackActionConfig(config: SlackActionConfig): ValidationResult {
  const errors: Record<string, string> = {};

  const webhookUrl = config.webhookUrl?.trim() ?? '';
  if (!webhookUrl) {
    errors.webhookUrl = 'Slack webhook URL is required.';
  } else if (!SLACK_WEBHOOK_URL_PATTERN.test(webhookUrl)) {
    errors.webhookUrl = 'Must be a valid Slack webhook URL (https://hooks.slack.com/services/...).';
  }

  const message = config.message?.trim() ?? '';
  if (!message) {
    errors.message = 'Message text is required.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateNodeConfig(
  type: NodeType,
  config: ManualTriggerConfig | SlackActionConfig
): ValidationResult {
  switch (type) {
    case 'manual_trigger':
      return validateManualTriggerConfig(config as ManualTriggerConfig);
    case 'slack_action':
      return validateSlackActionConfig(config as SlackActionConfig);
    default: {
      const exhaustiveCheck: never = type;
      throw new Error(`Unknown node type: ${exhaustiveCheck}`);
    }
  }
}
