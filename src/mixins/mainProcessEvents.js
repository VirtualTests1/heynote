import { mapActions, mapState, mapStores } from 'pinia'
import { useHeynoteStore } from "../stores/heynote-store"
import { OPEN_SETTINGS_EVENT, MOVE_BLOCK_EVENT, CHANGE_BUFFER_EVENT } from '@/src/common/constants'

export const mainProcessEventsMixin = {
    computed: {
        ...mapStores(useHeynoteStore),
        ...mapState(useHeynoteStore, [
            "currentBufferPath",
        ]),
    },

    methods: {
        ...mapActions(useHeynoteStore, [
            "openMoveToBufferSelector",
            "openBufferSelector",
            "openCreateBuffer",
            "deleteBuffer",
            "deleteDirectory",
            "focusEditor",
        ]),

        setUpMainProcessEvents() {
            window.heynote.mainProcess.on(OPEN_SETTINGS_EVENT, () => {
                this.openSettings()
            })

            window.heynote.mainProcess.on(MOVE_BLOCK_EVENT, (path) => {
                this.openMoveToBufferSelector()
            })

            window.heynote.mainProcess.on(CHANGE_BUFFER_EVENT, () => {
                this.openBufferSelector()
            })

            window.heynote.mainProcess.on('tab:close', (event, tabPath) => {
                this.heynoteStore.closeTab(tabPath)
            })

            window.heynote.mainProcess.on('tab:openNew', (event, directory) => {
                if (directory !== undefined) {
                    this.openCreateBuffer("new", "", directory)
                } else {
                    this.openBufferSelector()
                }
            })

            window.heynote.mainProcess.on('tab:createNew', () => {
                this.openCreateBuffer()
            })

            window.heynote.mainProcess.on('tab:editBuffer', (event, tabPath) => {
                this.heynoteStore.editBufferMetadata(tabPath)
            })

            window.heynote.mainProcess.on('tab:deleteBuffer', (event, tabPath) => {
                if (confirm(`Are you sure you want to delete the buffer "${this.heynoteStore.getBufferTitle(tabPath)}"?`)) {
                    this.deleteBuffer(tabPath)
                }
                this.focusEditor()
            })

            window.heynote.mainProcess.on('bufferTree:deleteDirectory', async (event, directoryPath) => {
                try {
                    await this.deleteDirectory(directoryPath)
                } catch (error) {
                    console.error("Failed to delete directory:", directoryPath, error)
                }
                this.focusEditor()
            })
        },
    },
}
