import { mapActions, mapState, mapStores } from 'pinia'
import { useHeynoteStore } from "../stores/heynote-store"
import { useSettingsStore } from "../stores/settings-store"

export const dialogsMixin = {
    data() {
        return {
            showSettings: false,
        }
    },

    computed: {
        ...mapStores(useHeynoteStore, useSettingsStore),
        ...mapState(useHeynoteStore, [
            "showLanguageSelector",
            "showBufferSelector",
            "showCreateBuffer",
            "showEditBuffer",
            "showMoveToBufferSelector",
            "showCommandPalette",
            "showDrawImageModal",
            "showLeftPanel",
            "isFullscreen",
            "currentBufferPath",
            "currentBufferName",
        ]),
        ...mapState(useSettingsStore, [
            "settings",
        ]),

        dialogVisible() {
            return this.showLanguageSelector || this.showBufferSelector || this.showCreateBuffer || this.showEditBuffer || this.showMoveToBufferSelector || this.showCommandPalette || this.showDrawImageModal || this.showSettings
        },

        editorInert() {
            return this.dialogVisible
        },

        showTabBar() {
            if (this.isFullscreen) {
                return this.settings.showTabs && this.settings.showTabsInFullscreen
            } else {
                return true
            }
        },
    },

    watch: {
        showLanguageSelector(value) { this.dialogWatcher(value) },
        showBufferSelector(value) { this.dialogWatcher(value) },
        showCreateBuffer(value) { this.dialogWatcher(value) },
        showEditBuffer(value) { this.dialogWatcher(value) },
        showMoveToBufferSelector(value) { this.dialogWatcher(value) },
        showCommandPalette(value) { this.dialogWatcher(value) },
        showDrawImageModal(value) { this.dialogWatcher(value) },

        currentBufferPath() {
            this.focusEditor()
        },

        currentBufferName() {
            window.heynote.setWindowTitle(this.currentBufferName)
        },
    },

    methods: {
        ...mapActions(useHeynoteStore, [
            "openLanguageSelector",
            "openBufferSelector",
            "closeDialog",
            "focusEditor",
        ]),

        dialogWatcher(value) {
            if (!value) {
                this.focusEditor()
            }
        },

        focusEditor() {
            this.$nextTick(() => {
                this.$refs.editor?.focus()
            })
        },

        openSettings() {
            this.showSettings = true
        },

        closeSettings() {
            this.showSettings = false
            this.focusEditor()
        },

        formatCurrentBlock() {
            this.$refs.editor.formatCurrentBlock()
        },

        toggleSpellcheck() {
            this.heynoteStore.executeCommand("toggleSpellcheck")
        },

        toggleAlwaysOnTop() {
            this.heynoteStore.executeCommand("toggleAlwaysOnTop")
        },

        toggleLeftPanel() {
            this.heynoteStore.executeCommand("toggleLeftPanel")
            this.focusEditor()
        },

        onSelectLanguage(language) {
            this.$refs.editor?.setLanguage(language)
        },
    },
}
