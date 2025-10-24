// Listen to text selection changes
let lastSelection = '';

document.addEventListener('selectionchange', () => {
  const selection = window.getSelection().toString().trim();
  
  // Only consider processing when the selected text is long enough
  if (selection !== lastSelection && selection.length > 10) {
    lastSelection = selection;
    chrome.storage.local.set({ 
      hasValidSelection: true,
      selectedText: selection 
    });
  }
});