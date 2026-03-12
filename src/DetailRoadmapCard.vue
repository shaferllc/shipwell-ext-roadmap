<template>
  <ExtensionLayout title="Roadmap" description="Plan milestones and track feature progress">
    <div v-if="loading" class="flex items-center justify-center py-12">
      <ProgressSpinner style="width: 32px; height: 32px" strokeWidth="3" />
    </div>
    <div v-else>
      <!-- Milestone list -->
      <div class="space-y-4">
        <div v-for="milestone in milestones" :key="milestone.id" class="relative">
          <div class="flex items-start gap-3">
            <!-- Timeline dot + line -->
            <div class="flex flex-col items-center pt-1">
              <div class="w-3 h-3 rounded-full border-2 shrink-0"
                   :class="milestone.completed ? 'bg-green-400 border-green-400' : 'border-[var(--p-primary-color)] bg-transparent'"></div>
              <div v-if="milestones.indexOf(milestone) < milestones.length - 1"
                   class="w-px flex-1 min-h-[40px]" style="background: var(--p-surface-600)"></div>
            </div>

            <!-- Milestone content -->
            <div class="flex-1 pb-4 rounded-lg border p-3 -mt-1"
                 :style="{ borderColor: 'var(--p-surface-700)', background: 'var(--p-surface-800)' }">
              <div class="flex items-center justify-between mb-1">
                <div class="flex items-center gap-2">
                  <span class="text-sm font-semibold" style="color: var(--p-text-color)">{{ milestone.title }}</span>
                  <Tag v-if="milestone.completed" value="Done" severity="success" class="text-[10px]" />
                  <Tag v-else-if="milestone.targetDate" :value="milestone.targetDate" severity="info" class="text-[10px]" />
                </div>
                <div class="flex items-center gap-1">
                  <Button v-if="!milestone.completed" icon="pi pi-check" size="small" text severity="success" @click="completeMilestone(milestone)" v-tooltip="'Mark complete'" />
                  <Button icon="pi pi-trash" size="small" text severity="danger" @click="removeMilestone(milestone)" v-tooltip="'Remove'" />
                </div>
              </div>
              <p v-if="milestone.description" class="text-xs mb-2" style="color: var(--p-text-muted-color)">{{ milestone.description }}</p>

              <!-- Features under milestone -->
              <div v-if="milestone.features && milestone.features.length > 0" class="space-y-1 mt-2">
                <div v-for="(feat, fi) in milestone.features" :key="fi"
                     class="flex items-center gap-2 text-xs py-0.5 cursor-pointer"
                     @click="toggleFeature(milestone, fi)">
                  <span class="w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0"
                        :class="feat.done ? 'bg-green-500/20 border-green-500' : ''"
                        :style="!feat.done ? 'border-color: var(--p-surface-500)' : ''">
                    <svg v-if="feat.done" class="w-2.5 h-2.5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
                  </span>
                  <span :class="feat.done ? 'line-through opacity-50' : ''" style="color: var(--p-text-color)">{{ feat.text }}</span>
                </div>
              </div>

              <!-- Add feature input -->
              <div class="flex items-center gap-1 mt-2">
                <InputText v-model="milestone._newFeature" placeholder="Add feature..." class="flex-1 text-xs" size="small"
                           @keydown.enter="addFeature(milestone)" />
                <Button icon="pi pi-plus" size="small" text @click="addFeature(milestone)" :disabled="!milestone._newFeature" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty state -->
      <div v-if="milestones.length === 0" class="text-center py-8">
        <p class="text-sm" style="color: var(--p-text-muted-color)">No milestones yet. Start planning your roadmap.</p>
      </div>

      <!-- Add milestone -->
      <div class="mt-3 flex justify-end">
        <Button label="Add milestone" icon="pi pi-plus" size="small" outlined @click="showAddDialog = true" />
      </div>
    </div>

    <!-- Add milestone dialog -->
    <Dialog v-model:visible="showAddDialog" header="Add milestone" modal :style="{ width: '420px' }">
      <div class="space-y-3">
        <div>
          <label class="text-xs font-medium block mb-1" style="color: var(--p-text-muted-color)">Title</label>
          <InputText v-model="newMilestone.title" class="w-full" placeholder="e.g. v2.0 Release" />
        </div>
        <div>
          <label class="text-xs font-medium block mb-1" style="color: var(--p-text-muted-color)">Description</label>
          <Textarea v-model="newMilestone.description" class="w-full" rows="2" placeholder="What does this milestone include?" />
        </div>
        <div>
          <label class="text-xs font-medium block mb-1" style="color: var(--p-text-muted-color)">Target date</label>
          <InputText v-model="newMilestone.targetDate" class="w-full" placeholder="e.g. Q2 2026, March 15" />
        </div>
      </div>
      <template #footer>
        <Button label="Cancel" text @click="showAddDialog = false" />
        <Button label="Add" icon="pi pi-check" @click="addMilestone" :disabled="!newMilestone.title" />
      </template>
    </Dialog>
  </ExtensionLayout>
</template>

<script>
const { ref, onMounted } = window.Vue;
const { Button, Dialog, InputText, Tag, Textarea, ProgressSpinner } = window.PrimeVue;
const ExtensionLayout = window.PrimeVue.ExtensionLayout;

export default {
  components: { Button, Dialog, InputText, Tag, Textarea, ProgressSpinner, ExtensionLayout },
  setup() {
    const api = window.releaseManager;
    const loading = ref(true);
    const showAddDialog = ref(false);
    const milestones = ref([]);
    const newMilestone = ref({ title: '', description: '', targetDate: '' });

    const PREF_KEY = 'ext-roadmap-milestones';

    async function loadData() {
      loading.value = true;
      try {
        const raw = await api.getPreference(PREF_KEY);
        milestones.value = raw ? JSON.parse(raw) : [];
        milestones.value.forEach(m => { m._newFeature = ''; });
      } catch (e) {
        console.error('[roadmap]', e);
      }
      loading.value = false;
    }

    async function save() {
      const data = milestones.value.map(({ _newFeature, ...rest }) => rest);
      await api.setPreference(PREF_KEY, JSON.stringify(data));
    }

    async function addMilestone() {
      milestones.value.push({
        id: Date.now().toString(),
        title: newMilestone.value.title,
        description: newMilestone.value.description,
        targetDate: newMilestone.value.targetDate,
        completed: false,
        features: [],
        _newFeature: '',
      });
      newMilestone.value = { title: '', description: '', targetDate: '' };
      showAddDialog.value = false;
      await save();
    }

    async function removeMilestone(m) {
      milestones.value = milestones.value.filter(x => x.id !== m.id);
      await save();
    }

    async function completeMilestone(m) {
      m.completed = true;
      await save();
    }

    async function addFeature(m) {
      if (!m._newFeature) return;
      if (!m.features) m.features = [];
      m.features.push({ text: m._newFeature, done: false });
      m._newFeature = '';
      await save();
    }

    async function toggleFeature(m, idx) {
      m.features[idx].done = !m.features[idx].done;
      await save();
    }

    onMounted(loadData);

    return { loading, showAddDialog, milestones, newMilestone, addMilestone, removeMilestone, completeMilestone, addFeature, toggleFeature };
  },
};
</script>
