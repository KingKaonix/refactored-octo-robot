export type Integration = {
  name: string
  icon: string
}

export const integrations = {
  eyebrow: 'Integrations',
  title: 'Connects to <strong>everything you use</strong>',
  description:
    'Native integrations with the tools your team already depends on. No middleware required.',
  items: [
    { name: 'GitHub', icon: 'github' },
    { name: 'Notion', icon: 'notion' },
    { name: 'Gmail', icon: 'gmail' },
    { name: 'Slack', icon: 'slack' },
    { name: 'Stripe', icon: 'stripe' },
    { name: 'Jira', icon: 'jira' },
    { name: 'Airtable', icon: 'airtable' },
    { name: 'Outlook', icon: 'outlook' },
    { name: 'Datadog', icon: 'datadog' },
    { name: 'AWS', icon: 'aws' },
    { name: 'Tableau', icon: 'tableau' },
    { name: 'Okta', icon: 'okta' },
  ] satisfies Integration[],
}
