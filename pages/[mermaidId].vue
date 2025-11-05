<script setup lang="ts">
import { mockMermaidDiagrams } from "@/core/utils/mermaid-data";

const route = useRoute();
const { mermaidId } = route.params as { mermaidId: string };

const diagramData = mockMermaidDiagrams.find((item) => item.id === mermaidId);

// Inject ref จาก layout
const mermaidRef = inject("mermaidRef");
</script>

<template>
  <div class="flex relative flex-col items-center justify-center">
    <ClientOnly>
      <template v-if="!diagramData" class="hl-24px-600 text-red-500">
        Diagram not found
      </template>

      <template v-else class="flex items-center justify-center flex-col">
        <h1 class="hl-24px-600 text-gray-300 mb-10">
          {{ diagramData.title }}
        </h1>

        <UiMermaid ref="mermaidRef" :chart="diagramData.chart" size="full" />
      </template>
    </ClientOnly>
  </div>
</template>
