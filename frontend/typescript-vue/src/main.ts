import { createApp } from 'vue';
import '../../shared/styles/global.css';
import '../../shared/styles/kanban.css';
import '../../shared/styles/modal.css';
import KanbanApp from './features/kanban/KanbanApp.vue';

createApp(KanbanApp).mount('#app');
