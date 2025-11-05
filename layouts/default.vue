<script setup lang="ts">
import { useMermaidStore } from "~/core/store/mermaid-store";
import LogoSvg from "@/assets/icon/logo.svg";

const mermaid = useMermaidStore();
const isOpen = ref(false);
const showDiagram = ref(false);
const colorMode = useColorMode();
const showExportMenu = ref(false);

const mermaidRef = ref();

provide("mermaidRef", mermaidRef);

const openModal = () => {
  isOpen.value = true;
};

const closeModal = () => {
  isOpen.value = false;
};

const handleConfirm = (code: string) => {
  if (code.trim()) {
    mermaid.setMermaidCode(code);
    showDiagram.value = true;
    closeModal();
  }
};

const handleCancel = () => {
  mermaid.clearMermaid();
  closeModal();
};

const exportFile = () => {
  showExportMenu.value = !showExportMenu.value;
};

const exportAs = async (format: "svg" | "png" | "pdf") => {
  if (mermaidRef.value) {
    try {
      switch (format) {
        case "svg":
          await mermaidRef.value.exportAsSVG();
          break;
        case "png":
          await mermaidRef.value.exportAsPNG();
          break;
        case "pdf":
          await mermaidRef.value.exportAsPDF();
          break;
      }
      showExportMenu.value = false;
    } catch (error) {
      console.error("Export failed:", error);
      alert(`Export failed: ${error}`);
    }
  }
};

const closeExportMenu = () => {
  showExportMenu.value = false;
};
</script>

<template>
  <div class="h-screen">
    <nav
      :class="[
        cn('flex h-20 items-center justify-between shadow px-6 py-4 ', {
          'border-divider-divider1': colorMode.preference === 'light',
          'border-gray-900 bg-gray-900': colorMode.preference === 'dark',
        }),
      ]"
    >
      <NuxtLink to="/" class="flex items-center gap-6">
        <img
          :src="LogoSvg"
          alt="Logo"
          :class="[
            cn('transition-all duration-300', {
              'filter-none': colorMode.preference === 'light',
              invert: colorMode.preference === 'dark',
            }),
          ]"
        />
      </NuxtLink>
      <div class="flex items-center gap-6">
        <UiButton variant="primary" size="regular" @click="openModal">
          <Icon name="ph:plus" size="24" />
          Import Mermaid
        </UiButton>

        <div class="relative">
          <UiButton @click="exportFile" :disabled="!showDiagram">
            <Icon name="ph:download" size="24" />
            Export
          </UiButton>

          <div
            v-if="showExportMenu && showDiagram"
            class="absolute top-full right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50"
          >
            <div class="py-2">
              <button
                @click="exportAs('svg')"
                class="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
              >
                <Icon name="ph:file-svg" size="16" />
                Export as SVG
              </button>
              <button
                @click="exportAs('png')"
                class="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
              >
                <Icon name="ph:file-image" size="16" />
                Export as PNG
              </button>
              <button
                @click="exportAs('pdf')"
                class="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
              >
                <Icon name="ph:file-pdf" size="16" />
                Export as PDF
              </button>
            </div>
          </div>
        </div>

        <UiButton
          variant="secondary"
          size="regular"
          @click="
            colorMode.preference =
              colorMode.preference === 'light' ? 'dark' : 'light'
          "
        >
          <Icon
            :name="colorMode.preference === 'light' ? 'ph:moon' : 'ph:sun'"
            size="24"
          />
        </UiButton>
      </div>
    </nav>
    <main class="relative overflow-y-auto" @click="closeExportMenu">
      <slot />
    </main>
    <UiDialog
      :is-open="isOpen"
      @confirm="handleConfirm"
      @cancel="handleCancel"
      @close="closeModal"
    />
  </div>
</template>

<style>
.dark-mode body {
  background-color: #020817;
  color: #ebf4f1;
}
</style>
