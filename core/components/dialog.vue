<script setup lang="ts">
import {
  TransitionRoot,
  TransitionChild,
  Dialog,
  DialogPanel,
  DialogTitle,
} from "@headlessui/vue";

withDefaults(
  defineProps<{
    isOpen: boolean;
  }>(),
  {}
);

const emit = defineEmits<{
  (e: "confirm", code: string): void;
  (e: "cancel"): void;
}>();

const mermaidCode = ref<string>("");

const clearMermaidCode = () => {
  mermaidCode.value = "";
};
</script>

<template>
  <div>
    <TransitionRoot appear :show="isOpen" as="template">
      <Dialog as="div" @close="emit('cancel')" class="relative z-50">
        <TransitionChild
          as="template"
          enter="duration-300 ease-out"
          enter-from="opacity-0"
          enter-to="opacity-100"
          leave="duration-200 ease-in"
          leave-from="opacity-100"
          leave-to="opacity-0"
        >
          <div class="fixed inset-0 bg-black/50" />
        </TransitionChild>
        <div class="fixed inset-0 overflow-y-auto">
          <div
            class="flex min-h-full items-center justify-center p-4 text-center"
          >
            <TransitionChild
              as="template"
              enter="duration-300 ease-out"
              enter-from="opacity-0 scale-95"
              enter-to="opacity-100 scale-100"
              leave="duration-200 ease-in"
              leave-from="opacity-100 scale-100"
              leave-to="opacity-0 scale-95"
              @after-leave="clearMermaidCode"
            >
              <DialogPanel
                class="w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all"
              >
                <DialogTitle
                  as="h3"
                  class="hl-20px-600 leading-6 text-gray-900 mb-4"
                >
                  Mermaid Diagram
                </DialogTitle>
                <div class="mb-6">
                  <label
                    for="mermaid-input"
                    class="block hl-14px-400 text-gray-700 mb-2"
                  >
                    Mermaid Code
                  </label>
                  <textarea
                    id="mermaid-input"
                    v-model="mermaidCode"
                    rows="12"
                    class="w-full px-3 py-2 border-divider-divider1 border rounded-lg shadow-sm hl-14px-400 outline-none"
                    placeholder="Hello Test Test"
                  />
                </div>
                <div class="flex justify-end gap-3 hl-16px-400">
                  <UiButton
                    type="button"
                    variant="primary-outline"
                    size="regular"
                    @click="emit('cancel')"
                    >ยกเลิก</UiButton
                  >
                  <UiButton
                    type="button"
                    variant="primary"
                    size="regular"
                    :disabled="!mermaidCode.trim()"
                    @click="emit('confirm', mermaidCode)"
                    >ยืนยัน</UiButton
                  >
                </div>
              </DialogPanel>
            </TransitionChild>
          </div>
        </div>
      </Dialog>
    </TransitionRoot>
  </div>
</template>
