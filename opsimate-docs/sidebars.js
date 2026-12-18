// @ts-check

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  tutorialSidebar: [
    {
      type: 'category',
      label: 'Overview',
      collapsed: false,
      items: ['intro', 'core-features'],
    },
    {
      type: 'category',
      label: 'Get Started',
      collapsed: true,
      items: [
        'getting-started/playground',
        'getting-started/deploy',
        'getting-started/configuration',
        'getting-started/metrics',
        'getting-started/system-requirements',
      ],
    },
    {
      type: 'category',
      label: 'Integrate',
      collapsed: true,
      items: [
        'integrations/overview',
        'integrations/custom-alerts',
        'integrations/grafana',
        'integrations/gcp',
        'integrations/uptime-kuma',
        'integrations/datadog',
        'integrations/zabbix',
        'integrations/vector',
      ],
    },
    {
      type: 'category',
      label: 'Monitor',
      collapsed: true,
      items: [
        'alerts/adding-alerts',
        'alerts/alert-management',
        'alerts/archived-alerts',
        'dashboards/saved-dashboards',
        'alerts/insights',
      ],
    },
    {
      type: 'category',
      label: 'Respond',
      collapsed: true,
      items: [
        'alerts/actions',
        'alerts/silences-and-mute-policies',
        'alerts/enrichments',
      ],
    },
    {
      type: 'category',
      label: 'Configure',
      collapsed: true,
      items: [
        'user-management/register-login',
        'user-management/admin-panel',
        'user-management/oncall',
        'user-management/audit-logs',
        'user-management/ldap',
        'user-management/ai',
        'user-management/data-retention',
      ],
    },
    {
      type: 'category',
      label: 'Develop',
      collapsed: true,
      items: ['getting-started/api-reference', 'alerts/root-cause-api'],
    },
    {
      type: 'category',
      label: 'Reference',
      collapsed: true,
      items: [
        'development',
        {
          type: 'category',
          label: 'Contributing Guide',
          collapsed: true,
          link: { type: 'doc', id: 'contributing/index' },
          items: [
            'contributing/add-docs',
            'contributing/preview',
            'contributing/style-guide',
          ],
        },
      ],
    },
  ],
};

module.exports = sidebars;