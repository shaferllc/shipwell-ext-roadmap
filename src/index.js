import DetailRoadmapCard from './DetailRoadmapCard.vue';

const ROADMAP_ICON =
  '<svg class="detail-tab-icon-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><polyline points="8 8 12 4 16 8"/><polyline points="16 16 12 20 8 16"/></svg>';

window.__registerDetailTabExtension({
  id: 'roadmap',
  label: 'Roadmap',
  description: 'Plan milestones, track features, and visualize your project roadmap with a timeline view.',
  version: '1.0.0',
  icon: ROADMAP_ICON,
  component: DetailRoadmapCard,
});
