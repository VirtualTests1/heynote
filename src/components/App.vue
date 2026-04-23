<script>
    import { mapWritableState, mapStores } from 'pinia'
    import { useSettingsStore } from "../stores/settings-store"

    import { mainProcessEventsMixin } from '../mixins/mainProcessEvents'
    import { dialogsMixin } from '../mixins/dialogs'

    import StatusBar from './StatusBar.vue'
    import Editor from './Editor.vue'
    import TabBar from './tabs/TabBar.vue'
    import LeftPanel from './LeftPanel.vue'
    import DialogOverlay from './DialogOverlay.vue'

    export default {
        mixins: [mainProcessEventsMixin, dialogsMixin],

        components: {
            Editor,
            StatusBar,
            TabBar,
            LeftPanel,
            DialogOverlay,
        },

        data() {
            return {
                development: window.location.href.indexOf("dev=1") !== -1,
            }
        },

        mounted() {
            this.settingsStore.setUp()
            this.setUpMainProcessEvents()
        },

        beforeUnmount() {
            this.settingsStore.tearDown()
        },

        computed: {
            ...mapStores(useSettingsStore),
        },
    }
</script>

<template>
    <div 
        class="container" 
        :class="{'tab-bar-visible':showTabBar, 'left-panel-visible': showLeftPanel}"
    >   
        <div class="main-container">
            <LeftPanel v-if="showLeftPanel" />
            <div class="editor-container">
                <TabBar v-if="showTabBar" />
                <Editor 
                    v-if="currentBufferPath"
                    :theme="settingsStore.theme"
                    :development="development"
                    :debugSyntaxTree="false"
                    :inert="editorInert"
                    class="editor"
                    ref="editor"
                />
            </div>
        </div>
        <StatusBar 
            :autoUpdate="settings.autoUpdate"
            :allowBetaVersions="settings.allowBetaVersions"
            @openBufferSelector="openBufferSelector"
            @openLanguageSelector="openLanguageSelector"
            @formatCurrentBlock="formatCurrentBlock"
            @openSettings="showSettings = true"
            @toggleSpellcheck="toggleSpellcheck"
            @toggleAlwaysOnTop="toggleAlwaysOnTop"
            @toggleLeftPanel="toggleLeftPanel"
            @click="() => {$refs.editor.focus()}"
            class="status" 
        />
        <DialogOverlay 
            :showSettings="showSettings"
            @closeSettings="closeSettings"
            @selectLanguage="onSelectLanguage"
        />
    </div>
</template>

<style scoped lang="sass">
    .container
        width: 100%
        height: 100%
        position: relative
        .main-container
            height: calc(100% - var(--status-bar-height))
            display: flex
            flex-direction: row
            .editor-container
                height: 100%
                width: calc(100% - var(--left-panel-width))
                flex-grow: 1
                .editor
                    height: 100%
        .status
            position: absolute
            bottom: 0
            left: 0

        &.left-panel-visible
            .main-container .editor-container .editor
                border-left: 1px solid var(--tab-bar-border-bottom-color)
        &.tab-bar-visible
            .main-container .editor-container .editor
                height: calc(100% - var(--tab-bar-height))
</style>
