<script setup lang="ts">
import { useMermaidStore } from "~/core/store/mermaid-store";
const mermaid = useMermaidStore();

// Inject ref จาก layout
const mermaidRef = inject("mermaidRef") as any;

// ฟังก์ชันสำหรับควบคุม zoom/pan
const handleFitToScreen = () => {
  if (mermaidRef?.value) {
    mermaidRef.value.fitToScreen();
  }
};

const handleZoomOut = () => {
  if (mermaidRef?.value) {
    mermaidRef.value.zoomOut();
  }
};

const handleZoomIn = () => {
  if (mermaidRef?.value) {
    mermaidRef.value.zoomIn();
  }
};
</script>

<template>
  <div class="relative">
    <div
      class="absolute gap-2 top-4 right-4 flex items-center justify-center w-full max-w-[200px] p-1 rounded-2xl bg-gray-300 shadow"
    >
      <div
        @click="handleFitToScreen"
        class="w-10 h-10 hover:bg-white rounded-2xl flex items-center justify-center"
      >
        <Icon name="ph:arrows-in" size="24" class="cursor-pointer" />
      </div>
      <div
        @click="handleZoomOut"
        class="w-10 h-10 hover:bg-white rounded-2xl flex items-center justify-center"
      >
        <Icon
          name="ph:magnifying-glass-minus"
          size="24"
          class="cursor-pointer"
        />
      </div>
      <div
        @click="handleZoomIn"
        class="w-10 h-10 hover:bg-white rounded-2xl flex items-center justify-center"
      >
        <Icon
          name="ph:magnifying-glass-plus"
          size="24"
          class="cursor-pointer"
        />
      </div>
    </div>
    <template v-if="mermaid.confirmCode">
      <UiMermaid ref="mermaidRef" :chart="mermaid.confirmCode" size="full" />
    </template>
    <template v-else>
      <div
        class="text-center text-gray-500 flex-col flex items-center justify-center h-[calc(100vh-80px)]"
      >
        <h1 class="hl-24px-600 mb-4">No Diagram</h1>
        <p class="hl-16px-400">
          Please import a Mermaid diagram to visualize it here.
        </p>
      </div>
    </template>
  </div>
</template>
