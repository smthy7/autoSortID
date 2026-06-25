const storageService = require("./core/storageService");
const { runArrangement } = require("./core/arrangementService");
const { entrypoints } = require("uxp");

// Initialize storage
storageService.init();

// UI Elements
const btnArrange = document.getElementById("btnArrange");
const btnRestImport = document.getElementById("btnRestImport");
const btnClear = document.getElementById("btnClear");
const storageSummary = document.getElementById("storageSummary");
const thumbnailList = document.getElementById("thumbnailList");
const emptyMessage = document.getElementById("emptyMessage");

// Update UI
function updateUI() {
    const items = storageService.getItems();
    storageSummary.textContent = `Items in Storage: ${items.length}`;

    if (items.length > 0) {
        emptyMessage.style.display = "none";
        thumbnailList.innerHTML = items.map(item => `
            <div class="thumbnail-item" title="${item.id}">
                <img src="file://${item.thumbPath}" alt="Sticker">
            </div>
        `).join("");
    } else {
        emptyMessage.style.display = "block";
        thumbnailList.innerHTML = '<p id="emptyMessage">No items in storage.</p>';
    }
}

// Actions
async function handleAdd() {
    const result = await storageService.addToStorage();
    if (result.error) {
        console.error(result.error);
    }
    updateUI();
}

btnClear.addEventListener("click", () => {
    storageService.clear();
    updateUI();
});

btnArrange.addEventListener("click", async () => {
    const settings = {
        gap: parseFloat(document.getElementById("gap").value),
        rotation: {
            min: parseFloat(document.getElementById("rotMin").value),
            max: parseFloat(document.getElementById("rotMax").value)
        },
        useMargins: document.getElementById("useMargins").checked
    };

    const result = await runArrangement(settings);
    if (result.success) {
        console.log(`Placed ${result.placed} items. ${result.remaining} remaining.`);
    }
    updateUI();
});

btnRestImport.addEventListener("click", async () => {
    // Rest import is essentially the same as Arrange for remaining items
    btnArrange.click();
});

// Setup Entrypoints
entrypoints.setup({
    commands: {
        addToStorage: () => handleAdd(),
        showPanel: () => {
            const panel = entrypoints.getPanel("stickerPackerPanel");
            panel.show();
        }
    },
    panels: {
        stickerPackerPanel: {
            show(event) {
                updateUI();
            }
        }
    }
});
