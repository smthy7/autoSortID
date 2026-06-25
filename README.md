# autoSortID - Sticker Packer

A professional Adobe InDesign plugin for automated, efficient sticker packing with collision detection and random jitter.

## Features

- **Storage System**: Capture items from the clipboard (Illustrator, Photoshop, or InDesign) and store them in a temporary vault.
- **Advanced Packing**: Uses a geometric collision algorithm to pack irregular shapes tightly while respecting a user-defined gap.
- **Randomization**: Apply random rotation and position jitter for a natural "sticker book" look.
- **Perfect Alignment**: Respects page margins or uses the full page area.
- **Framework Ready**: Built with a modular UXP architecture, making it easy to add more tools to the `autoSortID` menu.

## Installation

1. Open the **UXP Developer Tool**.
2. Click **Add Plugin**.
3. Select the `manifest.json` file in this directory.
4. Click **Load** to start the plugin in InDesign.

## How to Use

1. **Open the Panel**: Go to `Plugins > autoSortID > Open Sticker Packer Panel`.
2. **Add Stickers**:
   - Copy an object from Illustrator or InDesign (`Ctrl+C`).
   - Click **Add to Storage** in the InDesign `Plugins` menu or use a custom keybinding.
   - The item will be stored and removed from the page temporarily.
3. **Configure Settings**:
   - **Gap**: Set the minimum distance between stickers in mm.
   - **Rotation**: Set the range for random rotation (e.g., -10 to 10 degrees).
   - **Use Page Margins**: Toggle whether to keep stickers within the margins.
4. **Arrange**:
   - Click **Arrange Stickers** to pack all stored items onto the current page.
   - Any items that don't fit will remain in storage.
5. **Rest Import**:
   - Move to a new page and click **Rest Import** to place the remaining items.

## Architecture

This plugin is built as a framework:
- `src/core/storageService.js`: Manages the temporary storage of IDMS snippets.
- `src/core/geometryUtil.js`: Handles geometric calculations and collision detection.
- `src/core/packer.js`: The packing algorithm logic.
- `src/core/arrangementService.js`: Orchestrates the InDesign DOM operations.
- `src/main.js`: UI glue and entry points.

## Keybindings

You can assign a shortcut (like `Ctrl+Shift+V`) to the **Add to Storage** command in InDesign:
- Go to `Edit > Keyboard Shortcuts`.
- Choose `Product Area: Plug-ins`.
- Find `Add to Storage` and assign your key.
