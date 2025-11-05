
export const useMermaidStore = defineStore('mermaid', () => {
    const confirmCode = ref<string>("");
    const showDiagram = ref<boolean>(false);

    const setMermaidCode = (code: string) => {
        confirmCode.value = code;
        showDiagram.value = !!code.trim();
    };

    const clearMermaid = () => {
        confirmCode.value = '';
        showDiagram.value = false;
    };

    return {
        confirmCode: readonly(confirmCode),
        showDiagram: readonly(showDiagram),
        setMermaidCode,
        clearMermaid
    };
});
