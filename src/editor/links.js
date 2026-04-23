import { Decoration, EditorView, ViewPlugin, ViewUpdate } from "@codemirror/view"
import { MatchDecorator, WidgetType } from "@codemirror/view"


function getModChar() {
    if (window.heynote && window.heynote.platform) {
        return window.heynote.platform.isMac ? "⌘" : "Ctrl"
    }
    return "Ctrl"
}

function getEventKeyModAttribute() {
    if (window.heynote && window.heynote.platform) {
        return window.heynote.platform.isMac ? "metaKey" : "ctrlKey"
    }
    return "ctrlKey"
}

const linkMatcher = new MatchDecorator({
    regexp: /https?:\/\/[^\s\)]+/gi,
    decoration: match => {
        return Decoration.mark({
            class: "heynote-link",
            attributes: {title: `${getModChar()} + Click to open link`},
        })
    },
})

export const links = ViewPlugin.fromClass(class {
    links

    constructor(view) {
        this.links = linkMatcher.createDeco(view)
    }
    update(update) {
        this.links = linkMatcher.updateDeco(update, this.links)
    }
}, {
    decorations: instance => instance.links,
    eventHandlers: {
        click: (e, view) => {
            let target = e.target
            if (target.closest(".heynote-link")?.classList.contains("heynote-link") && e[getEventKeyModAttribute()]) {
                let linkEl = document.createElement("a")
                linkEl.href = target.textContent
                linkEl.target = "_blank"
                linkEl.click()
                linkEl.remove()
            }
        }
    },
})
