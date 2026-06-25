const { app } = require("indesign");
const fs = require("uxp").storage.localFileSystem;

class StorageService {
    constructor() {
        this.items = [];
        this.tempFolder = null;
    }

    async init() {
        const dataFolder = await fs.getTemporaryFolder();
        this.tempFolder = await dataFolder.createFolder("sticker_packer_storage");
    }

    async addToStorage() {
        if (!this.tempFolder) await this.init();

        const doc = app.activeDocument;
        if (!doc) return { error: "No active document" };

        // Perform paste
        app.doScript(() => {
            app.menuActions.itemByID(118817).invoke(); // Paste
        }, "javascript");

        const selection = app.selection;
        if (selection.length === 0) return { error: "Nothing pasted" };

        const pastedItem = selection[0];
        const itemId = `sticker_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
        const fileName = `${itemId}.idms`;

        const tempFile = await this.tempFolder.createFile(fileName);

        // Export to IDMS (Snippet)
        // Note: UXP InDesign export requires specific handling
        try {
            await pastedItem.exportFile(1952403564, tempFile); // 1952403564 is snippet format

            // Export Thumbnail
            const thumbFile = await this.tempFolder.createFile(`${itemId}.png`);
            await pastedItem.exportFile(1885696624, thumbFile); // 1885696624 is PNG

            this.items.push({
                id: itemId,
                path: tempFile, // Store the file object itself
                thumbPath: thumbFile.nativePath,
                originalName: pastedItem.name || "Sticker",
                type: pastedItem.constructor.name
            });

            // Remove from document
            pastedItem.remove();

            return { success: true, count: this.items.length };
        } catch (e) {
            console.error("Export failed", e);
            pastedItem.remove();
            return { error: "Export failed: " + e.message };
        }
    }

    getItems() {
        return this.items;
    }

    clear() {
        this.items = [];
        // Optional: delete temp files
    }

    removeItem(id) {
        this.items = this.items.filter(item => item.id !== id);
    }
}

module.exports = new StorageService();
