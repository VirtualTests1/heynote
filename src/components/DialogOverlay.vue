<script>
    import { toRaw } from 'vue'
    import { mapState, mapActions, mapStores } from 'pinia'
    import { useHeynoteStore } from "../stores/heynote-store"
    import { useEditorCacheStore } from '../stores/editor-cache'
    import { useSettingsStore } from "../stores/settings-store"
    import { setImageFile } from "@/src/editor/image/image-parsing.js"

    import LanguageSelector from './LanguageSelector.vue'
    import BufferSelector from './BufferSelector.vue'
    import NewBuffer from './NewBuffer.vue'
    import EditBuffer from './EditBuffer.vue'
    import Settings from './settings/Settings.vue'
    import DrawImageModal from './draw/DrawImageModal.vue'
    import ErrorMessages from './ErrorMessages.vue'

    export default {
        components: {
            LanguageSelector,
            BufferSelector,
            NewBuffer,
            EditBuffer,
            Settings,
            DrawImageModal,
            ErrorMessages,
        },

        props: {
            showSettings: {
                type: Boolean,
                default: false,
            },
        },

        emits: ['closeSettings', 'selectLanguage', 'moveBlockToBuffer'],

        computed: {
            ...mapStores(useSettingsStore, useEditorCacheStore, useHeynoteStore),
            ...mapState(useHeynoteStore, [
                "showLanguageSelector",
                "showBufferSelector",
                "showCreateBuffer",
                "showEditBuffer",
                "showMoveToBufferSelector",
                "showCommandPalette",
                "showDrawImageModal",
                "drawImageUrl",
                "drawImageId",
            ]),
            ...mapState(useSettingsStore, [
                "settings",
            ]),
        },

        methods: {
            ...mapActions(useHeynoteStore, [
                "openMoveToBufferSelector",
                "openLanguageSelector",
                "openBufferSelector",
                "openCreateBuffer",
                "closeDialog",
                "closeBufferSelector",
                "openBuffer",
                "closeMoveToBufferSelector",
                "closeDrawImageModal",
                "deleteBuffer",
                "deleteDirectory",
                "focusEditor",
            ]),

            onSelectLanguage(language) {
                this.closeDialog()
                this.$emit('selectLanguage', language)
            },

            onMoveCurrentBlockToOtherEditor(path) {
                this.editorCacheStore.moveCurrentBlockToOtherEditor(path)
                this.closeMoveToBufferSelector()
            },

            async onSaveDrawImage(imageId, imageDataUrl) {
                try {
                    const editor = toRaw(this.heynoteStore.currentEditor)
                    if (!editor?.view) {
                        console.error("No active editor available to update image")
                        return
                    }
                    const response = await fetch(imageDataUrl)
                    const blob = await response.blob()
                    const filename = await window.heynote.buffer.saveImage({
                        data: new Uint8Array(await blob.arrayBuffer()),
                        mime: blob.type,
                    })
                    if (!filename) {
                        console.error("Failed to save image data")
                        return
                    }
                    const imageUrl = "heynote-file://image/" + encodeURIComponent(filename)
                    setImageFile(editor.view, imageId, imageUrl)
                } catch (error) {
                    console.error("Failed to save drawn image", error)
                } finally {
                    this.closeDrawImageModal()
                }
            },
        },
    }
</script>

<template>
    <div class="overlay">
        <div 
            v-if="showLanguageSelector || showBufferSelector || showCommandPalette || showMoveToBufferSelector"
            class="popup"
        >
            <LanguageSelector 
                v-if="showLanguageSelector" 
                @selectLanguage="onSelectLanguage"
                @close="closeDialog"
            />
            <BufferSelector 
                v-if="showBufferSelector || showCommandPalette" 
                :initialFilter="showCommandPalette ? '>' : ''"
                :commandsEnabled="true"
                @openBuffer="openBuffer"
                @openCreateBuffer="(nameSuggestion) => openCreateBuffer('new', nameSuggestion)"
                @close="closeBufferSelector"
            />
            <BufferSelector 
                v-if="showMoveToBufferSelector" 
                headline="Move block to..."
                :commandsEnabled="false"
                @openBuffer="onMoveCurrentBlockToOtherEditor"
                @openCreateBuffer="(nameSuggestion) => openCreateBuffer('currentBlock', nameSuggestion)"
                @close="closeMoveToBufferSelector"
            />
        </div>
        <NewBuffer 
            v-if="showCreateBuffer"
            @close="closeDialog"
        />
        <EditBuffer 
            v-if="showEditBuffer"
            @close="closeDialog"
        />
        <Settings 
            v-if="showSettings"
            :initialSettings="settingsStore.settings"
            :themeSetting="settingsStore.themeSetting"
            @closeSettings="$emit('closeSettings')"
        />
        <DrawImageModal
            v-if="showDrawImageModal"
            :imageUrl="drawImageUrl"
            :imageId="drawImageId"
            @close="closeDrawImageModal"
            @save="onSaveDrawImage"
        />
        <ErrorMessages />
    </div>
</template>

<style scoped lang="sass">
    .overlay
        .popup
            position: absolute
            top: var(--tab-bar-height)
            left: 0
            right: 0
            bottom: 0
</style>
