"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/dicom/index.ts
var dicom_exports = {};
__export(dicom_exports, {
  DicomViewer: () => DicomViewer,
  configureCornerstoneAuth: () => configureCornerstoneAuth,
  initCornerstone: () => initCornerstone
});
module.exports = __toCommonJS(dicom_exports);

// src/integrated-viewer/emr-detail/components/dicom-viewer.tsx
var import_react5 = require("react");
var import_core7 = require("@cornerstonejs/core");
var import_tools3 = require("@cornerstonejs/tools");
var import_Box = __toESM(require("@mui/material/Box"), 1);
var import_Stack = __toESM(require("@mui/material/Stack"), 1);
var import_Button = __toESM(require("@mui/material/Button"), 1);
var import_Dialog = __toESM(require("@mui/material/Dialog"), 1);
var import_Drawer = __toESM(require("@mui/material/Drawer"), 1);
var import_Skeleton = __toESM(require("@mui/material/Skeleton"), 1);
var import_styles6 = require("@mui/material/styles");
var import_ButtonBase = __toESM(require("@mui/material/ButtonBase"), 1);
var import_IconButton = __toESM(require("@mui/material/IconButton"), 1);
var import_Typography = __toESM(require("@mui/material/Typography"), 1);
var import_DialogTitle = __toESM(require("@mui/material/DialogTitle"), 1);
var import_DialogContent = __toESM(require("@mui/material/DialogContent"), 1);
var import_useMediaQuery = __toESM(require("@mui/material/useMediaQuery"), 1);
var import_CircularProgress = __toESM(require("@mui/material/CircularProgress"), 1);

// src/ui/icon.tsx
var import_react = require("react");
var import_react2 = require("@iconify/react");
var import_styles = require("@mui/material/styles");

// src/ui/icons.ts
var icons = {
  "eva:arrow-back-fill": {
    body: '<path fill="currentColor" d="M19 11H7.14l3.63-4.36a1 1 0 1 0-1.54-1.28l-5 6a1 1 0 0 0-.09.15c0 .05 0 .08-.07.13A1 1 0 0 0 4 12a1 1 0 0 0 .07.36c0 .05 0 .08.07.13a1 1 0 0 0 .09.15l5 6A1 1 0 0 0 10 19a1 1 0 0 0 .64-.23a1 1 0 0 0 .13-1.41L7.14 13H19a1 1 0 0 0 0-2"/>'
  },
  "eva:arrow-circle-up-outline": {
    body: '<path fill="currentColor" d="M12.71 7.29a1 1 0 0 0-.32-.21A1 1 0 0 0 12 7h-.1a.8.8 0 0 0-.27.06a.7.7 0 0 0-.19.11a1 1 0 0 0-.13.09l-3 2.86a1 1 0 0 0 1.38 1.45L11 10.34V16a1 1 0 0 0 2 0v-5.59l1.29 1.3a1 1 0 0 0 1.42 0a1 1 0 0 0 0-1.42Z"/><path fill="currentColor" d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2m0 18a8 8 0 1 1 8-8a8 8 0 0 1-8 8"/>'
  },
  "eva:arrow-down-fill": {
    body: '<path fill="currentColor" d="M12 17a1.72 1.72 0 0 1-1.33-.64l-4.21-5.1a2.1 2.1 0 0 1-.26-2.21A1.76 1.76 0 0 1 7.79 8h8.42a1.76 1.76 0 0 1 1.59 1.05a2.1 2.1 0 0 1-.26 2.21l-4.21 5.1A1.72 1.72 0 0 1 12 17"/>'
  },
  "eva:arrow-downward-fill": {
    body: '<path fill="currentColor" d="M18.77 13.36a1 1 0 0 0-1.41-.13L13 16.86V5a1 1 0 0 0-2 0v11.86l-4.36-3.63a1 1 0 1 0-1.28 1.54l6 5l.15.09l.13.07a1 1 0 0 0 .72 0l.13-.07l.15-.09l6-5a1 1 0 0 0 .13-1.41"/>'
  },
  "eva:arrow-forward-fill": {
    body: '<path fill="currentColor" d="M5 13h11.86l-3.63 4.36a1 1 0 0 0 1.54 1.28l5-6a1 1 0 0 0 .09-.15c0-.05.05-.08.07-.13A1 1 0 0 0 20 12a1 1 0 0 0-.07-.36c0-.05-.05-.08-.07-.13a1 1 0 0 0-.09-.15l-5-6A1 1 0 0 0 14 5a1 1 0 0 0-.64.23a1 1 0 0 0-.13 1.41L16.86 11H5a1 1 0 0 0 0 2"/>'
  },
  "eva:arrow-ios-back-fill": {
    body: '<path fill="currentColor" d="M13.83 19a1 1 0 0 1-.78-.37l-4.83-6a1 1 0 0 1 0-1.27l5-6a1 1 0 0 1 1.54 1.28L10.29 12l4.32 5.36a1 1 0 0 1-.78 1.64"/>'
  },
  "eva:arrow-ios-downward-fill": {
    body: '<path fill="currentColor" d="M12 16a1 1 0 0 1-.64-.23l-6-5a1 1 0 1 1 1.28-1.54L12 13.71l5.36-4.32a1 1 0 0 1 1.41.15a1 1 0 0 1-.14 1.46l-6 4.83A1 1 0 0 1 12 16"/>'
  },
  "eva:arrow-right-fill": {
    body: '<path fill="currentColor" d="M10.46 18a2.2 2.2 0 0 1-.91-.2a1.76 1.76 0 0 1-1.05-1.59V7.79A1.76 1.76 0 0 1 9.55 6.2a2.1 2.1 0 0 1 2.21.26l5.1 4.21a1.7 1.7 0 0 1 0 2.66l-5.1 4.21a2.06 2.06 0 0 1-1.3.46"/>'
  },
  "eva:arrow-upward-fill": {
    body: '<path fill="currentColor" d="M5.23 10.64a1 1 0 0 0 1.41.13L11 7.14V19a1 1 0 0 0 2 0V7.14l4.36 3.63a1 1 0 1 0 1.28-1.54l-6-5l-.15-.09l-.13-.07a1 1 0 0 0-.72 0l-.13.07l-.15.09l-6 5a1 1 0 0 0-.13 1.41"/>'
  },
  "eva:checkmark-fill": {
    body: '<path fill="currentColor" d="M9.86 18a1 1 0 0 1-.73-.32l-4.86-5.17a1 1 0 1 1 1.46-1.37l4.12 4.39l8.41-9.2a1 1 0 1 1 1.48 1.34l-9.14 10a1 1 0 0 1-.73.33Z"/>'
  },
  "eva:close-fill": {
    body: "<path fill='currentColor' d='M12 10.586l4.95-4.95 1.414 1.414L13.414 12l4.95 4.95-1.414 1.414L12 13.414l-4.95 4.95-1.414-1.414L10.586 12l-4.95-4.95L7.05 5.636z'/>"
  },
  "eva:copy-fill": {
    body: '<path fill="currentColor" d="M18 9h-3V5.67A2.68 2.68 0 0 0 12.33 3H5.67A2.68 2.68 0 0 0 3 5.67v6.66A2.68 2.68 0 0 0 5.67 15H9v3a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3v-6a3 3 0 0 0-3-3m-9 3v1H5.67a.67.67 0 0 1-.67-.67V5.67A.67.67 0 0 1 5.67 5h6.66a.67.67 0 0 1 .67.67V9h-1a3 3 0 0 0-3 3"/>'
  },
  "eva:external-link-fill": {
    body: '<path fill="currentColor" d="M20 11a1 1 0 0 0-1 1v6a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h6a1 1 0 0 0 0-2H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3v-6a1 1 0 0 0-1-1"/><path fill="currentColor" d="M16 5h1.58l-6.29 6.28a1 1 0 0 0 0 1.42a1 1 0 0 0 1.42 0L19 6.42V8a1 1 0 0 0 1 1a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1h-4a1 1 0 0 0 0 2"/>'
  },
  "eva:more-horizontal-fill": {
    body: '<circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/><circle cx="5" cy="12" r="2" fill="currentColor"/>'
  },
  "ic:round-fit-screen": {
    width: 24,
    height: 24,
    body: '<path fill="currentColor" d="M18 4h2c1.1 0 2 .9 2 2v2c0 .55-.45 1-1 1s-1-.45-1-1V6h-2c-.55 0-1-.45-1-1s.45-1 1-1M4 8V6h2c.55 0 1-.45 1-1s-.45-1-1-1H4c-1.1 0-2 .9-2 2v2c0 .55.45 1 1 1s1-.45 1-1m16 8v2h-2c-.55 0-1 .45-1 1s.45 1 1 1h2c1.1 0 2-.9 2-2v-2c0-.55-.45-1-1-1s-1 .45-1 1M6 18H4v-2c0-.55-.45-1-1-1s-1 .45-1 1v2c0 1.1.9 2 2 2h2c.55 0 1-.45 1-1s-.45-1-1-1M16 8H8c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2v-4c0-1.1-.9-2-2-2"/>'
  },
  "ic:round-gps-fixed": {
    width: 24,
    height: 24,
    body: '<path fill="currentColor" d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4s4-1.79 4-4s-1.79-4-4-4m8.94 3A8.994 8.994 0 0 0 13 3.06V2c0-.55-.45-1-1-1s-1 .45-1 1v1.06A8.994 8.994 0 0 0 3.06 11H2c-.55 0-1 .45-1 1s.45 1 1 1h1.06A8.994 8.994 0 0 0 11 20.94V22c0 .55.45 1 1 1s1-.45 1-1v-1.06A8.994 8.994 0 0 0 20.94 13H22c.55 0 1-.45 1-1s-.45-1-1-1zM12 19c-3.87 0-7-3.13-7-7s3.13-7 7-7s7 3.13 7 7s-3.13 7-7 7"/>'
  },
  "ic:round-restart-alt": {
    width: 24,
    height: 24,
    body: '<path fill="currentColor" d="M12 5V3.21c0-.45-.54-.67-.85-.35l-2.8 2.79c-.2.2-.2.51 0 .71l2.79 2.79c.32.31.86.09.86-.36V7c3.31 0 6 2.69 6 6c0 2.72-1.83 5.02-4.31 5.75c-.42.12-.69.52-.69.95c0 .65.62 1.16 1.25.97A7.99 7.99 0 0 0 20 13c0-4.42-3.58-8-8-8m-6 8c0-1.34.44-2.58 1.19-3.59c.3-.4.26-.95-.09-1.31c-.42-.42-1.14-.38-1.5.1a7.99 7.99 0 0 0 4.15 12.47c.63.19 1.25-.32 1.25-.97c0-.43-.27-.83-.69-.95C7.83 18.02 6 15.72 6 13"/>'
  },
  "ic:round-tune": {
    width: 24,
    height: 24,
    body: '<path fill="currentColor" d="M3 18c0 .55.45 1 1 1h5v-2H4c-.55 0-1 .45-1 1M3 6c0 .55.45 1 1 1h9V5H4c-.55 0-1 .45-1 1m10 14v-1h7c.55 0 1-.45 1-1s-.45-1-1-1h-7v-1c0-.55-.45-1-1-1s-1 .45-1 1v4c0 .55.45 1 1 1s1-.45 1-1M7 10v1H4c-.55 0-1 .45-1 1s.45 1 1 1h3v1c0 .55.45 1 1 1s1-.45 1-1v-4c0-.55-.45-1-1-1s-1 .45-1 1m14 2c0-.55-.45-1-1-1h-9v2h9c.55 0 1-.45 1-1m-5-3c.55 0 1-.45 1-1V7h3c.55 0 1-.45 1-1s-.45-1-1-1h-3V4c0-.55-.45-1-1-1s-1 .45-1 1v4c0 .55.45 1 1 1"/>'
  },
  "mdi:ambulance": {
    width: 24,
    height: 24,
    body: '<path fill="currentColor" d="M18 18.5a1.5 1.5 0 0 0 1.5-1.5a1.5 1.5 0 0 0-1.5-1.5a1.5 1.5 0 0 0-1.5 1.5a1.5 1.5 0 0 0 1.5 1.5m1.5-9H17V12h4.46zM6 18.5A1.5 1.5 0 0 0 7.5 17A1.5 1.5 0 0 0 6 15.5A1.5 1.5 0 0 0 4.5 17A1.5 1.5 0 0 0 6 18.5M20 8l3 4v5h-2a3 3 0 0 1-3 3a3 3 0 0 1-3-3H9a3 3 0 0 1-3 3a3 3 0 0 1-3-3H1V6c0-1.11.89-2 2-2h14v4zM8 6v3H5v2h3v3h2v-3h3V9h-3V6z"/>'
  },
  "mingcute:close-line": {
    body: '<g fill="none" fill-rule="evenodd"><path d="m12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z"/><path fill="currentColor" d="m12 13.414l5.657 5.657a1 1 0 0 0 1.414-1.414L13.414 12l5.657-5.657a1 1 0 0 0-1.414-1.414L12 10.586L6.343 4.929A1 1 0 0 0 4.93 6.343L10.586 12l-5.657 5.657a1 1 0 1 0 1.414 1.414z"/></g>'
  },
  "solar:bill-list-bold": {
    body: '<path fill="currentColor" fill-rule="evenodd" d="M7.245 2h9.51c1.159 0 1.738 0 2.206.163a3.05 3.05 0 0 1 1.881 1.936C21 4.581 21 5.177 21 6.37v14.004c0 .858-.985 1.314-1.608.744a.946.946 0 0 0-1.284 0l-.483.442a1.657 1.657 0 0 1-2.25 0a1.657 1.657 0 0 0-2.25 0a1.657 1.657 0 0 1-2.25 0a1.657 1.657 0 0 0-2.25 0a1.657 1.657 0 0 1-2.25 0l-.483-.442a.946.946 0 0 0-1.284 0c-.623.57-1.608.114-1.608-.744V6.37c0-1.193 0-1.79.158-2.27c.3-.913.995-1.629 1.881-1.937C5.507 2 6.086 2 7.245 2M7 6.75a.75.75 0 0 0 0 1.5h.5a.75.75 0 0 0 0-1.5zm3.5 0a.75.75 0 0 0 0 1.5H17a.75.75 0 0 0 0-1.5zM7 10.25a.75.75 0 0 0 0 1.5h.5a.75.75 0 0 0 0-1.5zm3.5 0a.75.75 0 0 0 0 1.5H17a.75.75 0 0 0 0-1.5zM7 13.75a.75.75 0 0 0 0 1.5h.5a.75.75 0 0 0 0-1.5zm3.5 0a.75.75 0 0 0 0 1.5H17a.75.75 0 0 0 0-1.5z" clip-rule="evenodd"/>'
  },
  "solar:bus-bold": {
    width: 24,
    height: 24,
    body: '<path fill="currentColor" fill-rule="evenodd" d="M12 2C8.22876 2 6.34315 2 5.17157 3.17157C4.10848 4.23467 4.01004 5.8857 4.00093 9H3C2.44772 9 2 9.44772 2 10V11C2 11.3148 2.14819 11.6111 2.4 11.8L4 13C4.00911 16.1143 4.10848 17.7653 5.17157 18.8284C5.41375 19.0706 5.68645 19.2627 6 19.4151V20.9999C6 21.5522 6.44772 21.9999 7 21.9999H8.5C9.05228 21.9999 9.5 21.5522 9.5 20.9999V19.9815C10.2271 20 11.0542 20 12 20C12.9458 20 13.7729 20 14.5 19.9815V20.9999C14.5 21.5522 14.9477 21.9999 15.5 21.9999H17C17.5523 21.9999 18 21.5522 18 20.9999V19.4151C18.3136 19.2627 18.5862 19.0706 18.8284 18.8284C19.8915 17.7653 19.9909 16.1143 20 13L21.6 11.8C21.8518 11.6111 22 11.3148 22 11V10C22 9.44772 21.5523 9 21 9H19.9991C19.99 5.8857 19.8915 4.23467 18.8284 3.17157C17.6569 2 15.7712 2 12 2ZM5.5 9.5C5.5 10.9142 5.5 11.6213 5.93934 12.0607C6.37868 12.5 7.08579 12.5 8.5 12.5H12H15.5C16.9142 12.5 17.6213 12.5 18.0607 12.0607C18.5 11.6213 18.5 10.9142 18.5 9.5V7C18.5 5.58579 18.5 4.87868 18.0607 4.43934C17.6213 4 16.9142 4 15.5 4H12H8.5C7.08579 4 6.37868 4 5.93934 4.43934C5.5 4.87868 5.5 5.58579 5.5 7V9.5ZM6.25 16C6.25 15.5858 6.58579 15.25 7 15.25H8.5C8.91421 15.25 9.25 15.5858 9.25 16C9.25 16.4142 8.91421 16.75 8.5 16.75H7C6.58579 16.75 6.25 16.4142 6.25 16ZM17.75 16C17.75 15.5858 17.4142 15.25 17 15.25H15.5C15.0858 15.25 14.75 15.5858 14.75 16C14.75 16.4142 15.0858 16.75 15.5 16.75H17C17.4142 16.75 17.75 16.4142 17.75 16Z" clip-rule="evenodd"/>'
  },
  "solar:chart-2-linear": {
    width: 24,
    height: 24,
    body: '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><path stroke-linejoin="round" d="M3 22H21"/><path d="M5 19C4.05719 19 3.58579 19 3.29289 18.7071C3 18.4142 3 17.9428 3 17V11C3 10.0572 3 9.58579 3.29289 9.29289C3.58579 9 4.05719 9 5 9C5.94281 9 6.41421 9 6.70711 9.29289C7 9.58579 7 10.0572 7 11V17C7 17.9428 7 18.4142 6.70711 18.7071C6.41421 19 5.94281 19 5 19Z"/><path d="M12 19C11.0572 19 10.5858 19 10.2929 18.7071C10 18.4142 10 17.9428 10 17V7C10 6.05719 10 5.58579 10.2929 5.29289C10.5858 5 11.0572 5 12 5C12.9428 5 13.4142 5 13.7071 5.29289C14 5.58579 14 6.05719 14 7V17C14 17.9428 14 18.4142 13.7071 18.7071C13.4142 19 12.9428 19 12 19Z"/><path d="M19 19C18.0572 19 17.5858 19 17.2929 18.7071C17 18.4142 17 17.9428 17 17V4C17 3.05719 17 2.58579 17.2929 2.29289C17.5858 2 18.0572 2 19 2C19.9428 2 20.4142 2 20.7071 2.29289C21 2.58579 21 3.05719 21 4V17C21 17.9428 21 18.4142 20.7071 18.7071C20.4142 19 19.9428 19 19 19Z"/></g>'
  },
  "solar:chat-round-dots-bold": {
    body: '<path fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" d="M22 12C22 17.523 17.523 22 12 22C10.4551 22.002 8.93095 21.6446 7.548 20.956C7.19414 20.7727 6.78538 20.7254 6.399 20.823L4.173 21.419C3.95267 21.4778 3.72075 21.4776 3.50053 21.4184C3.2803 21.3593 3.07951 21.2432 2.91831 21.0819C2.75712 20.9206 2.64119 20.7197 2.58216 20.4995C2.52312 20.2792 2.52307 20.0473 2.582 19.827L3.177 17.601C3.28 17.216 3.221 16.809 3.043 16.453C2.376 15.112 2 13.6 2 12C2 6.477 6.477 2 12 2C17.523 2 22 6.477 22 12ZM15.2929 12.7071C15.1054 12.5196 15 12.2652 15 12C15 11.7348 15.1054 11.4804 15.2929 11.2929C15.4804 11.1054 15.7348 11 16 11C16.2652 11 16.5196 11.1054 16.7071 11.2929C16.8946 11.4804 17 11.7348 17 12C17 12.2652 16.8946 12.5196 16.7071 12.7071C16.5196 12.8946 16.2652 13 16 13C15.7348 13 15.4804 12.8946 15.2929 12.7071ZM11.2929 12.7071C11.1054 12.5196 11 12.2652 11 12C11 11.7348 11.1054 11.4804 11.2929 11.2929C11.4804 11.1054 11.7348 11 12 11C12.2652 11 12.5196 11.1054 12.7071 11.2929C12.8946 11.4804 13 11.7348 13 12C13 12.2652 12.8946 12.5196 12.7071 12.7071C12.5196 12.8946 12.2652 13 12 13C11.7348 13 11.4804 12.8946 11.2929 12.7071ZM7.29289 12.7071C7.10536 12.5196 7 12.2652 7 12C7 11.7348 7.10536 11.4804 7.29289 11.2929C7.48043 11.1054 7.73478 11 8 11C8.26522 11 8.51957 11.1054 8.70711 11.2929C8.89464 11.4804 9 11.7348 9 12C9 12.2652 8.89464 12.5196 8.70711 12.7071C8.51957 12.8946 8.26522 13 8 13C7.73478 13 7.48043 12.8946 7.29289 12.7071Z" />'
  },
  "solar:check-circle-bold": {
    body: '<path fill="currentColor" fill-rule="evenodd" d="M22 12c0 5.523-4.477 10-10 10S2 17.523 2 12S6.477 2 12 2s10 4.477 10 10m-5.97-3.03a.75.75 0 0 1 0 1.06l-5 5a.75.75 0 0 1-1.06 0l-2-2a.75.75 0 1 1 1.06-1.06l1.47 1.47l2.235-2.235L14.97 8.97a.75.75 0 0 1 1.06 0" clip-rule="evenodd"/>'
  },
  "solar:clock-circle-bold": {
    body: '<path fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" d="M12 22C17.523 22 22 17.523 22 12C22 6.477 17.523 2 12 2C6.477 2 2 6.477 2 12C2 17.523 6.477 22 12 22ZM12.5303 7.46967C12.3897 7.32902 12.1989 7.25 12 7.25C11.8011 7.25 11.6103 7.32902 11.4697 7.46967C11.329 7.61032 11.25 7.80109 11.25 8V12C11.2502 12.1988 11.3293 12.3895 11.47 12.53L13.97 15.03C14.0387 15.1037 14.1215 15.1628 14.2135 15.2038C14.3055 15.2448 14.4048 15.2668 14.5055 15.2686C14.6062 15.2704 14.7062 15.2518 14.7996 15.2141C14.893 15.1764 14.9778 15.1203 15.049 15.049C15.1203 14.9778 15.1764 14.893 15.2141 14.7996C15.2518 14.7062 15.2704 14.6062 15.2686 14.5055C15.2668 14.4048 15.2448 14.3055 15.2038 14.2135C15.1628 14.1215 15.1037 14.0387 15.03 13.97L12.75 11.69V8C12.75 7.80109 12.671 7.61032 12.5303 7.46967Z"/>'
  },
  "solar:close-circle-bold": {
    body: '<path fill="currentColor" fill-rule="evenodd" d="M22 12c0 5.523-4.477 10-10 10S2 17.523 2 12S6.477 2 12 2s10 4.477 10 10M8.97 8.97a.75.75 0 0 1 1.06 0L12 10.94l1.97-1.97a.75.75 0 0 1 1.06 1.06L13.06 12l1.97 1.97a.75.75 0 0 1-1.06 1.06L12 13.06l-1.97 1.97a.75.75 0 0 1-1.06-1.06L10.94 12l-1.97-1.97a.75.75 0 0 1 0-1.06" clip-rule="evenodd"/>'
  },
  "solar:danger-bold": {
    body: '<path fill="currentColor" fill-rule="evenodd" d="M7.843 3.802C9.872 2.601 10.886 2 12 2s2.128.6 4.157 1.802l.686.406c2.029 1.202 3.043 1.803 3.6 2.792c.557.99.557 2.19.557 4.594v.812c0 2.403 0 3.605-.557 4.594s-1.571 1.59-3.6 2.791l-.686.407C14.128 21.399 13.114 22 12 22s-2.128-.6-4.157-1.802l-.686-.407c-2.029-1.2-3.043-1.802-3.6-2.791C3 16.01 3 14.81 3 12.406v-.812C3 9.19 3 7.989 3.557 7s1.571-1.59 3.6-2.792zM13 16a1 1 0 1 1-2 0a1 1 0 0 1 2 0m-1-9.75a.75.75 0 0 1 .75.75v6a.75.75 0 0 1-1.5 0V7a.75.75 0 0 1 .75-.75" clip-rule="evenodd"/>'
  },
  "solar:danger-triangle-bold": {
    body: '<path fill="currentColor" fill-rule="evenodd" d="M5.312 10.762C8.23 5.587 9.689 3 12 3s3.77 2.587 6.688 7.762l.364.644c2.425 4.3 3.638 6.45 2.542 8.022S17.786 21 12.364 21h-.728c-5.422 0-8.134 0-9.23-1.572s.117-3.722 2.542-8.022zM12 7.25a.75.75 0 0 1 .75.75v5a.75.75 0 0 1-1.5 0V8a.75.75 0 0 1 .75-.75M12 17a1 1 0 1 0 0-2a1 1 0 0 0 0 2" clip-rule="evenodd"/>'
  },
  "solar:double-alt-arrow-right-bold-duotone": {
    body: '<path fill="currentColor" d="M6.25 19a.75.75 0 0 0 1.32.488l6-7a.75.75 0 0 0 0-.976l-6-7A.75.75 0 0 0 6.25 5z" opacity="0.4"/><path fill="currentColor" fill-rule="evenodd" d="M10.512 19.57a.75.75 0 0 1-.081-1.058L16.012 12l-5.581-6.512a.75.75 0 1 1 1.139-.976l6 7a.75.75 0 0 1 0 .976l-6 7a.75.75 0 0 1-1.058.082" clip-rule="evenodd"/>'
  },
  "solar:download-linear": {
    body: '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><path d="M17 9.002c2.175.012 3.353.109 4.121.877C22 10.758 22 12.172 22 15v1c0 2.829 0 4.243-.879 5.122C20.243 22 18.828 22 16 22H8c-2.828 0-4.243 0-5.121-.878C2 20.242 2 18.829 2 16v-1c0-2.828 0-4.242.879-5.121c.768-.768 1.946-.865 4.121-.877"/><path stroke-linejoin="round" d="M12 2v13m0 0l-3-3.5m3 3.5l3-3.5"/></g>'
  },
  "solar:file-text-bold": {
    body: '<path fill="currentColor" fill-rule="evenodd" d="M14 22h-4c-3.771 0-5.657 0-6.828-1.172S2 17.771 2 14v-4c0-3.771 0-5.657 1.172-6.828S6.239 2 10.03 2c.606 0 1.091 0 1.5.017q-.02.12-.02.244l-.01 2.834c0 1.097 0 2.067.105 2.848c.114.847.375 1.694 1.067 2.386c.69.69 1.538.952 2.385 1.066c.781.105 1.751.105 2.848.105h4.052c.043.534.043 1.19.043 2.063V14c0 3.771 0 5.657-1.172 6.828S17.771 22 14 22m-8.75-7.5a.75.75 0 0 1 .75-.75h8a.75.75 0 0 1 0 1.5H6a.75.75 0 0 1-.75-.75m0 3.5a.75.75 0 0 1 .75-.75h5.5a.75.75 0 0 1 0 1.5H6a.75.75 0 0 1-.75-.75" clip-rule="evenodd"/><path fill="currentColor" d="m19.352 7.617l-3.96-3.563c-1.127-1.015-1.69-1.523-2.383-1.788L13 5c0 2.357 0 3.536.732 4.268S15.643 10 18 10h3.58c-.362-.704-1.012-1.288-2.228-2.383"/>'
  },
  "solar:heart-bold": {
    body: '<path fill="currentColor" d="M2 9.137C2 14 6.02 16.591 8.962 18.911C10 19.729 11 20.5 12 20.5s2-.77 3.038-1.59C17.981 16.592 22 14 22 9.138S16.5.825 12 5.501C7.5.825 2 4.274 2 9.137"/>'
  },
  "solar:info-circle-bold": {
    body: '<path fill="currentColor" fill-rule="evenodd" d="M22 12c0 5.523-4.477 10-10 10S2 17.523 2 12S6.477 2 12 2s10 4.477 10 10m-10 5.75a.75.75 0 0 0 .75-.75v-6a.75.75 0 0 0-1.5 0v6c0 .414.336.75.75.75M12 7a1 1 0 1 1 0 2a1 1 0 0 1 0-2" clip-rule="evenodd"/>'
  },
  "solar:pulse-bold": {
    body: '<path fill="currentColor" fill-rule="evenodd" d="M3.464 3.464C2 4.93 2 7.286 2 12s0 7.071 1.464 8.535C4.93 22 7.286 22 12 22s7.071 0 8.535-1.465C22 19.072 22 16.714 22 12s0-7.071-1.465-8.536C19.072 2 16.714 2 12 2S4.929 2 3.464 3.464m11.635 8.63c-.184-.302-.365-.597-.541-.807c-.187-.224-.515-.532-1.017-.512s-.804.353-.973.591c-.159.225-.315.532-.475.848l-1.988 3.92q-.11.22-.193.377l-.238-.351l-.176-.266a11 11 0 0 0-.557-.788a2.2 2.2 0 0 0-.682-.59a2.2 2.2 0 0 0-.87-.24c-.272-.026-.597-.026-.964-.026H5a.75.75 0 0 0 0 1.5h1.394c.407 0 .661 0 .856.019c.18.017.254.044.301.07c.047.025.111.07.225.211c.123.152.265.363.49.702l.187.279c.188.283.373.56.553.759c.192.213.522.497 1.01.468c.486-.029.78-.35.947-.584c.154-.219.305-.517.459-.82l1.987-3.918q.117-.23.203-.395q.1.158.233.377l.654 1.068c.2.327.378.616.55.844c.186.247.399.469.692.633s.593.23.901.26c.284.027.623.027 1.006.027H19a.75.75 0 0 0 0-1.5h-1.32c-.424 0-.69 0-.894-.02c-.188-.019-.264-.049-.312-.076c-.049-.027-.114-.076-.227-.227c-.124-.163-.263-.39-.485-.752z" clip-rule="evenodd"/>'
  },
  "solar:restart-bold": {
    body: '<path fill="currentColor" d="M18.258 3.508a.75.75 0 0 1 .463.693v4.243a.75.75 0 0 1-.75.75h-4.243a.75.75 0 0 1-.53-1.28L14.8 6.31a7.25 7.25 0 1 0 4.393 5.783a.75.75 0 0 1 1.488-.187A8.75 8.75 0 1 1 15.93 5.18l1.51-1.51a.75.75 0 0 1 .817-.162"/>'
  },
  "solar:restart-linear": {
    body: '<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="m18.364 8.05l-.707-.707a8 8 0 1 0 2.28 4.658m-1.573-3.95h-4.243m4.243 0V3.807"/>'
  },
  "solar:smartphone-2-bold": {
    body: '<path fill="currentColor" fill-rule="evenodd" d="M5.172 3.172C4 4.343 4 6.229 4 10v4c0 3.771 0 5.657 1.172 6.828S8.229 22 12 22s5.657 0 6.828-1.172S20 17.771 20 14v-4c0-3.771 0-5.657-1.172-6.828S15.771 2 12 2S6.343 2 5.172 3.172M9 4.25a.75.75 0 0 0 0 1.5h6a.75.75 0 0 0 0-1.5zM12 19a2 2 0 1 0 0-4a2 2 0 0 0 0 4" clip-rule="evenodd"/>'
  },
  "solar:thermometer-bold": {
    width: 24,
    height: 24,
    body: '<path fill="currentColor" fill-rule="evenodd" d="M5.96229 20.1739L5.57866 20.5576C4.98875 21.1475 4.03233 21.1475 3.44243 20.5576C2.85252 19.9677 2.85252 19.0112 3.44243 18.4213L3.82606 18.0377C4.25869 17.6051 4.47121 16.9992 4.40364 16.3911L4.31485 15.592C4.2135 14.6799 4.53228 13.7711 5.18123 13.1222L14.1236 4.17981C15.6967 2.60673 18.2471 2.60673 19.8202 4.17981C21.3933 5.75288 21.3933 8.30334 19.8202 9.87642L18.9265 10.7701L17.626 9.46967C17.3331 9.17678 16.8583 9.17678 16.5654 9.46967C16.2725 9.76256 16.2725 10.2374 16.5654 10.5303L17.8658 11.8308L15.7271 13.9696L14.4266 12.6691C14.1337 12.3762 13.6588 12.3762 13.3659 12.6691C13.0731 12.962 13.0731 13.4369 13.3659 13.7298L14.6664 15.0302L12.5178 17.1788L11.2173 15.8784C10.9244 15.5855 10.4496 15.5855 10.1567 15.8784C9.86379 16.1713 9.86379 16.6461 10.1567 16.939L11.4571 18.2395L10.8778 18.8188C10.2289 19.4677 9.32013 19.7865 8.40799 19.6851L7.60886 19.5964C7.00076 19.5288 6.39492 19.7413 5.96229 20.1739ZM16.0303 9.03033C16.3232 8.73744 16.3232 8.26256 16.0303 7.96967C15.7374 7.67678 15.2626 7.67678 14.9697 7.96967L8.46967 14.4697C8.17678 14.7626 8.17678 15.2374 8.46967 15.5303C8.76256 15.8232 9.23744 15.8232 9.53033 15.5303L16.0303 9.03033Z" clip-rule="evenodd"/>'
  },
  "solar:transfer-horizontal-bold-duotone": {
    body: '<path fill="currentColor" d="M10.25 4a.75.75 0 0 0-1.303-.507l-5.5 6A.75.75 0 0 0 4 10.75h16a.75.75 0 0 0 0-1.5h-9.75z"/><path fill="currentColor" d="M13.75 20v-5.25H4a.75.75 0 0 1 0-1.5h16a.75.75 0 0 1 .553 1.257l-5.5 6A.75.75 0 0 1 13.75 20" opacity="0.4"/>'
  },
  "solar:user-bold": {
    body: '<circle cx="12" cy="6" r="4" fill="currentColor"/><path fill="currentColor" d="M20 17.5c0 2.485 0 4.5-8 4.5s-8-2.015-8-4.5S7.582 13 12 13s8 2.015 8 4.5"/>'
  },
  "solar:verified-check-bold": {
    body: '<path fill="currentColor" fill-rule="evenodd" d="M9.592 3.2a6 6 0 0 1-.495.399c-.298.2-.633.338-.985.408c-.153.03-.313.043-.632.068c-.801.064-1.202.096-1.536.214a2.71 2.71 0 0 0-1.655 1.655c-.118.334-.15.735-.214 1.536a6 6 0 0 1-.068.632c-.07.352-.208.687-.408.985c-.087.13-.191.252-.399.495c-.521.612-.782.918-.935 1.238c-.353.74-.353 1.6 0 2.34c.153.32.414.626.935 1.238c.208.243.312.365.399.495c.2.298.338.633.408.985c.03.153.043.313.068.632c.064.801.096 1.202.214 1.536a2.71 2.71 0 0 0 1.655 1.655c.334.118.735.15 1.536.214c.319.025.479.038.632.068c.352.07.687.209.985.408c.13.087.252.191.495.399c.612.521.918.782 1.238.935c.74.353 1.6.353 2.34 0c.32-.153.626-.414 1.238-.935c.243-.208.365-.312.495-.399c.298-.2.633-.338.985-.408c.153-.03.313-.043.632-.068c.801-.064 1.202-.096 1.536-.214a2.71 2.71 0 0 0 1.655-1.655c.118-.334.15-.735.214-1.536c.025-.319.038-.479.068-.632c.07-.352.209-.687.408-.985c.087-.13.191-.252.399-.495c.521-.612.782-.918.935-1.238c.353-.74.353-1.6 0-2.34c-.153-.32-.414-.626-.935-1.238a6 6 0 0 1-.399-.495a2.7 2.7 0 0 1-.408-.985a6 6 0 0 1-.068-.632c-.064-.801-.096-1.202-.214-1.536a2.71 2.71 0 0 0-1.655-1.655c-.334-.118-.735-.15-1.536-.214a6 6 0 0 1-.632-.068a2.7 2.7 0 0 1-.985-.408a6 6 0 0 1-.495-.399c-.612-.521-.918-.782-1.238-.935a2.71 2.71 0 0 0-2.34 0c-.32.153-.626.414-1.238.935m6.781 6.663a.814.814 0 0 0-1.15-1.15l-4.85 4.85l-1.596-1.595a.814.814 0 0 0-1.15 1.15l2.17 2.17a.814.814 0 0 0 1.15 0z" clip-rule="evenodd"/>'
  },
  "solar:waterdrops-bold": {
    width: 24,
    height: 24,
    body: '<path fill="currentColor" d="M10 17.8333C10 20.1345 8.20914 22 6 22C3.79086 22 2 20.1345 2 17.8333C2 16.3935 3.56593 14.4718 4.73823 13.2349C5.43222 12.5026 6.56778 12.5026 7.26177 13.2349C8.43407 14.4718 10 16.3935 10 17.8333Z"/><path fill="currentColor" d="M22 17.8333C22 20.1345 20.2091 22 18 22C15.7909 22 14 20.1345 14 17.8333C14 16.3935 15.5659 14.4718 16.7382 13.2349C17.4322 12.5026 18.5678 12.5026 19.2618 13.2349C20.4341 14.4718 22 16.3935 22 17.8333Z"/><path fill="currentColor" d="M16 7.83331C16 10.1345 14.2091 12 12 12C9.79086 12 8 10.1345 8 7.83331C8 6.39349 9.56593 4.47177 10.7382 3.23485C11.4322 2.50261 12.5678 2.50261 13.2618 3.23485C14.4341 4.47177 16 6.39349 16 7.83331Z"/>'
  },
  "solar:wind-bold": {
    width: 24,
    height: 24,
    body: '<path fill="currentColor" fill-rule="evenodd" d="M6.25 5.5C6.25 3.70508 7.70507 2.25 9.5 2.25C11.2949 2.25 12.75 3.70507 12.75 5.5C12.75 7.29493 11.2949 8.75 9.5 8.75H3C2.58579 8.75 2.25 8.41421 2.25 8C2.25 7.58579 2.58579 7.25 3 7.25H9.5C10.4665 7.25 11.25 6.4665 11.25 5.5C11.25 4.5335 10.4665 3.75 9.5 3.75C8.5335 3.75 7.75 4.5335 7.75 5.5V5.85714C7.75 6.27136 7.41421 6.60714 7 6.60714C6.58579 6.60714 6.25 6.27136 6.25 5.85714V5.5ZM14.25 7.5C14.25 5.15279 16.1528 3.25 18.5 3.25C20.8472 3.25 22.75 5.15279 22.75 7.5C22.75 9.84721 20.8472 11.75 18.5 11.75H2C1.58579 11.75 1.25 11.4142 1.25 11C1.25 10.5858 1.58579 10.25 2 10.25H18.5C20.0188 10.25 21.25 9.01878 21.25 7.5C21.25 5.98122 20.0188 4.75 18.5 4.75C16.9812 4.75 15.75 5.98122 15.75 7.5V8C15.75 8.41421 15.4142 8.75 15 8.75C14.5858 8.75 14.25 8.41421 14.25 8V7.5ZM3.25 14C3.25 13.5858 3.58579 13.25 4 13.25H18.5C20.8472 13.25 22.75 15.1528 22.75 17.5C22.75 19.8472 20.8472 21.75 18.5 21.75C16.1528 21.75 14.25 19.8472 14.25 17.5V17C14.25 16.5858 14.5858 16.25 15 16.25C15.4142 16.25 15.75 16.5858 15.75 17V17.5C15.75 19.0188 16.9812 20.25 18.5 20.25C20.0188 20.25 21.25 19.0188 21.25 17.5C21.25 15.9812 20.0188 14.75 18.5 14.75H4C3.58579 14.75 3.25 14.4142 3.25 14Z" clip-rule="evenodd"/>'
  }
};

// src/ui/icon.tsx
var import_jsx_runtime = require("react/jsx-runtime");
var registered = false;
function registerIcons() {
  if (registered) return;
  Object.entries(icons).forEach(
    ([name, data]) => (0, import_react2.addIcon)(name, { width: 24, height: 24, ...data })
  );
  registered = true;
}
function Icon({ icon, width = 20, height, sx, ...other }) {
  const id = (0, import_react.useId)();
  registerIcons();
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
    IconRoot,
    {
      ssr: true,
      id,
      icon,
      sx: [
        { width, height: height ?? width, flexShrink: 0, display: "inline-flex" },
        ...Array.isArray(sx) ? sx : [sx]
      ],
      ...other
    }
  );
}
var IconRoot = (0, import_styles.styled)(import_react2.Icon)``;

// src/provider/ice-kit-provider.tsx
var import_react3 = require("react");
var import_styles3 = require("@mui/material/styles");
var import_ScopedCssBaseline = __toESM(require("@mui/material/ScopedCssBaseline"), 1);

// src/tokens/theme/core.ts
var import_styles2 = require("@mui/material/styles");
var grey = {
  50: "#FCFDFD",
  100: "#F9FAFB",
  200: "#F4F6F8",
  300: "#DFE3E8",
  400: "#C4CDD5",
  500: "#919EAB",
  600: "#637381",
  700: "#454F5B",
  800: "#1C252E",
  900: "#141A21"
};
var color = (lighter, light, main, dark, darker, contrastText = "#FFFFFF") => ({
  lighter,
  light,
  main,
  dark,
  darker,
  contrastText
});
var base = {
  primary: color("#C8FAD6", "#5BE49B", "#00A76F", "#007867", "#004B50"),
  secondary: color("#EFD6FF", "#C684FF", "#8E33FF", "#5119B7", "#27097A"),
  info: color("#CAFDF5", "#61F3F3", "#00B8D9", "#006C9C", "#003768"),
  success: color("#D3FCD2", "#77ED8B", "#22C55E", "#118D57", "#065E49"),
  warning: color("#FFF5CC", "#FFD666", "#FFAB00", "#B76E00", "#7A4100", "#1C252E"),
  error: color("#FFE9D5", "#FFAC82", "#FF5630", "#B71D18", "#7A0916")
};
var rem = (px) => `${px / 16}rem`;
var primaryFont = "'Public Sans Variable', 'Public Sans', system-ui, -apple-system, 'Segoe UI', sans-serif";
var secondaryFont = "'Barlow', 'Public Sans Variable', system-ui, sans-serif";
var bp = (0, import_styles2.createTheme)().breakpoints;
var responsive = (o) => Object.fromEntries(
  Object.entries(o).map(([k, v]) => [bp.up(k), { fontSize: rem(v) }])
);
var typography = {
  fontFamily: primaryFont,
  fontSecondaryFamily: secondaryFont,
  fontWeightLight: "300",
  fontWeightRegular: "400",
  fontWeightMedium: "500",
  fontWeightSemiBold: "600",
  fontWeightBold: "700",
  h1: {
    fontFamily: secondaryFont,
    fontWeight: 800,
    lineHeight: 80 / 64,
    fontSize: rem(40),
    ...responsive({ sm: 52, md: 58, lg: 64 })
  },
  h2: {
    fontFamily: secondaryFont,
    fontWeight: 800,
    lineHeight: 64 / 48,
    fontSize: rem(32),
    ...responsive({ sm: 40, md: 44, lg: 48 })
  },
  h3: {
    fontFamily: secondaryFont,
    fontWeight: 700,
    lineHeight: 1.5,
    fontSize: rem(24),
    ...responsive({ sm: 26, md: 30, lg: 32 })
  },
  h4: { fontWeight: 700, lineHeight: 1.5, fontSize: rem(20), ...responsive({ md: 24 }) },
  h5: { fontWeight: 700, lineHeight: 1.5, fontSize: rem(18), ...responsive({ sm: 19 }) },
  h6: { fontWeight: 600, lineHeight: 28 / 18, fontSize: rem(17), ...responsive({ sm: 18 }) },
  subtitle1: { fontWeight: 600, lineHeight: 1.5, fontSize: rem(16) },
  subtitle2: { fontWeight: 600, lineHeight: 22 / 14, fontSize: rem(14) },
  body1: { lineHeight: 1.5, fontSize: rem(16) },
  body2: { lineHeight: 22 / 14, fontSize: rem(14) },
  caption: { lineHeight: 1.5, fontSize: rem(12) },
  overline: { fontWeight: 700, lineHeight: 1.5, fontSize: rem(12), textTransform: "uppercase" },
  button: { fontWeight: 700, lineHeight: 24 / 14, fontSize: rem(14), textTransform: "unset" }
};
function customShadows(theme) {
  const dark = theme.palette.mode === "dark";
  const c = dark ? "#000000" : grey[500];
  const p = (col) => `0 8px 16px 0 ${(0, import_styles2.alpha)(col, 0.24)}`;
  return {
    z1: `0 1px 2px 0 ${(0, import_styles2.alpha)(c, 0.16)}`,
    z4: `0 4px 8px 0 ${(0, import_styles2.alpha)(c, 0.16)}`,
    z8: `0 8px 16px 0 ${(0, import_styles2.alpha)(c, 0.16)}`,
    z12: `0 12px 24px -4px ${(0, import_styles2.alpha)(c, 0.16)}`,
    z16: `0 16px 32px -4px ${(0, import_styles2.alpha)(c, 0.16)}`,
    z20: `0 20px 40px -4px ${(0, import_styles2.alpha)(c, 0.16)}`,
    z24: `0 24px 48px 0 ${(0, import_styles2.alpha)(c, 0.16)}`,
    dialog: `-40px 40px 80px -8px ${(0, import_styles2.alpha)("#000000", 0.24)}`,
    card: `0 0 2px 0 ${(0, import_styles2.alpha)(c, 0.2)}, 0 12px 24px -4px ${(0, import_styles2.alpha)(c, 0.12)}`,
    dropdown: `0 0 2px 0 ${(0, import_styles2.alpha)(c, 0.24)}, -20px 20px 40px -4px ${(0, import_styles2.alpha)(c, 0.24)}`,
    primary: p(base.primary.main),
    secondary: p(base.secondary.main),
    info: p(base.info.main),
    success: p(base.success.main),
    warning: p(base.warning.main),
    error: p(base.error.main)
  };
}

// src/provider/labels/tte.ts
var tteLabels = {
  "tte.cart.title": "Daftar TTE"
};

// src/provider/labels/cost.ts
var costLabels = {
  "cost.filter.hintSelected": "{count} komponen \xB7 sedang ditampilkan",
  "cost.filter.hintIdle": "{count} komponen \xB7 klik untuk menampilkan",
  "cost.invoiced": "Sudah masuk invoice",
  "cost.pending": "Belum masuk invoice",
  "cost.notYet": "Belum",
  "cost.allComponents": "Semua komponen",
  "cost.searchPlaceholder": "Cari kode atau deskripsi",
  "cost.noSearchMatch": "Tidak ada komponen yang cocok dengan pencarian",
  "cost.showingOf": "Menampilkan {visible} dari {total} komponen",
  "cost.showing": "Menampilkan {visible} komponen",
  "cost.subtotal": "Subtotal",
  "cost.summarySubtitle": "Per layanan: sudah dan belum masuk invoice",
  "cost.service": "Layanan",
  "cost.invoiceStatus": "Status invoice",
  "cost.covers": "Mencakup",
  "cost.detailTitle": "Rincian Biaya",
  "cost.summaryTitle": "Ringkasan Biaya",
  "cost.grandTotal": "Total Keseluruhan",
  "cost.componentsTitle": "Komponen Biaya",
  "cost.table.date": "Tanggal",
  "cost.table.code": "Kode",
  "cost.table.description": "Deskripsi",
  "cost.table.qty": "Qty",
  "cost.table.unitPrice": "Harga Satuan (Rp)",
  "cost.table.totalPrice": "Total (Rp)",
  "cost.table.action": "Aksi",
  "cost.table.total": "Total",
  "cost.invoiceTitle": "Invoice",
  "cost.invoice.date": "Tanggal",
  "cost.invoice.number": "No. Invoice",
  "cost.invoice.viewAction": "Lihat Invoice"
};

// src/provider/labels/claim.ts
var claimLabels = {
  // Claim Confidence Dock
  "claim.dock.statusFollowUpDiag": "Saran: Perlu Tindak Lanjut (Diagnosis < 100%)",
  "claim.dock.statusAppropriate": "Saran: Sesuai",
  "claim.dock.statusReview": "Saran: Perlu Ditinjau",
  "claim.dock.statusFollowUpRepair": "Saran: Perlu Tindak Lanjut / Perlu Perbaikan",
  "claim.dock.confidenceLevelTooltip": "Tingkat Keyakinan Klaim",
  "claim.dock.fulfilled": "Terpenuhi",
  "claim.dock.confidenceLevel": "Confidence Level",
  "claim.dock.collapse": "Ciutkan panel",
  "claim.dock.expand": "Perluas detail evaluasi",
  "claim.dock.hide": "Sembunyikan panel",
  "claim.dock.selfMatchingIntro": "Hasil self matching data klaim terhadap bukti rekam medis FHIR:",
  "claim.dock.diagnosisWarning": "Diagnosis klaim belum 100% terkonfirmasi di Condition FHIR. Seluruh kode diagnosis klaim disarankan sesuai bukti rekam medis.",
  // Claim Viewer
  "claim.noSep": "No SEP",
  "claim.noPeserta": "No Peserta",
  "claim.birthDate": "TANGGAL LAHIR",
  "claim.age": "UMUR",
  "claim.years": "TAHUN",
  "claim.gender": "JENIS KELAMIN",
  "claim.genderMale": "Laki-laki",
  "claim.genderFemale": "Perempuan",
  "claim.visitInfo": "Informasi Kunjungan",
  "claim.treatmentType": "JENIS RAWAT",
  "claim.outpatient": "Rawat Jalan",
  "claim.inpatient": "Rawat Inap",
  "claim.treatmentPeriod": "WAKTU PERAWATAN",
  "claim.los": "LOS",
  "claim.days": "hari",
  "claim.admitSource": "CARA MASUK",
  "claim.birthWeight": "BERAT LAHIR",
  "claim.gram": "gram",
  "claim.entitledClass": "KELAS HAK",
  "claim.classPrefix": "Kelas",
  "claim.upgradeClass": "NAIK KELAS",
  "claim.upgradeClassDays": "LAMA HARI NAIK KELAS",
  "claim.ventilator": "VENTILATOR",
  "claim.intensiveCare": "RAWAT INTENSIF",
  "claim.dpjp": "DPJP",
  "claim.dischargeStatus": "CARA PULANG",
  "claim.tariffType": "JENIS TARIF",
  "claim.tariffPrefix": "TARIF",
  "claim.inacbgDetail": "Detail INACBG",
  "claim.diagnosis": "DIAGNOSA",
  "claim.primary": "primary",
  "claim.secondary": "secondary",
  "claim.procedure": "PROSEDUR",
  "claim.inacbg": "INACBG",
  "claim.valueIdr": "NILAI IDR",
  "claim.subacute": "SUB ACUTE",
  "claim.chronic": "CHRONIC",
  "claim.adlScore": "ADL SCORE",
  "claim.totalClaimIdr": "TOTAL KLAIM IDR",
  "claim.billing": "Billing",
  "claim.noBillingGroupData": "No billing group data",
  "claim.totalBillingIdr": "TOTAL BILLING IDR"
};

// src/provider/labels/dicom.ts
var dicomLabels = {
  "dicom.series": "Series",
  "dicom.noDescription": "No Description",
  "dicom.instancesCount": "instances",
  "dicom.noSeriesData": "No series data",
  "dicom.controls": "Controls:",
  "dicom.controlsWindowLevel": "Drag Left Click: Window / Level",
  "dicom.controlsPan": "Drag Right Click: Pan",
  "dicom.controlsZoom": "Shift + Drag Left Click: Zoom",
  "dicom.controlsScroll": "Scroll Wheel: Slice Navigate / Scroll",
  "dicom.mode2dShort": "2D",
  "dicom.modeMprShort": "MPR",
  "dicom.mode2dStack": "2D Stack",
  "dicom.modeMprView": "MPR View",
  "dicom.streamingImages": "Streaming DICOM Web images...",
  "dicom.pdfLoadError": "Gagal memuat Dokumen PDF Encapsulated DICOM.",
  "dicom.loadingPdf": "Memuat Dokumen PDF...",
  "dicom.instance": "Instance",
  "dicom.mprPlanesTitle": "MPR \u2013 Axial / Coronal / Sagittal",
  "dicom.tooltipCrosshairs": "Crosshairs (navigate MPR planes)",
  "dicom.tooltipWindowLevel": "Window/Level (drag to adjust brightness/contrast)",
  "dicom.tooltipResetViewports": "Reset All Viewports",
  "dicom.presetDicomTags": "DICOM (study tags)",
  "dicom.syncSlab": "Sync slab",
  "dicom.loading": "Loading",
  "dicom.ready": "READY",
  "dicom.tooltipCloseMpr": "Close MPR \u2013 return to Stack",
  "dicom.reload": "Reload",
  "dicom.mprLoadError": "MPR Load Error",
  "dicom.axial": "AXIAL",
  "dicom.sagittal": "SAGITTAL",
  "dicom.coronal": "CORONAL",
  "dicom.bottomHintCrosshairs": "Left: Crosshairs \xB7 Shift+Left: W/L \xB7 Right: Zoom \xB7 Middle: Pan \xB7 Wheel: Scroll",
  "dicom.bottomHintWindowLevel": "Left: W/L \xB7 Right: Zoom \xB7 Middle: Pan \xB7 Wheel: Scroll"
};

// src/provider/labels/common.ts
var commonLabels = {
  "common.close": "Tutup",
  "common.back": "Kembali",
  "common.copy": "Salin",
  "common.copied": "Tersalin!",
  "common.clickToCopy": "Klik untuk menyalin",
  "common.noData": "Tidak ada data"
};

// src/provider/labels/viewer.ts
var viewerLabels = {
  "viewer.refresh": "Refresh",
  "viewer.downloadBundle": "Download Bundle",
  "viewer.noEncountersFound": "No encounters found",
  "viewer.soapClinicalDocumentation": "SOAP Clinical Documentation",
  "viewer.emrActionsAriaLabel": "Dokumen Klaim Elektronik actions",
  "viewer.showOutline": "Tampilkan outline",
  "viewer.defaultSep": "No. SEP",
  "viewer.claimDetail": "Klaim Detail",
  "viewer.visitInfo": "Informasi Kunjungan",
  "viewer.inacbgDetail": "Detail INACBG",
  "viewer.billing": "Billing",
  "viewer.sepTitle": "Surat Eligibilitas Peserta (SEP)",
  "viewer.encounterDetail": "Detail Encounter",
  "viewer.spriTitle": "SPRI / Surat Rujukan Inap",
  "viewer.resumeMedis": "Resume Medis",
  "viewer.soapDocumentation": "SOAP Documentation",
  "viewer.chronicMeds": "Obat Kronis > 7 hari",
  "viewer.chronicMeds1to7": "1 - 7 hari",
  "viewer.chronicMeds8to30": "8 - 30 hari",
  "viewer.costDetails": "Rincian Biaya",
  "viewer.costSummary": "Ringkasan Biaya",
  "viewer.refreshingEncounters": "Refreshing encounters...",
  "viewer.loadingData": "Loading data...",
  "viewer.noEncounterDataAvailable": "No encounter data available for this claim.",
  "viewer.claimSectionTitle": "Klaim",
  "viewer.emrSectionTitle": "Dokumen Klaim Elektronik"
};

// src/provider/labels/history.ts
var historyLabels = {};

// src/provider/labels/emr-docs.ts
var emrDocsLabels = {
  // Cards
  "emr.docs.admissionDiagnosisTitle": "Diagnosis Awal (Admission Diagnosis)",
  "emr.docs.usePrefix": "Use:",
  "emr.docs.noAdmissionDiagnosis": "Tidak ada diagnosis awal tercatat",
  "emr.docs.chiefComplaintTitle": "Keluhan Utama (Chief Complaint)",
  "emr.docs.noChiefComplaint": "Tidak ada keluhan utama tercatat",
  "emr.docs.dischargeDiagnosisTitle": "Diagnosis Akhir (Discharge Diagnosis)",
  "emr.docs.primaryDiagnosisRank1": "Diagnosis Primer (Rank 1)",
  "emr.docs.secondaryDiagnosisComorbidities": "Diagnosis Sekunder / Komorbiditas",
  "emr.docs.noDischargeDiagnosis": "Tidak ada diagnosis akhir tercatat",
  "emr.docs.clinicalSummaryTitle": "Ringkasan Klinis",
  "emr.docs.procedures": "Prosedur",
  "emr.docs.proceduresRecorded": "prosedur tercatat",
  "emr.docs.prescribedMedications": "Obat yang Diresepkan",
  "emr.docs.prescriptions": "resep",
  "emr.docs.diagnosticTests": "Pemeriksaan Penunjang",
  "emr.docs.requests": "permintaan",
  "emr.docs.vitalSigns": "Tanda Vital",
  "emr.docs.measurements": "pengukuran",
  "emr.docs.encounterInfoTitle": "Informasi Kunjungan",
  "emr.docs.careClass": "Kelas Rawat",
  "emr.docs.admissionDatePeriodStart": "Tanggal Masuk (Period Start)",
  "emr.docs.dischargeDatePeriodEnd": "Tanggal Keluar (Period End)",
  "emr.docs.lengthOfStay": "Lama Rawat (Length of Stay)",
  "emr.docs.days": "hari",
  "emr.docs.hours": "jam",
  "emr.docs.location": "Lokasi",
  "emr.docs.healthcareFacility": "Fasilitas Kesehatan",
  "emr.docs.patientInfoTitle": "Informasi Pasien",
  "emr.docs.name": "Nama",
  "emr.docs.patientId": "Patient ID",
  // Components - SOAP
  "emr.docs.soapSubjective": "S - Subjective",
  "emr.docs.soapObjective": "O - Objective",
  "emr.docs.soapAssessment": "A - Assessment",
  "emr.docs.soapPlan": "P - Plan",
  "emr.docs.screeningQuestionnaires": "Skrining / Kuesioner Lainnya",
  "emr.docs.otherResources": "Other Resource(s)",
  "emr.docs.noDataAvailable": "No data available",
  // Components - SPRI & Composition
  "emr.docs.spriNotFound": "SPRI tidak ditemukan",
  "emr.docs.unknown": "Tidak diketahui",
  "emr.docs.medicalResume": "Resume Medis",
  "emr.docs.checking": "Memeriksa...",
  "emr.docs.signed": "Signed",
  "emr.docs.notSigned": "Not Signed",
  "emr.docs.documentType": "Jenis Dokumen",
  "emr.docs.status": "Status",
  "emr.docs.documentDate": "Tanggal Dokumen",
  "emr.docs.createdBy": "Dibuat Oleh",
  "emr.docs.signature": "Signature",
  "emr.docs.verify": "Verify",
  "emr.docs.noSectionsAvailable": "Tidak ada bagian dokumen yang tersedia.",
  "emr.docs.medicalResumeContent": "Isi Dokumen Resume Medis",
  "emr.docs.relatedReferences": "Referensi Terkait",
  "emr.docs.docTypePrefix": "DOC TYPE:",
  "emr.docs.keyInformationTitle": "Informasi Kunci untuk DPJP & Verifikator Klaim",
  "emr.docs.otherDocumentsTitle": "Dokumen Lainnya",
  "emr.docs.tte": "TTE",
  // Components - TTE Status Label
  "emr.docs.tteStatusChecking": "Memeriksa...",
  "emr.docs.tteStatusCreating": "Membuat TTE...",
  "emr.docs.tteStatusNone": "Buat TTE",
  "emr.docs.tteStatusUnsigned": "Belum TTE",
  "emr.docs.tteStatusInCart": "Dalam Bulk TTE",
  "emr.docs.tteStatusSigned": "Sudah TTE",
  "emr.docs.tteUnavailable": "TTE tidak tersedia",
  "emr.docs.documentChangedAfterTte": "Dokumen berubah setelah TTE.",
  "emr.docs.hasChanges": "Ada perubahan",
  // Components - Resume Card
  "emr.docs.resumeNotFound": "Resume Medis tidak ditemukan",
  "emr.docs.createdByUpper": "DIBUAT OLEH",
  "emr.docs.documentDateUpper": "TANGGAL DOKUMEN",
  "emr.docs.statusUpper": "STATUS",
  "emr.docs.hospitalCourse": "Riwayat Perjalanan Perawatan (Hospital Course)",
  "emr.docs.chiefComplaint": "Keluhan Utama (Chief Complaint)",
  "emr.docs.problemList": "Keluhan Penyerta",
  "emr.docs.historyOfPresentIllness": "Riwayat Penyakit Sekarang (Present Illness)",
  "emr.docs.historyOfPastIllness": "Riwayat Penyakit Sebelumnya (Past Illness)",
  "emr.docs.familyHistory": "Riwayat Penyakit Keluarga",
  "emr.docs.medicationHistory": "Riwayat Pengobatan",
  "emr.docs.allergies": "Alergi",
  "emr.docs.vitalSignsSection": "Tanda-tanda Vital (Vital Sign)",
  "emr.docs.consciousnessPainTriage": "Tingkat Kesadaran, Nyeri, Risiko Jatuh, dan Triase",
  "emr.docs.physicalExamHeadToToe": "Pemeriksaan Fisik Head to Toe",
  "emr.docs.functionalStatus": "Pemeriksaan Fungsional (Status Psikologis)",
  "emr.docs.labTests": "Pemeriksaan Laboratorium",
  "emr.docs.radiologyResults": "Hasil Pemeriksaan Radiologi",
  "emr.docs.diagnosis": "Diagnosa",
  "emr.docs.assessment": "Assessment",
  "emr.docs.medicalProcedures": "Tindakan Medis (Procedures)",
  "emr.docs.education": "Edukasi",
  "emr.docs.medsOnAdmission": "Obat Saat Kunjungan",
  "emr.docs.medsDischarge": "Obat Pulang",
  "emr.docs.planOfCare": "Perencanaan Perawatan (Plan of Care)",
  "emr.docs.dischargeDiet": "Rekomendasi Diet",
  "emr.docs.conditionAtDischarge": "Kondisi Saat Meninggalkan RS",
  "emr.docs.dischargeInstructions": "Rencana Tindak Lanjut (Discharge Instructions)"
};

// src/provider/labels/emr-notes.ts
var emrNotesLabels = {
  "emr.surgical.signIn": "Sign In",
  "emr.surgical.timeOut": "Time Out",
  "emr.surgical.signOut": "Sign Out",
  "emr.surgical.checklist": "Surgical Safety Checklist",
  "emr.surgical.operation": "Tindakan Operasi",
  "emr.surgical.performer": "PELAKSANA",
  "emr.surgical.time": "WAKTU",
  "emr.surgical.notPerformed": "Tidak dilakukan",
  "emr.surgical.plannedProcedure": "Rencana Prosedur",
  "emr.surgical.indications": "Indikasi Prosedur",
  "emr.surgical.findings": "Temuan Prosedur",
  "emr.surgical.specimens": "Spesimen",
  "emr.surgical.fluids": "Cairan",
  "emr.surgical.drains": "Drain",
  "emr.surgical.disposition": "Disposisi",
  // encounter-card
  "emr.notes.encounterNotFound": "Encounter tidak ditemukan",
  "emr.notes.encounterTitle": "Encounter",
  "emr.notes.sensitiveCaseTooltip": "Kasus Penyakit Khusus: Berkas ini mengandung data medis sensitif yang dilindungi kerahasiaannya.",
  "emr.notes.sensitiveCase": "Kasus Sensitif",
  "emr.notes.healthFacility": "FASILITAS KESEHATAN",
  "emr.notes.facilityRegNo": "NO. REGISTER FASKES",
  "emr.notes.status": "STATUS",
  "emr.notes.visitInfo": "Informasi Kunjungan",
  "emr.notes.careType": "JENIS RAWAT",
  "emr.notes.startTime": "WAKTU MULAI",
  "emr.notes.endTime": "WAKTU SELESAI",
  "emr.notes.totalDuration": "TOTAL DURASI",
  "emr.notes.dpjp": "DOKTER PENANGGUNG JAWAB PERAWATAN",
  "emr.notes.locationHistory": "Histori Lokasi",
  "emr.notes.location": "LOKASI",
  "emr.notes.time": "WAKTU",
  "emr.notes.serviceClass": "KELAS LAYANAN",
  "emr.notes.upgradeClass": "Naik kelas",
  "emr.notes.downgradeClass": "Turun kelas",
  "emr.notes.entrustedClass": "Titip kelas",
  "emr.notes.duration": "DURASI",
  "emr.notes.noLocationData": "Tidak ada data lokasi",
  "emr.notes.careTypeHistory": "Histori Jenis Rawat",
  "emr.notes.noCareTypeHistory": "Tidak ada data histori jenis rawat",
  "emr.notes.emergencyData": "Data Triase dan Gawat Darurat",
  "emr.notes.arrivalTransport": "SARANA TRANSPORTASI KEDATANGAN",
  "emr.notes.referralLetter": "SURAT PENGANTAR RUJUKAN",
  "emr.notes.patientConditionOnArrival": "KONDISI PASIEN TIBA (CTAS)",
  "emr.notes.scalePrefix": "Skala",
  // sep-card
  "emr.notes.loadingSep": "Memuat data SEP...",
  "emr.notes.sepNotFound": "SEP tidak ditemukan",
  "emr.notes.questionnaireDetail": "Detail Kuesioner (Q0006)",
  "emr.notes.sepTitle": "Surat Eligibilitas Peserta (SEP)",
  "emr.notes.sepNumber": "No SEP",
  "emr.notes.participantNumber": "No Peserta",
  "emr.notes.docDate": "TANGGAL DOKUMEN",
  "emr.notes.participantName": "NAMA PESERTA",
  "emr.notes.birthDateGender": "TGL. LAHIR / KELAMIN",
  "emr.notes.classRight": "HAK KELAS",
  "emr.notes.participantType": "JENIS PESERTA",
  "emr.notes.guarantor": "PENJAMIN",
  "emr.notes.subSpecialistClinic": "SUB / SPESIALIS / POLI",
  "emr.notes.doctorDpjp": "DOKTER (DPJP)",
  "emr.notes.referringFacility": "FASKES PERUJUK",
  "emr.notes.initialDiagnosis": "DIAGNOSA AWAL",
  "emr.notes.phoneNumber": "NO. TELEPON",
  "emr.notes.controlLetter": "SURAT KONTROL",
  "emr.notes.notes": "CATATAN",
  // procedure-note-card
  "emr.notes.procedureNoteTitle": "Laporan Tindakan",
  "emr.notes.createdBy": "DIBUAT OLEH",
  "emr.notes.procedureDate": "TANGGAL TINDAKAN",
  "emr.notes.reasonForVisit": "Alasan Kunjungan",
  "emr.notes.chiefComplaint": "Keluhan Utama",
  "emr.notes.historyOfPresentIllness": "Riwayat Penyakit Sekarang",
  "emr.notes.postopDiagnosis": "Diagnosis Pascabedah / Tindakan",
  "emr.notes.performedProcedures": "Tindakan yang Dilakukan",
  "emr.notes.procedureDetailReport": "Laporan Detail Tindakan",
  "emr.notes.noDetailedDescription": "Tidak ada deskripsi detail",
  "emr.notes.anesthesia": "Anestesi",
  "emr.notes.complications": "Komplikasi",
  "emr.notes.none": "Nihil",
  "emr.notes.allergies": "Alergi",
  "emr.notes.evaluationAssessment": "Evaluasi / Assessment",
  "emr.notes.followUpPlan": "Rencana Tindak Lanjut",
  // surgical-note-card
  "emr.notes.surgicalNoteTitle": "Laporan Operasi",
  "emr.notes.operationDate": "TANGGAL OPERASI",
  "emr.notes.clinicalHistory": "Riwayat Perjalanan Penyakit",
  "emr.notes.preopDiagnosis": "Diagnosa Pre-Operatif",
  "emr.notes.postopDiagnosisSurgical": "Diagnosa Post-Operatif",
  "emr.notes.procedureAndTechnical": "Prosedur & Teknis",
  "emr.notes.anesthesiaUpper": "ANESTESI",
  "emr.notes.eblUpper": "EBL",
  "emr.notes.implantUpper": "IMPLAN",
  "emr.notes.operationDetailReport": "Laporan Detail Operasi",
  // anesthesia-card
  "emr.notes.anesthesiaReportTitle": "Laporan Anestesi",
  "emr.notes.preAnesthesiaEvaluation": "Evaluasi Pra-Anestesi (Pre-Anesthesia Evaluation)",
  "emr.notes.anesthesiaProcedure": "Prosedur Anestesi (Anesthesia Procedure)",
  "emr.notes.medications": "Pemberian Obat (Medications)",
  "emr.notes.monitoringVitals": "Pemantauan Selama Anestesi (Monitoring TTV)",
  "emr.notes.noMonitoringData": "Tidak ada data pemantauan",
  "emr.notes.postAnesthesia": "Pasca-Anestesi (Post-Anesthesia)",
  // delivery-note-card
  "emr.notes.deliveryReportTitle": "Laporan Persalinan",
  "emr.notes.deliverySummary": "Ringkasan Persalinan",
  "emr.notes.deliveryCare": "Pelayanan Persalinan",
  "emr.notes.diagnosisAndComplications": "Diagnosis & Komplikasi",
  "emr.notes.deliveryProcedure": "Tindakan Persalinan",
  "emr.notes.newbornData": "Data Bayi Baru Lahir",
  // death-certificate-card
  "emr.notes.deathCertificateTitle": "Sertifikat Medis Penyebab Kematian (SMPK)",
  "emr.notes.doctorAuthor": "DOKTER / AUTHOR",
  "emr.notes.deathCertificateHeader": "SERTIFIKAT MEDIS PENYEBAB KEMATIAN",
  "emr.notes.deceasedIdentity": "IDENTITAS JENAZAH / PASIEN",
  "emr.notes.patientNameUpper": "NAMA PASIEN",
  "emr.notes.medicalRecordNoId": "NO. REKAM MEDIS / ID",
  "emr.notes.data": "Data",
  // questionnaire-response-dialog
  "emr.notes.yes": "Ya",
  "emr.notes.no": "Tidak",
  "emr.notes.attachment": "Attachment",
  "emr.notes.questionnaireDetailTitle": "Detail Isian Kuesioner / Skrining",
  "emr.notes.statusUpper": "STATUS",
  "emr.notes.timeUpper": "WAKTU",
  "emr.notes.authorUpper": "PENGISI",
  "emr.notes.noQuestionAnswerData": "Tidak ada data pertanyaan/jawaban."
};

// src/provider/labels/emr-dialogs.ts
var emrDialogsLabels = {
  "emr.dialogs.historySuffix": "History",
  "emr.dialogs.resourceHistory": "Resource History",
  "emr.dialogs.closeHistoryPanel": "close history panel",
  "emr.dialogs.compare": "Bandingkan",
  "emr.dialogs.viewDiff": "Lihat Diff",
  "emr.dialogs.cancel": "Batal",
  "emr.dialogs.selectVersionsToCompare": "Pilih versi A dan B untuk dibandingkan.",
  "emr.dialogs.loadingHistory": "Memuat riwayat...",
  "emr.dialogs.retryHistoryFetch": "retry history fetch",
  "emr.dialogs.noVersionHistory": "Tidak ada riwayat versi",
  "emr.dialogs.selectVersionA": "Select version A",
  "emr.dialogs.selectVersionB": "Select version B",
  "emr.dialogs.currentVersion": "Current",
  "emr.dialogs.versionsCount": "versi",
  "emr.dialogs.loadedCount": "dimuat",
  "emr.dialogs.loadMore": "Muat lebih banyak",
  "emr.dialogs.added": "Added",
  "emr.dialogs.removed": "Removed",
  "emr.dialogs.changed": "Changed",
  "emr.dialogs.compareVersions": "Bandingkan Versi",
  "emr.dialogs.versionA": "Versi A",
  "emr.dialogs.versionB": "Versi B",
  "emr.dialogs.noDifferences": "Tidak ada perbedaan",
  "emr.dialogs.differencesCount": "perbedaan",
  "emr.dialogs.before": "Before",
  "emr.dialogs.after": "After",
  "emr.dialogs.viewJsonA": "View JSON A",
  "emr.dialogs.viewJsonB": "View JSON B",
  "emr.dialogs.resourceType": "Resource Type",
  "emr.dialogs.resourceId": "ID",
  "emr.dialogs.status": "Status",
  "emr.dialogs.documentDate": "Document Date",
  "emr.dialogs.type": "Type",
  "emr.dialogs.lastUpdated": "Last Updated",
  "emr.dialogs.viewJson": "View JSON",
  "emr.dialogs.historicalVersionNotice": "Menampilkan versi historis. Referensi terkait mungkin tidak lengkap.",
  "emr.dialogs.signatureVerification": "Signature Verification",
  "emr.dialogs.signedBy": "Signed By",
  "emr.dialogs.signedDate": "Signed Date",
  "emr.dialogs.signatureType": "Signature Type",
  "emr.dialogs.targetReference": "Target Reference",
  "emr.dialogs.signingLocation": "Signing Location",
  "emr.dialogs.signingLocationMap": "Signing location map",
  "emr.dialogs.provenanceJson": "Provenance JSON",
  "emr.dialogs.copyToClipboard": "Copy to clipboard",
  "emr.dialogs.noValidationData": "No validation data available",
  "emr.dialogs.rawJsonData": "Raw JSON Data",
  "emr.dialogs.swapSide": "Swap side",
  "emr.dialogs.fullData": "Full Data",
  "emr.dialogs.copyJson": "Copy JSON",
  "emr.dialogs.rawJson": "Raw JSON",
  "emr.dialogs.historyDiffPhase2": "History / Diff (Phase 2)",
  "emr.dialogs.historyDiffPhase2Message": "History / Diff will be implemented in Phase 2.",
  "emr.dialogs.viewCardex": "Lihat Cardex",
  "emr.dialogs.vitalSignsTrendCardex": "Grafik Tren Tanda Vital (Cardex ICU)",
  "emr.dialogs.heartRateTitle": "Detak Jantung (HR / Nadi) - bpm",
  "emr.dialogs.heartRateSeries": "Detak Jantung",
  "emr.dialogs.bloodPressureTitle": "Tekanan Darah (Sistol / Diastol) - mmHg",
  "emr.dialogs.systolicSeries": "Sistolik",
  "emr.dialogs.diastolicSeries": "Diastolik",
  "emr.dialogs.bodyTemperatureTitle": "Suhu Tubuh - \xB0C",
  "emr.dialogs.bodyTemperatureSeries": "Suhu Tubuh",
  "emr.dialogs.respiratoryRateTitle": "Laju Pernapasan (RR) - tpm",
  "emr.dialogs.respiratoryRateSeries": "Pernapasan",
  "emr.dialogs.oxygenSaturationTitle": "Saturasi Oksigen (SpO2) - %",
  "emr.dialogs.oxygenSaturationSeries": "Saturasi Oksigen"
};

// src/provider/labels/emr-renderers.ts
var emrRenderersLabels = {
  "emr.renderers.risk.mitigationNotes": "MITIGASI / CATATAN",
  "emr.renderers.risk.mitigation": "MITIGASI",
  "emr.renderers.risk.notes": "CATATAN",
  "emr.renderers.risk.risk": "RISIKO",
  "emr.renderers.risk.performer": "PERFORMER",
  "emr.renderers.risk.time": "WAKTU",
  "emr.renderers.risk.status": "STATUS",
  "emr.renderers.risk.prediction": "PREDIKSI",
  "emr.renderers.risk.condition": "KONDISI",
  "emr.renderers.risk.reason": "ALASAN",
  "emr.renderers.risk.method": "METODE",
  // resource-renderer
  "emr.renderers.sensitive": "Sensitif",
  // resource-actions-menu
  "emr.renderers.actions.resourceActions": "resource actions",
  "emr.renderers.actions.viewJson": "View JSON",
  "emr.renderers.actions.viewHistory": "View History",
  // allergy-renderer
  "emr.renderers.allergy.category": "KATEGORI",
  "emr.renderers.allergy.narrative": "NARRATIVE",
  "emr.renderers.allergy.coding": "CODING",
  "emr.renderers.allergy.recorder": "RECORDER",
  "emr.renderers.allergy.recordDate": "TANGGAL RECORD",
  "emr.renderers.allergy.clinicalStatus": "STATUS KLINIS",
  "emr.renderers.allergy.verificationStatus": "STATUS VERIFIKASI",
  "emr.renderers.allergy.criticality": "CRITICALITY",
  // clinical-impression-renderer
  "emr.renderers.clinicalImpression.prognosis": "PROGNOSIS",
  "emr.renderers.clinicalImpression.by": "OLEH:",
  "emr.renderers.clinicalImpression.time": "WAKTU:",
  // condition-renderer
  "emr.renderers.condition.narrative": "NARRATIVE",
  "emr.renderers.condition.coding": "CODING",
  "emr.renderers.condition.asserter": "ASSERTER",
  "emr.renderers.condition.recorder": "RECORDER",
  "emr.renderers.condition.onsetDate": "TANGGAL ONSET",
  "emr.renderers.condition.clinicalStatus": "STATUS KLINIS",
  "emr.renderers.condition.verificationStatus": "STATUS VERIFIKASI",
  "emr.renderers.condition.severity": "SEVERITY",
  "emr.renderers.condition.stage": "STAGE",
  // diagnostic-report-renderer
  "emr.renderers.diagnosticReport.diagnosticReport": "LAPORAN DIAGNOSTIK",
  "emr.renderers.diagnosticReport.conclusion": "KESIMPULAN",
  "emr.renderers.diagnosticReport.doctor": "DOKTER",
  "emr.renderers.diagnosticReport.reportDate": "TANGGAL REPORT",
  "emr.renderers.diagnosticReport.status": "STATUS",
  // document-reference-renderer
  "emr.renderers.documentReference.ePrescription": "E-Resep",
  "emr.renderers.documentReference.prescriptionNumber": "No. Resep:",
  "emr.renderers.documentReference.createdBy": "DIBUAT OLEH",
  "emr.renderers.documentReference.docDate": "TANGGAL DOKUMEN",
  "emr.renderers.documentReference.status": "STATUS",
  "emr.renderers.documentReference.instructionOrDescription": "INSTRUKSI / DESKRIPSI",
  "emr.renderers.documentReference.attachments": "LAMPIRAN / TAUTAN",
  "emr.renderers.documentReference.attachmentItem": "Lampiran",
  // family-history-renderer
  "emr.renderers.familyHistory.relationship": "Hubungan / Relationship:",
  "emr.renderers.familyHistory.onset": "Onset / Catatan:",
  "emr.renderers.familyHistory.outcome": "Hasil / Outcome:",
  "emr.renderers.familyHistory.note": "Catatan:",
  // imaging-study-renderer
  "emr.renderers.imagingStudy.imagingStudy": "IMAGING STUDY",
  "emr.renderers.imagingStudy.accessionNumber": "ACCESSION NUMBER",
  "emr.renderers.imagingStudy.modality": "MODALITY",
  "emr.renderers.imagingStudy.time": "WAKTU",
  "emr.renderers.imagingStudy.status": "STATUS",
  "emr.renderers.imagingStudy.seriesInstances": "# SERIES / # INSTANCES",
  "emr.renderers.imagingStudy.viewDocument": "View Document",
  "emr.renderers.imagingStudy.viewImages": "View Images",
  // medication-renderer
  "emr.renderers.medication.qty": "Qty:",
  "emr.renderers.medication.prescriptionReview": "Kajian Resep (Q0007)",
  "emr.renderers.medication.status": "Status:",
  "emr.renderers.medication.authored": "Authored:",
  "emr.renderers.medication.viewReview": "Lihat Kajian",
  "emr.renderers.medication.medicationDispense": "Medication Dispense",
  "emr.renderers.medication.chronic7Days": "Obat Kronis (7 Hari INACBG)",
  "emr.renderers.medication.chronic23Days": "Obat Kronis (23 Hari Apotek Online)",
  "emr.renderers.medication.medicationAdministration": "Medication Administration",
  "emr.renderers.medication.time": "Waktu:",
  "emr.renderers.medication.dose": "Dosis:",
  // observation-renderer
  "emr.renderers.observation.normal": "Normal:",
  "emr.renderers.observation.description": "DESKRIPSI",
  "emr.renderers.observation.interpretation": "INTERPRETASI",
  "emr.renderers.observation.value": "NILAI",
  "emr.renderers.observation.reference": "REFERENSI",
  "emr.renderers.observation.component": "Komponen",
  // other-resource-renderer
  "emr.renderers.other.carePlanTitle": "Rencana Rawat / Care Plan",
  "emr.renderers.other.status": "Status:",
  "emr.renderers.other.created": "Dibuat:",
  "emr.renderers.other.by": "Oleh:",
  "emr.renderers.other.careGoals": "Tujuan Perawatan (Goal)",
  "emr.renderers.other.target": "Target:",
  "emr.renderers.other.dueDate": "Jatuh Tempo:",
  "emr.renderers.other.viewResponses": "Lihat Isian",
  "emr.renderers.other.deviceOrder": "Order Alkes:",
  "emr.renderers.other.requestedBy": "Diminta oleh:",
  "emr.renderers.other.reason": "Alasan:",
  "emr.renderers.other.time": "Waktu:",
  "emr.renderers.other.deviceUsage": "Penggunaan Alkes:",
  "emr.renderers.other.note": "Catatan:",
  "emr.renderers.other.deviceRequest": "Permintaan Alkes:",
  "emr.renderers.other.quantity": "Jumlah:",
  "emr.renderers.other.deviceDelivery": "Penyerahan Alkes:",
  "emr.renderers.other.supplier": "Supplier:",
  "emr.renderers.other.receiver": "Penerima:",
  "emr.renderers.other.device": "Alkes:",
  // procedure-renderer
  "emr.renderers.procedure.procedure": "PROSEDUR",
  "emr.renderers.procedure.performer": "PERFORMER",
  "emr.renderers.procedure.timePerformed": "WAKTU DIKERJAKAN",
  "emr.renderers.procedure.status": "STATUS",
  "emr.renderers.procedure.notesOrEducation": "CATATAN / EDUKASI",
  // service-request-renderer
  "emr.renderers.serviceRequest.controlLetter": "Surat Rencana Kontrol",
  "emr.renderers.serviceRequest.letterNumber": "No. Surat:",
  "emr.renderers.serviceRequest.createdBy": "DIBUAT OLEH",
  "emr.renderers.serviceRequest.docDate": "TANGGAL DOKUMEN",
  "emr.renderers.serviceRequest.status": "STATUS",
  "emr.renderers.serviceRequest.destinationClinic": "POLI TUJUAN",
  "emr.renderers.serviceRequest.dpjpDoctor": "DOKTER (DPJP)",
  "emr.renderers.serviceRequest.controlDiagnosis": "DIAGNOSA KONTROL",
  "emr.renderers.serviceRequest.controlInstruction": "INSTRUKSI KONTROL",
  "emr.renderers.serviceRequest.category": "KATEGORI",
  "emr.renderers.serviceRequest.orderDetail": "ORDER DETAIL",
  "emr.renderers.serviceRequest.reasonCode": "REASON CODE",
  "emr.renderers.serviceRequest.requester": "REQUESTER",
  "emr.renderers.serviceRequest.createdTime": "WAKTU DIBUAT",
  "emr.renderers.serviceRequest.timePerformed": "WAKTU DIKERJAKAN",
  // spri-renderer
  "emr.renderers.spri.spriTitle": "Surat Perintah Rawat Inap",
  "emr.renderers.spri.createdBy": "DIBUAT OLEH",
  "emr.renderers.spri.docDate": "TANGGAL DOKUMEN",
  "emr.renderers.spri.status": "STATUS",
  "emr.renderers.spri.inpatientIndication": "INDIKASI RAWAT INAP",
  "emr.renderers.spri.coding": "CODING",
  "emr.renderers.spri.actionPlanNarrative": "NARASI RENCANA TINDAKAN"
};

// src/provider/labels.ts
var defaultLabels = {
  ...commonLabels,
  ...tteLabels,
  ...viewerLabels,
  ...historyLabels,
  ...costLabels,
  ...claimLabels,
  ...dicomLabels,
  ...emrDocsLabels,
  ...emrNotesLabels,
  ...emrDialogsLabels,
  ...emrRenderersLabels
};

// src/provider/ice-kit-provider.tsx
var import_jsx_runtime2 = require("react/jsx-runtime");
var IceKitContext = (0, import_react3.createContext)(null);
function useIceKit() {
  const ctx = (0, import_react3.useContext)(IceKitContext);
  if (!ctx) {
    throw new Error("ice-kit-ui: wrap your tree in <IceKitProvider client={...}>.");
  }
  return ctx;
}
function useOptionalIceKit() {
  return (0, import_react3.useContext)(IceKitContext);
}
function useIceClient() {
  return useIceKit().client;
}
function useLabels() {
  const ctx = useOptionalIceKit();
  const labels = ctx?.labels ?? defaultLabels;
  return (key, fallback) => labels[key] ?? fallback ?? key;
}

// src/ui/theme-utils.ts
var import_styles4 = require("@mui/material/styles");
var neutralBg = (theme) => theme.palette.background.neutral ?? (0, import_styles4.alpha)(theme.palette.grey[500], 0.08);
var tone = (theme, color2, key) => {
  const p = theme.palette[color2];
  return p[key] ?? (key === "lighter" ? (0, import_styles4.alpha)(p.main, 0.16) : p.dark);
};
var iceShadow = (theme, size) => {
  const s = customShadows(theme);
  const v = { sm: s.z1, md: s.z8, lg: s.z16 }[size];
  return size === "lg" ? v : `var(--ice-shadow-${size}, ${v})`;
};

// src/integrated-viewer/emr-detail/components/volume/OrthogonalVolumeLayout.tsx
var import_core5 = require("@cornerstonejs/core");
var import_react4 = require("react");
var import_styles5 = require("@mui/material/styles");
var import_material = require("@mui/material");

// src/integrated-viewer/emr-detail/components/volume/VolumeLoaderService.ts
var import_core2 = require("@cornerstonejs/core");
var VolumeLoaderService = class _VolumeLoaderService {
  constructor() {
    this.callbacks = /* @__PURE__ */ new Map();
    this.volumeLoaderRegistered = false;
    this.ensureVolumeLoader();
    this.setupEventListeners();
  }
  static getInstance() {
    if (!_VolumeLoaderService.instance) {
      _VolumeLoaderService.instance = new _VolumeLoaderService();
    }
    return _VolumeLoaderService.instance;
  }
  ensureVolumeLoader() {
    if (!this.volumeLoaderRegistered) {
      try {
        import_core2.volumeLoader.registerUnknownVolumeLoader(import_core2.cornerstoneStreamingImageVolumeLoader);
        this.volumeLoaderRegistered = true;
      } catch {
        this.volumeLoaderRegistered = true;
      }
    }
  }
  setupEventListeners() {
    import_core2.eventTarget.addEventListener(import_core2.Enums.Events.IMAGE_VOLUME_LOADING_COMPLETED, (evt) => {
      const { volumeId } = evt.detail;
      const detail = {
        volumeId,
        framesLoaded: evt.detail.framesLoaded || 0,
        framesTotal: evt.detail.framesTotal || 0,
        percentage: 100
      };
      this.notifyCallbacks(volumeId, detail);
      setTimeout(() => this.callbacks.delete(volumeId), 2e3);
    });
    import_core2.eventTarget.addEventListener(import_core2.Enums.Events.IMAGE_VOLUME_MODIFIED, (evt) => {
      const { volumeId, framesProcessed, numberOfFrames } = evt.detail || {};
      if (!volumeId || numberOfFrames == null || framesProcessed == null) return;
      const callbacks = this.callbacks.get(volumeId);
      if (!callbacks?.length) return;
      const pct = Math.min(99, Math.round(framesProcessed / Math.max(1, numberOfFrames) * 100));
      const detail = {
        volumeId,
        framesLoaded: framesProcessed,
        framesTotal: numberOfFrames,
        percentage: pct
      };
      callbacks.forEach((cb) => {
        try {
          cb(detail);
        } catch {
        }
      });
    });
  }
  notifyCallbacks(volumeId, detail) {
    const volumeCallbacks = this.callbacks.get(volumeId);
    if (volumeCallbacks) {
      volumeCallbacks.forEach((cb) => {
        try {
          cb(detail);
        } catch {
        }
      });
    }
  }
  /**
   * Creates and loads a Cornerstone Volume from a list of imageIds.
   * Do NOT call cache.purgeCache() before/during load — it cancels in-flight volume chunks
   * (see BaseStreamingImageVolume.successCallback when loadStatus.cancelled).
   */
  async createAndCacheVolume(volumeId, imageIds, onProgress) {
    this.ensureVolumeLoader();
    try {
      const cachedVolume = import_core2.cache.getVolume(volumeId);
      if (cachedVolume) {
        if (onProgress) {
          onProgress({
            volumeId,
            framesLoaded: imageIds.length,
            framesTotal: imageIds.length,
            percentage: 100
          });
        }
        return cachedVolume;
      }
      if (onProgress) {
        const existing = this.callbacks.get(volumeId) || [];
        this.callbacks.set(volumeId, [...existing, onProgress]);
      }
      const volume = await import_core2.volumeLoader.createAndCacheVolume(volumeId, {
        imageIds
      });
      if (!volume) {
        throw new Error(`Failed to create volume for ID: ${volumeId}`);
      }
      volume.load();
      await this.waitUntilVolumeReady(volume, volumeId, imageIds.length);
      return volume;
    } catch (error) {
      console.error(`[VolumeLoader] Error loading volume ${volumeId}:`, error);
      this.callbacks.delete(volumeId);
      throw error;
    }
  }
  waitUntilVolumeReady(volume, volumeId, _totalFrames) {
    return new Promise((resolve, reject) => {
      if (volume.loadStatus?.loaded) {
        resolve();
        return;
      }
      const maxWaitMs = 3e5;
      const start = Date.now();
      let settled = false;
      const finish = (fn) => {
        if (settled) return;
        settled = true;
        clearInterval(poll);
        import_core2.eventTarget.removeEventListener(import_core2.Enums.Events.IMAGE_VOLUME_LOADING_COMPLETED, onCompleted);
        import_core2.eventTarget.removeEventListener(import_core2.Enums.Events.VOLUME_LOADED_FAILED, onFailed);
        fn();
      };
      const onCompleted = (evt) => {
        if (evt.detail?.volumeId === volumeId) {
          finish(() => resolve());
        }
      };
      const onFailed = (evt) => {
        if (evt.detail?.volumeId === volumeId) {
          finish(() => reject(new Error(evt.detail?.error?.message || "MPR: volume load failed")));
        }
      };
      const poll = setInterval(() => {
        if (volume.loadStatus?.loaded) {
          finish(() => resolve());
          return;
        }
        if (Date.now() - start > maxWaitMs) {
          finish(() => reject(new Error("MPR: volume load timed out")));
        }
      }, 200);
      import_core2.eventTarget.addEventListener(import_core2.Enums.Events.IMAGE_VOLUME_LOADING_COMPLETED, onCompleted);
      import_core2.eventTarget.addEventListener(import_core2.Enums.Events.VOLUME_LOADED_FAILED, onFailed);
    });
  }
  hasVolume(volumeId) {
    return !!import_core2.cache.getVolume(volumeId);
  }
  purgeVolume(volumeId) {
    try {
      import_core2.cache.removeVolumeLoadObject(volumeId);
    } catch {
    }
    this.callbacks.delete(volumeId);
  }
};

// src/integrated-viewer/emr-detail/components/volume/OrthogonalVolumeViewportManager.ts
var import_core4 = require("@cornerstonejs/core");

// src/integrated-viewer/emr-detail/components/volume/VolumeToolManager.ts
var import_core3 = require("@cornerstonejs/core");
var import_tools = require("@cornerstonejs/tools");

// src/integrated-viewer/emr-detail/components/volume/types.ts
var VOLUME_TOOL_GROUP_ID = "volumeToolGroup";
var ORTHO_VIEWPORTS = {
  AXIAL: "VOLUME_ORTHO_AXIAL",
  SAGITTAL: "VOLUME_ORTHO_SAGITTAL",
  CORONAL: "VOLUME_ORTHO_CORONAL"
};
var ORTHO_VIEWPORT_REFERENCE_COLORS = {
  [ORTHO_VIEWPORTS.AXIAL]: "rgb(0, 229, 255)",
  [ORTHO_VIEWPORTS.SAGITTAL]: "rgb(118, 255, 3)",
  [ORTHO_VIEWPORTS.CORONAL]: "rgb(255, 234, 0)"
};

// src/integrated-viewer/emr-detail/components/volume/VolumeToolManager.ts
var { createVOISynchronizer, createSlabThicknessSynchronizer } = import_tools.synchronizers;
function safeAddTool(tool) {
  try {
    (0, import_tools.addTool)(tool);
  } catch {
  }
}
var VolumeToolManager = class {
  constructor(toolGroupId, renderingEngineId = "") {
    this.toolGroupId = toolGroupId;
    this.renderingEngineId = renderingEngineId;
    this.voiSyncId = `${toolGroupId}_voi_sync`;
    this.slabSyncId = `${toolGroupId}_slab_sync`;
  }
  initialize(viewportIds) {
    [import_tools.WindowLevelTool, import_tools.PanTool, import_tools.ZoomTool, import_tools.CrosshairsTool, import_tools.StackScrollTool, import_tools.LengthTool].forEach(
      safeAddTool
    );
    import_tools.SynchronizerManager.destroySynchronizer(this.voiSyncId);
    import_tools.SynchronizerManager.destroySynchronizer(this.slabSyncId);
    let toolGroup = import_tools.ToolGroupManager.getToolGroup(this.toolGroupId);
    if (toolGroup) {
      try {
        import_tools.ToolGroupManager.destroyToolGroup(this.toolGroupId);
      } catch {
      }
    }
    toolGroup = import_tools.ToolGroupManager.createToolGroup(this.toolGroupId);
    if (!toolGroup) {
      throw new Error("Failed to create volume tool group");
    }
    if (!this.renderingEngineId) {
      throw new Error("VolumeToolManager: renderingEngineId is required for MPR tool group");
    }
    viewportIds.forEach((id) => {
      toolGroup.addViewport(id, this.renderingEngineId);
    });
    const getReferenceLineColor = (viewportId) => ORTHO_VIEWPORT_REFERENCE_COLORS[viewportId] ?? "rgb(0, 200, 0)";
    const getReferenceLineControllable = (_viewportId) => true;
    const getReferenceLineDraggableRotatable = (_viewportId) => true;
    const getReferenceLineSlabThicknessControlsOn = (_viewportId) => true;
    const isMobile = typeof window !== "undefined" && window.matchMedia("(any-pointer:coarse)").matches;
    toolGroup.addTool(import_tools.WindowLevelTool.toolName);
    toolGroup.addTool(import_tools.PanTool.toolName);
    toolGroup.addTool(import_tools.ZoomTool.toolName);
    toolGroup.addTool(import_tools.StackScrollTool.toolName);
    toolGroup.addTool(import_tools.LengthTool.toolName);
    toolGroup.addTool(import_tools.CrosshairsTool.toolName, {
      getReferenceLineColor,
      getReferenceLineControllable,
      getReferenceLineDraggableRotatable,
      getReferenceLineSlabThicknessControlsOn,
      mobile: {
        enabled: isMobile,
        opacity: 0.8,
        handleRadius: 9
      }
    });
    toolGroup.setToolActive(import_tools.CrosshairsTool.toolName, {
      bindings: [{ mouseButton: import_tools.Enums.MouseBindings.Primary }]
    });
    toolGroup.setToolActive(import_tools.WindowLevelTool.toolName, {
      bindings: [
        {
          mouseButton: import_tools.Enums.MouseBindings.Primary,
          modifierKey: import_tools.Enums.KeyboardBindings.Shift
        }
      ]
    });
    toolGroup.setToolActive(import_tools.ZoomTool.toolName, {
      bindings: [{ mouseButton: import_tools.Enums.MouseBindings.Secondary }]
    });
    toolGroup.setToolActive(import_tools.PanTool.toolName, {
      bindings: [{ mouseButton: import_tools.Enums.MouseBindings.Auxiliary }]
    });
    toolGroup.setToolActive(import_tools.StackScrollTool.toolName, {
      bindings: [{ mouseButton: import_tools.Enums.MouseBindings.Wheel }]
    });
    toolGroup.setToolPassive(import_tools.LengthTool.toolName);
    if (viewportIds.length > 1 && this.renderingEngineId) {
      try {
        const voiSync = createVOISynchronizer(this.voiSyncId, {
          syncInvertState: true,
          syncColormap: true
        });
        viewportIds.forEach((id) => {
          voiSync.add({ renderingEngineId: this.renderingEngineId, viewportId: id });
        });
      } catch (e) {
        console.warn("[VolumeToolManager] VOI synchronizer failed:", e);
      }
    }
    if (viewportIds.length > 1 && this.renderingEngineId) {
      try {
        const slabSync = createSlabThicknessSynchronizer(this.slabSyncId);
        viewportIds.forEach((id) => {
          slabSync.add({ renderingEngineId: this.renderingEngineId, viewportId: id });
        });
        slabSync.setEnabled(false);
      } catch (e) {
        console.warn("[VolumeToolManager] Slab thickness synchronizer failed:", e);
      }
    }
  }
  setSlabThicknessSyncEnabled(enabled) {
    const sync = import_tools.SynchronizerManager.getSynchronizer(this.slabSyncId);
    sync?.setEnabled(enabled);
  }
  setCrosshairsSlabBlendMode(blendMode) {
    const toolGroup = import_tools.ToolGroupManager.getToolGroup(this.toolGroupId);
    if (!toolGroup) return;
    const crosshairsInstance = toolGroup.getToolInstance(import_tools.CrosshairsTool.toolName);
    if (!crosshairsInstance) return;
    const oldConfiguration = crosshairsInstance.configuration || {};
    crosshairsInstance.configuration = {
      ...oldConfiguration,
      slabThicknessBlendMode: blendMode
    };
    toolGroup.viewportsInfo.forEach(
      ({ viewportId, renderingEngineId }) => {
        const renderingEngine = (0, import_core3.getRenderingEngine)(renderingEngineId);
        if (!renderingEngine) return;
        const viewport = renderingEngine.getViewport(viewportId);
        viewport?.setBlendMode?.(blendMode);
        viewport?.render?.();
      }
    );
  }
  setActiveToolWindowLevel() {
    const toolGroup = import_tools.ToolGroupManager.getToolGroup(this.toolGroupId);
    if (!toolGroup) return;
    toolGroup.setToolActive(import_tools.WindowLevelTool.toolName, {
      bindings: [{ mouseButton: import_tools.Enums.MouseBindings.Primary }]
    });
    toolGroup.setToolPassive(import_tools.CrosshairsTool.toolName);
  }
  setActiveToolCrosshairs() {
    const toolGroup = import_tools.ToolGroupManager.getToolGroup(this.toolGroupId);
    if (!toolGroup) return;
    toolGroup.setToolActive(import_tools.CrosshairsTool.toolName, {
      bindings: [{ mouseButton: import_tools.Enums.MouseBindings.Primary }]
    });
    toolGroup.setToolActive(import_tools.WindowLevelTool.toolName, {
      bindings: [
        {
          mouseButton: import_tools.Enums.MouseBindings.Primary,
          modifierKey: import_tools.Enums.KeyboardBindings.Shift
        }
      ]
    });
  }
  resetCrosshairs() {
    const toolGroup = import_tools.ToolGroupManager.getToolGroup(this.toolGroupId);
    if (!toolGroup) return;
    const inst = toolGroup.getToolInstance(import_tools.CrosshairsTool.toolName);
    inst?.resetCrosshairs?.();
  }
  destroy() {
    import_tools.SynchronizerManager.destroySynchronizer(this.voiSyncId);
    import_tools.SynchronizerManager.destroySynchronizer(this.slabSyncId);
    try {
      import_tools.ToolGroupManager.destroyToolGroup(this.toolGroupId);
    } catch {
    }
  }
};

// src/integrated-viewer/emr-detail/components/volume/OrthogonalVolumeViewportManager.ts
var OrthogonalVolumeViewportManager = class {
  constructor(renderingEngineId) {
    this.renderingEngine = null;
    this.renderingEngineId = renderingEngineId;
    this.toolManager = new VolumeToolManager(
      `${VOLUME_TOOL_GROUP_ID}_${renderingEngineId}`,
      renderingEngineId
    );
  }
  initialize(elements) {
    const existing = (0, import_core4.getRenderingEngine)(this.renderingEngineId);
    if (existing) {
      try {
        existing.destroy();
      } catch {
      }
    }
    this.renderingEngine = new import_core4.RenderingEngine(this.renderingEngineId);
    const viewportConfigs = [
      {
        viewportId: ORTHO_VIEWPORTS.AXIAL,
        type: import_core4.Enums.ViewportType.ORTHOGRAPHIC,
        element: elements.axial,
        defaultOptions: {
          orientation: import_core4.Enums.OrientationAxis.AXIAL,
          background: [0, 0, 0]
        }
      },
      {
        viewportId: ORTHO_VIEWPORTS.SAGITTAL,
        type: import_core4.Enums.ViewportType.ORTHOGRAPHIC,
        element: elements.sagittal,
        defaultOptions: {
          orientation: import_core4.Enums.OrientationAxis.SAGITTAL,
          background: [0, 0, 0]
        }
      },
      {
        viewportId: ORTHO_VIEWPORTS.CORONAL,
        type: import_core4.Enums.ViewportType.ORTHOGRAPHIC,
        element: elements.coronal,
        defaultOptions: {
          orientation: import_core4.Enums.OrientationAxis.CORONAL,
          background: [0, 0, 0]
        }
      }
    ];
    this.renderingEngine.setViewports(viewportConfigs);
    this.toolManager.initialize(viewportConfigs.map((c) => c.viewportId));
  }
  async setVolume(volumeId) {
    if (!this.renderingEngine) throw new Error("Rendering engine not initialized");
    const viewportIds = [ORTHO_VIEWPORTS.AXIAL, ORTHO_VIEWPORTS.SAGITTAL, ORTHO_VIEWPORTS.CORONAL];
    await (0, import_core4.setVolumesForViewports)(this.renderingEngine, [{ volumeId }], viewportIds);
    viewportIds.forEach((id) => {
      const viewport = this.renderingEngine?.getViewport(id);
      viewport?.resetCamera?.({
        resetPan: true,
        resetZoom: true,
        resetToCenter: true,
        resetRotation: true
      });
    });
    this.toolManager.resetCrosshairs();
    this.renderingEngine.renderViewports(viewportIds);
  }
  setWindowLevel(windowWidth, windowCenter) {
    if (!this.renderingEngine) return;
    const viewportIds = [ORTHO_VIEWPORTS.AXIAL, ORTHO_VIEWPORTS.SAGITTAL, ORTHO_VIEWPORTS.CORONAL];
    viewportIds.forEach((id) => {
      const viewport = this.renderingEngine?.getViewport(id);
      if (viewport?.setProperties) {
        const lower = windowCenter - windowWidth / 2;
        const upper = windowCenter + windowWidth / 2;
        viewport.setProperties({ voiRange: { lower, upper } });
      }
    });
    this.renderingEngine.renderViewports(viewportIds);
  }
  setBlendMode(blendMode) {
    if (!this.renderingEngine) return;
    const viewportIds = [ORTHO_VIEWPORTS.AXIAL, ORTHO_VIEWPORTS.SAGITTAL, ORTHO_VIEWPORTS.CORONAL];
    viewportIds.forEach((id) => {
      const viewport = this.renderingEngine?.getViewport(id);
      viewport?.setBlendMode?.(blendMode);
    });
    this.renderingEngine.renderViewports(viewportIds);
  }
  setSlabThickness(thickness) {
    if (!this.renderingEngine) return;
    const viewportIds = [ORTHO_VIEWPORTS.AXIAL, ORTHO_VIEWPORTS.SAGITTAL, ORTHO_VIEWPORTS.CORONAL];
    viewportIds.forEach((id) => {
      const viewport = this.renderingEngine?.getViewport(id);
      if (viewport?.setSlabThickness) {
        viewport.setSlabThickness(thickness);
      }
    });
    this.renderingEngine.renderViewports(viewportIds);
  }
  setSlabThicknessSyncEnabled(enabled) {
    this.toolManager.setSlabThicknessSyncEnabled(enabled);
  }
  setCrosshairsSlabBlendMode(blendMode) {
    this.toolManager.setCrosshairsSlabBlendMode(blendMode);
  }
  setActiveTool(tool) {
    if (tool === "crosshairs") {
      this.toolManager.setActiveToolCrosshairs();
    } else {
      this.toolManager.setActiveToolWindowLevel();
    }
  }
  resetViewports() {
    if (!this.renderingEngine) return;
    const viewportIds = [ORTHO_VIEWPORTS.AXIAL, ORTHO_VIEWPORTS.SAGITTAL, ORTHO_VIEWPORTS.CORONAL];
    viewportIds.forEach((id) => {
      const viewport = this.renderingEngine?.getViewport(id);
      viewport?.resetCamera?.({
        resetPan: true,
        resetZoom: true,
        resetToCenter: true,
        resetRotation: true
      });
    });
    this.toolManager.resetCrosshairs();
    this.renderingEngine.renderViewports(viewportIds);
  }
  destroy() {
    this.toolManager.destroy();
    if (this.renderingEngine) {
      try {
        this.renderingEngine.destroy();
      } catch {
      }
      this.renderingEngine = null;
    }
  }
};

// src/integrated-viewer/emr-detail/components/volume/mpr-window-level.ts
function hasDicomWindowInMetadata(metadata) {
  return parseDicomWindow(metadata ?? void 0) !== null;
}
function parseDicomWindow(metadata) {
  if (!metadata) return null;
  const rawWC = metadata?.["00281050"]?.Value?.[0];
  const rawWW = metadata?.["00281051"]?.Value?.[0];
  const wc = rawWC != null ? Number(rawWC) : NaN;
  const ww = rawWW != null ? Number(rawWW) : NaN;
  if (!Number.isFinite(wc) || !Number.isFinite(ww) || ww <= 0) return null;
  return { ww, wc };
}
function getInitialMprWindowLevel(modality, firstInstanceMetadata, seriesDescription) {
  const fromTags = parseDicomWindow(firstInstanceMetadata ?? void 0);
  if (fromTags) {
    return {
      windowWidth: fromTags.ww,
      windowCenter: fromTags.wc,
      presetName: "DICOM"
    };
  }
  const mod = (modality || "").toUpperCase();
  const desc = (seriesDescription || "").toLowerCase();
  if (mod === "MR") {
    if (/\bt1\b|t1\s|spgr|mprage|vibe|ffe\b/i.test(desc)) {
      return { windowWidth: 1e3, windowCenter: 500, presetName: "MR T1" };
    }
    if (/\bt2\b|flair\b|pd\b|dw\b|adc\b|swi\b|gre\b/i.test(desc)) {
      return { windowWidth: 1500, windowCenter: 750, presetName: "MR T2" };
    }
    return { windowWidth: 1500, windowCenter: 750, presetName: "MR T2" };
  }
  if (mod === "CT") {
    if (/\blung\b|thorax|chest|pulm/i.test(desc)) {
      return { windowWidth: 1500, windowCenter: -600, presetName: "CT Lung" };
    }
    if (/\bbrain\b|kepala|head|skull|cran/i.test(desc)) {
      return { windowWidth: 80, windowCenter: 40, presetName: "CT Brain" };
    }
    if (/\bbone\b|skeletal|spine\s*ct/i.test(desc)) {
      return { windowWidth: 2e3, windowCenter: 300, presetName: "CT Bone" };
    }
    if (/\bliver\b|hepat/i.test(desc)) {
      return { windowWidth: 150, windowCenter: 30, presetName: "CT Liver" };
    }
    if (/\bmediast/i.test(desc)) {
      return { windowWidth: 350, windowCenter: 50, presetName: "CT Mediastinum" };
    }
    return { windowWidth: 400, windowCenter: 50, presetName: "CT Abdomen" };
  }
  if (mod === "PT" || mod === "NM") {
    return { windowWidth: 5, windowCenter: 2.5, presetName: "Auto" };
  }
  return { windowWidth: 2e3, windowCenter: 400, presetName: "Auto" };
}

// src/integrated-viewer/emr-detail/components/volume/OrthogonalVolumeLayout.tsx
var import_jsx_runtime3 = require("react/jsx-runtime");
var RENDERING_ENGINE_ID = "my-pacs-engine";
var WL_PRESETS = [
  { name: "DICOM", ww: 0, wc: 0 },
  { name: "CT Abdomen", ww: 400, wc: 50 },
  { name: "CT Brain", ww: 80, wc: 40 },
  { name: "CT Bone", ww: 2e3, wc: 300 },
  { name: "CT Lung", ww: 1500, wc: -600 },
  { name: "CT Mediastinum", ww: 350, wc: 50 },
  { name: "CT Liver", ww: 150, wc: 30 },
  { name: "MR T1", ww: 1e3, wc: 500 },
  { name: "MR T2", ww: 1500, wc: 750 },
  { name: "Auto", ww: 0, wc: 0 }
];
var OrthogonalVolumeLayout = ({
  imageIds,
  seriesInstanceUID,
  onClose,
  onRequestReload,
  modality = null,
  firstInstanceMetadata = null,
  seriesDescription = null
}) => {
  const t = useLabels();
  const theme = (0, import_styles5.useTheme)();
  const isMobile = (0, import_material.useMediaQuery)(theme.breakpoints.down("sm"));
  const axialRef = (0, import_react4.useRef)(null);
  const sagittalRef = (0, import_react4.useRef)(null);
  const coronalRef = (0, import_react4.useRef)(null);
  const managerRef = (0, import_react4.useRef)(null);
  const [isLoading, setIsLoading] = (0, import_react4.useState)(true);
  const [loadProgress, setLoadProgress] = (0, import_react4.useState)(0);
  const [loadError, setLoadError] = (0, import_react4.useState)(null);
  const [isMipActive, setIsMipActive] = (0, import_react4.useState)(false);
  const [slabThickness, setSlabThickness] = (0, import_react4.useState)(10);
  const [slabThicknessSync, setSlabThicknessSync] = (0, import_react4.useState)(false);
  const [slabProjection, setSlabProjection] = (0, import_react4.useState)("mip");
  const [activeTool, setActiveTool] = (0, import_react4.useState)("crosshairs");
  const [selectedPreset, setSelectedPreset] = (0, import_react4.useState)(
    () => getInitialMprWindowLevel(modality, firstInstanceMetadata, seriesDescription).presetName
  );
  const dicomWlRef = (0, import_react4.useRef)(null);
  const showDicomPreset = (0, import_react4.useMemo)(
    () => hasDicomWindowInMetadata(firstInstanceMetadata),
    [firstInstanceMetadata]
  );
  const imageIdsKey = imageIds.join("");
  const mprEngineId = `${RENDERING_ENGINE_ID}_ortho_${seriesInstanceUID.slice(-8)}`;
  const loadProgressRef = (0, import_react4.useRef)(-1);
  (0, import_react4.useEffect)(() => {
    let cancelled = false;
    const init = async () => {
      try {
        setIsLoading(true);
        setLoadError(null);
        loadProgressRef.current = -1;
        setLoadProgress(0);
        const manager = new OrthogonalVolumeViewportManager(mprEngineId);
        managerRef.current = manager;
        manager.initialize({
          axial: axialRef.current,
          sagittal: sagittalRef.current,
          coronal: coronalRef.current
        });
        const volumeId = `cornerstoneStreamingImageVolume:${seriesInstanceUID}`;
        const loader = VolumeLoaderService.getInstance();
        await loader.createAndCacheVolume(volumeId, imageIds, (detail) => {
          if (cancelled) return;
          const p = Math.round(detail.percentage);
          if (p === loadProgressRef.current && p < 100) return;
          loadProgressRef.current = p;
          setLoadProgress(p);
        });
        if (cancelled) return;
        await manager.setVolume(volumeId);
        const wl = getInitialMprWindowLevel(modality, firstInstanceMetadata, seriesDescription);
        if (wl.presetName === "DICOM") {
          dicomWlRef.current = { ww: wl.windowWidth, wc: wl.windowCenter };
        } else {
          dicomWlRef.current = null;
        }
        manager.setWindowLevel(wl.windowWidth, wl.windowCenter);
        setSelectedPreset(wl.presetName);
        setIsLoading(false);
      } catch (error) {
        if (!cancelled) {
          console.error("[OrthogonalVolumeLayout] Initialization failed:", error);
          setLoadError(error?.message || "Failed to load MPR volume");
          setIsLoading(false);
        }
      }
    };
    if (axialRef.current && sagittalRef.current && coronalRef.current && imageIdsKey) {
      void init();
    }
    return () => {
      cancelled = true;
      managerRef.current?.destroy();
      managerRef.current = null;
    };
  }, [
    imageIdsKey,
    seriesInstanceUID,
    mprEngineId,
    modality,
    firstInstanceMetadata,
    seriesDescription
  ]);
  (0, import_react4.useEffect)(() => {
    managerRef.current?.setSlabThicknessSyncEnabled(slabThicknessSync);
  }, [slabThicknessSync]);
  (0, import_react4.useEffect)(() => {
    const m = managerRef.current;
    if (!m || isLoading) return;
    if (!isMipActive) return;
    const blendMode = slabProjection === "mip" ? import_core5.Enums.BlendModes.MAXIMUM_INTENSITY_BLEND : slabProjection === "minip" ? import_core5.Enums.BlendModes.MINIMUM_INTENSITY_BLEND : import_core5.Enums.BlendModes.AVERAGE_INTENSITY_BLEND;
    m.setBlendMode(blendMode);
    m.setCrosshairsSlabBlendMode(blendMode);
  }, [isMipActive, slabProjection, isLoading]);
  const handleMipToggle = (0, import_react4.useCallback)(
    (event) => {
      const active = event.target.checked;
      setIsMipActive(active);
      if (managerRef.current) {
        const blendMode = active ? slabProjection === "mip" ? import_core5.Enums.BlendModes.MAXIMUM_INTENSITY_BLEND : slabProjection === "minip" ? import_core5.Enums.BlendModes.MINIMUM_INTENSITY_BLEND : import_core5.Enums.BlendModes.AVERAGE_INTENSITY_BLEND : import_core5.Enums.BlendModes.COMPOSITE;
        managerRef.current.setBlendMode(blendMode);
        if (active) {
          managerRef.current.setCrosshairsSlabBlendMode(blendMode);
          managerRef.current.setSlabThickness(slabThickness);
        } else {
          managerRef.current.setSlabThickness(0);
        }
      }
    },
    [slabThickness, slabProjection]
  );
  const handleSlabChange = (0, import_react4.useCallback)(
    (_, value) => {
      const thickness = value;
      setSlabThickness(thickness);
      if (managerRef.current && isMipActive) {
        managerRef.current.setSlabThickness(thickness);
      }
    },
    [isMipActive]
  );
  const handleToolChange = (0, import_react4.useCallback)((tool) => {
    setActiveTool(tool);
    managerRef.current?.setActiveTool(tool);
  }, []);
  const handlePresetChange = (0, import_react4.useCallback)(
    (presetName) => {
      setSelectedPreset(presetName);
      const m = managerRef.current;
      if (!m) return;
      if (presetName === "DICOM") {
        if (dicomWlRef.current) {
          m.setWindowLevel(dicomWlRef.current.ww, dicomWlRef.current.wc);
          return;
        }
        const fromTags = getInitialMprWindowLevel(
          modality,
          firstInstanceMetadata,
          seriesDescription
        );
        if (fromTags.presetName === "DICOM") {
          m.setWindowLevel(fromTags.windowWidth, fromTags.windowCenter);
        }
        return;
      }
      if (presetName === "Auto") {
        const auto = getInitialMprWindowLevel(modality, null, seriesDescription);
        m.setWindowLevel(auto.windowWidth, auto.windowCenter);
        return;
      }
      const preset = WL_PRESETS.find((p) => p.name === presetName);
      if (preset && preset.ww > 0) {
        m.setWindowLevel(preset.ww, preset.wc);
      }
    },
    [modality, seriesDescription, firstInstanceMetadata]
  );
  const handleReset = (0, import_react4.useCallback)(() => {
    managerRef.current?.resetViewports();
  }, []);
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
    import_material.Box,
    {
      sx: {
        width: "100%",
        height: "100%",
        bgcolor: "#0a0a0a",
        display: "flex",
        flexDirection: "column"
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
          import_material.Box,
          {
            sx: {
              px: 1.5,
              py: 0.75,
              bgcolor: "#1a1a1a",
              borderBottom: "1px solid #333",
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              flexWrap: isMobile ? "nowrap" : "wrap",
              overflowX: isMobile ? "auto" : "visible",
              minHeight: 44,
              "&::-webkit-scrollbar": { height: 4 },
              "&::-webkit-scrollbar-thumb": { bgcolor: "#444", borderRadius: 2 }
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                import_material.Typography,
                {
                  variant: "caption",
                  sx: { color: "#4a9eff", fontWeight: "bold", fontSize: "0.75rem", flexShrink: 0 },
                  children: t("dicom.mprPlanesTitle", "MPR \u2013 Axial / Coronal / Sagittal")
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_material.Divider, { orientation: "vertical", flexItem: true, sx: { borderColor: "#333" } }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_material.Box, { sx: { display: "flex", gap: 0.5 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_material.Tooltip, { title: t("dicom.tooltipCrosshairs", "Crosshairs (navigate MPR planes)"), children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  import_material.IconButton,
                  {
                    size: "small",
                    onClick: () => handleToolChange("crosshairs"),
                    sx: {
                      width: 28,
                      height: 28,
                      color: activeTool === "crosshairs" ? "#4a9eff" : "#888",
                      bgcolor: activeTool === "crosshairs" ? "rgba(74,158,255,0.15)" : "transparent",
                      border: activeTool === "crosshairs" ? "1px solid rgba(74,158,255,0.4)" : "1px solid transparent",
                      "&:hover": { bgcolor: "rgba(74,158,255,0.1)" }
                    },
                    children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { icon: "ic:round-gps-fixed", width: 16 })
                  }
                ) }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  import_material.Tooltip,
                  {
                    title: t(
                      "dicom.tooltipWindowLevel",
                      "Window/Level (drag to adjust brightness/contrast)"
                    ),
                    children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                      import_material.IconButton,
                      {
                        size: "small",
                        onClick: () => handleToolChange("windowLevel"),
                        sx: {
                          width: 28,
                          height: 28,
                          color: activeTool === "windowLevel" ? "#ff9800" : "#888",
                          bgcolor: activeTool === "windowLevel" ? "rgba(255,152,0,0.15)" : "transparent",
                          border: activeTool === "windowLevel" ? "1px solid rgba(255,152,0,0.4)" : "1px solid transparent",
                          "&:hover": { bgcolor: "rgba(255,152,0,0.1)" }
                        },
                        children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { icon: "ic:round-tune", width: 16 })
                      }
                    )
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_material.Tooltip, { title: t("dicom.tooltipResetViewports", "Reset All Viewports"), children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  import_material.IconButton,
                  {
                    size: "small",
                    onClick: handleReset,
                    sx: {
                      width: 28,
                      height: 28,
                      color: "#888",
                      "&:hover": { color: "#4a9eff", bgcolor: "rgba(74,158,255,0.1)" }
                    },
                    children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { icon: "ic:round-restart-alt", width: 16 })
                  }
                ) })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_material.Divider, { orientation: "vertical", flexItem: true, sx: { borderColor: "#333" } }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_material.Box, { sx: { display: "flex", alignItems: "center", gap: 1 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_material.Typography, { variant: "caption", sx: { color: "#888", fontSize: "0.65rem", flexShrink: 0 }, children: "W/L:" }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  import_material.Select,
                  {
                    value: selectedPreset,
                    onChange: (e) => handlePresetChange(e.target.value),
                    size: "small",
                    sx: {
                      height: 24,
                      fontSize: "0.7rem",
                      color: "#ccc",
                      "& .MuiOutlinedInput-notchedOutline": { borderColor: "#444" },
                      "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#666" },
                      "& .MuiSelect-select": { py: 0, px: 1 },
                      "& .MuiSvgIcon-root": { color: "#888", fontSize: 16 }
                    },
                    children: WL_PRESETS.filter((p) => p.name !== "DICOM" || showDicomPreset).map((p) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_material.MenuItem, { value: p.name, sx: { fontSize: "0.75rem" }, children: p.name === "DICOM" ? t("dicom.presetDicomTags", "DICOM (study tags)") : p.name }, p.name))
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_material.Divider, { orientation: "vertical", flexItem: true, sx: { borderColor: "#333" } }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                import_material.FormControlLabel,
                {
                  control: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                    import_material.Switch,
                    {
                      size: "small",
                      checked: isMipActive,
                      onChange: handleMipToggle,
                      sx: {
                        "& .MuiSwitch-switchBase.Mui-checked": { color: "#4a9eff" },
                        "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                          bgcolor: "rgba(74,158,255,0.5)"
                        }
                      }
                    }
                  ),
                  label: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                    import_material.Typography,
                    {
                      variant: "caption",
                      sx: { color: isMipActive ? "#4a9eff" : "#888", fontSize: "0.7rem" },
                      children: "MIP"
                    }
                  ),
                  sx: { m: 0 }
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                import_material.FormControlLabel,
                {
                  control: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                    import_material.Switch,
                    {
                      size: "small",
                      checked: slabThicknessSync,
                      onChange: (e) => setSlabThicknessSync(e.target.checked),
                      sx: {
                        "& .MuiSwitch-switchBase.Mui-checked": { color: "#ab47bc" },
                        "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                          bgcolor: "rgba(171,71,188,0.45)"
                        }
                      }
                    }
                  ),
                  label: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                    import_material.Typography,
                    {
                      variant: "caption",
                      sx: { color: slabThicknessSync ? "#ce93d8" : "#888", fontSize: "0.7rem" },
                      children: t("dicom.syncSlab", "Sync slab")
                    }
                  ),
                  sx: { m: 0 }
                }
              ),
              isMipActive && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                  import_material.Select,
                  {
                    value: slabProjection,
                    onChange: (e) => setSlabProjection(e.target.value),
                    size: "small",
                    sx: {
                      height: 24,
                      minWidth: 88,
                      fontSize: "0.68rem",
                      color: "#ccc",
                      "& .MuiOutlinedInput-notchedOutline": { borderColor: "#444" },
                      "& .MuiSelect-select": { py: 0, px: 1 },
                      "& .MuiSvgIcon-root": { color: "#888", fontSize: 16 }
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_material.MenuItem, { value: "mip", sx: { fontSize: "0.75rem" }, children: "MIP" }),
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_material.MenuItem, { value: "minip", sx: { fontSize: "0.75rem" }, children: "MINIP" }),
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_material.MenuItem, { value: "aip", sx: { fontSize: "0.75rem" }, children: "AIP" })
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_material.Box, { sx: { display: "flex", alignItems: "center", gap: 1, minWidth: 150 }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                    import_material.Typography,
                    {
                      variant: "caption",
                      sx: { color: "#ccc", fontSize: "0.65rem", whiteSpace: "nowrap" },
                      children: [
                        "Slab: ",
                        slabThickness,
                        "mm"
                      ]
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                    import_material.Slider,
                    {
                      size: "small",
                      value: slabThickness,
                      min: 1,
                      max: 100,
                      onChange: handleSlabChange,
                      sx: {
                        width: 100,
                        color: "#4a9eff",
                        "& .MuiSlider-track": { height: 2 },
                        "& .MuiSlider-rail": { height: 2, opacity: 0.3, bgcolor: "#555" },
                        "& .MuiSlider-thumb": { width: 12, height: 12 }
                      }
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_material.Box, { sx: { flex: 1 } }),
              isLoading ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                import_material.Chip,
                {
                  label: `${t("dicom.loading", "Loading")} ${Math.round(loadProgress)}%`,
                  size: "small",
                  sx: {
                    height: 20,
                    fontSize: "0.65rem",
                    bgcolor: "rgba(74,158,255,0.15)",
                    color: "#4a9eff",
                    border: "1px solid rgba(74,158,255,0.3)"
                  }
                }
              ) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                import_material.Chip,
                {
                  label: `\u25CF ${t("dicom.ready", "READY")}`,
                  size: "small",
                  sx: {
                    height: 20,
                    fontSize: "0.65rem",
                    bgcolor: "rgba(76,175,80,0.15)",
                    color: "#4caf50",
                    border: "1px solid rgba(76,175,80,0.3)"
                  }
                }
              ),
              onClose && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_material.Tooltip, { title: t("dicom.tooltipCloseMpr", "Close MPR \u2013 return to Stack"), children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                import_material.IconButton,
                {
                  size: "small",
                  onClick: onClose,
                  sx: {
                    width: 24,
                    height: 24,
                    color: "#888",
                    "&:hover": { color: "#ff6b6b", bgcolor: "rgba(255,107,107,0.1)" }
                  },
                  children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { icon: "ic:round-fit-screen", width: 16 })
                }
              ) })
            ]
          }
        ),
        isLoading && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
          import_material.LinearProgress,
          {
            variant: loadProgress > 0 ? "determinate" : "indeterminate",
            value: loadProgress,
            sx: {
              height: 2,
              bgcolor: "rgba(74,158,255,0.1)",
              "& .MuiLinearProgress-bar": { bgcolor: "#4a9eff" }
            }
          }
        ),
        loadError && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
          import_material.Alert,
          {
            severity: "error",
            sx: {
              mx: 1,
              mt: 1,
              py: 0.5,
              fontSize: "0.75rem",
              bgcolor: "rgba(211,47,47,0.1)",
              color: "#ef9a9a"
            },
            action: onRequestReload ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              import_material.Button,
              {
                size: "small",
                sx: { color: "#ef9a9a", fontSize: "0.65rem" },
                onClick: onRequestReload,
                children: t("dicom.reload", "Reload")
              }
            ) : void 0,
            children: [
              t("dicom.mprLoadError", "MPR Load Error"),
              ": ",
              loadError
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
          import_material.Box,
          {
            sx: {
              flex: 1,
              p: 0.5,
              display: "flex",
              flexDirection: isMobile ? "column" : "row",
              gap: 0.5,
              overflow: "hidden"
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                import_material.Box,
                {
                  sx: {
                    flex: 1,
                    position: "relative",
                    borderRadius: 0.5,
                    overflow: "hidden",
                    border: "1px solid #2a2a2a"
                  },
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_material.Box, { sx: { position: "absolute", top: 6, left: 8, zIndex: 10, pointerEvents: "none" }, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                      import_material.Chip,
                      {
                        label: t("dicom.axial", "AXIAL"),
                        size: "small",
                        sx: {
                          height: 18,
                          fontSize: "0.62rem",
                          fontWeight: "bold",
                          bgcolor: "rgba(0,229,255,0.15)",
                          color: "#00e5ff",
                          border: "1px solid rgba(0,229,255,0.3)"
                        }
                      }
                    ) }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { ref: axialRef, style: { width: "100%", height: "100%" } }),
                    isLoading && !loadError && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                      import_material.Box,
                      {
                        sx: {
                          position: "absolute",
                          inset: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          bgcolor: "rgba(0,0,0,0.6)"
                        },
                        children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_material.CircularProgress, { size: 24, sx: { color: "#00e5ff" } })
                      }
                    )
                  ]
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                import_material.Box,
                {
                  sx: {
                    flex: 1,
                    position: "relative",
                    borderRadius: 0.5,
                    overflow: "hidden",
                    border: "1px solid #2a2a2a"
                  },
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_material.Box, { sx: { position: "absolute", top: 6, left: 8, zIndex: 10, pointerEvents: "none" }, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                      import_material.Chip,
                      {
                        label: t("dicom.sagittal", "SAGITTAL"),
                        size: "small",
                        sx: {
                          height: 18,
                          fontSize: "0.62rem",
                          fontWeight: "bold",
                          bgcolor: "rgba(118,255,3,0.15)",
                          color: "#76ff03",
                          border: "1px solid rgba(118,255,3,0.3)"
                        }
                      }
                    ) }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { ref: sagittalRef, style: { width: "100%", height: "100%" } }),
                    isLoading && !loadError && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                      import_material.Box,
                      {
                        sx: {
                          position: "absolute",
                          inset: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          bgcolor: "rgba(0,0,0,0.6)"
                        },
                        children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_material.CircularProgress, { size: 24, sx: { color: "#76ff03" } })
                      }
                    )
                  ]
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                import_material.Box,
                {
                  sx: {
                    flex: 1,
                    position: "relative",
                    borderRadius: 0.5,
                    overflow: "hidden",
                    border: "1px solid #2a2a2a"
                  },
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_material.Box, { sx: { position: "absolute", top: 6, left: 8, zIndex: 10, pointerEvents: "none" }, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                      import_material.Chip,
                      {
                        label: t("dicom.coronal", "CORONAL"),
                        size: "small",
                        sx: {
                          height: 18,
                          fontSize: "0.62rem",
                          fontWeight: "bold",
                          bgcolor: "rgba(255,234,0,0.15)",
                          color: "#ffea00",
                          border: "1px solid rgba(255,234,0,0.3)"
                        }
                      }
                    ) }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { ref: coronalRef, style: { width: "100%", height: "100%" } }),
                    isLoading && !loadError && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                      import_material.Box,
                      {
                        sx: {
                          position: "absolute",
                          inset: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          bgcolor: "rgba(0,0,0,0.6)"
                        },
                        children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_material.CircularProgress, { size: 24, sx: { color: "#ffea00" } })
                      }
                    )
                  ]
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_material.Box, { sx: { px: 1.5, py: 0.5, borderTop: "1px solid #222", display: "flex", gap: 2 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_material.Typography, { variant: "caption", sx: { color: "#555", fontSize: "0.62rem" }, children: [
            "\u{1F5B1}",
            " ",
            activeTool === "crosshairs" ? t(
              "dicom.bottomHintCrosshairs",
              "Left: Crosshairs \xB7 Shift+Left: W/L \xB7 Right: Zoom \xB7 Middle: Pan \xB7 Wheel: Scroll"
            ) : t(
              "dicom.bottomHintWindowLevel",
              "Left: W/L \xB7 Right: Zoom \xB7 Middle: Pan \xB7 Wheel: Scroll"
            )
          ] }),
          isMipActive && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_material.Typography, { variant: "caption", sx: { color: "#4a9eff", fontSize: "0.62rem" }, children: [
            "MIP ",
            slabThickness,
            "mm"
          ] })
        ] })
      ]
    }
  );
};

// src/integrated-viewer/utils/dicom-helpers.ts
function extractStudyUidFromIdentifier(identifiers = []) {
  if (!Array.isArray(identifiers)) return null;
  const dicomId = identifiers.find(
    (id) => id.system && id.system.toString().toLowerCase().includes("urn:dicom:uid")
  );
  if (dicomId?.value) {
    const val = dicomId.value;
    return val.startsWith("urn:oid:") ? val.replace("urn:oid:", "") : val;
  }
  const oidId = identifiers.find(
    (id) => id.system && id.system.toString().toLowerCase().includes("urn:oid")
  );
  if (oidId?.value) {
    return oidId.value.startsWith("urn:oid:") ? oidId.value.replace("urn:oid:", "") : oidId.value;
  }
  const probableOid = identifiers.find((id) => id.value && id.value.toString().includes("."));
  return probableOid?.value || null;
}

// src/integrated-viewer/utils/cornerstone-init.ts
var import_core6 = require("@cornerstonejs/core");
var import_dicom_image_loader = __toESM(require("@cornerstonejs/dicom-image-loader"), 1);
var import_streaming_image_volume_loader = require("@cornerstonejs/streaming-image-volume-loader");
var import_tools2 = require("@cornerstonejs/tools");
var initialized = false;
var auth = { withCredentials: true };
function configureCornerstoneAuth(next) {
  auth = { ...auth, ...next };
}
function getTagValue(metadata, tag, defaultValue) {
  if (!metadata) return defaultValue;
  const entry = metadata[tag];
  if (!entry || !entry.Value || !Array.isArray(entry.Value) || entry.Value.length === 0) {
    return defaultValue;
  }
  return entry.Value;
}
function getTagValueSingle(metadata, tag, defaultValue) {
  const val = getTagValue(metadata, tag);
  return val && val.length > 0 ? val[0] : defaultValue;
}
function getTagValueSingleNumber(metadata, tag, defaultValue) {
  const val = getTagValue(metadata, tag);
  if (val && val.length > 0) {
    const num = Number(val[0]);
    return isNaN(num) ? defaultValue : num;
  }
  return defaultValue;
}
async function initCornerstone() {
  if (initialized) return;
  await (0, import_core6.init)();
  await (0, import_tools2.init)();
  const maxWebWorkers = Math.max(
    navigator.hardwareConcurrency ? navigator.hardwareConcurrency - 1 : 4,
    1
  );
  (0, import_dicom_image_loader.init)({
    maxWebWorkers,
    decodeConfig: {
      convertFloatPixelDataToInt: false
    },
    beforeSend(xhr) {
      xhr.withCredentials = auth.withCredentials;
      Object.entries(auth.getHeaders?.() ?? {}).forEach(([name, value]) => {
        xhr.setRequestHeader(name, value);
      });
    }
  });
  import_core6.volumeLoader.registerUnknownVolumeLoader(import_streaming_image_volume_loader.cornerstoneStreamingImageVolumeLoader);
  import_core6.volumeLoader.registerVolumeLoader(
    "cornerstoneStreamingImageVolume",
    import_streaming_image_volume_loader.cornerstoneStreamingImageVolumeLoader
  );
  (0, import_tools2.addTool)(import_tools2.PanTool);
  (0, import_tools2.addTool)(import_tools2.ZoomTool);
  (0, import_tools2.addTool)(import_tools2.WindowLevelTool);
  (0, import_tools2.addTool)(import_tools2.StackScrollTool);
  const loader = import_dicom_image_loader.default;
  if (loader.wadors && loader.wadors.loadImage) {
    import_core6.imageLoader.registerImageLoader("wadors", loader.wadors.loadImage);
  }
  if (loader.wadouri && loader.wadouri.loadImage) {
    import_core6.imageLoader.registerImageLoader("wadouri", loader.wadouri.loadImage);
  }
  import_core6.metaData.addProvider((type, query) => {
    if (query.startsWith("wadouri:")) {
      return void 0;
    }
    try {
      let metadata = loader.wadors.metaDataManager.get(query);
      if (!metadata && !query.startsWith("wadors:")) {
        const queryWithWadors = `wadors:${query}`;
        metadata = loader.wadors.metaDataManager.get(queryWithWadors);
      }
      if (!metadata && query.startsWith("wadors:")) {
        const queryWithoutWadors = query.replace("wadors:", "");
        metadata = loader.wadors.metaDataManager.get(queryWithoutWadors);
      }
      if (type === "imagePixelModule") {
        const pixelDefaults = {
          samplesPerPixel: 1,
          photometricInterpretation: "MONOCHROME2",
          rows: 512,
          columns: 512,
          bitsAllocated: 16,
          bitsStored: 16,
          highBit: 15,
          pixelRepresentation: 0,
          windowCenter: 400,
          windowWidth: 2e3
        };
        if (!metadata) {
          return pixelDefaults;
        }
        const rawWC = getTagValue(metadata, "00281050", [void 0])[0];
        const rawWW = getTagValue(metadata, "00281051", [void 0])[0];
        const parsedWC = rawWC != null ? Number(rawWC) : void 0;
        const parsedWW = rawWW != null ? Number(rawWW) : void 0;
        const bitsStored = getTagValueSingleNumber(metadata, "00280101") ?? pixelDefaults.bitsStored;
        let finalWC = parsedWC;
        let finalWW = parsedWW;
        if (finalWC === void 0 || finalWW === void 0 || isNaN(finalWC) || isNaN(finalWW)) {
          if (bitsStored <= 8) {
            finalWC = 128;
            finalWW = 256;
          } else {
            finalWC = void 0;
            finalWW = void 0;
          }
        }
        return {
          samplesPerPixel: getTagValueSingleNumber(metadata, "00280002") ?? pixelDefaults.samplesPerPixel,
          photometricInterpretation: getTagValueSingle(metadata, "00280004") || pixelDefaults.photometricInterpretation,
          rows: getTagValueSingleNumber(metadata, "00280010") ?? pixelDefaults.rows,
          columns: getTagValueSingleNumber(metadata, "00280011") ?? pixelDefaults.columns,
          bitsAllocated: getTagValueSingleNumber(metadata, "00280100") ?? pixelDefaults.bitsAllocated,
          bitsStored,
          highBit: getTagValueSingleNumber(metadata, "00280102") ?? pixelDefaults.highBit,
          pixelRepresentation: getTagValueSingleNumber(metadata, "00280103") ?? pixelDefaults.pixelRepresentation,
          windowCenter: finalWC,
          windowWidth: finalWW
        };
      }
      if (type === "imagePlaneModule") {
        const planeDefaults = {
          columnCosines: [0, 1, 0],
          rowCosines: [1, 0, 0],
          imageOrientationPatient: [1, 0, 0, 0, 1, 0],
          imagePositionPatient: [0, 0, 0],
          pixelSpacing: [1, 1],
          columnPixelSpacing: 1,
          rowPixelSpacing: 1,
          sliceThickness: 1,
          sliceLocation: 0,
          frameOfReferenceUID: "1.2.3.4.5.6.7",
          columns: 512,
          rows: 512
        };
        if (!metadata) {
          return planeDefaults;
        }
        const iop = getTagValue(metadata, "00200037", planeDefaults.imageOrientationPatient);
        const ipp = getTagValue(metadata, "00200032", planeDefaults.imagePositionPatient);
        const ps = getTagValue(metadata, "00280030", planeDefaults.pixelSpacing);
        const iopNum = iop.map((v) => Number(v));
        const ippNum = ipp.map((v) => Number(v));
        const psNum = ps.map((v) => Number(v));
        return {
          columnCosines: iopNum.slice(3, 6),
          rowCosines: iopNum.slice(0, 3),
          imageOrientationPatient: iopNum,
          imagePositionPatient: ippNum,
          pixelSpacing: psNum,
          columnPixelSpacing: psNum[1],
          rowPixelSpacing: psNum[0],
          sliceThickness: getTagValueSingleNumber(metadata, "00180050") ?? planeDefaults.sliceThickness,
          sliceLocation: getTagValueSingleNumber(metadata, "00201041") ?? planeDefaults.sliceLocation,
          frameOfReferenceUID: getTagValueSingle(metadata, "00200052") || planeDefaults.frameOfReferenceUID,
          columns: getTagValueSingleNumber(metadata, "00280011") ?? planeDefaults.columns,
          rows: getTagValueSingleNumber(metadata, "00280010") ?? planeDefaults.rows
        };
      }
      if (type === "voiLutModule") {
        if (!metadata) return void 0;
        const rawWC = getTagValue(metadata, "00281050", []);
        const rawWW = getTagValue(metadata, "00281051", []);
        if (!rawWC.length || !rawWW.length) return void 0;
        const wc = rawWC.map((v) => Number(v)).filter((n) => !isNaN(n));
        const ww = rawWW.map((v) => Number(v)).filter((n) => !isNaN(n) && n > 0);
        if (!wc.length || !ww.length) return void 0;
        return {
          windowCenter: wc,
          windowWidth: ww
        };
      }
      if (type === "generalSeriesModule") {
        if (!metadata) return void 0;
        return {
          modality: getTagValueSingle(metadata, "00080060"),
          seriesInstanceUID: getTagValueSingle(metadata, "0020000E"),
          seriesNumber: getTagValueSingleNumber(metadata, "00200011"),
          studyInstanceUID: getTagValueSingle(metadata, "0020000D")
        };
      }
      if (type === "instance") {
        return metadata;
      }
    } catch (err) {
      console.error("[Cornerstone] Metadata provider error:", err);
      if (type === "imagePixelModule") {
        return {
          samplesPerPixel: 1,
          photometricInterpretation: "MONOCHROME2",
          rows: 512,
          columns: 512,
          bitsAllocated: 16,
          bitsStored: 16,
          highBit: 15,
          pixelRepresentation: 0,
          windowCenter: 400,
          windowWidth: 2e3
        };
      }
    }
    return void 0;
  }, 1e4);
  initialized = true;
}

// src/integrated-viewer/emr-detail/components/dicom-viewer.tsx
var import_jsx_runtime4 = require("react/jsx-runtime");
function DicomThumbnail({ studyUid, seriesUid, instanceUid, baseURL }) {
  const elementRef = (0, import_react5.useRef)(null);
  (0, import_react5.useEffect)(() => {
    if (!elementRef.current || !studyUid) return void 0;
    const renderingEngineId = "my-pacs-engine";
    const viewportId = `thumb-viewport-${seriesUid}`;
    const dicomBaseURL = baseURL.startsWith("http") || baseURL.startsWith("//") ? baseURL : `${window.location.protocol}//${window.location.host}${baseURL}`;
    const imageId = `wadouri:${dicomBaseURL}/imaging-study/dicom?studyUid=${studyUid}&seriesUid=${seriesUid}&instanceUid=${instanceUid}`;
    let renderingEngine = (0, import_core7.getRenderingEngine)(renderingEngineId);
    if (!renderingEngine) {
      renderingEngine = new import_core7.RenderingEngine(renderingEngineId);
    }
    const viewportInput = {
      viewportId,
      type: import_core7.Enums.ViewportType.STACK,
      element: elementRef.current,
      defaultOptions: {
        background: [0, 0, 0]
      }
    };
    renderingEngine.enableElement(viewportInput);
    const viewport = renderingEngine.getViewport(viewportId);
    viewport.setStack([imageId], 0).then(() => {
      viewport.render();
    });
    return () => {
      if (renderingEngine) {
        try {
          renderingEngine.disableElement(viewportId);
        } catch (e) {
        }
      }
    };
  }, [studyUid, seriesUid, instanceUid, baseURL]);
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { ref: elementRef, style: { width: "100%", height: "100%" } });
}
function DicomViewer({
  open,
  study,
  seriesIndex,
  instanceIndex,
  seriesThumbnails,
  onClose,
  onSeriesChange,
  onInstanceChange
}) {
  const uid = (0, import_react5.useId)().replace(/:/g, "");
  const engineId = `ice-engine-${uid}`;
  const stackViewportId = `dicom-stack-viewport-${uid}`;
  const toolGroupId = `ice-tool-group-${uid}`;
  const t = useLabels();
  const theme = (0, import_styles6.useTheme)();
  const isMobile = (0, import_useMediaQuery.default)(theme.breakpoints.down("md"));
  const viewportRef = (0, import_react5.useRef)(null);
  const [layoutMode, setLayoutMode] = (0, import_react5.useState)("single");
  const [mprReloadKey, setMprReloadKey] = (0, import_react5.useState)(0);
  const [csInitialized, setCsInitialized] = (0, import_react5.useState)(false);
  const [loadingError, setLoadingError] = (0, import_react5.useState)(null);
  const [refreshKey, setRefreshKey] = (0, import_react5.useState)(0);
  const [seriesDrawerOpen, setSeriesDrawerOpen] = (0, import_react5.useState)(false);
  const [pdfBlobUrl, setPdfBlobUrl] = (0, import_react5.useState)(null);
  const [pdfLoadError, setPdfLoadError] = (0, import_react5.useState)(false);
  const [pdfLoading, setPdfLoading] = (0, import_react5.useState)(false);
  const pdfBlobUrlRef = (0, import_react5.useRef)(null);
  const studyUid = study?.uid || (study ? extractStudyUidFromIdentifier(study.identifier || []) : null);
  const series = study?.series?.[seriesIndex];
  const seriesUid = series?.uid;
  const instances = (0, import_react5.useMemo)(() => {
    if (!series?.instance) return [];
    return [...series.instance].sort((a, b) => {
      const aNum = Number(a.number || 0);
      const bNum = Number(b.number || 0);
      return aNum - bNum;
    });
  }, [series?.instance]);
  const currentInstance = instances[instanceIndex] || instances[0];
  const [forceImageMode, setForceImageMode] = (0, import_react5.useState)(false);
  (0, import_react5.useEffect)(() => {
    setForceImageMode(false);
  }, [currentInstance?.uid]);
  const isEncapsulatedPdf = (0, import_react5.useMemo)(() => {
    if (forceImageMode) return false;
    const sopClass = currentInstance?.sopClass?.code || currentInstance?.sopClass || "";
    const mimeType = currentInstance?.mimeType || currentInstance?.mediaType || "";
    const seriesModality = (series?.modality?.code || series?.modality || "").toUpperCase();
    const titleLower = (currentInstance?.title || series?.description || "").toLowerCase();
    const isEncapsulatedPdfSopClass = sopClass === "1.2.840.10008.5.1.4.1.1.104.1";
    const isImageSopClass = sopClass === "1.2.840.10008.5.1.4.1.1.7" || // Secondary Capture Image Storage
    sopClass === "1.2.840.10008.5.1.4.1.1.77.1.4" || // VL Photographic Image Storage
    sopClass.startsWith("1.2.840.10008.5.1.4.1.1.1") || // Computed Radiography / Digital X-Ray / CT / MR
    sopClass.startsWith("1.2.840.10008.5.1.4.1.1.2") || // CT
    sopClass.startsWith("1.2.840.10008.5.1.4.1.1.4") || // MR
    sopClass.startsWith("1.2.840.10008.5.1.4.1.1.6") || // Ultrasound
    sopClass.startsWith("1.2.840.10008.5.1.4.1.1.77.");
    if (isImageSopClass) {
      return false;
    }
    if (isEncapsulatedPdfSopClass || mimeType === "application/pdf" || titleLower.includes(".pdf") || titleLower.includes("encapsulated pdf")) {
      return true;
    }
    if (seriesModality === "DOC" && !isImageSopClass) {
      return true;
    }
    return false;
  }, [currentInstance, series, forceImageMode]);
  const client = useIceClient();
  const baseURL = client.baseUrl ?? "";
  (0, import_react5.useEffect)(() => {
    const cleanup = () => {
      if (pdfBlobUrlRef.current) {
        URL.revokeObjectURL(pdfBlobUrlRef.current);
        pdfBlobUrlRef.current = null;
      }
    };
    if (!open || !isEncapsulatedPdf || !studyUid || !seriesUid || !currentInstance?.uid) {
      cleanup();
      setPdfBlobUrl(null);
      setPdfLoadError(false);
      setPdfLoading(false);
      return cleanup;
    }
    setPdfLoadError(false);
    setPdfLoading(true);
    let revoked = false;
    const controller = new AbortController();
    client.getImagingStudyDicom(
      { studyUid, seriesUid, instanceUid: currentInstance.uid },
      controller.signal
    ).then((blob) => {
      if (revoked) return void 0;
      return blob.arrayBuffer();
    }).then((arrayBuffer) => {
      if (revoked || !arrayBuffer) return;
      const bytes = new Uint8Array(arrayBuffer);
      const pdfMagic = [37, 80, 68, 70];
      let pdfStart = -1;
      for (let i = 0; i < bytes.length - 4; i += 1) {
        if (bytes[i] === pdfMagic[0] && bytes[i + 1] === pdfMagic[1] && bytes[i + 2] === pdfMagic[2] && bytes[i + 3] === pdfMagic[3]) {
          pdfStart = i;
          break;
        }
      }
      const explicitPdfSop = (currentInstance?.sopClass?.code || currentInstance?.sopClass) === "1.2.840.10008.5.1.4.1.1.104.1";
      if (pdfStart === -1 && !explicitPdfSop) {
        setPdfBlobUrl(null);
        setPdfLoadError(false);
        setPdfLoading(false);
        setForceImageMode(true);
        return;
      }
      const pdfBlob = pdfStart !== -1 ? new Blob([bytes.subarray(pdfStart)], { type: "application/pdf" }) : new Blob([arrayBuffer], { type: "application/pdf" });
      const next = URL.createObjectURL(pdfBlob);
      if (pdfBlobUrlRef.current) URL.revokeObjectURL(pdfBlobUrlRef.current);
      pdfBlobUrlRef.current = next;
      setPdfBlobUrl(next);
      setPdfLoadError(false);
      setPdfLoading(false);
    }).catch((err) => {
      if (!revoked) {
        console.warn("[DICOM Viewer] Encapsulated PDF fetch failed:", err);
        if (pdfBlobUrlRef.current) {
          URL.revokeObjectURL(pdfBlobUrlRef.current);
          pdfBlobUrlRef.current = null;
        }
        setPdfBlobUrl(null);
        setPdfLoadError(true);
        setPdfLoading(false);
      }
    });
    return () => {
      revoked = true;
      controller.abort();
      cleanup();
    };
  }, [open, isEncapsulatedPdf, studyUid, seriesUid, currentInstance?.uid, client]);
  (0, import_react5.useEffect)(() => {
    setLayoutMode("single");
  }, [seriesUid]);
  (0, import_react5.useEffect)(() => {
    if (!open) {
      return void 0;
    }
    let active = true;
    const init = async () => {
      try {
        configureCornerstoneAuth({
          withCredentials: client.withCredentials ?? true,
          getHeaders: client.getAuthHeaders
        });
        await initCornerstone();
        if (active) setCsInitialized(true);
      } catch (err) {
        console.error("Cornerstone init error:", err);
      }
    };
    init();
    return () => {
      active = false;
    };
  }, [open, client]);
  const imageIds = (0, import_react5.useMemo)(() => {
    if (!csInitialized || !open || !studyUid || !seriesUid || !instances.length || isEncapsulatedPdf) {
      return [];
    }
    const dicomBaseURL = baseURL.startsWith("http") || baseURL.startsWith("//") ? baseURL : `${window.location.protocol}//${window.location.host}${baseURL}`;
    return instances.map((inst) => {
      const instUid = inst.uid;
      return `wadouri:${dicomBaseURL}/imaging-study/dicom?studyUid=${studyUid}&seriesUid=${seriesUid}&instanceUid=${instUid}`;
    });
  }, [csInitialized, open, studyUid, seriesUid, instances, baseURL, isEncapsulatedPdf]);
  (0, import_react5.useEffect)(() => {
    if (open && csInitialized && imageIds.length > 0) {
      const resizeAndRender = () => {
        const engine = (0, import_core7.getRenderingEngine)(engineId);
        if (engine) {
          engine.resize(true);
          engine.render();
        }
      };
      const timers = [150, 400, 800].map((ms) => setTimeout(resizeAndRender, ms));
      return () => timers.forEach(clearTimeout);
    }
    return void 0;
  }, [open, csInitialized, imageIds, layoutMode]);
  (0, import_react5.useEffect)(() => {
    if (!csInitialized || !open || layoutMode !== "single" || imageIds.length === 0 || !viewportRef.current || isEncapsulatedPdf) {
      return void 0;
    }
    const renderingEngineId = engineId;
    const viewportId = stackViewportId;
    let renderingEngine = (0, import_core7.getRenderingEngine)(renderingEngineId);
    if (!renderingEngine) {
      renderingEngine = new import_core7.RenderingEngine(renderingEngineId);
    }
    const viewportInput = {
      viewportId,
      type: import_core7.Enums.ViewportType.STACK,
      element: viewportRef.current,
      defaultOptions: {
        background: [0, 0, 0]
      }
    };
    renderingEngine.enableElement(viewportInput);
    const viewport = renderingEngine.getViewport(viewportId);
    const startIndex = instanceIndex >= 0 && instanceIndex < imageIds.length ? instanceIndex : 0;
    viewport.setStack(imageIds, startIndex).then(() => {
      viewport.render();
    });
    let toolGroup = import_tools3.ToolGroupManager.getToolGroup(toolGroupId);
    if (!toolGroup) {
      toolGroup = import_tools3.ToolGroupManager.createToolGroup(toolGroupId);
      if (!toolGroup) return void 0;
      toolGroup.addTool(import_tools3.WindowLevelTool.toolName);
      toolGroup.addTool(import_tools3.PanTool.toolName);
      toolGroup.addTool(import_tools3.ZoomTool.toolName);
      toolGroup.addTool(import_tools3.StackScrollTool.toolName);
    }
    toolGroup.addViewport(viewportId, renderingEngineId);
    toolGroup.setToolActive(import_tools3.WindowLevelTool.toolName, {
      bindings: [{ mouseButton: import_tools3.Enums.MouseBindings.Primary }]
    });
    toolGroup.setToolActive(import_tools3.PanTool.toolName, {
      bindings: [{ mouseButton: import_tools3.Enums.MouseBindings.Secondary }]
    });
    toolGroup.setToolActive(import_tools3.ZoomTool.toolName, {
      bindings: [
        {
          mouseButton: import_tools3.Enums.MouseBindings.Primary,
          modifierKey: import_tools3.Enums.KeyboardBindings.Shift
        }
      ]
    });
    toolGroup.setToolActive(import_tools3.StackScrollTool.toolName);
    const handleNewImage = (evt) => {
      const { imageId } = evt.detail;
      const index = imageIds.indexOf(imageId);
      if (index !== -1 && index !== instanceIndex) {
        onInstanceChange(index);
      }
    };
    const element = viewportRef.current;
    element.addEventListener(import_core7.Enums.Events.STACK_NEW_IMAGE, handleNewImage);
    return () => {
      element.removeEventListener(import_core7.Enums.Events.STACK_NEW_IMAGE, handleNewImage);
      if (toolGroup) {
        toolGroup.removeViewports(renderingEngineId, viewportId);
      }
      if (renderingEngine) {
        renderingEngine.disableElement(viewportId);
      }
    };
  }, [csInitialized, open, layoutMode, imageIds, instanceIndex, onInstanceChange, refreshKey]);
  (0, import_react5.useEffect)(() => {
    if (!csInitialized || !open || layoutMode !== "single" || imageIds.length === 0) {
      return void 0;
    }
    const renderingEngine = (0, import_core7.getRenderingEngine)(engineId);
    if (!renderingEngine) {
      return void 0;
    }
    const viewport = renderingEngine.getViewport(stackViewportId);
    if (viewport) {
      const currentIndex = viewport.getCurrentImageIdIndex();
      if (currentIndex !== instanceIndex && instanceIndex >= 0 && instanceIndex < imageIds.length) {
        viewport.setImageIdIndex(instanceIndex);
      }
    }
    return void 0;
  }, [instanceIndex, imageIds, csInitialized, open, layoutMode]);
  const title = study ? study.description || `ImagingStudy ${studyUid || ""}` : "Viewer";
  const seriesSidebarContent = /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_Typography.default, { variant: "subtitle2", sx: { mb: 2 }, children: t("dicom.series", "Series") }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_Stack.default, { spacing: 1.5, children: Array.isArray(study?.series) && study.series.length ? study.series.map((s, i) => {
      const isActive = seriesIndex === i;
      const thumb = seriesThumbnails[i];
      return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
        import_ButtonBase.default,
        {
          onClick: () => {
            onSeriesChange(i);
            if (isMobile) setSeriesDrawerOpen(false);
          },
          sx: (thm) => ({
            display: "flex",
            width: "100%",
            textAlign: "left",
            borderRadius: 1,
            border: `1px solid ${isActive ? thm.palette.primary.main : thm.palette.divider}`,
            padding: thm.spacing(1),
            gap: thm.spacing(1.5),
            bgcolor: isActive ? thm.palette.action.selected : "background.paper",
            boxShadow: isActive ? iceShadow(thm, "md") : "none",
            "&:hover": {
              bgcolor: isActive ? thm.palette.action.selected : thm.palette.action.hover
            }
          }),
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              import_Box.default,
              {
                sx: {
                  width: isMobile ? 60 : 80,
                  height: isMobile ? 60 : 80,
                  borderRadius: 1,
                  overflow: "hidden",
                  bgcolor: "black",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0
                },
                children: (() => {
                  const isSeriesPdf = (typeof s.modality === "object" ? s.modality?.code : s.modality) === "DOC" || s.instance?.[0]?.sopClass?.code === "1.2.840.10008.5.1.4.1.1.104.1" || s.instance?.[0]?.sopClass === "1.2.840.10008.5.1.4.1.1.104.1";
                  if (isSeriesPdf) {
                    return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                      import_Box.default,
                      {
                        sx: {
                          color: "primary.main",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center"
                        },
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                            "svg",
                            {
                              xmlns: "http://www.w3.org/2000/svg",
                              width: "28",
                              height: "28",
                              viewBox: "0 0 24 24",
                              fill: "none",
                              stroke: "currentColor",
                              strokeWidth: "2",
                              strokeLinecap: "round",
                              strokeLinejoin: "round",
                              children: [
                                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" }),
                                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("polyline", { points: "14 2 14 8 20 8" }),
                                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M10 13H8v5" }),
                                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M8 15h2" }),
                                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M13 13h1.5a1.5 1.5 0 0 1 0 3H13v2" }),
                                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M17 13h3" })
                              ]
                            }
                          ),
                          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                            import_Typography.default,
                            {
                              variant: "caption",
                              sx: { fontSize: "0.65rem", fontWeight: "bold", mt: 0.25 },
                              children: "PDF"
                            }
                          )
                        ]
                      }
                    );
                  }
                  if (thumb) {
                    return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                      "img",
                      {
                        src: thumb,
                        alt: s.description || s.uid || `Series ${i + 1}`,
                        style: { width: "100%", height: "100%", objectFit: "cover" }
                      }
                    );
                  }
                  if (s.instance?.[0]?.uid && csInitialized) {
                    return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                      DicomThumbnail,
                      {
                        studyUid,
                        seriesUid: s.uid,
                        instanceUid: s.instance[0].uid,
                        baseURL
                      }
                    );
                  }
                  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_Skeleton.default, { variant: "rectangular", width: "100%", height: "100%" });
                })()
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_Box.default, { sx: { flex: 1, minWidth: 0 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_Typography.default, { variant: "subtitle2", noWrap: true, children: s.description || t("dicom.noDescription", "No Description") }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_Typography.default, { variant: "caption", color: "text.secondary", display: "block", children: [
                s.instance?.length || 0,
                " ",
                t("dicom.instancesCount", "instances")
              ] }),
              s.modality && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                import_Typography.default,
                {
                  variant: "caption",
                  sx: { fontWeight: "bold", color: "primary.main" },
                  children: typeof s.modality === "object" ? s.modality?.code : s.modality
                }
              )
            ] })
          ]
        },
        s.uid || i
      );
    }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_Typography.default, { variant: "body2", color: "text.secondary", children: t("dicom.noSeriesData", "No series data") }) }),
    !isMobile && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
      import_Box.default,
      {
        sx: {
          mt: 3,
          p: 1.5,
          borderRadius: 1,
          bgcolor: (thm) => tone(thm, "info", "lighter"),
          color: (thm) => tone(thm, "info", "darker")
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_Typography.default, { variant: "caption", sx: { display: "block", fontWeight: "bold", mb: 0.5 }, children: t("dicom.controls", "Controls:") }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_Typography.default, { variant: "caption", sx: { display: "block" }, children: [
            "\u2022 ",
            t("dicom.controlsWindowLevel", "Drag Left Click: Window / Level")
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_Typography.default, { variant: "caption", sx: { display: "block" }, children: [
            "\u2022 ",
            t("dicom.controlsPan", "Drag Right Click: Pan")
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_Typography.default, { variant: "caption", sx: { display: "block" }, children: [
            "\u2022 ",
            t("dicom.controlsZoom", "Shift + Drag Left Click: Zoom")
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_Typography.default, { variant: "caption", sx: { display: "block" }, children: [
            "\u2022 ",
            t("dicom.controlsScroll", "Scroll Wheel: Slice Navigate / Scroll")
          ] })
        ]
      }
    )
  ] });
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
    import_Dialog.default,
    {
      open,
      onClose,
      fullWidth: true,
      fullScreen: isMobile,
      maxWidth: "xl",
      PaperProps: {
        sx: {
          ...!isMobile && {
            maxHeight: "95vh",
            height: "95vh"
          }
        }
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_DialogTitle.default, { sx: { py: isMobile ? 1 : 2, px: isMobile ? 1.5 : 3 }, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_Stack.default, { direction: "row", justifyContent: "space-between", alignItems: "center", sx: { gap: 1 }, children: isMobile ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_IconButton.default, { size: "small", onClick: onClose, sx: { color: "text.primary" }, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
            "svg",
            {
              xmlns: "http://www.w3.org/2000/svg",
              width: "20",
              height: "20",
              viewBox: "0 0 24 24",
              fill: "none",
              stroke: "currentColor",
              strokeWidth: "2",
              strokeLinecap: "round",
              strokeLinejoin: "round",
              children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M19 12H5M12 19l-7-7 7-7" })
            }
          ) }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_Typography.default, { variant: "subtitle2", noWrap: true, sx: { flex: 1, mx: 0.5 }, children: title }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_Stack.default, { direction: "row", spacing: 0.5, children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              import_Button.default,
              {
                variant: layoutMode === "single" ? "contained" : "outlined",
                size: "small",
                onClick: () => setLayoutMode("single"),
                sx: { minWidth: 0, px: 1, fontSize: "0.7rem" },
                children: t("dicom.mode2dShort", "2D")
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              import_Button.default,
              {
                variant: layoutMode === "mpr" ? "contained" : "outlined",
                size: "small",
                onClick: () => setLayoutMode("mpr"),
                disabled: imageIds.length === 0,
                sx: { minWidth: 0, px: 1, fontSize: "0.7rem" },
                children: t("dicom.modeMprShort", "MPR")
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              import_IconButton.default,
              {
                size: "small",
                onClick: () => setRefreshKey((prev) => prev + 1),
                disabled: imageIds.length === 0,
                children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "svg",
                  {
                    xmlns: "http://www.w3.org/2000/svg",
                    width: "16",
                    height: "16",
                    viewBox: "0 0 24 24",
                    fill: "none",
                    stroke: "currentColor",
                    strokeWidth: "2",
                    strokeLinecap: "round",
                    strokeLinejoin: "round",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("polyline", { points: "23 4 23 10 17 10" }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("polyline", { points: "1 20 1 14 7 14" }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" })
                    ]
                  }
                )
              }
            )
          ] })
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_Typography.default, { variant: "h6", children: title }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_Stack.default, { direction: "row", spacing: 1, children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              import_Button.default,
              {
                variant: layoutMode === "single" ? "contained" : "outlined",
                size: "small",
                onClick: () => setLayoutMode("single"),
                children: t("dicom.mode2dStack", "2D Stack")
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              import_Button.default,
              {
                variant: layoutMode === "mpr" ? "contained" : "outlined",
                size: "small",
                onClick: () => setLayoutMode("mpr"),
                disabled: imageIds.length === 0,
                children: t("dicom.modeMprView", "MPR View")
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              import_Button.default,
              {
                variant: "outlined",
                size: "small",
                onClick: () => setRefreshKey((prev) => prev + 1),
                disabled: imageIds.length === 0,
                children: t("viewer.refresh", "Refresh")
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_Button.default, { size: "small", onClick: onClose, children: t("common.close", "Close") })
          ] })
        ] }) }) }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
          import_DialogContent.default,
          {
            dividers: true,
            sx: {
              height: isMobile ? "calc(100vh - 56px)" : "calc(95vh - 64px)",
              overflow: "hidden",
              p: 0
            },
            children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_Box.default, { sx: { display: "flex", height: "100%", position: "relative" }, children: [
              !isMobile && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                import_Box.default,
                {
                  sx: {
                    width: 280,
                    borderRight: 1,
                    borderColor: "divider",
                    p: 2,
                    overflowY: "auto",
                    bgcolor: neutralBg
                  },
                  children: seriesSidebarContent
                }
              ),
              isMobile && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                import_Drawer.default,
                {
                  anchor: "bottom",
                  open: seriesDrawerOpen,
                  onClose: () => setSeriesDrawerOpen(false),
                  PaperProps: {
                    sx: {
                      maxHeight: "65vh",
                      borderTopLeftRadius: 16,
                      borderTopRightRadius: 16,
                      px: 2,
                      pt: 1.5,
                      pb: 2
                    }
                  },
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_Box.default, { sx: { display: "flex", justifyContent: "center", mb: 1.5 }, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_Box.default, { sx: { width: 40, height: 4, borderRadius: 2, bgcolor: "grey.400" } }) }),
                    seriesSidebarContent
                  ]
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                import_Box.default,
                {
                  sx: {
                    flex: 1,
                    position: "relative",
                    bgcolor: "black",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    alignItems: "center",
                    overflow: "hidden"
                  },
                  children: [
                    !csInitialized && layoutMode === "single" && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                      import_Box.default,
                      {
                        sx: {
                          position: "absolute",
                          top: "50%",
                          left: "50%",
                          transform: "translate(-50%, -50%)",
                          zIndex: 10,
                          textAlign: "center"
                        },
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                            import_Skeleton.default,
                            {
                              variant: "rectangular",
                              width: isMobile ? 250 : 400,
                              height: isMobile ? 250 : 400,
                              sx: { bgcolor: "grey.800" }
                            }
                          ),
                          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_Typography.default, { variant: "body2", sx: { mt: 2, color: "white" }, children: t("dicom.streamingImages", "Streaming DICOM Web images...") })
                        ]
                      }
                    ),
                    loadingError && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                      import_Box.default,
                      {
                        sx: {
                          position: "absolute",
                          top: "50%",
                          left: "50%",
                          transform: "translate(-50%, -50%)",
                          zIndex: 10,
                          textAlign: "center",
                          px: 2
                        },
                        children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_Typography.default, { variant: "body2", sx: { color: "error.main", mb: 2 }, children: loadingError })
                      }
                    ),
                    isEncapsulatedPdf ? pdfBlobUrl ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                      "iframe",
                      {
                        src: pdfBlobUrl,
                        title: "Encapsulated DICOM PDF",
                        style: {
                          position: "absolute",
                          top: 0,
                          left: 0,
                          width: "100%",
                          height: "100%",
                          border: 0,
                          zIndex: 5,
                          background: "#fff"
                        }
                      }
                    ) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                      import_Box.default,
                      {
                        sx: {
                          position: "absolute",
                          top: 0,
                          left: 0,
                          width: "100%",
                          height: "100%",
                          zIndex: 5,
                          bgcolor: "#1a1a1a",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexDirection: "column",
                          gap: 1.5
                        },
                        children: pdfLoadError ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                          import_Typography.default,
                          {
                            variant: "body2",
                            sx: { color: "#f44336", textAlign: "center", px: 2 },
                            children: t("dicom.pdfLoadError", "Gagal memuat Dokumen PDF Encapsulated DICOM.")
                          }
                        ) : /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
                          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_CircularProgress.default, { size: 32, color: "primary" }),
                          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_Typography.default, { variant: "body2", sx: { color: "#fff" }, children: t("dicom.loadingPdf", "Memuat Dokumen PDF...") })
                        ] })
                      }
                    ) : layoutMode === "mpr" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                      OrthogonalVolumeLayout,
                      {
                        onRequestReload: () => setMprReloadKey((k) => k + 1),
                        imageIds,
                        seriesInstanceUID: seriesUid || "",
                        onClose: () => setLayoutMode("single"),
                        modality: typeof series?.modality === "object" ? series?.modality?.code : series?.modality,
                        seriesDescription: series?.description
                      },
                      mprReloadKey
                    ) : (
                      /* Viewport DOM container */
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                        "div",
                        {
                          ref: viewportRef,
                          style: {
                            width: "100%",
                            height: "100%",
                            outline: "none"
                          }
                        }
                      )
                    ),
                    layoutMode === "single" && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                      import_Box.default,
                      {
                        sx: {
                          position: "absolute",
                          bottom: isMobile ? 56 : 16,
                          left: 16,
                          color: "common.white",
                          pointerEvents: "none",
                          textShadow: "1px 1px 2px black",
                          zIndex: 2
                        },
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_Typography.default, { variant: "caption", display: "block", children: [
                            (typeof series?.modality === "object" ? series?.modality?.code : series?.modality) || "",
                            " ",
                            "| ",
                            series?.description || ""
                          ] }),
                          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_Typography.default, { variant: "caption", display: "block", children: [
                            t("dicom.instance", "Instance"),
                            ": ",
                            instanceIndex + 1,
                            " / ",
                            instances.length
                          ] })
                        ]
                      }
                    ),
                    isMobile && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                      import_Box.default,
                      {
                        sx: {
                          position: "absolute",
                          bottom: 12,
                          left: "50%",
                          transform: "translateX(-50%)",
                          zIndex: 10
                        },
                        children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                          import_Button.default,
                          {
                            variant: "contained",
                            size: "small",
                            onClick: () => setSeriesDrawerOpen(true),
                            sx: {
                              borderRadius: 5,
                              px: 2.5,
                              py: 0.75,
                              backdropFilter: "blur(8px)",
                              bgcolor: "rgba(255,255,255,0.15)",
                              color: "white",
                              border: "1px solid rgba(255,255,255,0.25)",
                              "&:hover": { bgcolor: "rgba(255,255,255,0.25)" },
                              fontSize: "0.75rem",
                              textTransform: "none",
                              boxShadow: "0 4px 12px rgba(0,0,0,0.3)"
                            },
                            children: [
                              t("dicom.series", "Series"),
                              " (",
                              study?.series?.length || 0,
                              ")"
                            ]
                          }
                        )
                      }
                    )
                  ]
                }
              )
            ] })
          }
        )
      ]
    }
  );
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DicomViewer,
  configureCornerstoneAuth,
  initCornerstone
});
//# sourceMappingURL=dicom.cjs.map