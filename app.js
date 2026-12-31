/* ==========================================================================
   PDF Studio — Online PDF Viewer & Editor (PDF.js + pdf-lib)
   ========================================================================== */

(() => {
  'use strict';

  const PDFJS_WORKER_URL =
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  const IS_MAC = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
  const MOD_KEY_LABEL = IS_MAC ? '⌘' : 'Ctrl+';

  const DEFAULT_PINNED_TOOLS = ['text', 'highlight', 'sign'];

  const TOOL_CATALOG = [
    // Markup
    { id: 'text', label: 'Text', group: 'Markup', icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>' },
    { id: 'comment', label: 'Comment', group: 'Markup', icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' },
    { id: 'highlight', label: 'Highlight', group: 'Markup', icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l-6 6v3h9l3-3"/><path d="M22 12l-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/></svg>' },
    { id: 'redact', label: 'Redact', group: 'Markup', icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" stroke="currentColor" stroke-width="1.5"><rect x="3" y="6" width="18" height="12" rx="2"/></svg>' },
    // Draw & Erase
    { id: 'draw', label: 'Draw', group: 'Draw & Erase', icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>' },
    { id: 'erase', label: 'Erase', group: 'Draw & Erase', icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 20H7L3 16c-.6-.6-.6-1.5 0-2.1l10-10c.6-.6 1.5-.6 2.1 0l6 6c.6.6.6 1.5 0 2.1L13 20"/><path d="M6 11l7 7"/></svg>' },
    // Insert & Shapes
    { id: 'sign', label: 'Sign', group: 'Insert & Shapes', icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17c3-6 5-10 7-10 1.5 0 1 6 3 6s3-4 4-4c1.5 0 1 3 4 2"/><line x1="3" y1="21" x2="21" y2="21"/></svg>' },
    { id: 'image', label: 'Image', group: 'Insert & Shapes', icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>' },
    { id: 'arrow', label: 'Arrow', group: 'Insert & Shapes', icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="19" x2="19" y2="5"/><polyline points="10 5 19 5 19 14"/></svg>' },
    { id: 'tick', label: 'Tick', group: 'Insert & Shapes', icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>' },
    { id: 'cross', label: 'Cross', group: 'Insert & Shapes', icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>' },
    { id: 'rect', label: 'Rectangle', group: 'Insert & Shapes', icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="1.5"/></svg>' },
    { id: 'square', label: 'Square', group: 'Insert & Shapes', icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="1.5"/></svg>' },
    { id: 'circle', label: 'Circle', group: 'Insert & Shapes', icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/></svg>' },
    { id: 'triangle', label: 'Triangle', group: 'Insert & Shapes', icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 3 22 20 2 20"/></svg>' },
    { id: 'line', label: 'Line', group: 'Insert & Shapes', icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="20" x2="20" y2="4"/></svg>' },
    // Pages
    { id: 'delete-page', label: 'Delete Page', group: 'Pages', icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>' },
    { id: 'cut-page', label: 'Cut Page', group: 'Pages', icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/></svg>' },
    { id: 'merge-pdfs', label: 'Merge PDFs', group: 'Pages', icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/></svg>' },
    // Additional Functions
    { id: 'add-password', label: 'Password', group: 'Additional Functions', icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>' },
    { id: 'watermark', label: 'Watermark', group: 'Additional Functions', icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>' },
    { id: 'snap-page', label: 'Snap Page', group: 'Additional Functions', icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>' },
    { id: 'capture-area', label: 'Capture Area', group: 'Additional Functions', icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/></svg>' },
    { id: 'zip-pdf', label: 'Zip PDF', group: 'Additional Functions', icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>' },
    { id: 'ocr', label: 'OCR', group: 'Additional Functions', icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>' },
    { id: 'translate', label: 'Translate', group: 'Additional Functions', icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8l6 6"/><path d="M4 14l6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="M22 22l-5-10-5 10"/><path d="M14 18h6"/></svg>' },
  ];

  const TOOL_CATEGORY_MAP = {
    text: 'catMarkupBtn',
    comment: 'catMarkupBtn',
    highlight: 'catMarkupBtn',
    redact: 'catMarkupBtn',
    draw: 'catDrawBtn',
    erase: 'catDrawBtn',
    sign: 'catInsertBtn',
    image: 'catInsertBtn',
    arrow: 'catInsertBtn',
    tick: 'catInsertBtn',
    cross: 'catInsertBtn',
    rect: 'catInsertBtn',
    square: 'catInsertBtn',
    circle: 'catInsertBtn',
    triangle: 'catInsertBtn',
    line: 'catInsertBtn',
  };

  // Application State
  const state = {
    pdfDoc: null,
    currentFileName: '',
    currentFileSize: null,
    currentObjectUrl: null,
    currentSourceUrl: null,
    currentPage: 1,
    totalPages: 0,
    pageOrder: [], // Active original 1-based PDF page numbers
    zoomMode: 'custom',
    scale: 1.5,
    rotation: 0,
    viewMode: 'continuous',
    renderedPages: new Set(),
    renderingTasks: new Map(),
    renderedThumbs: new Set(),
    pageObserver: null,
    thumbObserver: null,
    searchMatches: [], // Array of { displayPage, origPageNum, matchIdx }
    searchHighlights: {}, // { [origPageNum]: Array<{ x, y, w, h, matchIdx }> }
    searchIndex: -1,
    searchQuery: '',
    searchSeq: 0,
    pageTextItemsCache: new Map(), // origPageNum -> { fullLower, segments }
    pendingPasswordCallback: null,
    activeLoadingTask: null,

    // Editor & Annotation State
    editMode: false,
    activeTool: 'select',
    lastShapeTool: 'rect',
    style: {
      color: '#ef4444',
      fillColor: 'transparent',
      strokeWidth: 3,
      opacity: 1,
      fontFamily: 'Inter, sans-serif',
      fontSize: 16,
      bold: false,
      italic: false,
    },
    annotations: {}, // { [origPageNum]: Annotation[] }
    history: [{ annotations: {}, pageOrder: [], watermark: null, rotation: 0 }],
    historyIndex: 0,
    selected: null, // { pageNum, id }
    pendingImageDataUrl: null,
    pendingImageAspect: 1,
    pendingImageType: 'image', // 'image' | 'signature'
    savedSignatures: [],
    imageCache: new Map(), // dataUrl -> HTMLImageElement
    activeTextEditor: null,
    watermark: null, // { text, color, fontSize, opacity, angle, layout }
    pendingComment: null, // { origPageNum, x, y, existingAnn }
    lastCaptureDataUrl: null,
    mergeFiles: [], // [{ name, file }]
    lastOcrPages: [], // [{ page, text }]
    isDraggingThumb: false,
    draggedThumbIdx: -1,
    copiedAnnotation: null,
    contextInfo: null, // { origPageNum, nx, ny, selectedText, selectionRects }
    pinnedTools: [...DEFAULT_PINNED_TOOLS],
    openMenuId: null,
    // Interactive PDF AcroForm fields
    isFillablePdf: false,
    formFieldCount: 0,
    formFieldsByPage: {}, // { [origPageNum]: Array<{ id, fieldName, fieldType, normRect, multiLine, checkBox, radioButton, buttonValue, options, fontSize }> }
    formValues: {}, // { [fieldKey]: string | boolean }
    initialFormValues: {},
  };

  // DOM Elements
  const el = {
    toggleSidebarBtn: document.getElementById('toggleSidebarBtn'),
    docTitle: document.getElementById('docTitle'),
    prevPageBtn: document.getElementById('prevPageBtn'),
    nextPageBtn: document.getElementById('nextPageBtn'),
    pageInput: document.getElementById('pageInput'),
    pageCount: document.getElementById('pageCount'),
    zoomOutBtn: document.getElementById('zoomOutBtn'),
    zoomInBtn: document.getElementById('zoomInBtn'),
    zoomSelect: document.getElementById('zoomSelect'),
    rotateCcwBtn: document.getElementById('rotateCcwBtn'),
    rotateCwBtn: document.getElementById('rotateCwBtn'),
    viewModeBtn: document.getElementById('viewModeBtn'),
    editModeBtn: document.getElementById('editModeBtn'),
    searchToggleBtn: document.getElementById('searchToggleBtn'),
    openFileBtn: document.getElementById('openFileBtn'),
    heroOpenFileBtn: document.getElementById('heroOpenFileBtn'),
    fileInput: document.getElementById('fileInput'),
    imageInsertInput: document.getElementById('imageInsertInput'),
    openUrlBtn: document.getElementById('openUrlBtn'),
    heroOpenUrlBtn: document.getElementById('heroOpenUrlBtn'),
    downloadBtn: document.getElementById('downloadBtn'),
    printBtn: document.getElementById('printBtn'),
    fullscreenBtn: document.getElementById('fullscreenBtn'),
    themeBtn: document.getElementById('themeBtn'),
    themeIconSun: document.getElementById('themeIconSun'),
    themeIconMoon: document.getElementById('themeIconMoon'),

    // Editor toolbar
    editorToolbar: document.getElementById('editorToolbar'),
    undoBtn: document.getElementById('undoBtn'),
    redoBtn: document.getElementById('redoBtn'),
    pinnedToolsBar: document.getElementById('pinnedToolsBar'),
    catMarkupBtn: document.getElementById('catMarkupBtn'),
    catDrawBtn: document.getElementById('catDrawBtn'),
    catInsertBtn: document.getElementById('catInsertBtn'),
    catPagesBtn: document.getElementById('catPagesBtn'),
    colorPropGroup: document.getElementById('colorPropGroup'),
    colorPicker: document.getElementById('colorPicker'),
    fillPropGroup: document.getElementById('fillPropGroup'),
    fillNoneBtn: document.getElementById('fillNoneBtn'),
    fillColorPicker: document.getElementById('fillColorPicker'),
    sizePropGroup: document.getElementById('sizePropGroup'),
    sizeRange: document.getElementById('sizeRange'),
    sizeValue: document.getElementById('sizeValue'),
    fontPropGroup: document.getElementById('fontPropGroup'),
    fontFamilySelect: document.getElementById('fontFamilySelect'),
    fontSizeSelect: document.getElementById('fontSizeSelect'),
    fontBoldBtn: document.getElementById('fontBoldBtn'),
    fontItalicBtn: document.getElementById('fontItalicBtn'),
    opacityPropGroup: document.getElementById('opacityPropGroup'),
    opacityRange: document.getElementById('opacityRange'),
    opacityValue: document.getElementById('opacityValue'),
    selectionActions: document.getElementById('selectionActions'),
    duplicateSelBtn: document.getElementById('duplicateSelBtn'),
    deleteSelBtn: document.getElementById('deleteSelBtn'),
    customizeToolbarBtn: document.getElementById('customizeToolbarBtn'),
    additionalMenuBtn: document.getElementById('additionalMenuBtn'),

    // Floating dropdown menus & Customize Modal
    menuMarkup: document.getElementById('menuMarkup'),
    menuDraw: document.getElementById('menuDraw'),
    menuInsert: document.getElementById('menuInsert'),
    menuPages: document.getElementById('menuPages'),
    additionalDropdown: document.getElementById('additionalDropdown'),
    customizeToolbarModal: document.getElementById('customizeToolbarModal'),
    customizeChecklist: document.getElementById('customizeChecklist'),
    resetToolbarBtn: document.getElementById('resetToolbarBtn'),
    clearToolbarBtn: document.getElementById('clearToolbarBtn'),

    // Search
    searchBar: document.getElementById('searchBar'),
    searchInput: document.getElementById('searchInput'),
    searchStatus: document.getElementById('searchStatus'),
    searchPrevBtn: document.getElementById('searchPrevBtn'),
    searchNextBtn: document.getElementById('searchNextBtn'),
    searchCloseBtn: document.getElementById('searchCloseBtn'),

    // Progress & Layout
    progressBarWrap: document.getElementById('progressBarWrap'),
    progressBar: document.getElementById('progressBar'),
    sidebar: document.getElementById('sidebar'),
    sidebarBackdrop: document.getElementById('sidebarBackdrop'),
    closeSidebarBtn: document.getElementById('closeSidebarBtn'),
    tabThumbnails: document.getElementById('tabThumbnails'),
    tabInfo: document.getElementById('tabInfo'),
    thumbnailsPanel: document.getElementById('thumbnailsPanel'),
    infoPanel: document.getElementById('infoPanel'),
    docMetadata: document.getElementById('docMetadata'),
    viewerContainer: document.getElementById('viewerContainer'),
    emptyState: document.getElementById('emptyState'),
    pagesContainer: document.getElementById('pagesContainer'),
    dragOverlay: document.getElementById('dragOverlay'),

    // Modals
    urlModal: document.getElementById('urlModal'),
    urlForm: document.getElementById('urlForm'),
    pdfUrlInput: document.getElementById('pdfUrlInput'),
    passwordModal: document.getElementById('passwordModal'),
    passwordForm: document.getElementById('passwordForm'),
    passwordPromptMsg: document.getElementById('passwordPromptMsg'),
    pdfPasswordInput: document.getElementById('pdfPasswordInput'),
    passwordCancelBtn: document.getElementById('passwordCancelBtn'),

    // Signature Modal
    signModal: document.getElementById('signModal'),
    signTabDraw: document.getElementById('signTabDraw'),
    signTabType: document.getElementById('signTabType'),
    signTabUpload: document.getElementById('signTabUpload'),
    signPadCanvas: document.getElementById('signPadCanvas'),
    clearSignPadBtn: document.getElementById('clearSignPadBtn'),
    signTypeInput: document.getElementById('signTypeInput'),
    signTypePreview: document.getElementById('signTypePreview'),
    signUploadInput: document.getElementById('signUploadInput'),
    signUploadPreviewWrap: document.getElementById('signUploadPreviewWrap'),
    signUploadPreview: document.getElementById('signUploadPreview'),
    savedSignaturesWrap: document.getElementById('savedSignaturesWrap'),
    savedSignaturesList: document.getElementById('savedSignaturesList'),
    applySignBtn: document.getElementById('applySignBtn'),

    // Comment Modal
    commentModal: document.getElementById('commentModal'),
    commentModalTitle: document.getElementById('commentModalTitle'),
    commentForm: document.getElementById('commentForm'),
    commentAuthorInput: document.getElementById('commentAuthorInput'),
    commentTextInput: document.getElementById('commentTextInput'),
    deleteCommentBtn: document.getElementById('deleteCommentBtn'),

    // Add Password Modal
    addPasswordModal: document.getElementById('addPasswordModal'),
    addPasswordForm: document.getElementById('addPasswordForm'),
    newPdfPassword: document.getElementById('newPdfPassword'),
    confirmPdfPassword: document.getElementById('confirmPdfPassword'),

    // Watermark Modal
    watermarkModal: document.getElementById('watermarkModal'),
    watermarkForm: document.getElementById('watermarkForm'),
    wmTextInput: document.getElementById('wmTextInput'),
    wmColorInput: document.getElementById('wmColorInput'),
    wmSizeInput: document.getElementById('wmSizeInput'),
    wmOpacityInput: document.getElementById('wmOpacityInput'),
    wmAngleInput: document.getElementById('wmAngleInput'),
    wmLayoutSelect: document.getElementById('wmLayoutSelect'),
    removeWatermarkBtn: document.getElementById('removeWatermarkBtn'),

    // Capture Modal
    captureModal: document.getElementById('captureModal'),
    capturePreviewImg: document.getElementById('capturePreviewImg'),
    copyCaptureBtn: document.getElementById('copyCaptureBtn'),
    downloadCaptureBtn: document.getElementById('downloadCaptureBtn'),

    // Cut Page Modal
    cutPageModal: document.getElementById('cutPageModal'),
    cutPageForm: document.getElementById('cutPageForm'),
    cutModeSelect: document.getElementById('cutModeSelect'),
    cutSectionsInput: document.getElementById('cutSectionsInput'),
    cutScopeSelect: document.getElementById('cutScopeSelect'),

    // Merge Modal
    mergeModal: document.getElementById('mergeModal'),
    addMergeFilesBtn: document.getElementById('addMergeFilesBtn'),
    mergeFilesInput: document.getElementById('mergeFilesInput'),
    includeCurrentPdfChk: document.getElementById('includeCurrentPdfChk'),
    mergeFileList: document.getElementById('mergeFileList'),
    mergeOpenBtn: document.getElementById('mergeOpenBtn'),
    mergeDownloadBtn: document.getElementById('mergeDownloadBtn'),

    // OCR Modal
    ocrModal: document.getElementById('ocrModal'),
    ocrScopeSelect: document.getElementById('ocrScopeSelect'),
    ocrLangSelect: document.getElementById('ocrLangSelect'),
    ocrFormatSelect: document.getElementById('ocrFormatSelect'),
    runOcrBtn: document.getElementById('runOcrBtn'),
    ocrStatusText: document.getElementById('ocrStatusText'),
    ocrResultText: document.getElementById('ocrResultText'),
    copyOcrBtn: document.getElementById('copyOcrBtn'),
    downloadOcrBtn: document.getElementById('downloadOcrBtn'),

    // Translate Modal
    translateModal: document.getElementById('translateModal'),
    trScopeSelect: document.getElementById('trScopeSelect'),
    trSourceLang: document.getElementById('trSourceLang'),
    trTargetLang: document.getElementById('trTargetLang'),
    runTranslateBtn: document.getElementById('runTranslateBtn'),
    trStatusText: document.getElementById('trStatusText'),
    trResultText: document.getElementById('trResultText'),
    copyTranslateBtn: document.getElementById('copyTranslateBtn'),
    downloadTranslateTxtBtn: document.getElementById('downloadTranslateTxtBtn'),
    downloadTranslateDocBtn: document.getElementById('downloadTranslateDocBtn'),

    // Context Menu
    contextMenu: document.getElementById('contextMenu'),
    ctxCopyBtn: document.getElementById('ctxCopyBtn'),
    ctxCopyKey: document.getElementById('ctxCopyKey'),
    ctxPasteBtn: document.getElementById('ctxPasteBtn'),
    ctxPasteKey: document.getElementById('ctxPasteKey'),
    ctxHighlightBtn: document.getElementById('ctxHighlightBtn'),
    ctxSearchBtn: document.getElementById('ctxSearchBtn'),
    ctxDeleteBtn: document.getElementById('ctxDeleteBtn'),

    toast: document.getElementById('toast'),
  };

  /* ========================================================================
     Initialization
     ======================================================================== */
  function init() {
    if (typeof window.pdfjsLib === 'undefined') {
      showToast('Failed to load PDF.js library. Check your internet connection.', true);
      return;
    }

    window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_URL;

    restoreTheme();
    loadPinnedTools();
    renderPinnedTools();
    loadSavedSignatures();
    initSignaturePad();
    el.ctxCopyKey.textContent = `${MOD_KEY_LABEL}C`;
    el.ctxPasteKey.textContent = `${MOD_KEY_LABEL}V`;
    bindEvents();
    syncStyleUI();

    const params = new URLSearchParams(window.location.search);
    const urlParam = params.get('url');
    if (urlParam) {
      loadPdfFromUrl(urlParam);
    }
  }

  /* ========================================================================
     Toast, Progress & Theme
     ======================================================================== */
  let toastTimer = null;
  function showToast(message, isError = false) {
    el.toast.textContent = message;
    el.toast.classList.toggle('error', isError);
    el.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.classList.add('hidden');
    }, isError ? 4800 : 2800);
  }

  function setProgress(percent) {
    if (percent === null) {
      el.progressBarWrap.classList.add('hidden');
      el.progressBar.style.width = '0%';
      return;
    }
    el.progressBarWrap.classList.remove('hidden');
    el.progressBar.style.width = `${Math.max(5, Math.min(100, percent))}%`;
  }

  function setSidebarOpen(open) {
    el.sidebar.classList.toggle('collapsed', !open);
    el.toggleSidebarBtn.classList.toggle('active', open);
    const showBackdrop = open && window.innerWidth <= 1024;
    el.sidebarBackdrop.classList.toggle('hidden', !showBackdrop);
  }

  function restoreTheme() {
    let saved = 'dark';
    try {
      saved = localStorage.getItem('pdf-studio-theme') || 'dark';
    } catch {
      // Ignore storage restrictions (e.g. file:// or private browsing)
    }
    applyTheme(saved);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('pdf-studio-theme', theme);
    } catch {
      // Ignore storage restrictions
    }
    el.themeIconSun.classList.toggle('hidden', theme === 'light');
    el.themeIconMoon.classList.toggle('hidden', theme === 'dark');
  }

  function setControlsEnabled(enabled) {
    [
      el.toggleSidebarBtn,
      el.prevPageBtn,
      el.nextPageBtn,
      el.pageInput,
      el.zoomOutBtn,
      el.zoomInBtn,
      el.zoomSelect,
      el.rotateCcwBtn,
      el.rotateCwBtn,
      el.viewModeBtn,
      el.editModeBtn,
      el.searchToggleBtn,
      el.downloadBtn,
      el.printBtn,
    ].forEach((ctrl) => {
      ctrl.disabled = !enabled;
    });
  }

  /* ========================================================================
     PDF Loading
     ======================================================================== */
  function loadPdfFromFile(file) {
    if (!file) return;
    if (file.type && file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      showToast('Please select a valid PDF file.', true);
      return;
    }

    cleanupCurrentObjectUrl();
    state.currentObjectUrl = URL.createObjectURL(file);
    state.currentSourceUrl = null;
    state.currentFileName = file.name;
    state.currentFileSize = file.size;

    const reader = new FileReader();
    reader.onload = (e) => {
      openPdfSource({ data: new Uint8Array(e.target.result) });
    };
    reader.onerror = () => showToast('Could not read the selected file.', true);
    reader.readAsArrayBuffer(file);
  }

  function loadPdfFromUrl(url) {
    if (!url) return;
    cleanupCurrentObjectUrl();
    state.currentSourceUrl = url;
    state.currentFileSize = null;
    try {
      const parsed = new URL(url);
      const segments = parsed.pathname.split('/').filter(Boolean);
      state.currentFileName = decodeURIComponent(segments[segments.length - 1] || parsed.hostname);
    } catch {
      state.currentFileName = 'Remote Document.pdf';
    }
    openPdfSource({ url });
  }

  function cleanupCurrentObjectUrl() {
    if (state.currentObjectUrl) {
      URL.revokeObjectURL(state.currentObjectUrl);
      state.currentObjectUrl = null;
    }
  }

  async function openPdfSource(source) {
    setProgress(10);
    cancelAllRenderTasks();
    clearSearch();
    closeActiveTextEditor(false);

    try {
      const loadingTask = window.pdfjsLib.getDocument(source);
      state.activeLoadingTask = loadingTask;

      loadingTask.onProgress = ({ loaded, total }) => {
        if (total > 0) setProgress(Math.round((loaded / total) * 100));
      };

      loadingTask.onPassword = (updatePassword, reason) => {
        state.pendingPasswordCallback = updatePassword;
        el.passwordPromptMsg.textContent =
          reason === window.pdfjsLib.PasswordResponses.INCORRECT_PASSWORD
            ? 'Incorrect password. Please try again.'
            : 'Enter the password to open this document.';
        el.pdfPasswordInput.value = '';
        el.passwordModal.classList.remove('hidden');
        el.pdfPasswordInput.focus();
      };

      const pdfDoc = await loadingTask.promise;
      state.activeLoadingTask = null;

      if (state.pdfDoc) await state.pdfDoc.destroy();

      state.pdfDoc = pdfDoc;
      state.pageOrder = Array.from({ length: pdfDoc.numPages }, (_, i) => i + 1);
      state.totalPages = state.pageOrder.length;
      state.currentPage = 1;
      state.rotation = 0;
      const isCompactViewport = window.innerWidth <= 900;
      state.zoomMode = isCompactViewport ? 'page-width' : 'custom';
      state.scale = isCompactViewport ? 1 : 1.5;
      state.pageTextItemsCache.clear();
      state.annotations = {};
      state.watermark = null;
      state.isFillablePdf = false;
      state.formFieldCount = 0;
      state.formFieldsByPage = {};
      state.formValues = {};
      state.initialFormValues = {};
      state.history = [{ annotations: {}, pageOrder: [...state.pageOrder], watermark: null, rotation: 0 }];
      state.historyIndex = 0;
      state.selected = null;
      updateHistoryButtons();

      el.docTitle.textContent = state.currentFileName;
      document.title = `${state.currentFileName} — PDF Studio`;
      el.pageCount.textContent = String(state.totalPages);
      el.pageInput.max = String(state.totalPages);
      el.pageInput.value = '1';

      el.emptyState.classList.add('hidden');
      el.pagesContainer.classList.remove('hidden');
      setControlsEnabled(true);

      // Enable Edit PDF bar automatically; show sidebar by default on desktop, keep collapsed on mobile/tablet
      setEditMode(true);
      setSidebarOpen(window.innerWidth > 900);

      await computeInitialScale();
      syncZoomDropdown();
      await detectInteractiveFormFields();
      await buildPageSlots();
      buildThumbnailSlots();
      populateMetadata();

      el.viewerContainer.scrollTop = 0;
      updateNavButtons();
      setProgress(null);

      if (state.isFillablePdf) {
        showToast(`Fillable PDF detected (${state.formFieldCount} field${state.formFieldCount === 1 ? '' : 's'}) — click any highlighted box to type!`);
      }
    } catch (err) {
      setProgress(null);
      if (err && err.name === 'PasswordException') {
        showToast('Document requires a password to open.', true);
      } else {
        console.error('Error loading PDF:', err);
        showToast(
          `Unable to load PDF: ${err?.message || 'Check the file or CORS settings on the URL.'}`,
          true
        );
      }
    }
  }

  /* ========================================================================
     Scale & Page Rendering
     ======================================================================== */
  async function computeInitialScale() {
    if (!state.pdfDoc || state.pageOrder.length === 0) return;
    const firstPage = await state.pdfDoc.getPage(state.pageOrder[0]);
    const viewport = firstPage.getViewport({ scale: 1, rotation: state.rotation });
    const horizontalPad = window.innerWidth <= 680 ? 18 : 48;
    const containerWidth = Math.max(260, el.viewerContainer.clientWidth - horizontalPad);
    const containerHeight = Math.max(260, el.viewerContainer.clientHeight - 48);

    if (state.zoomMode === 'page-width') {
      state.scale = Math.min(2.5, containerWidth / viewport.width);
    } else if (state.zoomMode === 'page-fit') {
      state.scale = Math.min(containerWidth / viewport.width, containerHeight / viewport.height);
    }
  }

  function cancelAllRenderTasks() {
    state.renderingTasks.forEach((task) => {
      try {
        task.cancel();
      } catch {
        // ignore
      }
    });
    state.renderingTasks.clear();
    state.renderedPages.clear();
  }

  async function buildPageSlots() {
    cancelAllRenderTasks();
    closeActiveTextEditor(true);
    if (state.pageObserver) state.pageObserver.disconnect();

    el.pagesContainer.innerHTML = '';
    if (!state.pdfDoc || state.pageOrder.length === 0) return;

    const firstPage = await state.pdfDoc.getPage(state.pageOrder[0]);
    const defaultViewport = firstPage.getViewport({ scale: state.scale, rotation: state.rotation });

    const fragment = document.createDocumentFragment();
    const displayPagesToShow =
      state.viewMode === 'single'
        ? [state.currentPage]
        : Array.from({ length: state.totalPages }, (_, i) => i + 1);

    for (const displayNum of displayPagesToShow) {
      const origPageNum = state.pageOrder[displayNum - 1];
      const wrapper = document.createElement('div');
      wrapper.className = 'page-wrapper';
      wrapper.dataset.displayPage = String(displayNum);
      wrapper.dataset.origPage = String(origPageNum);
      wrapper.style.width = `${Math.floor(defaultViewport.width)}px`;
      wrapper.style.height = `${Math.floor(defaultViewport.height)}px`;

      const placeholder = document.createElement('div');
      placeholder.className = 'page-placeholder';
      placeholder.textContent = `Loading page ${displayNum}…`;

      const textLayerDiv = document.createElement('div');
      textLayerDiv.className = 'textLayer';

      const formLayerDiv = document.createElement('div');
      formLayerDiv.className = 'formLayer';

      const annoCanvas = document.createElement('canvas');
      annoCanvas.className = 'annotation-layer';
      annoCanvas.dataset.origPage = String(origPageNum);
      attachAnnotationEvents(annoCanvas, origPageNum, wrapper);

      const badge = document.createElement('span');
      badge.className = 'page-badge';
      badge.textContent = `Page ${displayNum} of ${state.totalPages}`;

      wrapper.appendChild(placeholder);
      wrapper.appendChild(textLayerDiv);
      wrapper.appendChild(formLayerDiv);
      wrapper.appendChild(annoCanvas);
      wrapper.appendChild(badge);
      fragment.appendChild(wrapper);
    }

    el.pagesContainer.appendChild(fragment);

    state.pageObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const origPageNum = Number(entry.target.dataset.origPage);
            renderPage(origPageNum, entry.target);
          }
        });
      },
      { root: el.viewerContainer, rootMargin: '400px 0px', threshold: 0.01 }
    );

    el.pagesContainer.querySelectorAll('.page-wrapper').forEach((wrapper) => {
      state.pageObserver.observe(wrapper);
    });

    if (state.searchMatches.length > 0 && state.searchIndex >= 0) {
      highlightSearchPage(state.searchMatches[state.searchIndex]);
    }
  }

  async function renderPage(pageNum, wrapper) {
    if (!state.pdfDoc || state.renderedPages.has(pageNum) || state.renderingTasks.has(pageNum)) {
      return;
    }

    try {
      const page = await state.pdfDoc.getPage(pageNum);
      const viewport = page.getViewport({ scale: state.scale, rotation: state.rotation });
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const cssW = Math.floor(viewport.width);
      const cssH = Math.floor(viewport.height);

      wrapper.style.width = `${cssW}px`;
      wrapper.style.height = `${cssH}px`;

      const canvas = document.createElement('canvas');
      canvas.className = 'pdf-canvas';
      canvas.width = Math.floor(cssW * dpr);
      canvas.height = Math.floor(cssH * dpr);
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;

      const ctx = canvas.getContext('2d', { alpha: false });
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const renderTask = page.render({ canvasContext: ctx, viewport });
      state.renderingTasks.set(pageNum, renderTask);
      await renderTask.promise;

      state.renderingTasks.delete(pageNum);
      state.renderedPages.add(pageNum);

      const existingCanvas = wrapper.querySelector('canvas.pdf-canvas');
      if (existingCanvas) existingCanvas.remove();
      const placeholder = wrapper.querySelector('.page-placeholder');
      if (placeholder) placeholder.remove();

      wrapper.prepend(canvas);

      // Render selectable PDF.js text layer so users can drag-select & copy text natively
      const textLayerDiv = wrapper.querySelector('.textLayer');
      if (textLayerDiv && typeof window.pdfjsLib.renderTextLayer === 'function') {
        textLayerDiv.innerHTML = '';
        textLayerDiv.style.setProperty('--scale-factor', String(viewport.scale));
        try {
          const textContent = await page.getTextContent();
          const task = window.pdfjsLib.renderTextLayer({
            textContentSource: textContent,
            container: textLayerDiv,
            viewport,
            textDivs: [],
          });
          if (task && task.promise) await task.promise;
        } catch {
          // Non-fatal if a page has no text layer
        }
      }

      // Render interactive AcroForm fields (if this PDF has fillable fields)
      const formLayerDiv = wrapper.querySelector('.formLayer');
      if (formLayerDiv) {
        renderFormLayerForPage(origPageNum, formLayerDiv, viewport);
      }

      // Size & render annotation overlay
      const annoCanvas = wrapper.querySelector('canvas.annotation-layer');
      if (annoCanvas) {
        sizeAnnotationCanvas(annoCanvas, cssW, cssH, dpr);
        renderAnnotationsForPage(pageNum);
      }
    } catch (err) {
      state.renderingTasks.delete(pageNum);
      if (err?.name !== 'RenderingCancelledException') {
        console.error(`Failed rendering page ${pageNum}:`, err);
      }
    }
  }

  function sizeAnnotationCanvas(canvas, cssW, cssH, dpr) {
    canvas.width = Math.floor(cssW * dpr);
    canvas.height = Math.floor(cssH * dpr);
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    canvas.dataset.cssWidth = String(cssW);
    canvas.dataset.cssHeight = String(cssH);
    canvas.dataset.dpr = String(dpr);
  }

  /* ========================================================================
     Interactive PDF Form Detection & Rendering (AcroForms)
     ======================================================================== */
  async function detectInteractiveFormFields() {
    state.isFillablePdf = false;
    state.formFieldCount = 0;
    state.formFieldsByPage = {};
    state.formValues = {};
    state.initialFormValues = {};
    if (!state.pdfDoc) return;

    let totalFields = 0;
    for (let p = 1; p <= state.pdfDoc.numPages; p++) {
      try {
        const page = await state.pdfDoc.getPage(p);
        const vp1 = page.getViewport({ scale: 1, rotation: 0 });
        const annots = await page.getAnnotations();
        const widgets = [];

        for (const ann of annots) {
          if (ann.subtype !== 'Widget' || !ann.rect || ann.readOnly) continue;
          if (!['Tx', 'Btn', 'Ch'].includes(ann.fieldType)) continue;
          if (ann.pushButton) continue;

          const [x1, y1, x2, y2] = vp1.convertToViewportRectangle(ann.rect);
          const normRect = {
            x: Math.min(x1, x2) / vp1.width,
            y: Math.min(y1, y2) / vp1.height,
            w: Math.abs(x2 - x1) / vp1.width,
            h: Math.abs(y2 - y1) / vp1.height,
          };

          const fieldKey = ann.fieldName || ann.id;
          const fieldDef = {
            id: ann.id,
            fieldName: ann.fieldName || '',
            fieldKey,
            fieldType: ann.fieldType,
            rect: ann.rect,
            normRect,
            multiLine: Boolean(ann.multiLine),
            maxLen: ann.maxLen || null,
            checkBox: Boolean(ann.checkBox),
            radioButton: Boolean(ann.radioButton),
            buttonValue: ann.buttonValue || 'Yes',
            options: Array.isArray(ann.options) ? ann.options : [],
            fontSize: ann.defaultAppearanceData?.fontSize || 0,
          };
          widgets.push(fieldDef);
          totalFields++;

          // Seed initial value once per fieldKey
          if (!(fieldKey in state.formValues)) {
            if (fieldDef.checkBox) {
              const checked = Boolean(ann.fieldValue && ann.fieldValue !== 'Off');
              state.formValues[fieldKey] = checked;
              state.initialFormValues[fieldKey] = checked;
            } else if (fieldDef.radioButton) {
              const val = ann.fieldValue && ann.fieldValue !== 'Off' ? String(ann.fieldValue) : '';
              state.formValues[fieldKey] = val;
              state.initialFormValues[fieldKey] = val;
            } else {
              const val = Array.isArray(ann.fieldValue)
                ? String(ann.fieldValue[0] ?? '')
                : String(ann.fieldValue ?? '');
              state.formValues[fieldKey] = val;
              state.initialFormValues[fieldKey] = val;
            }
          }
        }

        if (widgets.length > 0) {
          state.formFieldsByPage[p] = widgets;
        }
      } catch {
        // Ignore pages whose annotations cannot be read
      }
    }

    state.formFieldCount = totalFields;
    state.isFillablePdf = totalFields > 0;
  }

  function renderFormLayerForPage(origPageNum, container, viewport) {
    container.innerHTML = '';
    const fields = state.formFieldsByPage[origPageNum];
    if (!fields || fields.length === 0) return;

    const fragment = document.createDocumentFragment();

    for (const f of fields) {
      const [vx1, vy1, vx2, vy2] = viewport.convertToViewportRectangle(f.rect);
      const left = Math.min(vx1, vx2);
      const top = Math.min(vy1, vy2);
      const width = Math.max(12, Math.abs(vx2 - vx1));
      const height = Math.max(12, Math.abs(vy2 - vy1));

      let inputEl = null;

      if (f.fieldType === 'Tx') {
        inputEl = document.createElement(f.multiLine ? 'textarea' : 'input');
        if (!f.multiLine) inputEl.type = 'text';
        if (f.maxLen && f.maxLen > 0) inputEl.maxLength = f.maxLen;
        inputEl.value = state.formValues[f.fieldKey] ?? '';
        const computedFont = f.fontSize > 0 ? f.fontSize * viewport.scale : Math.min(16, Math.max(10, height * 0.62));
        inputEl.style.fontSize = `${Math.round(computedFont)}px`;
        inputEl.placeholder = f.fieldName ? f.fieldName.split('.').pop() : '';
        inputEl.addEventListener('input', () => {
          state.formValues[f.fieldKey] = inputEl.value;
          // Sync duplicate fields sharing the same fieldName
          syncMatchingFormInputs(f.fieldKey, inputEl);
        });
      } else if (f.fieldType === 'Btn' && f.checkBox) {
        inputEl = document.createElement('input');
        inputEl.type = 'checkbox';
        inputEl.checked = Boolean(state.formValues[f.fieldKey]);
        inputEl.addEventListener('change', () => {
          state.formValues[f.fieldKey] = inputEl.checked;
          syncMatchingFormInputs(f.fieldKey, inputEl);
        });
      } else if (f.fieldType === 'Btn' && f.radioButton) {
        inputEl = document.createElement('input');
        inputEl.type = 'radio';
        inputEl.name = `pdf_radio_${f.fieldKey}`;
        inputEl.value = f.buttonValue;
        inputEl.checked = state.formValues[f.fieldKey] === f.buttonValue;
        inputEl.addEventListener('change', () => {
          if (inputEl.checked) state.formValues[f.fieldKey] = f.buttonValue;
        });
      } else if (f.fieldType === 'Ch') {
        inputEl = document.createElement('select');
        const computedFont = Math.min(15, Math.max(10, height * 0.6));
        inputEl.style.fontSize = `${Math.round(computedFont)}px`;
        for (const opt of f.options) {
          const optEl = document.createElement('option');
          optEl.value = opt.exportValue ?? opt.displayValue ?? '';
          optEl.textContent = opt.displayValue ?? opt.exportValue ?? '';
          inputEl.appendChild(optEl);
        }
        inputEl.value = state.formValues[f.fieldKey] ?? '';
        inputEl.addEventListener('change', () => {
          state.formValues[f.fieldKey] = inputEl.value;
          syncMatchingFormInputs(f.fieldKey, inputEl);
        });
      }

      if (!inputEl) continue;
      inputEl.className = 'pdf-form-field';
      inputEl.dataset.fieldKey = f.fieldKey;
      inputEl.style.left = `${left}px`;
      inputEl.style.top = `${top}px`;
      inputEl.style.width = `${width}px`;
      inputEl.style.height = `${height}px`;
      inputEl.title = f.fieldName || 'Fillable field';
      fragment.appendChild(inputEl);
    }

    container.appendChild(fragment);
  }

  function syncMatchingFormInputs(fieldKey, sourceEl) {
    el.pagesContainer.querySelectorAll(`.pdf-form-field[data-field-key="${CSS.escape(fieldKey)}"]`).forEach((node) => {
      if (node === sourceEl) return;
      if (node.type === 'checkbox') node.checked = sourceEl.checked;
      else if (node.type !== 'radio') node.value = sourceEl.value;
    });
  }

  function hasFormEdits() {
    if (!state.isFillablePdf) return false;
    return Object.keys(state.formValues).some((k) => state.formValues[k] !== state.initialFormValues[k]);
  }

  function drawFormValuesOnCanvas(ctx, origPageNum, w, h, scaleFactor) {
    const fields = state.formFieldsByPage[origPageNum];
    if (!fields || fields.length === 0) return;

    ctx.save();
    for (const f of fields) {
      const val = state.formValues[f.fieldKey];
      if (val === undefined || val === '' || val === false) continue;

      const x = f.normRect.x * w;
      const y = f.normRect.y * h;
      const fw = f.normRect.w * w;
      const fh = f.normRect.h * h;

      if (f.fieldType === 'Tx' || f.fieldType === 'Ch') {
        const fontSize = f.fontSize > 0 ? f.fontSize * scaleFactor : Math.min(14 * scaleFactor, Math.max(9 * scaleFactor, fh * 0.62));
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x, y, fw, fh);
        ctx.fillStyle = '#111827';
        ctx.font = `${fontSize}px Inter, Arial, sans-serif`;
        ctx.textBaseline = 'top';
        const lines = f.multiLine ? wrapCanvasText(ctx, String(val), Math.max(10, fw - 6 * scaleFactor)) : [String(val)];
        const pad = 3 * scaleFactor;
        lines.forEach((line, idx) => {
          const ly = y + pad + idx * fontSize * 1.25;
          if (ly + fontSize * 0.8 <= y + fh + 2) {
            ctx.fillText(line, x + pad, ly, Math.max(10, fw - pad * 2));
          }
        });
      } else if (f.fieldType === 'Btn' && f.checkBox && val === true) {
        ctx.strokeStyle = '#111827';
        ctx.lineWidth = Math.max(1.5 * scaleFactor, Math.min(fw, fh) * 0.16);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(x + fw * 0.2, y + fh * 0.52);
        ctx.lineTo(x + fw * 0.42, y + fh * 0.76);
        ctx.lineTo(x + fw * 0.82, y + fh * 0.24);
        ctx.stroke();
      } else if (f.fieldType === 'Btn' && f.radioButton && val === f.buttonValue) {
        ctx.fillStyle = '#111827';
        ctx.beginPath();
        ctx.arc(x + fw / 2, y + fh / 2, Math.min(fw, fh) * 0.28, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  /* ========================================================================
     Thumbnails & Metadata
     ======================================================================== */
  function buildThumbnailSlots() {
    if (state.thumbObserver) state.thumbObserver.disconnect();
    state.renderedThumbs.clear();
    el.thumbnailsPanel.innerHTML = '';

    const fragment = document.createDocumentFragment();
    for (let i = 1; i <= state.totalPages; i++) {
      const idx = i - 1;
      const origPageNum = state.pageOrder[idx];
      const item = document.createElement('div');
      item.className = `thumb-item${i === state.currentPage ? ' active' : ''}`;
      item.dataset.displayPage = String(i);
      item.dataset.origPage = String(origPageNum);
      item.setAttribute('role', 'button');
      item.tabIndex = 0;
      item.draggable = true;
      item.title = `Page ${i} — drag to reorder`;

      // Drag & drop reordering handlers
      item.addEventListener('dragstart', (e) => {
        state.isDraggingThumb = true;
        state.draggedThumbIdx = idx;
        item.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', String(idx));
      });

      item.addEventListener('dragover', (e) => {
        if (!state.isDraggingThumb) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        const rect = item.getBoundingClientRect();
        const isTopHalf = e.clientY < rect.top + rect.height / 2;
        item.classList.toggle('drop-before', isTopHalf);
        item.classList.toggle('drop-after', !isTopHalf);
      });

      item.addEventListener('dragleave', () => {
        item.classList.remove('drop-before', 'drop-after');
      });

      item.addEventListener('drop', (e) => {
        if (!state.isDraggingThumb) return;
        e.preventDefault();
        e.stopPropagation();
        const rect = item.getBoundingClientRect();
        const isTopHalf = e.clientY < rect.top + rect.height / 2;
        const fromIdx = state.draggedThumbIdx;
        let toIdx = isTopHalf ? idx : idx + 1;
        item.classList.remove('drop-before', 'drop-after');
        state.isDraggingThumb = false;
        state.draggedThumbIdx = -1;
        reorderPage(fromIdx, toIdx);
      });

      item.addEventListener('dragend', () => {
        state.isDraggingThumb = false;
        state.draggedThumbIdx = -1;
        item.classList.remove('dragging');
        el.thumbnailsPanel.querySelectorAll('.thumb-item').forEach((elItem) => {
          elItem.classList.remove('drop-before', 'drop-after');
        });
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'thumb-delete-btn';
      delBtn.title = `Delete page ${i}`;
      delBtn.setAttribute('aria-label', `Delete page ${i}`);
      delBtn.innerHTML =
        '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deletePage(i);
      });

      const wrap = document.createElement('div');
      wrap.className = 'thumb-canvas-wrap';

      const label = document.createElement('span');
      label.className = 'thumb-label';
      label.textContent = String(i);

      item.appendChild(delBtn);
      item.appendChild(wrap);
      item.appendChild(label);
      item.addEventListener('click', () => {
        goToPage(i);
        if (window.innerWidth <= 1024) {
          setSidebarOpen(false);
        }
      });
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          goToPage(i);
        }
      });
      fragment.appendChild(item);
    }
    el.thumbnailsPanel.appendChild(fragment);

    state.thumbObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            renderThumbnail(Number(entry.target.dataset.origPage), entry.target);
          }
        });
      },
      { root: el.thumbnailsPanel, rootMargin: '200px 0px' }
    );

    el.thumbnailsPanel.querySelectorAll('.thumb-item').forEach((item) => {
      state.thumbObserver.observe(item);
    });
  }

  async function renderThumbnail(pageNum, itemEl) {
    if (!state.pdfDoc || state.renderedThumbs.has(pageNum)) return;
    state.renderedThumbs.add(pageNum);

    try {
      const page = await state.pdfDoc.getPage(pageNum);
      const unscaled = page.getViewport({ scale: 1, rotation: state.rotation });
      const viewport = page.getViewport({ scale: 140 / unscaled.width, rotation: state.rotation });

      const canvas = document.createElement('canvas');
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);

      await page.render({ canvasContext: canvas.getContext('2d', { alpha: false }), viewport }).promise;

      const wrap = itemEl.querySelector('.thumb-canvas-wrap');
      wrap.style.minHeight = 'auto';
      wrap.innerHTML = '';
      wrap.appendChild(canvas);
    } catch {
      state.renderedThumbs.delete(pageNum);
    }
  }

  function updateActiveThumbnail(displayPageNum) {
    const prev = el.thumbnailsPanel.querySelector('.thumb-item.active');
    if (prev) prev.classList.remove('active');
    const next = el.thumbnailsPanel.querySelector(`.thumb-item[data-display-page="${displayPageNum}"]`);
    if (next) {
      next.classList.add('active');
      if (!el.sidebar.classList.contains('collapsed')) {
        next.scrollIntoView({ block: 'nearest' });
      }
    }
  }

  async function populateMetadata() {
    el.docMetadata.innerHTML = '';
    if (!state.pdfDoc) return;

    let info = {};
    try {
      const meta = await state.pdfDoc.getMetadata();
      info = meta?.info || {};
    } catch {
      // ignore
    }

    const entries = [
      ['File Name', state.currentFileName || '—'],
      ['PDF Type', state.isFillablePdf ? `Fillable Form (${state.formFieldCount} fields)` : 'Static PDF (No form fields)'],
      ['Pages', String(state.totalPages)],
      ['File Size', state.currentFileSize ? formatBytes(state.currentFileSize) : 'Remote URL'],
      ['Title', info.Title || '—'],
      ['Author', info.Author || '—'],
      ['Creator', info.Creator || '—'],
      ['Producer', info.Producer || '—'],
      ['PDF Version', info.PDFFormatVersion || '—'],
    ];

    const fragment = document.createDocumentFragment();
    for (const [label, value] of entries) {
      const dt = document.createElement('dt');
      dt.textContent = label;
      const dd = document.createElement('dd');
      dd.textContent = value;
      fragment.appendChild(dt);
      fragment.appendChild(dd);
    }
    el.docMetadata.appendChild(fragment);
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  /* ========================================================================
     Navigation, Zoom & Rotation
     ======================================================================== */
  function goToPage(pageNum) {
    if (!state.pdfDoc) return;
    const target = Math.max(1, Math.min(state.totalPages, pageNum));
    state.currentPage = target;
    el.pageInput.value = String(target);
    updateNavButtons();
    updateActiveThumbnail(target);

    if (state.viewMode === 'single') {
      buildPageSlots();
      el.viewerContainer.scrollTop = 0;
    } else {
      const wrapper = el.pagesContainer.querySelector(`.page-wrapper[data-display-page="${target}"]`);
      if (wrapper) wrapper.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function updateNavButtons() {
    el.prevPageBtn.disabled = !state.pdfDoc || state.currentPage <= 1;
    el.nextPageBtn.disabled = !state.pdfDoc || state.currentPage >= state.totalPages;
  }

  async function deletePage(displayPageNum) {
    if (!state.pdfDoc) return;
    if (state.pageOrder.length <= 1) {
      showToast('Cannot delete the last remaining page.', true);
      return;
    }
    const idx = displayPageNum - 1;
    if (idx < 0 || idx >= state.pageOrder.length) return;

    closeActiveTextEditor(true);
    clearSelection();
    clearSearch();

    state.pageOrder.splice(idx, 1);
    state.totalPages = state.pageOrder.length;
    state.currentPage = Math.min(state.currentPage, state.totalPages);

    el.pageCount.textContent = String(state.totalPages);
    el.pageInput.max = String(state.totalPages);
    el.pageInput.value = String(state.currentPage);

    pushHistory();
    await buildPageSlots();
    buildThumbnailSlots();
    populateMetadata();
    updateNavButtons();
    showToast(`Deleted page ${displayPageNum}. Press Ctrl/⌘+Z to undo.`);
  }

  async function reorderPage(fromIdx, toIdx) {
    if (!state.pdfDoc) return;
    if (fromIdx < 0 || fromIdx >= state.pageOrder.length) return;
    let insertIdx = toIdx;
    if (fromIdx < insertIdx) insertIdx--;
    insertIdx = Math.max(0, Math.min(state.pageOrder.length - 1, insertIdx));
    if (fromIdx === insertIdx) return;

    closeActiveTextEditor(true);
    clearSelection();

    const [moved] = state.pageOrder.splice(fromIdx, 1);
    state.pageOrder.splice(insertIdx, 0, moved);
    state.currentPage = insertIdx + 1;
    el.pageInput.value = String(state.currentPage);

    pushHistory();
    await buildPageSlots();
    buildThumbnailSlots();
    updateNavButtons();
    if (state.viewMode === 'continuous') {
      const wrapper = el.pagesContainer.querySelector(`.page-wrapper[data-display-page="${state.currentPage}"]`);
      if (wrapper) wrapper.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    showToast(`Moved page ${fromIdx + 1} to position ${insertIdx + 1}.`);
  }

  let scrollSpyRaf = null;
  function handleViewportScroll() {
    if (!state.pdfDoc || state.viewMode !== 'continuous') return;
    if (scrollSpyRaf) return;
    scrollSpyRaf = requestAnimationFrame(() => {
      scrollSpyRaf = null;
      const containerRect = el.viewerContainer.getBoundingClientRect();
      const midY = containerRect.top + containerRect.height * 0.35;
      const wrappers = el.pagesContainer.querySelectorAll('.page-wrapper');

      for (const wrapper of wrappers) {
        const rect = wrapper.getBoundingClientRect();
        if (rect.top <= midY && rect.bottom >= midY) {
          const pageNum = Number(wrapper.dataset.displayPage);
          if (pageNum !== state.currentPage) {
            state.currentPage = pageNum;
            el.pageInput.value = String(pageNum);
            updateNavButtons();
            updateActiveThumbnail(pageNum);
          }
          break;
        }
      }
    });
  }

  async function setZoom(value) {
    if (!state.pdfDoc) return;
    if (value === 'page-width' || value === 'page-fit') {
      state.zoomMode = value;
      await computeInitialScale();
    } else {
      state.zoomMode = 'custom';
      state.scale = Math.max(0.25, Math.min(4, Number(value)));
    }
    syncZoomDropdown();
    await buildPageSlots();
    if (state.viewMode === 'continuous') {
      const wrapper = el.pagesContainer.querySelector(`.page-wrapper[data-display-page="${state.currentPage}"]`);
      if (wrapper) wrapper.scrollIntoView({ block: 'start' });
    }
  }

  function stepZoom(delta) {
    if (!state.pdfDoc) return;
    const nextScale = Math.round((state.scale + delta) * 100) / 100;
    setZoom(Math.max(0.25, Math.min(4, nextScale)));
  }

  function syncZoomDropdown() {
    if (state.zoomMode === 'page-width' || state.zoomMode === 'page-fit') {
      el.zoomSelect.value = state.zoomMode;
      return;
    }
    const matchingOption = Array.from(el.zoomSelect.options).find(
      (opt) => Math.abs(Number(opt.value) - state.scale) < 0.01
    );
    if (matchingOption) {
      el.zoomSelect.value = matchingOption.value;
    } else {
      let customOpt = el.zoomSelect.querySelector('option[data-custom="true"]');
      if (!customOpt) {
        customOpt = document.createElement('option');
        customOpt.dataset.custom = 'true';
        el.zoomSelect.appendChild(customOpt);
      }
      customOpt.value = String(state.scale);
      customOpt.textContent = `${Math.round(state.scale * 100)}%`;
      el.zoomSelect.value = customOpt.value;
    }
  }

  async function rotate(deltaDegrees) {
    if (!state.pdfDoc) return;
    state.rotation = (state.rotation + deltaDegrees + 360) % 360;
    state.pageTextItemsCache.clear();
    if (state.zoomMode !== 'custom') await computeInitialScale();
    pushHistory();
    await buildPageSlots();
    buildThumbnailSlots();
    if (state.searchQuery) runSearch(state.searchQuery);
  }

  async function toggleViewMode() {
    if (!state.pdfDoc) return;
    state.viewMode = state.viewMode === 'continuous' ? 'single' : 'continuous';
    el.viewModeBtn.classList.toggle('active', state.viewMode === 'single');
    el.viewModeBtn.title =
      state.viewMode === 'single' ? 'Switch to Continuous Scroll' : 'Switch to Single Page View';
    await buildPageSlots();
    if (state.viewMode === 'continuous') goToPage(state.currentPage);
  }

  /* ========================================================================
     Search
     ======================================================================== */
  function openSearchBar() {
    if (!state.pdfDoc) return;
    el.searchBar.classList.remove('hidden');
    el.searchInput.focus();
    el.searchInput.select();
  }

  function clearSearch() {
    state.searchSeq++;
    state.searchQuery = '';
    state.searchMatches = [];
    state.searchHighlights = {};
    state.searchIndex = -1;
    el.searchStatus.textContent = '';
    el.searchPrevBtn.disabled = true;
    el.searchNextBtn.disabled = true;
    el.pagesContainer.querySelectorAll('.page-wrapper.search-match').forEach((w) => {
      w.classList.remove('search-match');
    });
    renderAllVisibleAnnotations();
  }

  async function getPageSearchIndex(origPageNum) {
    const cacheKey = `${origPageNum}_${state.rotation}`;
    const cached = state.pageTextItemsCache.get(cacheKey);
    if (cached) return cached;

    const page = await state.pdfDoc.getPage(origPageNum);
    const viewport = page.getViewport({ scale: 1, rotation: state.rotation });
    const content = await page.getTextContent();

    let fullText = '';
    const segments = [];

    for (const item of content.items) {
      const str = item.str || '';
      if (!str) {
        if (item.hasEOL && fullText && !fullText.endsWith(' ')) fullText += ' ';
        continue;
      }

      if (fullText && !fullText.endsWith(' ') && !str.startsWith(' ')) {
        // Add space separator between separate text blocks if needed
        const prevSeg = segments[segments.length - 1];
        if (prevSeg && prevSeg.hasEOL) fullText += ' ';
      }

      const start = fullText.length;
      fullText += str;
      const end = fullText.length;

      const tx = window.pdfjsLib.Util.transform(viewport.transform, item.transform);
      const fontHeight = Math.hypot(tx[2], tx[3]) || item.height || 12;
      const itemW = item.width || str.length * fontHeight * 0.55;
      const x = tx[4] / viewport.width;
      const y = (tx[5] - fontHeight * 0.88) / viewport.height;
      const w = itemW / viewport.width;
      const h = (fontHeight * 1.15) / viewport.height;

      segments.push({ start, end, len: str.length, x, y, w, h, hasEOL: Boolean(item.hasEOL) });
    }

    const indexed = { fullLower: fullText.toLowerCase(), segments };
    state.pageTextItemsCache.set(cacheKey, indexed);
    return indexed;
  }

  async function runSearch(query) {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed || !state.pdfDoc) {
      clearSearch();
      return;
    }

    const seq = ++state.searchSeq;
    state.searchQuery = trimmed;
    el.searchStatus.textContent = 'Searching…';

    const matches = [];
    const highlights = {};
    let globalMatchIdx = 0;

    for (let i = 1; i <= state.totalPages; i++) {
      if (seq !== state.searchSeq) return; // Superseded by newer keystroke
      const origPageNum = state.pageOrder[i - 1];
      const { fullLower, segments } = await getPageSearchIndex(origPageNum);
      if (seq !== state.searchSeq) return;

      let pos = 0;
      while ((pos = fullLower.indexOf(trimmed, pos)) !== -1) {
        const mStart = pos;
        const mEnd = pos + trimmed.length;
        const matchIdx = globalMatchIdx++;
        matches.push({ displayPage: i, origPageNum, matchIdx });

        if (!highlights[origPageNum]) highlights[origPageNum] = [];

        for (const seg of segments) {
          if (seg.end <= mStart) continue;
          if (seg.start >= mEnd) break;
          const overlapStart = Math.max(seg.start, mStart);
          const overlapEnd = Math.min(seg.end, mEnd);
          const fracStart = (overlapStart - seg.start) / Math.max(1, seg.len);
          const fracLen = (overlapEnd - overlapStart) / Math.max(1, seg.len);
          highlights[origPageNum].push({
            x: seg.x + seg.w * fracStart,
            y: seg.y,
            w: seg.w * fracLen,
            h: seg.h,
            matchIdx,
          });
        }
        pos = mEnd;
      }
    }

    if (seq !== state.searchSeq) return;

    state.searchMatches = matches;
    state.searchHighlights = highlights;

    if (matches.length === 0) {
      state.searchIndex = -1;
      el.searchStatus.textContent = '0 matches';
      el.searchPrevBtn.disabled = true;
      el.searchNextBtn.disabled = true;
      renderAllVisibleAnnotations();
      return;
    }

    state.searchIndex = 0;
    el.searchPrevBtn.disabled = matches.length <= 1;
    el.searchNextBtn.disabled = matches.length <= 1;
    jumpToSearchMatch(0);
  }

  async function jumpToSearchMatch(index) {
    if (state.searchMatches.length === 0) return;
    const total = state.searchMatches.length;
    state.searchIndex = ((index % total) + total) % total;
    const match = state.searchMatches[state.searchIndex];
    el.searchStatus.textContent = `${state.searchIndex + 1} / ${total}`;

    // Switch page state without snapping to top of page
    state.currentPage = match.displayPage;
    el.pageInput.value = String(match.displayPage);
    updateNavButtons();
    updateActiveThumbnail(match.displayPage);

    if (state.viewMode === 'single') {
      await buildPageSlots();
    }

    const wrapper = el.pagesContainer.querySelector(`.page-wrapper[data-display-page="${match.displayPage}"]`);
    if (wrapper) {
      await renderPage(match.origPageNum, wrapper);
      const boxes = state.searchHighlights[match.origPageNum] || [];
      const box = boxes.find((b) => b.matchIdx === match.matchIdx);

      if (box) {
        const cRect = el.viewerContainer.getBoundingClientRect();
        const wRect = wrapper.getBoundingClientRect();
        const wordCenterX =
          wRect.left - cRect.left + el.viewerContainer.scrollLeft + (box.x + box.w / 2) * wRect.width;
        const wordCenterY =
          wRect.top - cRect.top + el.viewerContainer.scrollTop + (box.y + box.h / 2) * wRect.height;

        el.viewerContainer.scrollTo({
          top: Math.max(0, wordCenterY - el.viewerContainer.clientHeight * 0.42),
          left: Math.max(0, wordCenterX - el.viewerContainer.clientWidth * 0.5),
          behavior: 'smooth',
        });
      } else {
        wrapper.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }

    renderAllVisibleAnnotations();
  }

  function highlightSearchPage() {
    // Highlights are rendered directly on each page's annotation overlay
    renderAllVisibleAnnotations();
  }

  /* ========================================================================
     Editor Mode, Tools & Contextual Properties
     ======================================================================== */
  function setEditMode(enabled) {
    state.editMode = enabled;
    el.editModeBtn.classList.toggle('active', enabled);
    el.editorToolbar.classList.toggle('hidden', !enabled);
    el.pagesContainer.classList.toggle('edit-active', enabled);
    if (!enabled) {
      closeActiveTextEditor(true);
      clearSelection();
    } else {
      updateToolCursorClass();
    }
  }

  function setActiveTool(tool) {
    closeActiveTextEditor(true);
    state.activeTool = tool;

    if (tool !== 'select') {
      clearSelection();
    }

    // Apply sensible tool defaults for instant good UX
    if (tool === 'highlight') {
      state.style.color = '#fde047';
      state.style.opacity = 0.4;
    } else if (tool === 'redact') {
      state.style.color = '#000000';
      state.style.opacity = 1;
    } else if (tool === 'tick') {
      if (state.style.color === '#fde047' || state.style.color === '#000000') {
        state.style.color = '#16a34a';
      }
      state.style.opacity = 1;
    } else if (tool === 'cross') {
      if (state.style.color === '#fde047' || state.style.color === '#000000') {
        state.style.color = '#ef4444';
      }
      state.style.opacity = 1;
    } else if (state.style.opacity < 0.5 && tool !== 'select') {
      state.style.opacity = 1;
    }

    // Update toolbar button active states (Select, Pinned Tools, Category triggers, Dropdown items)
    el.editorToolbar.querySelectorAll('.tool-btn[data-tool]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tool === tool);
    });

    const activeCatId = TOOL_CATEGORY_MAP[tool] || null;
    [el.catMarkupBtn, el.catDrawBtn, el.catInsertBtn, el.catPagesBtn].forEach((btn) => {
      btn.classList.toggle('active', btn.id === activeCatId);
    });

    document.querySelectorAll('.floating-dropdown .dropdown-item[data-action-id]').forEach((item) => {
      item.classList.toggle('active', item.dataset.actionId === tool);
    });

    updateToolCursorClass();
    syncStyleUI();
  }

  /* ========================================================================
     Floating Category Menus & Customizable Pinned Toolbar
     ======================================================================== */
  function closeAllFloatingMenus() {
    document.querySelectorAll('.floating-dropdown').forEach((m) => m.classList.add('hidden'));
    document.querySelectorAll('[data-menu]').forEach((b) => b.classList.remove('menu-open'));
    state.openMenuId = null;
  }

  function toggleFloatingMenu(triggerBtn, menuId) {
    const menuEl = document.getElementById(menuId);
    if (!menuEl) return;

    const wasOpen = state.openMenuId === menuId && !menuEl.classList.contains('hidden');
    closeAllFloatingMenus();
    if (wasOpen) return;

    menuEl.classList.remove('hidden');
    triggerBtn.classList.add('menu-open');
    state.openMenuId = menuId;

    // Position cleanly below the trigger button within viewport bounds
    const btnRect = triggerBtn.getBoundingClientRect();
    const menuW = menuEl.offsetWidth || 220;
    const menuH = menuEl.offsetHeight || 240;

    let left = btnRect.left;
    if (left + menuW > window.innerWidth - 10) {
      left = Math.max(8, window.innerWidth - menuW - 10);
    }
    let top = btnRect.bottom + 6;
    if (top + menuH > window.innerHeight - 10) {
      top = Math.max(8, window.innerHeight - menuH - 10);
    }

    menuEl.style.left = `${Math.round(left)}px`;
    menuEl.style.top = `${Math.round(top)}px`;
  }

  function triggerActionById(id) {
    closeAllFloatingMenus();
    if (!state.pdfDoc) return;

    if (id === 'sign') {
      el.signModal.classList.remove('hidden');
      return;
    }
    if (id === 'image') {
      el.imageInsertInput.click();
      return;
    }
    if (TOOL_CATEGORY_MAP[id]) {
      setActiveTool(id);
      return;
    }

    if (id === 'delete-page') {
      deletePage(state.currentPage);
    } else if (id === 'add-password') {
      el.newPdfPassword.value = '';
      el.confirmPdfPassword.value = '';
      el.addPasswordModal.classList.remove('hidden');
      el.newPdfPassword.focus();
    } else if (id === 'watermark') {
      if (state.watermark) {
        el.wmTextInput.value = state.watermark.text;
        el.wmColorInput.value = state.watermark.color;
        el.wmSizeInput.value = String(state.watermark.fontSize);
        el.wmOpacityInput.value = String(Math.round(state.watermark.opacity * 100));
        el.wmAngleInput.value = String(state.watermark.angle);
        el.wmLayoutSelect.value = state.watermark.layout;
      }
      el.watermarkModal.classList.remove('hidden');
    } else if (id === 'snap-page') {
      snapCurrentPage();
    } else if (id === 'capture-area') {
      setActiveTool('capture');
      showToast('Drag over any area on the page to capture it as an image.');
    } else if (id === 'cut-page') {
      el.cutPageModal.classList.remove('hidden');
    } else if (id === 'merge-pdfs') {
      renderMergeFileList();
      el.mergeModal.classList.remove('hidden');
    } else if (id === 'zip-pdf') {
      zipCurrentPdf();
    } else if (id === 'ocr') {
      el.ocrModal.classList.remove('hidden');
    } else if (id === 'translate') {
      el.translateModal.classList.remove('hidden');
    }
  }

  function loadPinnedTools() {
    try {
      const raw = localStorage.getItem('pdf-studio-pinned-tools');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const validIds = new Set(TOOL_CATALOG.map((t) => t.id));
          state.pinnedTools = parsed.filter((id) => validIds.has(id));
          return;
        }
      }
    } catch {
      // ignore storage errors
    }
    state.pinnedTools = [...DEFAULT_PINNED_TOOLS];
  }

  function savePinnedTools() {
    try {
      localStorage.setItem('pdf-studio-pinned-tools', JSON.stringify(state.pinnedTools));
    } catch {
      // ignore storage errors
    }
  }

  function renderPinnedTools() {
    el.pinnedToolsBar.innerHTML = '';
    const fragment = document.createDocumentFragment();
    for (const id of state.pinnedTools) {
      const item = TOOL_CATALOG.find((t) => t.id === id);
      if (!item) continue;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `tool-btn${state.activeTool === id ? ' active' : ''}`;
      if (TOOL_CATEGORY_MAP[id]) btn.dataset.tool = id;
      btn.title = item.label;
      btn.innerHTML = `${item.icon}<span>${item.label}</span>`;
      btn.addEventListener('click', () => triggerActionById(id));
      fragment.appendChild(btn);
    }
    el.pinnedToolsBar.appendChild(fragment);
  }

  function openCustomizeToolbarModal() {
    closeAllFloatingMenus();
    el.customizeChecklist.innerHTML = '';
    const groups = [...new Set(TOOL_CATALOG.map((t) => t.group))];

    for (const groupName of groups) {
      const section = document.createElement('div');
      const title = document.createElement('div');
      title.className = 'customize-group-title';
      title.textContent = groupName;

      const grid = document.createElement('div');
      grid.className = 'customize-grid';

      for (const item of TOOL_CATALOG.filter((t) => t.group === groupName)) {
        const label = document.createElement('label');
        label.className = 'customize-chip';

        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = state.pinnedTools.includes(item.id);
        cb.addEventListener('change', () => {
          if (cb.checked) {
            if (!state.pinnedTools.includes(item.id)) state.pinnedTools.push(item.id);
          } else {
            state.pinnedTools = state.pinnedTools.filter((x) => x !== item.id);
          }
          savePinnedTools();
          renderPinnedTools();
        });

        const text = document.createElement('span');
        text.textContent = item.label;
        label.append(cb, text);
        grid.appendChild(label);
      }

      section.append(title, grid);
      el.customizeChecklist.appendChild(section);
    }

    el.customizeToolbarModal.classList.remove('hidden');
  }

  function updateToolCursorClass() {
    el.pagesContainer.className = el.pagesContainer.className
      .split(' ')
      .filter((c) => !c.startsWith('tool-'))
      .join(' ');
    el.pagesContainer.classList.add(`tool-${state.activeTool}`);
  }

  function syncStyleUI() {
    const sel = getSelectedAnnotation();
    const isSelectTool = state.activeTool === 'select';
    const target = sel || state.style;
    const effectiveType = sel ? sel.type : state.activeTool;

    el.colorPicker.value = toHexColor(target.color || state.style.color);
    el.editorToolbar.querySelectorAll('.swatch[data-color]').forEach((sw) => {
      sw.classList.toggle('active', sw.dataset.color.toLowerCase() === (target.color || '').toLowerCase());
    });

    const isTransparentFill = !target.fillColor || target.fillColor === 'transparent';
    el.fillNoneBtn.classList.toggle('active', isTransparentFill);
    if (!isTransparentFill) el.fillColorPicker.value = toHexColor(target.fillColor);

    const strokeW = target.strokeWidth ?? state.style.strokeWidth;
    el.sizeRange.value = String(strokeW);
    el.sizeValue.textContent = `${strokeW}px`;

    const op = Math.round((target.opacity ?? state.style.opacity) * 100);
    el.opacityRange.value = String(op);
    el.opacityValue.textContent = `${op}%`;

    // Hide color, fill, size, font, and opacity controls under Select, Erase, Capture
    const hideAllStyles = isSelectTool || state.activeTool === 'erase' || state.activeTool === 'capture';
    const isText = !hideAllStyles && effectiveType === 'text';
    const supportsFill = !hideAllStyles && ['rect', 'square', 'circle', 'triangle', 'text'].includes(effectiveType);
    const supportsSize = !hideAllStyles && !['highlight', 'redact', 'image', 'signature', 'text', 'comment'].includes(effectiveType);

    el.colorPropGroup.classList.toggle('hidden', hideAllStyles || effectiveType === 'image' || effectiveType === 'signature');
    el.opacityPropGroup.classList.toggle('hidden', hideAllStyles);
    el.fontPropGroup.classList.toggle('hidden', !isText);
    el.fillPropGroup.classList.toggle('hidden', !supportsFill);
    el.sizePropGroup.classList.toggle('hidden', !supportsSize);
    el.selectionActions.classList.toggle('hidden', !sel);

    if (isText) {
      el.fontFamilySelect.value = target.fontFamily || state.style.fontFamily;
      el.fontSizeSelect.value = String(target.fontSize || state.style.fontSize);
      el.fontBoldBtn.classList.toggle('active', Boolean(target.bold));
      el.fontItalicBtn.classList.toggle('active', Boolean(target.italic));
    }
  }

  function applyStyleChange(patch, commitHistory = true) {
    Object.assign(state.style, patch);
    const sel = getSelectedAnnotation();
    if (sel) {
      Object.assign(sel, patch);
      renderAnnotationsForPage(state.selected.pageNum);
      if (commitHistory) pushHistory();
    }
    syncStyleUI();
  }

  function toHexColor(val) {
    if (typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val)) return val;
    return '#ef4444';
  }

  /* ========================================================================
     Undo / Redo History
     ======================================================================== */
  function cloneAnnotations(map) {
    const out = {};
    for (const key of Object.keys(map)) {
      out[key] = map[key].map((item) => ({
        ...item,
        points: item.points ? item.points.map((p) => ({ ...p })) : undefined,
      }));
    }
    return out;
  }

  function pushHistory() {
    state.history = state.history.slice(0, state.historyIndex + 1);
    state.history.push({
      annotations: cloneAnnotations(state.annotations),
      pageOrder: [...state.pageOrder],
      watermark: state.watermark ? { ...state.watermark } : null,
      rotation: state.rotation,
    });
    if (state.history.length > 80) {
      state.history.shift();
    } else {
      state.historyIndex++;
    }
    updateHistoryButtons();
  }

  async function applyHistorySnapshot(snapshot) {
    const pageOrderChanged =
      snapshot.pageOrder.length !== state.pageOrder.length ||
      snapshot.pageOrder.some((p, i) => p !== state.pageOrder[i]);
    const rotationChanged = (snapshot.rotation ?? 0) !== state.rotation;

    state.annotations = cloneAnnotations(snapshot.annotations);
    state.pageOrder = [...snapshot.pageOrder];
    state.watermark = snapshot.watermark ? { ...snapshot.watermark } : null;
    state.rotation = snapshot.rotation ?? 0;
    state.totalPages = state.pageOrder.length;
    state.currentPage = Math.max(1, Math.min(state.currentPage, state.totalPages));
    clearSelection();

    if (pageOrderChanged || rotationChanged) {
      if (rotationChanged) {
        state.pageTextItemsCache.clear();
        if (state.zoomMode !== 'custom') await computeInitialScale();
      }
      el.pageCount.textContent = String(state.totalPages);
      el.pageInput.max = String(state.totalPages);
      el.pageInput.value = String(state.currentPage);
      await buildPageSlots();
      buildThumbnailSlots();
      populateMetadata();
      updateNavButtons();
      if (rotationChanged && state.searchQuery) runSearch(state.searchQuery);
    } else {
      renderAllVisibleAnnotations();
    }
    updateHistoryButtons();
  }

  function undo() {
    if (state.historyIndex <= 0) return;
    closeActiveTextEditor(false);
    state.historyIndex--;
    applyHistorySnapshot(state.history[state.historyIndex]);
  }

  function redo() {
    if (state.historyIndex >= state.history.length - 1) return;
    closeActiveTextEditor(false);
    state.historyIndex++;
    applyHistorySnapshot(state.history[state.historyIndex]);
  }

  function updateHistoryButtons() {
    el.undoBtn.disabled = state.historyIndex <= 0;
    el.redoBtn.disabled = state.historyIndex >= state.history.length - 1;
  }

  function getPageAnnotations(pageNum) {
    if (!state.annotations[pageNum]) state.annotations[pageNum] = [];
    return state.annotations[pageNum];
  }

  function getSelectedAnnotation() {
    if (!state.selected) return null;
    const list = state.annotations[state.selected.pageNum] || [];
    return list.find((a) => a.id === state.selected.id) || null;
  }

  function clearSelection() {
    if (!state.selected) return;
    const prevPage = state.selected.pageNum;
    state.selected = null;
    renderAnnotationsForPage(prevPage);
    syncStyleUI();
  }

  function deleteSelectedAnnotation() {
    if (!state.selected) return;
    const { pageNum, id } = state.selected;
    const list = state.annotations[pageNum];
    if (!list) return;
    state.annotations[pageNum] = list.filter((a) => a.id !== id);
    state.selected = null;
    pushHistory();
    renderAnnotationsForPage(pageNum);
    syncStyleUI();
  }

  function duplicateSelectedAnnotation() {
    const sel = getSelectedAnnotation();
    if (!sel) return;
    const pageNum = state.selected.pageNum;
    const copy = {
      ...sel,
      id: genId(),
      points: sel.points ? sel.points.map((p) => ({ x: p.x + 0.02, y: p.y + 0.02 })) : undefined,
    };
    if (copy.x !== undefined) {
      copy.x = Math.min(0.95, copy.x + 0.02);
      copy.y = Math.min(0.95, copy.y + 0.02);
    } else if (copy.x1 !== undefined) {
      copy.x1 += 0.02;
      copy.y1 += 0.02;
      copy.x2 += 0.02;
      copy.y2 += 0.02;
    }
    getPageAnnotations(pageNum).push(copy);
    state.selected = { pageNum, id: copy.id };
    pushHistory();
    renderAnnotationsForPage(pageNum);
    syncStyleUI();
  }

  function genId() {
    return `ann_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  /* ========================================================================
     Annotation Rendering (Live Overlay & High-Res Export)
     ======================================================================== */
  function getCachedImage(dataUrl, onLoad) {
    let img = state.imageCache.get(dataUrl);
    if (img) return img;
    img = new Image();
    img.onload = () => {
      if (onLoad) onLoad();
    };
    img.src = dataUrl;
    state.imageCache.set(dataUrl, img);
    return img;
  }

  function renderAllVisibleAnnotations() {
    el.pagesContainer.querySelectorAll('canvas.annotation-layer').forEach((canvas) => {
      renderAnnotationsForPage(Number(canvas.dataset.origPage));
    });
  }

  function renderAnnotationsForPage(origPageNum, previewAnno = null) {
    const canvas = el.pagesContainer.querySelector(`canvas.annotation-layer[data-orig-page="${origPageNum}"]`);
    if (!canvas) return;
    const cssW = Number(canvas.dataset.cssWidth || canvas.clientWidth);
    const cssH = Number(canvas.dataset.cssHeight || canvas.clientHeight);
    const dpr = Number(canvas.dataset.dpr || 1);
    if (!cssW || !cssH) return;

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    // Draw watermark first (underneath annotations)
    if (state.watermark) {
      drawWatermark(ctx, state.watermark, cssW, cssH, state.scale);
    }

    // Draw temporary search text highlights (never exported)
    const searchBoxes = state.searchHighlights[origPageNum];
    if (searchBoxes && searchBoxes.length > 0) {
      const activeMatchIdx = state.searchMatches[state.searchIndex]?.matchIdx;
      ctx.save();
      for (const box of searchBoxes) {
        const isActive = box.matchIdx === activeMatchIdx;
        const bx = box.x * cssW;
        const by = box.y * cssH;
        const bw = Math.max(4, box.w * cssW);
        const bh = Math.max(6, box.h * cssH);
        ctx.fillStyle = isActive ? 'rgba(249, 115, 22, 0.52)' : 'rgba(250, 204, 21, 0.42)';
        ctx.fillRect(bx, by, bw, bh);
        if (isActive) {
          ctx.strokeStyle = '#ea580c';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(bx, by, bw, bh);
        }
      }
      ctx.restore();
    }

    const list = state.annotations[origPageNum] || [];
    for (const ann of list) {
      drawAnnotation(ctx, ann, cssW, cssH, state.scale, origPageNum);
    }
    if (previewAnno) {
      if (previewAnno.type === 'capture') {
        drawCaptureBox(ctx, previewAnno, cssW, cssH);
      } else {
        drawAnnotation(ctx, previewAnno, cssW, cssH, state.scale, origPageNum);
      }
    }

    // Draw selection box & resize handles
    if (state.selected && state.selected.pageNum === origPageNum) {
      const sel = list.find((a) => a.id === state.selected.id);
      if (sel) drawSelectionChrome(ctx, sel, cssW, cssH);
    }
  }

  function drawWatermark(ctx, wm, w, h, scaleFactor) {
    if (!wm || !wm.text) return;
    ctx.save();
    ctx.globalAlpha = Math.max(0.05, Math.min(1, wm.opacity ?? 0.25));
    ctx.fillStyle = wm.color || '#64748b';
    const fontSize = (wm.fontSize || 48) * scaleFactor;
    ctx.font = `bold ${fontSize}px Inter, Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const rad = ((wm.angle ?? -35) * Math.PI) / 180;

    if (wm.layout === 'tiled') {
      const stepX = Math.max(180 * scaleFactor, ctx.measureText(wm.text).width + 80 * scaleFactor);
      const stepY = Math.max(140 * scaleFactor, fontSize * 3);
      for (let y = -h * 0.2; y <= h * 1.2; y += stepY) {
        for (let x = -w * 0.2; x <= w * 1.2; x += stepX) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(rad);
          ctx.fillText(wm.text, 0, 0);
          ctx.restore();
        }
      }
    } else {
      ctx.translate(w / 2, h / 2);
      ctx.rotate(rad);
      ctx.fillText(wm.text, 0, 0);
    }
    ctx.restore();
  }

  function drawCaptureBox(ctx, box, w, h) {
    const x = box.x * w;
    const y = box.y * h;
    const rw = box.w * w;
    const rh = box.h * h;
    ctx.save();
    ctx.fillStyle = 'rgba(59, 130, 246, 0.14)';
    ctx.fillRect(x, y, rw, rh);
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(x, y, rw, rh);
    ctx.restore();
  }

  function drawAnnotation(ctx, ann, w, h, scaleFactor, pageNum = null) {
    ctx.save();
    ctx.globalAlpha = ann.opacity ?? 1;
    const sw = (ann.strokeWidth || 3) * scaleFactor;

    switch (ann.type) {
      case 'highlight':
      case 'redact': {
        ctx.fillStyle = ann.color;
        ctx.fillRect(ann.x * w, ann.y * h, ann.w * w, ann.h * h);
        break;
      }

      case 'rect':
      case 'square': {
        const x = ann.x * w;
        const y = ann.y * h;
        const rw = ann.w * w;
        const rh = ann.h * h;
        if (ann.fillColor && ann.fillColor !== 'transparent') {
          ctx.fillStyle = ann.fillColor;
          ctx.fillRect(x, y, rw, rh);
        }
        ctx.strokeStyle = ann.color;
        ctx.lineWidth = sw;
        ctx.lineJoin = 'miter';
        ctx.strokeRect(x, y, rw, rh);
        break;
      }

      case 'circle': {
        const cx = (ann.x + ann.w / 2) * w;
        const cy = (ann.y + ann.h / 2) * h;
        const rx = Math.abs((ann.w * w) / 2);
        const ry = Math.abs((ann.h * h) / 2);
        ctx.beginPath();
        ctx.ellipse(cx, cy, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2);
        if (ann.fillColor && ann.fillColor !== 'transparent') {
          ctx.fillStyle = ann.fillColor;
          ctx.fill();
        }
        ctx.strokeStyle = ann.color;
        ctx.lineWidth = sw;
        ctx.stroke();
        break;
      }

      case 'triangle': {
        const x = ann.x * w;
        const y = ann.y * h;
        const rw = ann.w * w;
        const rh = ann.h * h;
        ctx.beginPath();
        ctx.moveTo(x + rw / 2, y);
        ctx.lineTo(x + rw, y + rh);
        ctx.lineTo(x, y + rh);
        ctx.closePath();
        if (ann.fillColor && ann.fillColor !== 'transparent') {
          ctx.fillStyle = ann.fillColor;
          ctx.fill();
        }
        ctx.strokeStyle = ann.color;
        ctx.lineWidth = sw;
        ctx.lineJoin = 'round';
        ctx.stroke();
        break;
      }

      case 'line': {
        ctx.beginPath();
        ctx.moveTo(ann.x1 * w, ann.y1 * h);
        ctx.lineTo(ann.x2 * w, ann.y2 * h);
        ctx.strokeStyle = ann.color;
        ctx.lineWidth = sw;
        ctx.lineCap = 'round';
        ctx.stroke();
        break;
      }

      case 'arrow': {
        const x1 = ann.x1 * w;
        const y1 = ann.y1 * h;
        const x2 = ann.x2 * w;
        const y2 = ann.y2 * h;
        const angle = Math.atan2(y2 - y1, x2 - x1);
        const headLen = Math.max(10 * scaleFactor, sw * 3.8);

        ctx.strokeStyle = ann.color;
        ctx.fillStyle = ann.color;
        ctx.lineWidth = sw;
        ctx.lineCap = 'round';

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2 - headLen * 0.65 * Math.cos(angle), y2 - headLen * 0.65 * Math.sin(angle));
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6), y2 - headLen * Math.sin(angle - Math.PI / 6));
        ctx.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6), y2 - headLen * Math.sin(angle + Math.PI / 6));
        ctx.closePath();
        ctx.fill();
        break;
      }

      case 'draw': {
        const pts = ann.points || [];
        if (pts.length === 0) break;
        ctx.strokeStyle = ann.color;
        ctx.lineWidth = sw;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(pts[0].x * w, pts[0].y * h);
        if (pts.length === 1) {
          ctx.lineTo(pts[0].x * w + 0.5, pts[0].y * h + 0.5);
        } else {
          for (let i = 1; i < pts.length - 1; i++) {
            const xc = ((pts[i].x + pts[i + 1].x) / 2) * w;
            const yc = ((pts[i].y + pts[i + 1].y) / 2) * h;
            ctx.quadraticCurveTo(pts[i].x * w, pts[i].y * h, xc, yc);
          }
          const last = pts[pts.length - 1];
          ctx.lineTo(last.x * w, last.y * h);
        }
        ctx.stroke();
        break;
      }

      case 'tick': {
        const x = ann.x * w;
        const y = ann.y * h;
        const rw = ann.w * w;
        const rh = ann.h * h;
        ctx.strokeStyle = ann.color;
        ctx.lineWidth = Math.max(2 * scaleFactor, sw * 1.15);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(x + rw * 0.14, y + rh * 0.54);
        ctx.lineTo(x + rw * 0.4, y + rh * 0.82);
        ctx.lineTo(x + rw * 0.88, y + rh * 0.2);
        ctx.stroke();
        break;
      }

      case 'cross': {
        const x = ann.x * w;
        const y = ann.y * h;
        const rw = ann.w * w;
        const rh = ann.h * h;
        ctx.strokeStyle = ann.color;
        ctx.lineWidth = Math.max(2 * scaleFactor, sw * 1.15);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x + rw * 0.18, y + rh * 0.18);
        ctx.lineTo(x + rw * 0.82, y + rh * 0.82);
        ctx.moveTo(x + rw * 0.82, y + rh * 0.18);
        ctx.lineTo(x + rw * 0.18, y + rh * 0.82);
        ctx.stroke();
        break;
      }

      case 'text': {
        const x = ann.x * w;
        const y = ann.y * h;
        const rw = ann.w * w;
        const rh = ann.h * h;
        const fontSizePx = (ann.fontSize || 16) * scaleFactor;
        const fontStyle = `${ann.italic ? 'italic ' : ''}${ann.bold ? 'bold ' : ''}${fontSizePx}px ${ann.fontFamily || 'Inter, sans-serif'}`;

        if (ann.fillColor && ann.fillColor !== 'transparent') {
          ctx.fillStyle = ann.fillColor;
          ctx.fillRect(x, y, rw, rh);
        }

        ctx.fillStyle = ann.color;
        ctx.font = fontStyle;
        ctx.textBaseline = 'top';
        const lines = (ann.text || '').split('\n');
        const lineHeight = fontSizePx * 1.25;
        const pad = 4 * scaleFactor;
        lines.forEach((line, idx) => {
          ctx.fillText(line, x + pad, y + pad + idx * lineHeight);
        });
        break;
      }

      case 'image':
      case 'signature': {
        if (!ann.imageDataUrl) break;
        const img = getCachedImage(ann.imageDataUrl, () => {
          if (pageNum !== null) renderAnnotationsForPage(pageNum);
        });
        if (img.complete && img.naturalWidth > 0) {
          ctx.drawImage(img, ann.x * w, ann.y * h, ann.w * w, ann.h * h);
        }
        break;
      }

      case 'comment': {
        const x = ann.x * w;
        const y = ann.y * h;
        const rw = ann.w * w;
        const rh = ann.h * h;
        const r = Math.min(8 * scaleFactor, rw * 0.25, rh * 0.25);

        // Sticky-note card with speech bubble pin
        ctx.fillStyle = ann.color || '#f59e0b';
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(x, y, rw, rh, r);
        } else {
          ctx.rect(x, y, rw, rh);
        }
        ctx.fill();

        ctx.strokeStyle = 'rgba(0,0,0,0.22)';
        ctx.lineWidth = Math.max(1, scaleFactor);
        ctx.stroke();

        // Comment header & body text inside card
        const pad = 6 * scaleFactor;
        const headerSize = Math.max(9, 10 * scaleFactor);
        const bodySize = Math.max(10, 11.5 * scaleFactor);
        ctx.fillStyle = '#111827';
        ctx.textBaseline = 'top';

        let cursorY = y + pad;
        if (ann.author) {
          ctx.font = `bold ${headerSize}px Inter, sans-serif`;
          ctx.fillText(ann.author, x + pad, cursorY, Math.max(10, rw - pad * 2));
          cursorY += headerSize * 1.3;
        }
        ctx.font = `${bodySize}px Inter, sans-serif`;
        const lines = wrapCanvasText(ctx, ann.text || '', Math.max(20, rw - pad * 2));
        for (const line of lines) {
          if (cursorY + bodySize > y + rh - pad * 0.5) break;
          ctx.fillText(line, x + pad, cursorY);
          cursorY += bodySize * 1.25;
        }
        break;
      }
    }

    ctx.restore();
  }

  function wrapCanvasText(ctx, text, maxWidth) {
    const paragraphs = String(text).split('\n');
    const out = [];
    for (const para of paragraphs) {
      const words = para.split(/\s+/);
      let line = '';
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > maxWidth && line) {
          out.push(line);
          line = word;
        } else {
          line = test;
        }
      }
      if (line) out.push(line);
    }
    return out;
  }

  function getAnnotationBoundsPx(ann, w, h) {
    if (ann.type === 'line' || ann.type === 'arrow') {
      const x1 = ann.x1 * w;
      const y1 = ann.y1 * h;
      const x2 = ann.x2 * w;
      const y2 = ann.y2 * h;
      return {
        x: Math.min(x1, x2),
        y: Math.min(y1, y2),
        w: Math.max(8, Math.abs(x2 - x1)),
        h: Math.max(8, Math.abs(y2 - y1)),
      };
    }
    if (ann.type === 'draw') {
      const pts = ann.points || [];
      if (pts.length === 0) return { x: 0, y: 0, w: 0, h: 0 };
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const p of pts) {
        if (p.x < minX) minX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.x > maxX) maxX = p.x;
        if (p.y > maxY) maxY = p.y;
      }
      return {
        x: minX * w,
        y: minY * h,
        w: Math.max(8, (maxX - minX) * w),
        h: Math.max(8, (maxY - minY) * h),
      };
    }
    return { x: ann.x * w, y: ann.y * h, w: ann.w * w, h: ann.h * h };
  }

  function getHandlesForAnnotation(ann, w, h) {
    if (ann.type === 'line' || ann.type === 'arrow') {
      return [
        { name: 'p1', x: ann.x1 * w, y: ann.y1 * h },
        { name: 'p2', x: ann.x2 * w, y: ann.y2 * h },
      ];
    }
    if (ann.type === 'draw') return [];
    const b = getAnnotationBoundsPx(ann, w, h);
    return [
      { name: 'nw', x: b.x, y: b.y },
      { name: 'ne', x: b.x + b.w, y: b.y },
      { name: 'sw', x: b.x, y: b.y + b.h },
      { name: 'se', x: b.x + b.w, y: b.y + b.h },
    ];
  }

  function drawSelectionChrome(ctx, ann, w, h) {
    ctx.save();
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 3]);

    if (ann.type !== 'line' && ann.type !== 'arrow') {
      const b = getAnnotationBoundsPx(ann, w, h);
      ctx.strokeRect(b.x - 3, b.y - 3, b.w + 6, b.h + 6);
    }

    ctx.setLineDash([]);
    const handles = getHandlesForAnnotation(ann, w, h);
    for (const hdl of handles) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hdl.x, hdl.y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function hitTestAnnotation(ann, px, py, w, h) {
    const pad = 8;
    if (ann.type === 'line' || ann.type === 'arrow') {
      return distToSegment(px, py, ann.x1 * w, ann.y1 * h, ann.x2 * w, ann.y2 * h) <= pad + 4;
    }
    if (ann.type === 'draw') {
      const pts = ann.points || [];
      for (let i = 0; i < pts.length - 1; i++) {
        if (distToSegment(px, py, pts[i].x * w, pts[i].y * h, pts[i + 1].x * w, pts[i + 1].y * h) <= pad + 4) {
          return true;
        }
      }
      return pts.length === 1 && Math.hypot(px - pts[0].x * w, py - pts[0].y * h) <= pad + 4;
    }
    const b = getAnnotationBoundsPx(ann, w, h);
    return px >= b.x - pad && px <= b.x + b.w + pad && py >= b.y - pad && py <= b.y + b.h + pad;
  }

  function distToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  /* ========================================================================
     Interactive Annotation Pointer Handling
     ======================================================================== */
  function attachAnnotationEvents(canvas, pageNum, wrapper) {
    let interaction = null;

    const getPoint = (e) => {
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      return {
        px,
        py,
        nx: Math.max(0, Math.min(1, px / rect.width)),
        ny: Math.max(0, Math.min(1, py / rect.height)),
        w: rect.width,
        h: rect.height,
      };
    };

    // Smart pointer routing in Select mode: let PDF text layer select text natively,
    // while dynamically activating the annotation canvas when hovering an annotation or handle.
    if (wrapper) {
      wrapper.addEventListener('pointermove', (e) => {
        if (!state.editMode || state.activeTool !== 'select' || interaction) return;
        const pt = getPoint(e);
        let overAnno = false;

        const sel = getSelectedAnnotation();
        if (sel && state.selected.pageNum === pageNum) {
          const handles = getHandlesForAnnotation(sel, pt.w, pt.h);
          if (handles.some((hdl) => Math.hypot(pt.px - hdl.x, pt.py - hdl.y) <= 10)) {
            overAnno = true;
          }
        }
        if (!overAnno) {
          const list = state.annotations[pageNum] || [];
          for (let i = list.length - 1; i >= 0; i--) {
            if (hitTestAnnotation(list[i], pt.px, pt.py, pt.w, pt.h)) {
              overAnno = true;
              break;
            }
          }
        }
        canvas.style.pointerEvents = overAnno ? 'auto' : '';
        canvas.style.cursor = overAnno ? 'move' : '';
      });

      wrapper.addEventListener('pointerdown', (e) => {
        if (state.activeTool === 'select' && e.target !== canvas && state.selected) {
          clearSelection();
        }
      });
    }

    canvas.addEventListener('pointerdown', (e) => {
      if (!state.editMode || e.button !== 0) return;
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);

      const pt = getPoint(e);
      const tool = state.activeTool;

      // 1. Place Signature or Image on click
      if ((tool === 'sign' || tool === 'image') && state.pendingImageDataUrl) {
        const defaultW = tool === 'sign' ? 0.24 : 0.3;
        const pixelW = defaultW * pt.w;
        const pixelH = pixelW / (state.pendingImageAspect || 2.2);
        const normH = Math.min(0.6, pixelH / pt.h);
        const ann = {
          id: genId(),
          type: state.pendingImageType,
          x: Math.max(0, Math.min(1 - defaultW, pt.nx - defaultW / 2)),
          y: Math.max(0, Math.min(1 - normH, pt.ny - normH / 2)),
          w: defaultW,
          h: normH,
          opacity: state.style.opacity,
          imageDataUrl: state.pendingImageDataUrl,
        };
        getPageAnnotations(pageNum).push(ann);
        state.pendingImageDataUrl = null;
        state.selected = { pageNum, id: ann.id };
        pushHistory();
        setActiveTool('select');
        state.selected = { pageNum, id: ann.id };
        renderAnnotationsForPage(pageNum);
        syncStyleUI();
        return;
      }

      // 2. Text Tool -> Spawn inline editor
      if (tool === 'text') {
        openInlineTextEditor(canvas.parentElement, pageNum, pt.nx, pt.ny, null);
        return;
      }

      // 2b. Comment Tool -> Open Comment Modal
      if (tool === 'comment') {
        openCommentModal(pageNum, pt.nx, pt.ny, null);
        return;
      }

      // 2c. Capture Area Tool -> Drag selection box
      if (tool === 'capture') {
        interaction = {
          mode: 'create',
          ann: { id: 'capture_preview', type: 'capture', x: pt.nx, y: pt.ny, w: 0, h: 0 },
          start: pt,
        };
        return;
      }

      // 3. Erase Tool
      if (tool === 'erase') {
        interaction = { mode: 'erase', erasedAny: false };
        if (eraseAtPoint(pageNum, pt)) interaction.erasedAny = true;
        return;
      }

      // 4. Select Tool (hit handle -> resize, hit annotation -> move, empty -> deselect)
      if (tool === 'select') {
        const sel = getSelectedAnnotation();
        if (sel && state.selected.pageNum === pageNum) {
          const handles = getHandlesForAnnotation(sel, pt.w, pt.h);
          for (const hdl of handles) {
            if (Math.hypot(pt.px - hdl.x, pt.py - hdl.y) <= 10) {
              interaction = {
                mode: 'resize',
                ann: sel,
                handle: hdl.name,
                orig: { ...sel },
                start: pt,
                changed: false,
              };
              return;
            }
          }
        }

        const list = getPageAnnotations(pageNum);
        for (let i = list.length - 1; i >= 0; i--) {
          if (hitTestAnnotation(list[i], pt.px, pt.py, pt.w, pt.h)) {
            const target = list[i];
            const prevPage = state.selected?.pageNum;
            state.selected = { pageNum, id: target.id };
            if (prevPage && prevPage !== pageNum) renderAnnotationsForPage(prevPage);
            renderAnnotationsForPage(pageNum);
            syncStyleUI();
            interaction = {
              mode: 'move',
              ann: target,
              orig: {
                ...target,
                points: target.points ? target.points.map((p) => ({ ...p })) : undefined,
              },
              start: pt,
              changed: false,
            };
            return;
          }
        }

        clearSelection();
        return;
      }

      // 5. Drawing / Shapes / Highlight / Redact / Arrow / Tick / Cross
      const base = {
        id: genId(),
        type: tool,
        color: state.style.color,
        fillColor: state.style.fillColor,
        strokeWidth: state.style.strokeWidth,
        opacity: state.style.opacity,
      };

      if (tool === 'draw') {
        interaction = {
          mode: 'create',
          ann: { ...base, points: [{ x: pt.nx, y: pt.ny }] },
          start: pt,
        };
      } else if (tool === 'arrow' || tool === 'line') {
        interaction = {
          mode: 'create',
          ann: { ...base, x1: pt.nx, y1: pt.ny, x2: pt.nx, y2: pt.ny },
          start: pt,
        };
      } else {
        interaction = {
          mode: 'create',
          ann: { ...base, x: pt.nx, y: pt.ny, w: 0, h: 0 },
          start: pt,
        };
      }
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!interaction) return;
      const pt = getPoint(e);

      if (interaction.mode === 'erase') {
        if (eraseAtPoint(pageNum, pt)) interaction.erasedAny = true;
        return;
      }

      if (interaction.mode === 'move') {
        const dx = pt.nx - interaction.start.nx;
        const dy = pt.ny - interaction.start.ny;
        if (Math.abs(dx) > 0.001 || Math.abs(dy) > 0.001) interaction.changed = true;
        const ann = interaction.ann;
        const orig = interaction.orig;
        if (ann.type === 'line' || ann.type === 'arrow') {
          ann.x1 = orig.x1 + dx;
          ann.y1 = orig.y1 + dy;
          ann.x2 = orig.x2 + dx;
          ann.y2 = orig.y2 + dy;
        } else if (ann.type === 'draw') {
          ann.points = orig.points.map((p) => ({ x: p.x + dx, y: p.y + dy }));
        } else {
          ann.x = orig.x + dx;
          ann.y = orig.y + dy;
        }
        renderAnnotationsForPage(pageNum);
        return;
      }

      if (interaction.mode === 'resize') {
        interaction.changed = true;
        const ann = interaction.ann;
        const orig = interaction.orig;
        const hdl = interaction.handle;

        if (ann.type === 'line' || ann.type === 'arrow') {
          if (hdl === 'p1') {
            ann.x1 = pt.nx;
            ann.y1 = pt.ny;
          } else {
            ann.x2 = pt.nx;
            ann.y2 = pt.ny;
          }
        } else {
          let x1 = orig.x;
          let y1 = orig.y;
          let x2 = orig.x + orig.w;
          let y2 = orig.y + orig.h;
          if (hdl.includes('w')) x1 = pt.nx;
          if (hdl.includes('e')) x2 = pt.nx;
          if (hdl.includes('n')) y1 = pt.ny;
          if (hdl.includes('s')) y2 = pt.ny;
          ann.x = Math.min(x1, x2);
          ann.y = Math.min(y1, y2);
          ann.w = Math.max(0.015, Math.abs(x2 - x1));
          ann.h = Math.max(0.015, Math.abs(y2 - y1));
        }
        renderAnnotationsForPage(pageNum);
        return;
      }

      if (interaction.mode === 'create') {
        const ann = interaction.ann;
        if (ann.type === 'draw') {
          ann.points.push({ x: pt.nx, y: pt.ny });
        } else if (ann.type === 'arrow' || ann.type === 'line') {
          ann.x2 = pt.nx;
          ann.y2 = pt.ny;
        } else if (ann.type === 'square') {
          const dxPx = pt.px - interaction.start.px;
          const dyPx = pt.py - interaction.start.py;
          const sidePx = Math.max(Math.abs(dxPx), Math.abs(dyPx));
          const sx = dxPx >= 0 ? interaction.start.px : interaction.start.px - sidePx;
          const sy = dyPx >= 0 ? interaction.start.py : interaction.start.py - sidePx;
          ann.x = sx / pt.w;
          ann.y = sy / pt.h;
          ann.w = sidePx / pt.w;
          ann.h = sidePx / pt.h;
        } else {
          ann.x = Math.min(interaction.start.nx, pt.nx);
          ann.y = Math.min(interaction.start.ny, pt.ny);
          ann.w = Math.abs(pt.nx - interaction.start.nx);
          ann.h = Math.abs(pt.ny - interaction.start.ny);
        }
        renderAnnotationsForPage(pageNum, ann);
      }
    });

    const finishInteraction = (e) => {
      if (!interaction) return;
      const cur = interaction;
      interaction = null;

      if (cur.mode === 'erase') {
        if (cur.erasedAny) pushHistory();
        return;
      }

      if (cur.mode === 'move' || cur.mode === 'resize') {
        if (cur.changed) pushHistory();
        return;
      }

      if (cur.mode === 'create') {
        const ann = cur.ann;
        const pt = getPoint(e);

        // Capture Specific Area tool completion
        if (ann.type === 'capture') {
          renderAnnotationsForPage(pageNum);
          if (ann.w * pt.w >= 10 && ann.h * pt.h >= 10) {
            captureRegionFromPage(pageNum, ann.x, ann.y, ann.w, ann.h);
          }
          setActiveTool('select');
          return;
        }

        // Click-to-place default size for Tick & Cross
        if ((ann.type === 'tick' || ann.type === 'cross') && ann.w < 0.015 && ann.h < 0.015) {
          const sizePx = Math.max(24, (state.style.strokeWidth || 3) * 9) * state.scale;
          const nw = sizePx / pt.w;
          const nh = sizePx / pt.h;
          ann.x = Math.max(0, pt.nx - nw / 2);
          ann.y = Math.max(0, pt.ny - nh / 2);
          ann.w = nw;
          ann.h = nh;
        }

        // Ignore accidental tiny drags for box/line tools
        const isValid =
          ann.type === 'draw'
            ? ann.points.length >= 1
            : ann.type === 'arrow' || ann.type === 'line'
              ? Math.hypot((ann.x2 - ann.x1) * pt.w, (ann.y2 - ann.y1) * pt.h) >= 6
              : ann.w * pt.w >= 6 && ann.h * pt.h >= 6;

        if (isValid) {
          getPageAnnotations(pageNum).push(ann);
          pushHistory();
        }
        renderAnnotationsForPage(pageNum);
      }
    };

    canvas.addEventListener('pointerup', finishInteraction);
    canvas.addEventListener('pointercancel', finishInteraction);

    // Double-click text or comment annotation in Select mode to re-edit
    canvas.addEventListener('dblclick', (e) => {
      if (!state.editMode) return;
      const pt = getPoint(e);
      const list = getPageAnnotations(pageNum);
      for (let i = list.length - 1; i >= 0; i--) {
        if (hitTestAnnotation(list[i], pt.px, pt.py, pt.w, pt.h)) {
          if (list[i].type === 'text') {
            openInlineTextEditor(canvas.parentElement, pageNum, list[i].x, list[i].y, list[i]);
            return;
          }
          if (list[i].type === 'comment') {
            openCommentModal(pageNum, list[i].x, list[i].y, list[i]);
            return;
          }
        }
      }
    });
  }

  function eraseAtPoint(pageNum, pt) {
    const list = state.annotations[pageNum];
    if (!list || list.length === 0) return false;
    for (let i = list.length - 1; i >= 0; i--) {
      if (hitTestAnnotation(list[i], pt.px, pt.py, pt.w, pt.h)) {
        const removed = list.splice(i, 1)[0];
        if (state.selected && state.selected.id === removed.id) {
          state.selected = null;
          syncStyleUI();
        }
        renderAnnotationsForPage(pageNum);
        return true;
      }
    }
    return false;
  }

  /* ========================================================================
     Inline Text Box Editor
     ======================================================================== */
  function openInlineTextEditor(wrapper, pageNum, nx, ny, existingAnn) {
    closeActiveTextEditor(true);

    const w = wrapper.clientWidth;
    const h = wrapper.clientHeight;
    const styleSrc = existingAnn || state.style;

    const textarea = document.createElement('textarea');
    textarea.className = 'inline-text-editor';
    textarea.placeholder = 'Type text…';
    textarea.value = existingAnn ? existingAnn.text : '';
    textarea.style.left = `${Math.floor(nx * w)}px`;
    textarea.style.top = `${Math.floor(ny * h)}px`;
    textarea.style.color = styleSrc.color;
    textarea.style.fontFamily = styleSrc.fontFamily;
    textarea.style.fontSize = `${(styleSrc.fontSize || 16) * state.scale}px`;
    textarea.style.fontWeight = styleSrc.bold ? 'bold' : 'normal';
    textarea.style.fontStyle = styleSrc.italic ? 'italic' : 'normal';
    if (styleSrc.fillColor && styleSrc.fillColor !== 'transparent') {
      textarea.style.background = styleSrc.fillColor;
    }

    wrapper.appendChild(textarea);
    textarea.focus();

    state.activeTextEditor = { textarea, wrapper, pageNum, nx, ny, existingAnn };

    textarea.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeActiveTextEditor(false);
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        closeActiveTextEditor(true);
      }
    });

    textarea.addEventListener('blur', () => {
      // Delay slightly so toolbar clicks don't race with blur
      setTimeout(() => {
        if (state.activeTextEditor && state.activeTextEditor.textarea === textarea) {
          closeActiveTextEditor(true);
        }
      }, 120);
    });
  }

  function closeActiveTextEditor(commit) {
    if (!state.activeTextEditor) return;
    const { textarea, wrapper, pageNum, nx, ny, existingAnn } = state.activeTextEditor;
    state.activeTextEditor = null;

    const text = textarea.value.trim();
    const boxW = Math.max(80, textarea.offsetWidth);
    const boxH = Math.max(28, textarea.offsetHeight);
    textarea.remove();

    if (!commit) return;

    if (existingAnn) {
      if (text) {
        existingAnn.text = text;
        existingAnn.w = boxW / wrapper.clientWidth;
        existingAnn.h = boxH / wrapper.clientHeight;
        pushHistory();
      } else {
        state.annotations[pageNum] = getPageAnnotations(pageNum).filter((a) => a.id !== existingAnn.id);
        if (state.selected?.id === existingAnn.id) state.selected = null;
        pushHistory();
      }
      renderAnnotationsForPage(pageNum);
      syncStyleUI();
    } else if (text) {
      const ann = {
        id: genId(),
        type: 'text',
        x: nx,
        y: ny,
        w: boxW / wrapper.clientWidth,
        h: boxH / wrapper.clientHeight,
        text,
        color: state.style.color,
        fillColor: state.style.fillColor,
        opacity: state.style.opacity,
        fontFamily: state.style.fontFamily,
        fontSize: state.style.fontSize,
        bold: state.style.bold,
        italic: state.style.italic,
      };
      getPageAnnotations(pageNum).push(ann);
      pushHistory();
      renderAnnotationsForPage(pageNum);
    }
  }

  /* ========================================================================
     Signature Pad & Saved Signatures
     ======================================================================== */
  let signTab = 'draw';
  let signColor = '#111827';
  let signUploadedDataUrl = null;
  let signHasDrawn = false;

  function initSignaturePad() {
    const canvas = el.signPadCanvas;
    const ctx = canvas.getContext('2d');
    let drawing = false;

    const pos = (e) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * canvas.width,
        y: ((e.clientY - rect.top) / rect.height) * canvas.height,
      };
    };

    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      drawing = true;
      signHasDrawn = true;
      const p = pos(e);
      ctx.strokeStyle = signColor;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      const p = pos(e);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    });

    const stop = () => {
      drawing = false;
    };
    canvas.addEventListener('pointerup', stop);
    canvas.addEventListener('pointercancel', stop);

    el.clearSignPadBtn.addEventListener('click', () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      signHasDrawn = false;
    });

    // Ink color swatches
    el.signModal.querySelectorAll('[data-sign-color]').forEach((sw) => {
      sw.addEventListener('click', () => {
        signColor = sw.dataset.signColor;
        el.signModal.querySelectorAll('[data-sign-color]').forEach((b) => b.classList.remove('active'));
        sw.classList.add('active');
        el.signTypePreview.style.color = signColor;
      });
    });

    // Tabs
    el.signModal.querySelectorAll('.sign-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        signTab = btn.dataset.signTab;
        el.signModal.querySelectorAll('.sign-tab').forEach((b) => b.classList.toggle('active', b === btn));
        el.signTabDraw.classList.toggle('hidden', signTab !== 'draw');
        el.signTabType.classList.toggle('hidden', signTab !== 'type');
        el.signTabUpload.classList.toggle('hidden', signTab !== 'upload');
      });
    });

    // Type preview
    const updateTypePreview = () => {
      const font = el.signModal.querySelector('input[name="signFont"]:checked')?.value || "'Caveat', cursive";
      el.signTypePreview.style.fontFamily = font;
      el.signTypePreview.textContent = el.signTypeInput.value.trim() || 'Your Signature';
    };
    el.signTypeInput.addEventListener('input', updateTypePreview);
    el.signModal.querySelectorAll('input[name="signFont"]').forEach((r) => {
      r.addEventListener('change', updateTypePreview);
    });

    // Upload signature image
    el.signUploadInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        signUploadedDataUrl = ev.target.result;
        el.signUploadPreview.src = signUploadedDataUrl;
        el.signUploadPreviewWrap.classList.remove('hidden');
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    });

    // Apply signature
    el.applySignBtn.addEventListener('click', () => {
      let dataUrl = null;
      if (signTab === 'draw') {
        if (!signHasDrawn) {
          showToast('Please draw your signature first.', true);
          return;
        }
        dataUrl = trimCanvasToDataUrl(canvas);
      } else if (signTab === 'type') {
        const text = el.signTypeInput.value.trim();
        if (!text) {
          showToast('Please type your signature first.', true);
          return;
        }
        const font = el.signModal.querySelector('input[name="signFont"]:checked')?.value || "'Caveat', cursive";
        dataUrl = renderTypedSignatureToDataUrl(text, font, signColor);
      } else if (signTab === 'upload') {
        if (!signUploadedDataUrl) {
          showToast('Please upload a signature image first.', true);
          return;
        }
        dataUrl = signUploadedDataUrl;
      }

      if (dataUrl) {
        saveSignatureToLibrary(dataUrl);
        armImagePlacement(dataUrl, 'signature');
        el.signModal.classList.add('hidden');
      }
    });
  }

  function trimCanvasToDataUrl(srcCanvas) {
    const ctx = srcCanvas.getContext('2d');
    const { width, height } = srcCanvas;
    const data = ctx.getImageData(0, 0, width, height).data;
    let minX = width, minY = height, maxX = 0, maxY = 0;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (data[(y * width + x) * 4 + 3] > 10) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (minX > maxX) return srcCanvas.toDataURL('image/png');
    const pad = 10;
    const tw = Math.min(width, maxX - minX + pad * 2);
    const th = Math.min(height, maxY - minY + pad * 2);
    const out = document.createElement('canvas');
    out.width = tw;
    out.height = th;
    out.getContext('2d').drawImage(srcCanvas, minX - pad, minY - pad, tw, th, 0, 0, tw, th);
    return out.toDataURL('image/png');
  }

  function renderTypedSignatureToDataUrl(text, font, color) {
    const c = document.createElement('canvas');
    const ctx = c.getContext('2d');
    const fontStr = `56px ${font}`;
    ctx.font = fontStr;
    const metrics = ctx.measureText(text);
    c.width = Math.max(180, Math.ceil(metrics.width) + 40);
    c.height = 96;
    ctx.font = fontStr;
    ctx.fillStyle = color;
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 20, c.height / 2);
    return c.toDataURL('image/png');
  }

  function loadSavedSignatures() {
    try {
      const raw = localStorage.getItem('pdf-studio-signatures');
      state.savedSignatures = raw ? JSON.parse(raw) : [];
    } catch {
      state.savedSignatures = [];
    }
    renderSavedSignatures();
  }

  function saveSignatureToLibrary(dataUrl) {
    if (!state.savedSignatures.includes(dataUrl)) {
      state.savedSignatures.unshift(dataUrl);
      state.savedSignatures = state.savedSignatures.slice(0, 6);
      try {
        localStorage.setItem('pdf-studio-signatures', JSON.stringify(state.savedSignatures));
      } catch {
        // ignore quota errors
      }
      renderSavedSignatures();
    }
  }

  function renderSavedSignatures() {
    el.savedSignaturesList.innerHTML = '';
    el.savedSignaturesWrap.classList.toggle('hidden', state.savedSignatures.length === 0);
    for (const url of state.savedSignatures) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'saved-sign-chip';
      const img = document.createElement('img');
      img.src = url;
      img.alt = 'Saved signature';
      chip.appendChild(img);
      chip.addEventListener('click', () => {
        armImagePlacement(url, 'signature');
        el.signModal.classList.add('hidden');
      });
      el.savedSignaturesList.appendChild(chip);
    }
  }

  function armImagePlacement(dataUrl, type) {
    const img = new Image();
    img.onload = () => {
      state.pendingImageDataUrl = dataUrl;
      state.pendingImageAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      state.pendingImageType = type;
      state.imageCache.set(dataUrl, img);
      setActiveTool(type === 'signature' ? 'sign' : 'image');
      showToast(`Click anywhere on a PDF page to place your ${type}.`);
    };
    img.src = dataUrl;
  }

  /* ========================================================================
     Download (Export Annotated PDF via pdf-lib) & Print
     ======================================================================== */
  /* ========================================================================
     Comment Notes
     ======================================================================== */
  function openCommentModal(origPageNum, nx, ny, existingAnn) {
    state.pendingComment = { origPageNum, x: nx, y: ny, existingAnn };
    el.commentModalTitle.textContent = existingAnn ? 'Edit Comment' : 'Add Comment';
    el.commentAuthorInput.value = existingAnn ? existingAnn.author || '' : '';
    el.commentTextInput.value = existingAnn ? existingAnn.text || '' : '';
    el.deleteCommentBtn.classList.toggle('hidden', !existingAnn);
    el.commentModal.classList.remove('hidden');
    el.commentTextInput.focus();
  }

  /* ========================================================================
     Composite Page Rendering & Export Helpers
     ======================================================================== */
  async function renderCompositePageCanvas(origPageNum, exportScale = 2) {
    const page = await state.pdfDoc.getPage(origPageNum);
    const viewport = page.getViewport({ scale: exportScale, rotation: state.rotation });
    const canvas = document.createElement('canvas');
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    const ctx = canvas.getContext('2d', { alpha: false });
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvasContext: ctx, viewport }).promise;

    if (hasFormEdits()) {
      drawFormValuesOnCanvas(ctx, origPageNum, canvas.width, canvas.height, exportScale);
    }
    if (state.watermark) {
      drawWatermark(ctx, state.watermark, canvas.width, canvas.height, exportScale);
    }
    const list = state.annotations[origPageNum] || [];
    for (const ann of list) {
      await ensureImageLoaded(ann);
      drawAnnotation(ctx, ann, canvas.width, canvas.height, exportScale);
    }
    return canvas;
  }

  function hasAnyAnnotations() {
    return (
      Boolean(state.watermark) ||
      state.pageOrder.some((origPage) => (state.annotations[origPage] || []).length > 0)
    );
  }

  function hasPageOrderChanges() {
    if (!state.pdfDoc) return false;
    if (state.pageOrder.length !== state.pdfDoc.numPages) return true;
    return state.pageOrder.some((orig, idx) => orig !== idx + 1);
  }

  async function buildCurrentPdfBytes() {
    const originalBytes = await state.pdfDoc.getData();
    const formEdited = hasFormEdits();
    if ((!hasAnyAnnotations() && !hasPageOrderChanges() && !formEdited) || typeof window.PDFLib === 'undefined') {
      return originalBytes;
    }

    const srcDoc = await window.PDFLib.PDFDocument.load(originalBytes);

    // If user edited native AcroForm fields, populate them in pdf-lib first
    if (formEdited) {
      try {
        const form = srcDoc.getForm();
        for (const [fieldKey, val] of Object.entries(state.formValues)) {
          if (val === state.initialFormValues[fieldKey]) continue;
          try {
            const field = form.getField(fieldKey);
            if (typeof field.setText === 'function') {
              field.setText(String(val ?? ''));
            } else if (typeof field.check === 'function' && typeof field.uncheck === 'function') {
              if (val) field.check();
              else field.uncheck();
            } else if (typeof field.select === 'function' && val) {
              field.select(String(val));
            }
          } catch {
            // Non-standard or unnamed field; handled by overlay fallback if pages are copied
          }
        }
      } catch {
        // Document has no standard AcroForm dictionary
      }
    }

    // If page order wasn't modified, keep srcDoc directly so native AcroForm stays editable!
    if (!hasPageOrderChanges()) {
      const pages = srcDoc.getPages();
      for (let i = 0; i < pages.length; i++) {
        const origPageNum = i + 1;
        const pdfPage = pages[i];
        const list = state.annotations[origPageNum] || [];

        if (list.length > 0 || state.watermark) {
          const { width, height } = pdfPage.getSize();
          const exportScale = 2;
          const offscreen = document.createElement('canvas');
          offscreen.width = Math.round(width * exportScale);
          offscreen.height = Math.round(height * exportScale);
          const ctx = offscreen.getContext('2d');
          ctx.setTransform(exportScale, 0, 0, exportScale, 0, 0);

          if (state.watermark) drawWatermark(ctx, state.watermark, width, height, 1);
          for (const ann of list) {
            await ensureImageLoaded(ann);
            drawAnnotation(ctx, ann, width, height, 1);
          }

          const pngImage = await srcDoc.embedPng(offscreen.toDataURL('image/png'));
          pdfPage.drawImage(pngImage, { x: 0, y: 0, width, height });
        }
        setProgress(20 + Math.round(((i + 1) / pages.length) * 70));
      }
      return await srcDoc.save();
    }

    // Pages were deleted or reordered: copy active pages into a fresh PDFDocument
    const outDoc = await window.PDFLib.PDFDocument.create();
    const copiedPages = await outDoc.copyPages(
      srcDoc,
      state.pageOrder.map((p) => p - 1)
    );

    for (let i = 0; i < copiedPages.length; i++) {
      const origPageNum = state.pageOrder[i];
      const pdfPage = outDoc.addPage(copiedPages[i]);
      const list = state.annotations[origPageNum] || [];
      const pageHasForm = formEdited && (state.formFieldsByPage[origPageNum] || []).length > 0;

      if (list.length > 0 || state.watermark || pageHasForm) {
        const { width, height } = pdfPage.getSize();
        const exportScale = 2;

        const offscreen = document.createElement('canvas');
        offscreen.width = Math.round(width * exportScale);
        offscreen.height = Math.round(height * exportScale);
        const ctx = offscreen.getContext('2d');
        ctx.setTransform(exportScale, 0, 0, exportScale, 0, 0);

        if (pageHasForm) {
          drawFormValuesOnCanvas(ctx, origPageNum, width, height, 1);
        }
        if (state.watermark) {
          drawWatermark(ctx, state.watermark, width, height, 1);
        }
        for (const ann of list) {
          await ensureImageLoaded(ann);
          drawAnnotation(ctx, ann, width, height, 1);
        }

        const pngDataUrl = offscreen.toDataURL('image/png');
        const pngImage = await outDoc.embedPng(pngDataUrl);
        pdfPage.drawImage(pngImage, { x: 0, y: 0, width, height });
      }
      setProgress(20 + Math.round(((i + 1) / copiedPages.length) * 70));
    }
    return await outDoc.save();
  }

  async function downloadPdf() {
    if (!state.pdfDoc) return;
    closeActiveTextEditor(true);

    if (!hasAnyAnnotations() && !hasPageOrderChanges() && !hasFormEdits()) {
      const href = state.currentObjectUrl || state.currentSourceUrl;
      if (!href) return;
      triggerFileDownload(href, state.currentFileName || 'document.pdf');
      return;
    }

    if (typeof window.PDFLib === 'undefined') {
      showToast('PDF export library not loaded. Downloading original file instead.', true);
      const href = state.currentObjectUrl || state.currentSourceUrl;
      if (href) triggerFileDownload(href, state.currentFileName || 'document.pdf');
      return;
    }

    try {
      setProgress(20);
      showToast('Exporting edited PDF…');
      const editedBytes = await buildCurrentPdfBytes();
      const blob = new Blob([editedBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const baseName = (state.currentFileName || 'document.pdf').replace(/\.pdf$/i, '');
      triggerFileDownload(url, `${baseName}-edited.pdf`);
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      setProgress(null);
      showToast('Edited PDF saved!');
    } catch (err) {
      setProgress(null);
      console.error('Export failed:', err);
      showToast(`Export failed: ${err?.message || 'Unable to embed edits.'}`, true);
    }
  }

  /* ========================================================================
     Additional Functions (Password, Watermark, Snap, Capture, Cut, Merge, Zip, OCR)
     ======================================================================== */
  async function exportPasswordProtectedPdf(password) {
    if (!state.pdfDoc) return;
    if (typeof window.jspdf === 'undefined' || !window.jspdf.jsPDF) {
      showToast('Encryption library (jsPDF) failed to load.', true);
      return;
    }
    try {
      setProgress(10);
      showToast('Encrypting PDF with password…');
      let doc = null;

      for (let i = 0; i < state.pageOrder.length; i++) {
        const origPageNum = state.pageOrder[i];
        const page = await state.pdfDoc.getPage(origPageNum);
        const vp1 = page.getViewport({ scale: 1, rotation: state.rotation });
        const wPt = vp1.width * 0.75;
        const hPt = vp1.height * 0.75;
        const orientation = wPt > hPt ? 'l' : 'p';

        const canvas = await renderCompositePageCanvas(origPageNum, 2);
        const imgData = canvas.toDataURL('image/jpeg', 0.92);

        if (i === 0) {
          doc = new window.jspdf.jsPDF({
            orientation,
            unit: 'pt',
            format: [wPt, hPt],
            encryption: {
              userPassword: password,
              ownerPassword: password,
              userPermissions: ['print', 'copy'],
            },
          });
        } else {
          doc.addPage([wPt, hPt], orientation);
        }
        doc.addImage(imgData, 'JPEG', 0, 0, wPt, hPt);
        setProgress(10 + Math.round(((i + 1) / state.pageOrder.length) * 85));
      }

      const baseName = (state.currentFileName || 'document.pdf').replace(/\.pdf$/i, '');
      doc.save(`${baseName}-protected.pdf`);
      setProgress(null);
      showToast('Password-protected PDF downloaded!');
    } catch (err) {
      setProgress(null);
      console.error('Password protection failed:', err);
      showToast(`Failed to protect PDF: ${err?.message || 'Unknown error'}`, true);
    }
  }

  async function snapCurrentPage() {
    if (!state.pdfDoc) return;
    try {
      setProgress(30);
      const origPageNum = state.pageOrder[state.currentPage - 1];
      const canvas = await renderCompositePageCanvas(origPageNum, 2);
      const dataUrl = canvas.toDataURL('image/png');
      const baseName = (state.currentFileName || 'document.pdf').replace(/\.pdf$/i, '');
      triggerFileDownload(dataUrl, `${baseName}-page-${state.currentPage}.png`);
      setProgress(null);
      showToast(`Saved Page ${state.currentPage} as PNG!`);
    } catch (err) {
      setProgress(null);
      showToast(`Snap page failed: ${err?.message || 'Unknown error'}`, true);
    }
  }

  async function captureRegionFromPage(origPageNum, nx, ny, nw, nh) {
    try {
      setProgress(35);
      const fullCanvas = await renderCompositePageCanvas(origPageNum, 2);
      const sx = Math.round(nx * fullCanvas.width);
      const sy = Math.round(ny * fullCanvas.height);
      const sw = Math.max(1, Math.round(nw * fullCanvas.width));
      const sh = Math.max(1, Math.round(nh * fullCanvas.height));

      const crop = document.createElement('canvas');
      crop.width = sw;
      crop.height = sh;
      crop.getContext('2d').drawImage(fullCanvas, sx, sy, sw, sh, 0, 0, sw, sh);

      state.lastCaptureDataUrl = crop.toDataURL('image/png');
      el.capturePreviewImg.src = state.lastCaptureDataUrl;
      el.captureModal.classList.remove('hidden');
      setProgress(null);
    } catch (err) {
      setProgress(null);
      showToast(`Capture failed: ${err?.message || 'Unknown error'}`, true);
    }
  }

  async function cutPdfPages(mode, sections, scope) {
    if (!state.pdfDoc || typeof window.PDFLib === 'undefined') {
      showToast('PDF library not available for cutting pages.', true);
      return;
    }
    try {
      setProgress(15);
      showToast('Cutting pages into sections…');
      const baseBytes = await buildCurrentPdfBytes();
      const srcDoc = await window.PDFLib.PDFDocument.load(baseBytes);
      const outDoc = await window.PDFLib.PDFDocument.create();
      const total = srcDoc.getPageCount();
      const targetIndices =
        scope === 'current'
          ? [Math.max(0, Math.min(total - 1, state.currentPage - 1))]
          : Array.from({ length: total }, (_, i) => i);

      const n = Math.max(2, Math.min(6, sections));

      for (let idxPos = 0; idxPos < targetIndices.length; idxPos++) {
        const pageIndex = targetIndices[idxPos];
        const srcPage = srcDoc.getPage(pageIndex);
        const { width, height } = srcPage.getSize();

        const regions = [];
        if (mode === 'horizontal') {
          const sliceH = height / n;
          for (let r = 0; r < n; r++) {
            regions.push({ x: 0, y: height - (r + 1) * sliceH, w: width, h: sliceH });
          }
        } else if (mode === 'vertical') {
          const sliceW = width / n;
          for (let c = 0; c < n; c++) {
            regions.push({ x: c * sliceW, y: 0, w: sliceW, h: height });
          }
        } else {
          const sliceW = width / n;
          const sliceH = height / n;
          for (let r = 0; r < n; r++) {
            for (let c = 0; c < n; c++) {
              regions.push({ x: c * sliceW, y: height - (r + 1) * sliceH, w: sliceW, h: sliceH });
            }
          }
        }

        for (const reg of regions) {
          const [copied] = await outDoc.copyPages(srcDoc, [pageIndex]);
          copied.setMediaBox(reg.x, reg.y, reg.w, reg.h);
          copied.setCropBox(reg.x, reg.y, reg.w, reg.h);
          outDoc.addPage(copied);
        }
        setProgress(20 + Math.round(((idxPos + 1) / targetIndices.length) * 70));
      }

      const outBytes = await outDoc.save();
      const blob = new Blob([outBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const baseName = (state.currentFileName || 'document.pdf').replace(/\.pdf$/i, '');
      triggerFileDownload(url, `${baseName}-cut.pdf`);
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      setProgress(null);
      showToast('Cut PDF downloaded!');
    } catch (err) {
      setProgress(null);
      console.error('Cut page failed:', err);
      showToast(`Cut failed: ${err?.message || 'Unknown error'}`, true);
    }
  }

  function renderMergeFileList() {
    el.mergeFileList.innerHTML = '';
    if (state.mergeFiles.length === 0) {
      el.mergeFileList.innerHTML = '<p class="field-hint">No additional PDF files added yet.</p>';
      return;
    }
    state.mergeFiles.forEach((entry, idx) => {
      const row = document.createElement('div');
      row.className = 'merge-item';

      const name = document.createElement('span');
      name.className = 'merge-item-name';
      name.textContent = `${idx + 1}. ${entry.name}`;

      const btns = document.createElement('div');
      btns.className = 'merge-item-btns';

      const up = document.createElement('button');
      up.type = 'button';
      up.className = 'mini-btn';
      up.textContent = '↑';
      up.disabled = idx === 0;
      up.addEventListener('click', () => {
        [state.mergeFiles[idx - 1], state.mergeFiles[idx]] = [state.mergeFiles[idx], state.mergeFiles[idx - 1]];
        renderMergeFileList();
      });

      const down = document.createElement('button');
      down.type = 'button';
      down.className = 'mini-btn';
      down.textContent = '↓';
      down.disabled = idx === state.mergeFiles.length - 1;
      down.addEventListener('click', () => {
        [state.mergeFiles[idx + 1], state.mergeFiles[idx]] = [state.mergeFiles[idx], state.mergeFiles[idx + 1]];
        renderMergeFileList();
      });

      const rem = document.createElement('button');
      rem.type = 'button';
      rem.className = 'mini-btn danger';
      rem.textContent = '×';
      rem.addEventListener('click', () => {
        state.mergeFiles.splice(idx, 1);
        renderMergeFileList();
      });

      btns.append(up, down, rem);
      row.append(name, btns);
      el.mergeFileList.appendChild(row);
    });
  }

  async function executeMergePdfs(openInViewer) {
    if (typeof window.PDFLib === 'undefined') {
      showToast('PDF library not available for merging.', true);
      return;
    }
    const includeCurrent = el.includeCurrentPdfChk.checked && Boolean(state.pdfDoc);
    const totalSources = (includeCurrent ? 1 : 0) + state.mergeFiles.length;
    if (totalSources < 2) {
      showToast('Please add at least 2 PDFs (or include the current PDF plus 1 more).', true);
      return;
    }

    try {
      setProgress(15);
      showToast('Merging PDFs…');
      const outDoc = await window.PDFLib.PDFDocument.create();

      const appendBytes = async (bytes) => {
        const src = await window.PDFLib.PDFDocument.load(bytes);
        const copied = await outDoc.copyPages(src, src.getPageIndices());
        copied.forEach((p) => outDoc.addPage(p));
      };

      if (includeCurrent) {
        const curBytes = await buildCurrentPdfBytes();
        await appendBytes(curBytes);
      }

      for (let i = 0; i < state.mergeFiles.length; i++) {
        const buf = await state.mergeFiles[i].file.arrayBuffer();
        await appendBytes(new Uint8Array(buf));
        setProgress(20 + Math.round(((i + 1) / state.mergeFiles.length) * 70));
      }

      const mergedBytes = await outDoc.save();
      el.mergeModal.classList.add('hidden');
      setProgress(null);

      if (openInViewer) {
        cleanupCurrentObjectUrl();
        const blob = new Blob([mergedBytes], { type: 'application/pdf' });
        state.currentObjectUrl = URL.createObjectURL(blob);
        state.currentFileName = 'merged.pdf';
        state.currentFileSize = mergedBytes.byteLength;
        await openPdfSource({ data: mergedBytes });
        showToast('Merged PDF loaded in viewer!');
      } else {
        const blob = new Blob([mergedBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        triggerFileDownload(url, 'merged.pdf');
        setTimeout(() => URL.revokeObjectURL(url), 10000);
        showToast('Merged PDF downloaded!');
      }
    } catch (err) {
      setProgress(null);
      console.error('Merge failed:', err);
      showToast(`Merge failed: ${err?.message || 'Check that none of the PDFs are encrypted.'}`, true);
    }
  }

  async function zipCurrentPdf() {
    if (!state.pdfDoc) return;
    if (typeof window.JSZip === 'undefined') {
      showToast('JSZip library failed to load.', true);
      return;
    }
    try {
      setProgress(25);
      showToast('Compressing PDF into ZIP…');
      const pdfBytes = await buildCurrentPdfBytes();
      const zip = new window.JSZip();
      const pdfName = state.currentFileName || 'document.pdf';
      const baseName = pdfName.replace(/\.pdf$/i, '');
      zip.file(pdfName, pdfBytes);
      const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
      const url = URL.createObjectURL(zipBlob);
      triggerFileDownload(url, `${baseName}.zip`);
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      setProgress(null);
      showToast('ZIP archive downloaded!');
    } catch (err) {
      setProgress(null);
      showToast(`Zip failed: ${err?.message || 'Unknown error'}`, true);
    }
  }

  async function runOcr() {
    if (!state.pdfDoc) return;
    if (typeof window.Tesseract === 'undefined') {
      showToast('Tesseract.js OCR library failed to load.', true);
      return;
    }

    const scope = el.ocrScopeSelect.value;
    const lang = el.ocrLangSelect.value;
    const targets =
      scope === 'current'
        ? [{ display: state.currentPage, orig: state.pageOrder[state.currentPage - 1] }]
        : state.pageOrder.map((orig, idx) => ({ display: idx + 1, orig }));

    el.runOcrBtn.disabled = true;
    el.copyOcrBtn.disabled = true;
    el.downloadOcrBtn.disabled = true;
    el.ocrResultText.value = '';
    state.lastOcrPages = [];

    try {
      for (let i = 0; i < targets.length; i++) {
        const { display, orig } = targets[i];
        el.ocrStatusText.textContent = `Rendering page ${display} (${i + 1}/${targets.length})…`;
        const canvas = await renderCompositePageCanvas(orig, 2);

        const result = await window.Tesseract.recognize(canvas, lang, {
          logger: (m) => {
            if (m.status === 'recognizing text') {
              const pct = Math.round((m.progress || 0) * 100);
              el.ocrStatusText.textContent = `Page ${display}/${targets.length}: Recognizing text (${pct}%)…`;
            } else if (m.status) {
              el.ocrStatusText.textContent = `Page ${display}/${targets.length}: ${m.status}…`;
            }
          },
        });

        const text = (result?.data?.text || '').trim();
        state.lastOcrPages.push({ page: display, text });
        el.ocrResultText.value = state.lastOcrPages
          .map((p) => (targets.length > 1 ? `--- Page ${p.page} ---\n${p.text}` : p.text))
          .join('\n\n');
      }

      el.ocrStatusText.textContent = `Completed OCR on ${targets.length} page(s).`;
      el.copyOcrBtn.disabled = false;
      el.downloadOcrBtn.disabled = false;
    } catch (err) {
      console.error('OCR failed:', err);
      el.ocrStatusText.textContent = `OCR failed: ${err?.message || 'Check network connection.'}`;
      showToast('OCR failed. Ensure internet access for language data.', true);
    } finally {
      el.runOcrBtn.disabled = false;
    }
  }

  function downloadOcrOutput() {
    const format = el.ocrFormatSelect.value;
    const rawText = el.ocrResultText.value;
    const baseName = (state.currentFileName || 'document.pdf').replace(/\.pdf$/i, '');
    let content = rawText;
    let mime = 'text/plain;charset=utf-8';

    if (format === 'md') {
      content = state.lastOcrPages.length
        ? state.lastOcrPages.map((p) => `## Page ${p.page}\n\n${p.text}`).join('\n\n---\n\n')
        : rawText;
      mime = 'text/markdown;charset=utf-8';
    } else if (format === 'json') {
      content = JSON.stringify({ file: state.currentFileName, pages: state.lastOcrPages }, null, 2);
      mime = 'application/json;charset=utf-8';
    } else if (format === 'doc') {
      const escaped = rawText
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\n/g, '<br/>');
      content = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body><p style="font-family:Arial,sans-serif;line-height:1.6">${escaped}</p></body></html>`;
      mime = 'application/msword;charset=utf-8';
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    triggerFileDownload(url, `${baseName}-ocr.${format}`);
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  async function extractReadablePageText(origPageNum) {
    const page = await state.pdfDoc.getPage(origPageNum);
    const content = await page.getTextContent();
    let lines = [];
    let currentLine = '';
    let lastY = null;
    for (const item of content.items) {
      const y = item.transform ? Math.round(item.transform[5]) : null;
      if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
        if (currentLine.trim()) lines.push(currentLine.trim());
        currentLine = item.str;
      } else {
        currentLine += (currentLine && !currentLine.endsWith(' ') && !item.str.startsWith(' ') ? ' ' : '') + item.str;
      }
      if (y !== null) lastY = y;
    }
    if (currentLine.trim()) lines.push(currentLine.trim());
    return lines.join('\n');
  }

  function chunkTextForTranslation(text, maxLen = 420) {
    const chunks = [];
    const paragraphs = text.split(/\n+/);
    let buf = '';
    for (const para of paragraphs) {
      const trimmed = para.trim();
      if (!trimmed) continue;
      if ((buf + '\n' + trimmed).length <= maxLen) {
        buf = buf ? `${buf}\n${trimmed}` : trimmed;
      } else {
        if (buf) chunks.push(buf);
        if (trimmed.length <= maxLen) {
          buf = trimmed;
        } else {
          // Split long paragraph by sentences or words
          let remaining = trimmed;
          while (remaining.length > maxLen) {
            let cut = remaining.lastIndexOf('. ', maxLen);
            if (cut < maxLen * 0.4) cut = remaining.lastIndexOf(' ', maxLen);
            if (cut < 1) cut = maxLen;
            chunks.push(remaining.slice(0, cut + 1).trim());
            remaining = remaining.slice(cut + 1).trim();
          }
          buf = remaining;
        }
      }
    }
    if (buf) chunks.push(buf);
    return chunks;
  }

  async function translateChunkMyMemory(text, srcLang, tgtLang) {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(srcLang)}|${encodeURIComponent(tgtLang)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data.responseStatus !== 200) {
      throw new Error(data.responseDetails || 'Translation service error');
    }
    return data.responseData?.translatedText || text;
  }

  async function runTranslatePdf() {
    if (!state.pdfDoc) return;
    const srcLang = el.trSourceLang.value;
    const tgtLang = el.trTargetLang.value;
    if (srcLang === tgtLang) {
      showToast('Please choose different source and target languages.', true);
      return;
    }

    const scope = el.trScopeSelect.value;
    const targets =
      scope === 'current'
        ? [{ display: state.currentPage, orig: state.pageOrder[state.currentPage - 1] }]
        : state.pageOrder.map((orig, idx) => ({ display: idx + 1, orig }));

    el.runTranslateBtn.disabled = true;
    el.copyTranslateBtn.disabled = true;
    el.downloadTranslateTxtBtn.disabled = true;
    el.downloadTranslateDocBtn.disabled = true;
    el.trResultText.value = '';

    try {
      const translatedPages = [];
      for (let i = 0; i < targets.length; i++) {
        const { display, orig } = targets[i];
        el.trStatusText.textContent = `Extracting text from page ${display}…`;
        const raw = await extractReadablePageText(orig);
        if (!raw.trim()) {
          translatedPages.push({ page: display, text: '[No selectable text found on this page — run OCR first if scanned]' });
          continue;
        }

        const chunks = chunkTextForTranslation(raw, 420);
        const translatedChunks = [];
        for (let c = 0; c < chunks.length; c++) {
          el.trStatusText.textContent = `Translating page ${display}/${targets.length} (part ${c + 1}/${chunks.length})…`;
          const tr = await translateChunkMyMemory(chunks[c], srcLang, tgtLang);
          translatedChunks.push(tr);
        }
        translatedPages.push({ page: display, text: translatedChunks.join('\n') });
        el.trResultText.value = translatedPages
          .map((p) => (targets.length > 1 ? `--- Page ${p.page} ---\n${p.text}` : p.text))
          .join('\n\n');
      }

      el.trStatusText.textContent = `Translated ${targets.length} page(s) (${srcLang} → ${tgtLang}).`;
      el.copyTranslateBtn.disabled = false;
      el.downloadTranslateTxtBtn.disabled = false;
      el.downloadTranslateDocBtn.disabled = false;
    } catch (err) {
      console.error('Translation failed:', err);
      el.trStatusText.textContent = `Translation failed: ${err?.message || 'Check network or daily API limit.'}`;
      showToast(`Translation failed: ${err?.message || 'Network/API error'}`, true);
    } finally {
      el.runTranslateBtn.disabled = false;
    }
  }

  function downloadTranslatedText(format) {
    const text = el.trResultText.value;
    if (!text) return;
    const baseName = (state.currentFileName || 'document.pdf').replace(/\.pdf$/i, '');
    const tgt = el.trTargetLang.value;
    let content = text;
    let mime = 'text/plain;charset=utf-8';
    if (format === 'doc') {
      const escaped = text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\n/g, '<br/>');
      content = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body><p style="font-family:Arial,sans-serif;line-height:1.6">${escaped}</p></body></html>`;
      mime = 'application/msword;charset=utf-8';
    }
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    triggerFileDownload(url, `${baseName}-${tgt}.${format}`);
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  function ensureImageLoaded(ann) {
    if (!ann.imageDataUrl) return Promise.resolve();
    const cached = state.imageCache.get(ann.imageDataUrl);
    if (cached && cached.complete && cached.naturalWidth > 0) return Promise.resolve();
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        state.imageCache.set(ann.imageDataUrl, img);
        resolve();
      };
      img.onerror = resolve;
      img.src = ann.imageDataUrl;
    });
  }

  function triggerFileDownload(href, filename) {
    const a = document.createElement('a');
    a.href = href;
    a.download = filename;
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function printPdf() {
    if (!state.pdfDoc) return;
    closeActiveTextEditor(true);
    clearSelection();
    if (state.viewMode === 'single') await toggleViewMode();
    showToast('Preparing pages for print…');
    const wrappers = Array.from(el.pagesContainer.querySelectorAll('.page-wrapper'));
    for (const wrapper of wrappers) {
      await renderPage(Number(wrapper.dataset.origPage), wrapper);
    }
    window.print();
  }

  function hideContextMenu() {
    el.contextMenu.classList.add('hidden');
  }

  function showContextMenu(e, wrapper) {
    if (!state.pdfDoc) return;
    e.preventDefault();

    const origPageNum = Number(wrapper.dataset.origPage);
    const wRect = wrapper.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - wRect.left) / Math.max(1, wRect.width)));
    const ny = Math.max(0, Math.min(1, (e.clientY - wRect.top) / Math.max(1, wRect.height)));

    const selObj = window.getSelection();
    const selectedText = selObj ? selObj.toString().trim() : '';
    const selectionRects = [];

    if (selectedText && selObj && selObj.rangeCount > 0) {
      const range = selObj.getRangeAt(0);
      const rects = Array.from(range.getClientRects());
      for (const r of rects) {
        if (r.width < 2 || r.height < 2) continue;
        // Only keep rects that lie on this page wrapper
        if (r.right < wRect.left || r.left > wRect.right || r.bottom < wRect.top || r.top > wRect.bottom) {
          continue;
        }
        selectionRects.push({
          x: Math.max(0, (r.left - wRect.left) / wRect.width),
          y: Math.max(0, (r.top - wRect.top) / wRect.height),
          w: Math.min(1, r.width / wRect.width),
          h: Math.min(1, r.height / wRect.height),
        });
      }
    }

    const hasSelAnno = Boolean(getSelectedAnnotation());
    state.contextInfo = { origPageNum, nx, ny, selectedText, selectionRects };

    el.ctxCopyBtn.disabled = !selectedText && !hasSelAnno;
    el.ctxHighlightBtn.disabled = selectionRects.length === 0;
    el.ctxSearchBtn.disabled = !selectedText;
    el.ctxDeleteBtn.classList.toggle('hidden', !hasSelAnno);

    el.contextMenu.classList.remove('hidden');
    const menuW = el.contextMenu.offsetWidth || 215;
    const menuH = el.contextMenu.offsetHeight || 160;
    const left = Math.min(e.clientX, window.innerWidth - menuW - 8);
    const top = Math.min(e.clientY, window.innerHeight - menuH - 8);
    el.contextMenu.style.left = `${Math.max(8, left)}px`;
    el.contextMenu.style.top = `${Math.max(8, top)}px`;
  }

  async function copySelectionOrAnnotation(explicitText = null) {
    const text = explicitText !== null ? explicitText : (window.getSelection()?.toString().trim() || '');
    if (text) {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        // Native browser copy fallback
      }
      showToast('Copied text to clipboard!');
      return true;
    }

    const sel = getSelectedAnnotation();
    if (sel) {
      state.copiedAnnotation = {
        ...sel,
        points: sel.points ? sel.points.map((p) => ({ ...p })) : undefined,
      };
      if ((sel.type === 'text' || sel.type === 'comment') && sel.text) {
        try {
          await navigator.clipboard.writeText(sel.text);
        } catch {
          // ignore
        }
      }
      showToast('Copied annotation!');
      return true;
    }
    return false;
  }

  function pasteAnnotationAt(origPageNum, nx = 0.12, ny = 0.12) {
    if (!state.copiedAnnotation) return false;
    const src = state.copiedAnnotation;
    const copy = {
      ...src,
      id: genId(),
      points: src.points ? src.points.map((p) => ({ x: p.x + 0.02, y: p.y + 0.02 })) : undefined,
    };
    if (copy.x !== undefined) {
      copy.x = Math.max(0, Math.min(0.92, nx));
      copy.y = Math.max(0, Math.min(0.92, ny));
    } else if (copy.x1 !== undefined) {
      const dx = nx - copy.x1;
      const dy = ny - copy.y1;
      copy.x1 += dx;
      copy.y1 += dy;
      copy.x2 += dx;
      copy.y2 += dy;
    }
    getPageAnnotations(origPageNum).push(copy);
    state.selected = { pageNum: origPageNum, id: copy.id };
    pushHistory();
    renderAnnotationsForPage(origPageNum);
    syncStyleUI();
    showToast('Pasted annotation!');
    return true;
  }

  function pasteTextAsBox(text, origPageNum, nx = 0.12, ny = 0.12) {
    const trimmed = String(text || '').trim();
    if (!trimmed) return;
    if (!state.editMode) setEditMode(true);
    const ann = {
      id: genId(),
      type: 'text',
      x: Math.max(0, Math.min(0.75, nx)),
      y: Math.max(0, Math.min(0.88, ny)),
      w: 0.3,
      h: 0.06,
      text: trimmed,
      color: state.style.color === '#fde047' ? '#111827' : state.style.color,
      fillColor: 'transparent',
      opacity: 1,
      fontFamily: state.style.fontFamily,
      fontSize: state.style.fontSize,
      bold: state.style.bold,
      italic: state.style.italic,
    };
    getPageAnnotations(origPageNum).push(ann);
    state.selected = { pageNum: origPageNum, id: ann.id };
    pushHistory();
    renderAnnotationsForPage(origPageNum);
    syncStyleUI();
    showToast('Pasted text onto page!');
  }

  function highlightSelectedPdfText() {
    const info = state.contextInfo;
    if (!info || !info.selectionRects.length) return;
    if (!state.editMode) setEditMode(true);
    const list = getPageAnnotations(info.origPageNum);
    for (const r of info.selectionRects) {
      list.push({
        id: genId(),
        type: 'highlight',
        x: r.x,
        y: r.y,
        w: r.w,
        h: r.h,
        color: '#fde047',
        opacity: 0.4,
      });
    }
    window.getSelection()?.removeAllRanges();
    pushHistory();
    renderAnnotationsForPage(info.origPageNum);
    showToast('Highlighted selected text!');
  }

  /* ========================================================================
     Event Listeners
     ======================================================================== */
  function bindEvents() {
    // Open local PDF
    const triggerFilePicker = () => el.fileInput.click();
    el.openFileBtn.addEventListener('click', triggerFilePicker);
    el.heroOpenFileBtn.addEventListener('click', triggerFilePicker);
    el.fileInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) loadPdfFromFile(file);
      e.target.value = '';
    });

    // Open URL modal
    const openUrlModal = () => {
      el.urlModal.classList.remove('hidden');
      el.pdfUrlInput.focus();
    };
    el.openUrlBtn.addEventListener('click', openUrlModal);
    el.heroOpenUrlBtn.addEventListener('click', openUrlModal);

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById(btn.getAttribute('data-close-modal'))?.classList.add('hidden');
      });
    });

    el.urlForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const url = el.pdfUrlInput.value.trim();
      if (url) {
        el.urlModal.classList.add('hidden');
        loadPdfFromUrl(url);
      }
    });

    // Password modal
    el.passwordForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const pwd = el.pdfPasswordInput.value;
      el.passwordModal.classList.add('hidden');
      if (state.pendingPasswordCallback) {
        const cb = state.pendingPasswordCallback;
        state.pendingPasswordCallback = null;
        cb(pwd);
      }
    });

    el.passwordCancelBtn.addEventListener('click', () => {
      el.passwordModal.classList.add('hidden');
      state.pendingPasswordCallback = null;
      if (state.activeLoadingTask) {
        state.activeLoadingTask.destroy();
        state.activeLoadingTask = null;
      }
      setProgress(null);
    });

    // Sidebar toggle, close button, backdrop & tabs
    el.toggleSidebarBtn.addEventListener('click', () => {
      setSidebarOpen(el.sidebar.classList.contains('collapsed'));
    });
    el.closeSidebarBtn.addEventListener('click', () => setSidebarOpen(false));
    el.sidebarBackdrop.addEventListener('click', () => setSidebarOpen(false));

    [el.tabThumbnails, el.tabInfo].forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.tab;
        el.tabThumbnails.classList.toggle('active', target === 'thumbnails');
        el.tabInfo.classList.toggle('active', target === 'info');
        el.thumbnailsPanel.classList.toggle('hidden', target !== 'thumbnails');
        el.infoPanel.classList.toggle('hidden', target !== 'info');
      });
    });

    // Navigation, Zoom, Rotate, View Mode, Edit PDF Mode
    el.prevPageBtn.addEventListener('click', () => goToPage(state.currentPage - 1));
    el.nextPageBtn.addEventListener('click', () => goToPage(state.currentPage + 1));
    el.pageInput.addEventListener('change', () => {
      const val = parseInt(el.pageInput.value, 10);
      if (!Number.isNaN(val)) goToPage(val);
    });

    el.zoomOutBtn.addEventListener('click', () => stepZoom(-0.2));
    el.zoomInBtn.addEventListener('click', () => stepZoom(0.2));
    el.zoomSelect.addEventListener('change', (e) => setZoom(e.target.value));
    el.rotateCcwBtn.addEventListener('click', () => rotate(-90));
    el.rotateCwBtn.addEventListener('click', () => rotate(90));
    el.viewModeBtn.addEventListener('click', toggleViewMode);
    el.editModeBtn.addEventListener('click', () => setEditMode(!state.editMode));

    // Editor Toolbar: Undo / Redo
    el.undoBtn.addEventListener('click', undo);
    el.redoBtn.addEventListener('click', redo);

    // Editor Toolbar: Select Tool
    el.editorToolbar.querySelectorAll('.tool-btn[data-tool="select"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeAllFloatingMenus();
        setActiveTool('select');
      });
    });

    // Category & Additional Functions Floating Dropdown Triggers
    document.querySelectorAll('[data-menu]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFloatingMenu(btn, btn.getAttribute('data-menu'));
      });
    });

    // Floating Dropdown Item Clicks
    document.querySelectorAll('.floating-dropdown .dropdown-item[data-action-id]').forEach((item) => {
      item.addEventListener('click', () => {
        triggerActionById(item.getAttribute('data-action-id'));
      });
    });

    // Customize Toolbar Modal
    el.customizeToolbarBtn.addEventListener('click', openCustomizeToolbarModal);
    el.resetToolbarBtn.addEventListener('click', () => {
      state.pinnedTools = [...DEFAULT_PINNED_TOOLS];
      savePinnedTools();
      renderPinnedTools();
      openCustomizeToolbarModal();
    });
    el.clearToolbarBtn.addEventListener('click', () => {
      state.pinnedTools = [];
      savePinnedTools();
      renderPinnedTools();
      openCustomizeToolbarModal();
    });

    // Insert Image file picker
    el.imageInsertInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => armImagePlacement(ev.target.result, 'image');
      reader.readAsDataURL(file);
      e.target.value = '';
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.floating-dropdown') && !e.target.closest('[data-menu]')) {
        closeAllFloatingMenus();
      }
      if (!el.contextMenu.contains(e.target)) {
        hideContextMenu();
      }
    });

    el.editorToolbar.addEventListener('scroll', closeAllFloatingMenus, { passive: true });

    // Right-click Context Menu on PDF pages
    el.pagesContainer.addEventListener('contextmenu', (e) => {
      const wrapper = e.target.closest('.page-wrapper');
      if (!wrapper) return;
      showContextMenu(e, wrapper);
    });

    el.ctxCopyBtn.addEventListener('click', () => {
      const txt = state.contextInfo?.selectedText || '';
      hideContextMenu();
      copySelectionOrAnnotation(txt || null);
    });

    el.ctxPasteBtn.addEventListener('click', async () => {
      const info = state.contextInfo;
      hideContextMenu();
      if (!info) return;
      if (state.copiedAnnotation) {
        pasteAnnotationAt(info.origPageNum, info.nx, info.ny);
        return;
      }
      try {
        const clipText = await navigator.clipboard.readText();
        if (clipText) pasteTextAsBox(clipText, info.origPageNum, info.nx, info.ny);
      } catch {
        showToast(`Press ${MOD_KEY_LABEL}V to paste from clipboard.`, true);
      }
    });

    el.ctxHighlightBtn.addEventListener('click', () => {
      hideContextMenu();
      highlightSelectedPdfText();
    });

    el.ctxSearchBtn.addEventListener('click', () => {
      const txt = state.contextInfo?.selectedText || '';
      hideContextMenu();
      if (!txt) return;
      openSearchBar();
      el.searchInput.value = txt;
      runSearch(txt);
    });

    el.ctxDeleteBtn.addEventListener('click', () => {
      hideContextMenu();
      deleteSelectedAnnotation();
    });

    // Native clipboard paste support (Ctrl/Cmd+V for images, copied annotations, or text)
    window.addEventListener('paste', (e) => {
      if (!state.pdfDoc) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const origPageNum = state.pageOrder[state.currentPage - 1];
      if (!origPageNum) return;

      // 1. Check clipboard for pasted image
      const items = Array.from(e.clipboardData?.items || []);
      const imgItem = items.find((item) => item.type.startsWith('image/'));
      if (imgItem) {
        e.preventDefault();
        const file = imgItem.getAsFile();
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          const dataUrl = ev.target.result;
          const img = new Image();
          img.onload = () => {
            if (!state.editMode) setEditMode(true);
            state.imageCache.set(dataUrl, img);
            const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
            const w = 0.3;
            const h = Math.min(0.5, w / aspect);
            const ann = {
              id: genId(),
              type: 'image',
              x: 0.35,
              y: 0.25,
              w,
              h,
              opacity: 1,
              imageDataUrl: dataUrl,
            };
            getPageAnnotations(origPageNum).push(ann);
            state.selected = { pageNum: origPageNum, id: ann.id };
            pushHistory();
            renderAnnotationsForPage(origPageNum);
            syncStyleUI();
            showToast('Pasted image onto page!');
          };
          img.src = dataUrl;
        };
        reader.readAsDataURL(file);
        return;
      }

      // 2. Paste internal copied annotation if present
      if (state.copiedAnnotation) {
        e.preventDefault();
        const nx = state.copiedAnnotation.x !== undefined ? Math.min(0.88, state.copiedAnnotation.x + 0.03) : 0.15;
        const ny = state.copiedAnnotation.y !== undefined ? Math.min(0.88, state.copiedAnnotation.y + 0.03) : 0.15;
        pasteAnnotationAt(origPageNum, nx, ny);
        return;
      }

      // 3. Paste plain text from clipboard as a Text Box
      const plain = e.clipboardData?.getData('text/plain');
      if (plain && plain.trim()) {
        e.preventDefault();
        pasteTextAsBox(plain, origPageNum, 0.12, 0.15);
      }
    });

    // Comment Modal Events
    el.commentForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!state.pendingComment) return;
      const { origPageNum, x, y, existingAnn } = state.pendingComment;
      const author = el.commentAuthorInput.value.trim();
      const text = el.commentTextInput.value.trim();
      if (!text) return;

      if (existingAnn) {
        existingAnn.author = author;
        existingAnn.text = text;
      } else {
        const ann = {
          id: genId(),
          type: 'comment',
          x: Math.max(0, Math.min(0.76, x)),
          y: Math.max(0, Math.min(0.86, y)),
          w: 0.22,
          h: 0.11,
          author,
          text,
          color: '#fde68a',
          opacity: 0.96,
        };
        getPageAnnotations(origPageNum).push(ann);
      }
      state.pendingComment = null;
      el.commentModal.classList.add('hidden');
      pushHistory();
      renderAnnotationsForPage(origPageNum);
    });

    el.deleteCommentBtn.addEventListener('click', () => {
      if (!state.pendingComment?.existingAnn) return;
      const { origPageNum, existingAnn } = state.pendingComment;
      state.annotations[origPageNum] = getPageAnnotations(origPageNum).filter((a) => a.id !== existingAnn.id);
      if (state.selected?.id === existingAnn.id) state.selected = null;
      state.pendingComment = null;
      el.commentModal.classList.add('hidden');
      pushHistory();
      renderAnnotationsForPage(origPageNum);
      syncStyleUI();
    });

    // Add Password Modal Events
    el.addPasswordForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const p1 = el.newPdfPassword.value;
      const p2 = el.confirmPdfPassword.value;
      if (p1 !== p2) {
        showToast('Passwords do not match.', true);
        return;
      }
      el.addPasswordModal.classList.add('hidden');
      exportPasswordProtectedPdf(p1);
    });

    // Watermark Modal Events
    el.watermarkForm.addEventListener('submit', (e) => {
      e.preventDefault();
      state.watermark = {
        text: el.wmTextInput.value.trim() || 'CONFIDENTIAL',
        color: el.wmColorInput.value || '#64748b',
        fontSize: Number(el.wmSizeInput.value) || 48,
        opacity: Math.max(0.05, Math.min(0.95, Number(el.wmOpacityInput.value) / 100)),
        angle: Number(el.wmAngleInput.value) || -35,
        layout: el.wmLayoutSelect.value || 'center',
      };
      el.watermarkModal.classList.add('hidden');
      pushHistory();
      renderAllVisibleAnnotations();
      showToast('Watermark applied to all pages.');
    });

    el.removeWatermarkBtn.addEventListener('click', () => {
      if (!state.watermark) {
        el.watermarkModal.classList.add('hidden');
        return;
      }
      state.watermark = null;
      el.watermarkModal.classList.add('hidden');
      pushHistory();
      renderAllVisibleAnnotations();
      showToast('Watermark removed.');
    });

    // Capture Modal Events
    el.downloadCaptureBtn.addEventListener('click', () => {
      if (!state.lastCaptureDataUrl) return;
      const baseName = (state.currentFileName || 'document.pdf').replace(/\.pdf$/i, '');
      triggerFileDownload(state.lastCaptureDataUrl, `${baseName}-capture.png`);
    });

    el.copyCaptureBtn.addEventListener('click', async () => {
      if (!state.lastCaptureDataUrl) return;
      try {
        const res = await fetch(state.lastCaptureDataUrl);
        const blob = await res.blob();
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        showToast('Captured image copied to clipboard!');
      } catch {
        showToast('Clipboard copy blocked by browser. Use Download PNG instead.', true);
      }
    });

    // Cut Page Modal Events
    el.cutPageForm.addEventListener('submit', (e) => {
      e.preventDefault();
      el.cutPageModal.classList.add('hidden');
      cutPdfPages(
        el.cutModeSelect.value,
        Number(el.cutSectionsInput.value) || 2,
        el.cutScopeSelect.value
      );
    });

    // Merge Modal Events
    el.addMergeFilesBtn.addEventListener('click', () => el.mergeFilesInput.click());
    el.mergeFilesInput.addEventListener('change', (e) => {
      const files = Array.from(e.target.files || []);
      for (const f of files) {
        state.mergeFiles.push({ name: f.name, file: f });
      }
      renderMergeFileList();
      e.target.value = '';
    });
    el.mergeDownloadBtn.addEventListener('click', () => executeMergePdfs(false));
    el.mergeOpenBtn.addEventListener('click', () => executeMergePdfs(true));

    // OCR Modal Events
    el.runOcrBtn.addEventListener('click', runOcr);
    el.copyOcrBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(el.ocrResultText.value);
        showToast('OCR text copied to clipboard!');
      } catch {
        showToast('Could not copy text automatically.', true);
      }
    });
    el.downloadOcrBtn.addEventListener('click', downloadOcrOutput);

    // Translate Modal Events
    el.runTranslateBtn.addEventListener('click', runTranslatePdf);
    el.copyTranslateBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(el.trResultText.value);
        showToast('Translated text copied to clipboard!');
      } catch {
        showToast('Could not copy text automatically.', true);
      }
    });
    el.downloadTranslateTxtBtn.addEventListener('click', () => downloadTranslatedText('txt'));
    el.downloadTranslateDocBtn.addEventListener('click', () => downloadTranslatedText('doc'));

    // Style Controls
    el.editorToolbar.querySelectorAll('.swatch[data-color]').forEach((sw) => {
      sw.addEventListener('click', () => applyStyleChange({ color: sw.dataset.color }));
    });
    el.colorPicker.addEventListener('input', (e) => applyStyleChange({ color: e.target.value }, false));
    el.colorPicker.addEventListener('change', () => {
      if (state.selected) pushHistory();
    });

    el.fillNoneBtn.addEventListener('click', () => applyStyleChange({ fillColor: 'transparent' }));
    el.fillColorPicker.addEventListener('input', (e) => applyStyleChange({ fillColor: e.target.value }, false));
    el.fillColorPicker.addEventListener('change', () => {
      if (state.selected) pushHistory();
    });

    el.sizeRange.addEventListener('input', (e) => applyStyleChange({ strokeWidth: Number(e.target.value) }, false));
    el.sizeRange.addEventListener('change', () => {
      if (state.selected) pushHistory();
    });

    el.opacityRange.addEventListener('input', (e) =>
      applyStyleChange({ opacity: Number(e.target.value) / 100 }, false)
    );
    el.opacityRange.addEventListener('change', () => {
      if (state.selected) pushHistory();
    });

    el.fontFamilySelect.addEventListener('change', (e) => applyStyleChange({ fontFamily: e.target.value }));
    el.fontSizeSelect.addEventListener('change', (e) => applyStyleChange({ fontSize: Number(e.target.value) }));
    el.fontBoldBtn.addEventListener('click', () => {
      const sel = getSelectedAnnotation();
      const next = !(sel ? sel.bold : state.style.bold);
      applyStyleChange({ bold: next });
    });
    el.fontItalicBtn.addEventListener('click', () => {
      const sel = getSelectedAnnotation();
      const next = !(sel ? sel.italic : state.style.italic);
      applyStyleChange({ italic: next });
    });

    el.duplicateSelBtn.addEventListener('click', duplicateSelectedAnnotation);
    el.deleteSelBtn.addEventListener('click', deleteSelectedAnnotation);

    // Search
    let searchDebounce = null;
    el.searchToggleBtn.addEventListener('click', openSearchBar);
    el.searchCloseBtn.addEventListener('click', () => {
      el.searchBar.classList.add('hidden');
      el.searchInput.value = '';
      clearSearch();
    });
    el.searchInput.addEventListener('input', (e) => {
      clearTimeout(searchDebounce);
      const val = e.target.value;
      if (!val.trim()) {
        clearSearch();
        return;
      }
      searchDebounce = setTimeout(() => runSearch(val), 120);
    });
    el.searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        jumpToSearchMatch(state.searchIndex + (e.shiftKey ? -1 : 1));
      }
    });
    el.searchPrevBtn.addEventListener('click', () => jumpToSearchMatch(state.searchIndex - 1));
    el.searchNextBtn.addEventListener('click', () => jumpToSearchMatch(state.searchIndex + 1));

    // Download, Print, Fullscreen, Theme
    el.downloadBtn.addEventListener('click', downloadPdf);
    el.printBtn.addEventListener('click', printPdf);
    el.fullscreenBtn.addEventListener('click', () => {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
      else document.exitFullscreen?.();
    });
    el.themeBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });

    // Scroll spy & Ctrl/Cmd+Wheel zoom
    el.viewerContainer.addEventListener('scroll', handleViewportScroll, { passive: true });
    el.viewerContainer.addEventListener(
      'wheel',
      (e) => {
        if ((e.ctrlKey || e.metaKey) && state.pdfDoc) {
          e.preventDefault();
          stepZoom(e.deltaY < 0 ? 0.15 : -0.15);
        }
      },
      { passive: false }
    );

    // Resize re-fit
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      if (!state.pdfDoc || state.zoomMode === 'custom') return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(async () => {
        await computeInitialScale();
        await buildPageSlots();
      }, 200);
    });

    // Drag & Drop PDF files anywhere (ignore internal thumbnail drags)
    let dragDepth = 0;
    const isExternalFileDrag = (e) =>
      !state.isDraggingThumb && Array.from(e.dataTransfer?.types || []).includes('Files');

    window.addEventListener('dragenter', (e) => {
      if (!isExternalFileDrag(e)) return;
      e.preventDefault();
      dragDepth++;
      el.dragOverlay.classList.remove('hidden');
    });
    window.addEventListener('dragover', (e) => {
      if (!isExternalFileDrag(e)) return;
      e.preventDefault();
    });
    window.addEventListener('dragleave', (e) => {
      if (!isExternalFileDrag(e)) return;
      e.preventDefault();
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) el.dragOverlay.classList.add('hidden');
    });
    window.addEventListener('drop', (e) => {
      if (!isExternalFileDrag(e)) return;
      e.preventDefault();
      dragDepth = 0;
      el.dragOverlay.classList.add('hidden');
      const file = e.dataTransfer?.files?.[0];
      if (file) loadPdfFromFile(file);
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      const tag = document.activeElement?.tagName;
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f' && state.pdfDoc) {
        e.preventDefault();
        openSearchBar();
        return;
      }

      if (!inInput && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c' && state.pdfDoc) {
        const selectedText = window.getSelection()?.toString().trim();
        if (selectedText) {
          // Let native browser copy run and also show confirmation toast
          copySelectionOrAnnotation(selectedText);
          return;
        }
        if (state.selected) {
          e.preventDefault();
          copySelectionOrAnnotation('');
          return;
        }
      }

      if (!inInput && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && state.editMode) {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }

      if (!inInput && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y' && state.editMode) {
        e.preventDefault();
        redo();
        return;
      }

      if (e.key === 'Escape') {
        [
          el.urlModal,
          el.signModal,
          el.commentModal,
          el.addPasswordModal,
          el.watermarkModal,
          el.captureModal,
          el.cutPageModal,
          el.mergeModal,
          el.ocrModal,
          el.translateModal,
          el.customizeToolbarModal,
        ].forEach((m) => m.classList.add('hidden'));
        el.searchBar.classList.add('hidden');
        el.searchInput.value = '';
        closeAllFloatingMenus();
        hideContextMenu();
        clearSearch();
        clearSelection();
        return;
      }

      if (inInput || !state.pdfDoc) return;

      if ((e.key === 'Delete' || e.key === 'Backspace') && state.selected) {
        e.preventDefault();
        deleteSelectedAnnotation();
        return;
      }

      if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goToPage(state.currentPage - 1);
      } else if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        goToPage(state.currentPage + 1);
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        stepZoom(0.2);
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        stepZoom(-0.2);
      } else if (e.key === '0') {
        e.preventDefault();
        setZoom('page-width');
      } else if (state.editMode) {
        const k = e.key.toLowerCase();
        if (k === 'v') setActiveTool('select');
        else if (k === 't') setActiveTool('text');
        else if (k === 'c') setActiveTool('comment');
        else if (k === 'h') setActiveTool('highlight');
        else if (k === 'd') setActiveTool('draw');
        else if (k === 'e') setActiveTool('erase');
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        rotate(90);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
