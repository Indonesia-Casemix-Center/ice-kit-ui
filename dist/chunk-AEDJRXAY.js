// src/ui/icon.tsx
import { useId } from "react";
import { addIcon, Icon as IconifyReactIcon } from "@iconify/react";
import { styled } from "@mui/material/styles";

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
import { jsx } from "react/jsx-runtime";
var registered = false;
function registerIcons() {
  if (registered) return;
  Object.entries(icons).forEach(
    ([name, data]) => addIcon(name, { width: 24, height: 24, ...data })
  );
  registered = true;
}
function Icon({ icon, width = 20, height, sx, ...other }) {
  const id = useId();
  registerIcons();
  return /* @__PURE__ */ jsx(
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
var IconRoot = styled(IconifyReactIcon)``;

// src/tokens/create-ice-theme.ts
import { createTheme as createTheme2 } from "@mui/material/styles";

// src/tokens/theme/mixins/border.ts
function borderGradient(props) {
  const { color: color2, padding = "2px" } = props ?? {};
  return {
    padding,
    inset: 0,
    width: "100%",
    content: '""',
    height: "100%",
    margin: "auto",
    position: "absolute",
    borderRadius: "inherit",
    /********/
    mask: "linear-gradient(#FFF 0 0) content-box, linear-gradient(#FFF 0 0)",
    WebkitMask: "linear-gradient(#FFF 0 0) content-box, linear-gradient(#FFF 0 0)",
    maskComposite: "exclude",
    WebkitMaskComposite: "xor",
    ...color2 && {
      background: color2
    }
  };
}

// src/tokens/theme/mixins/text.ts
import { createTheme as getTheme } from "@mui/material/styles";
var remToPx = (v) => Math.round(parseFloat(v) * 16);
var defaultMuiTheme = getTheme();
function textGradient(color2) {
  return {
    background: `linear-gradient(${color2})`,
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundClip: "text",
    textFillColor: "transparent",
    color: "transparent"
  };
}
function getFontSize(fontSize) {
  return typeof fontSize === "string" ? remToPx(fontSize) : fontSize;
}
function getLineHeight(lineHeight, fontSize) {
  if (typeof lineHeight === "string") {
    return fontSize ? remToPx(lineHeight) / fontSize : 1;
  }
  return lineHeight;
}
function calculateHeight(fontSize, lineHeight, line) {
  return fontSize * lineHeight * line;
}
function maxLine({ line, persistent }) {
  const breakpoints = defaultMuiTheme.breakpoints.keys;
  const baseStyles = {
    overflow: "hidden",
    display: "-webkit-box",
    textOverflow: "ellipsis",
    WebkitLineClamp: line,
    WebkitBoxOrient: "vertical"
  };
  if (!persistent) {
    return baseStyles;
  }
  const fontSizeBase = getFontSize(persistent.fontSize);
  const lineHeight = getLineHeight(persistent.lineHeight, fontSizeBase);
  if (!lineHeight || !fontSizeBase) {
    return baseStyles;
  }
  const responsiveStyles = breakpoints.reduce((acc, breakpoint) => {
    const fontSize = getFontSize(
      persistent[defaultMuiTheme.breakpoints.up(breakpoint)]?.fontSize
    );
    if (fontSize) {
      acc[defaultMuiTheme.breakpoints.up(breakpoint)] = {
        height: calculateHeight(fontSize, lineHeight, line)
      };
    }
    return acc;
  }, {});
  return {
    ...baseStyles,
    height: calculateHeight(fontSizeBase, lineHeight, line),
    ...responsiveStyles
  };
}

// src/tokens/theme/mixins/background.ts
function bgGradient({ sizes: sizes2, repeats, images, positions }) {
  return {
    backgroundImage: images?.join(", "),
    backgroundSize: sizes2?.join(", ") ?? "cover",
    backgroundRepeat: repeats?.join(", ") ?? "no-repeat",
    backgroundPosition: positions?.join(", ") ?? "center"
  };
}
function bgBlur({ color: color2, blur = 6, imgUrl }) {
  if (imgUrl) {
    return {
      position: "relative",
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundRepeat: "no-repeat",
      backgroundImage: `url(${imgUrl})`,
      "&::before": {
        position: "absolute",
        top: 0,
        left: 0,
        zIndex: 9,
        content: '""',
        width: "100%",
        height: "100%",
        backdropFilter: `blur(${blur}px)`,
        WebkitBackdropFilter: `blur(${blur}px)`,
        backgroundColor: color2
      }
    };
  }
  return {
    backdropFilter: `blur(${blur}px)`,
    WebkitBackdropFilter: `blur(${blur}px)`,
    backgroundColor: color2
  };
}

// src/tokens/theme/mixins/global-styles-components.ts
import { alpha as alpha2 } from "@mui/material/styles";
import { dividerClasses } from "@mui/material/Divider";
import { checkboxClasses } from "@mui/material/Checkbox";
import { menuItemClasses } from "@mui/material/MenuItem";
import { autocompleteClasses } from "@mui/material/Autocomplete";

// src/tokens/theme/core.ts
import { alpha, createTheme } from "@mui/material/styles";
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
function createPalette(mode) {
  const dark = mode === "dark";
  const g = alpha(grey[500], 1);
  return {
    mode,
    ...base,
    grey,
    common: { black: "#000000", white: "#FFFFFF" },
    divider: alpha(g, 0.2),
    text: dark ? { primary: "#FFFFFF", secondary: grey[500], disabled: grey[600] } : { primary: grey[800], secondary: grey[600], disabled: grey[500] },
    background: dark ? { paper: grey[800], default: grey[900], neutral: "#28323D" } : { paper: "#FFFFFF", default: "#FFFFFF", neutral: grey[200] },
    action: {
      hover: alpha(g, 0.08),
      selected: alpha(g, 0.16),
      focus: alpha(g, 0.24),
      disabled: alpha(g, 0.8),
      disabledBackground: alpha(g, 0.24),
      hoverOpacity: 0.08,
      disabledOpacity: 0.48,
      active: dark ? grey[500] : grey[600]
    }
  };
}
var rem = (px) => `${px / 16}rem`;
var primaryFont = "'Public Sans Variable', 'Public Sans', system-ui, -apple-system, 'Segoe UI', sans-serif";
var secondaryFont = "'Barlow', 'Public Sans Variable', system-ui, sans-serif";
var bp = createTheme().breakpoints;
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
function createShadows(mode) {
  const c = mode === "dark" ? "#000000" : grey[500];
  const [a, b, d] = [alpha(c, 0.2), alpha(c, 0.14), alpha(c, 0.12)];
  const mk = (x) => x.replace(/@1/g, a).replace(/@2/g, b).replace(/@3/g, d);
  return [
    "none",
    ...[
      "0px 2px 1px -1px @1,0px 1px 1px 0px @2,0px 1px 3px 0px @3",
      "0px 3px 1px -2px @1,0px 2px 2px 0px @2,0px 1px 5px 0px @3",
      "0px 3px 3px -2px @1,0px 3px 4px 0px @2,0px 1px 8px 0px @3",
      "0px 2px 4px -1px @1,0px 4px 5px 0px @2,0px 1px 10px 0px @3",
      "0px 3px 5px -1px @1,0px 5px 8px 0px @2,0px 1px 14px 0px @3",
      "0px 3px 5px -1px @1,0px 6px 10px 0px @2,0px 1px 18px 0px @3",
      "0px 4px 5px -2px @1,0px 7px 10px 1px @2,0px 2px 16px 1px @3",
      "0px 5px 5px -3px @1,0px 8px 10px 1px @2,0px 3px 14px 2px @3",
      "0px 5px 6px -3px @1,0px 9px 12px 1px @2,0px 3px 16px 2px @3",
      "0px 6px 6px -3px @1,0px 10px 14px 1px @2,0px 4px 18px 3px @3",
      "0px 6px 7px -4px @1,0px 11px 15px 1px @2,0px 4px 20px 3px @3",
      "0px 7px 8px -4px @1,0px 12px 17px 2px @2,0px 5px 22px 4px @3",
      "0px 7px 8px -4px @1,0px 13px 19px 2px @2,0px 5px 24px 4px @3",
      "0px 7px 9px -4px @1,0px 14px 21px 2px @2,0px 5px 26px 4px @3",
      "0px 8px 9px -5px @1,0px 15px 22px 2px @2,0px 6px 28px 5px @3",
      "0px 8px 10px -5px @1,0px 16px 24px 2px @2,0px 6px 30px 5px @3",
      "0px 8px 11px -5px @1,0px 17px 26px 2px @2,0px 6px 32px 5px @3",
      "0px 9px 11px -5px @1,0px 18px 28px 2px @2,0px 7px 34px 6px @3",
      "0px 9px 12px -6px @1,0px 19px 29px 2px @2,0px 7px 36px 6px @3",
      "0px 10px 13px -6px @1,0px 20px 31px 3px @2,0px 8px 38px 7px @3",
      "0px 10px 13px -6px @1,0px 21px 33px 3px @2,0px 8px 40px 7px @3",
      "0px 10px 14px -6px @1,0px 22px 35px 3px @2,0px 8px 42px 7px @3",
      "0px 11px 14px -7px @1,0px 23px 36px 3px @2,0px 9px 44px 8px @3",
      "0px 11px 15px -7px @1,0px 24px 38px 3px @2,0px 9px 46px 8px @3"
    ].map(mk)
  ];
}
function customShadows(theme) {
  const dark = theme.palette.mode === "dark";
  const c = dark ? "#000000" : grey[500];
  const p = (col) => `0 8px 16px 0 ${alpha(col, 0.24)}`;
  return {
    z1: `0 1px 2px 0 ${alpha(c, 0.16)}`,
    z4: `0 4px 8px 0 ${alpha(c, 0.16)}`,
    z8: `0 8px 16px 0 ${alpha(c, 0.16)}`,
    z12: `0 12px 24px -4px ${alpha(c, 0.16)}`,
    z16: `0 16px 32px -4px ${alpha(c, 0.16)}`,
    z20: `0 20px 40px -4px ${alpha(c, 0.16)}`,
    z24: `0 24px 48px 0 ${alpha(c, 0.16)}`,
    dialog: `-40px 40px 80px -8px ${alpha("#000000", 0.24)}`,
    card: `0 0 2px 0 ${alpha(c, 0.2)}, 0 12px 24px -4px ${alpha(c, 0.12)}`,
    dropdown: `0 0 2px 0 ${alpha(c, 0.24)}, -20px 20px 40px -4px ${alpha(c, 0.24)}`,
    primary: p(base.primary.main),
    secondary: p(base.secondary.main),
    info: p(base.info.main),
    success: p(base.success.main),
    warning: p(base.warning.main),
    error: p(base.error.main)
  };
}

// src/tokens/theme/mixins/global-styles-components.ts
function menuItemStyles(theme) {
  return {
    ...theme.typography.body2,
    padding: theme.spacing(0.75, 1),
    borderRadius: theme.shape.borderRadius * 0.75,
    "&:not(:last-of-type)": {
      marginBottom: 4
    },
    [`&.${menuItemClasses.selected}`]: {
      fontWeight: theme.typography.fontWeightSemiBold,
      backgroundColor: theme.palette.action.selected,
      "&:hover": { backgroundColor: theme.palette.action.hover }
    },
    [`& .${checkboxClasses.root}`]: {
      padding: theme.spacing(0.5),
      marginLeft: theme.spacing(-0.5),
      marginRight: theme.spacing(0.5)
    },
    [`&.${autocompleteClasses.option}[aria-selected="true"]`]: {
      backgroundColor: theme.palette.action.selected,
      "&:hover": { backgroundColor: theme.palette.action.hover }
    },
    [`&+.${dividerClasses.root}`]: {
      margin: theme.spacing(0.5, 0)
    }
  };
}
var cyanShape = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIwIiBoZWlnaHQ9IjEyMCIgdmlld0JveD0iMCAwIDEyMCAxMjAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMjAiIGhlaWdodD0iMTIwIiBmaWxsPSJ1cmwoI3BhaW50MF9yYWRpYWxfNDQ2NF81NTMzOCkiIGZpbGwtb3BhY2l0eT0iMC4xIi8+CjxkZWZzPgo8cmFkaWFsR3JhZGllbnQgaWQ9InBhaW50MF9yYWRpYWxfNDQ2NF81NTMzOCIgY3g9IjAiIGN5PSIwIiByPSIxIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgZ3JhZGllbnRUcmFuc2Zvcm09InRyYW5zbGF0ZSgxMjAgMS44MTgxMmUtMDUpIHJvdGF0ZSgtNDUpIHNjYWxlKDEyMy4yNSkiPgo8c3RvcCBzdG9wLWNvbG9yPSIjMDBCOEQ5Ii8+CjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzAwQjhEOSIgc3RvcC1vcGFjaXR5PSIwIi8+CjwvcmFkaWFsR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+Cg==";
var redShape = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIwIiBoZWlnaHQ9IjEyMCIgdmlld0JveD0iMCAwIDEyMCAxMjAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMjAiIGhlaWdodD0iMTIwIiBmaWxsPSJ1cmwoI3BhaW50MF9yYWRpYWxfNDQ2NF81NTMzNykiIGZpbGwtb3BhY2l0eT0iMC4xIi8+CjxkZWZzPgo8cmFkaWFsR3JhZGllbnQgaWQ9InBhaW50MF9yYWRpYWxfNDQ2NF81NTMzNyIgY3g9IjAiIGN5PSIwIiByPSIxIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgZ3JhZGllbnRUcmFuc2Zvcm09InRyYW5zbGF0ZSgwIDEyMCkgcm90YXRlKDEzNSkgc2NhbGUoMTIzLjI1KSI+CjxzdG9wIHN0b3AtY29sb3I9IiNGRjU2MzAiLz4KPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjRkY1NjMwIiBzdG9wLW9wYWNpdHk9IjAiLz4KPC9yYWRpYWxHcmFkaWVudD4KPC9kZWZzPgo8L3N2Zz4K";
function paperStyles(theme, options) {
  const { blur = 20, color: color2, dropdown } = options ?? {};
  return {
    ...theme.mixins.bgGradient({
      images: [`url(${cyanShape})`, `url(${redShape})`],
      sizes: ["50%", "50%"],
      positions: theme.direction === "rtl" ? ["top left", "right bottom"] : ["top right", "left bottom"]
    }),
    backdropFilter: `blur(${blur}px)`,
    WebkitBackdropFilter: `blur(${blur}px)`,
    backgroundColor: color2 ?? alpha2(theme.palette.background.paper, 0.9),
    ...dropdown && {
      padding: theme.spacing(0.5),
      boxShadow: customShadows(theme).dropdown,
      borderRadius: `${theme.shape.borderRadius * 1.25}px`
    }
  };
}

// src/tokens/theme/mixins/mixins.ts
var mixins = {
  hideScrollX: {
    msOverflowStyle: "none",
    scrollbarWidth: "none",
    overflowX: "auto",
    "&::-webkit-scrollbar": { display: "none" }
  },
  hideScrollY: {
    msOverflowStyle: "none",
    scrollbarWidth: "none",
    overflowY: "auto",
    "&::-webkit-scrollbar": { display: "none" }
  },
  borderGradient,
  bgGradient,
  bgBlur,
  textGradient,
  paperStyles,
  menuItemStyles,
  maxLine
};

// src/tokens/theme/components/list.tsx
var MuiListItemIcon = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: ({ theme }) => ({ color: "inherit", minWidth: "auto", marginRight: theme.spacing(2) })
  }
};
var MuiListItemAvatar = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: { root: ({ theme }) => ({ minWidth: "auto", marginRight: theme.spacing(2) }) }
};
var MuiListItemText = {
  /** **************************************
   * DEFAULT PROPS
   *************************************** */
  defaultProps: {
    slotProps: {
      primary: { typography: "subtitle2" },
      secondary: { component: "span" }
    }
  },
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: { root: { margin: 0 }, multiline: { margin: 0 } }
};
var list = { MuiListItemIcon, MuiListItemAvatar, MuiListItemText };

// src/tokens/theme/components/card.tsx
var MuiCard = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: ({ theme }) => ({
      position: "relative",
      boxShadow: customShadows(theme).card,
      borderRadius: theme.shape.borderRadius * 2,
      zIndex: 0
      // Fix Safari overflow: hidden with border radius
    })
  }
};
var MuiCardHeader = {
  /** **************************************
   * DEFAULT PROPS
   *************************************** */
  defaultProps: {
    titleTypographyProps: { variant: "h6" },
    subheaderTypographyProps: { variant: "body2", marginTop: "4px" }
  },
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: { root: ({ theme }) => ({ padding: theme.spacing(3, 3, 0) }) }
};
var MuiCardContent = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: { root: ({ theme }) => ({ padding: theme.spacing(3) }) }
};
var card = { MuiCard, MuiCardHeader, MuiCardContent };

// src/tokens/theme/components/menu.tsx
var MuiMenuItem = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: { root: ({ theme }) => ({ ...theme.mixins.menuItemStyles(theme) }) }
};
var menu = { MuiMenuItem };

// src/tokens/theme/components/chip.tsx
import SvgIcon from "@mui/material/SvgIcon";
import { alpha as alpha3 } from "@mui/material/styles";
import { chipClasses } from "@mui/material/Chip";
import { jsx as jsx2 } from "react/jsx-runtime";
var ChipDeleteIcon = (props) => /* @__PURE__ */ jsx2(SvgIcon, { ...props, children: /* @__PURE__ */ jsx2(
  "path",
  {
    fill: "currentColor",
    fillRule: "evenodd",
    d: "M22 12c0 5.523-4.477 10-10 10S2 17.523 2 12S6.477 2 12 2s10 4.477 10 10M8.97 8.97a.75.75 0 0 1 1.06 0L12 10.94l1.97-1.97a.75.75 0 0 1 1.06 1.06L13.06 12l1.97 1.97a.75.75 0 0 1-1.06 1.06L12 13.06l-1.97 1.97a.75.75 0 0 1-1.06-1.06L10.94 12l-1.97-1.97a.75.75 0 0 1 0-1.06",
    clipRule: "evenodd"
  }
) });
var COLORS = ["primary", "secondary", "info", "success", "warning", "error"];
function styleColors(ownerState, styles) {
  const outputStyle = COLORS.reduce((acc, color2) => {
    if (!ownerState.disabled && ownerState.color === color2) {
      acc = styles(color2);
    }
    return acc;
  }, {});
  return outputStyle;
}
var softVariant = {
  colors: COLORS.map((color2) => ({
    props: ({ ownerState }) => !ownerState.disabled && ownerState.variant === "soft" && ownerState.color === color2,
    style: ({ theme }) => ({
      color: theme.palette[color2].dark,
      backgroundColor: alpha3(theme.palette[color2].main, 0.16),
      "&:hover": { backgroundColor: alpha3(theme.palette[color2].main, 0.32) },
      ...theme.applyStyles("dark", {
        color: theme.palette[color2].light
      })
    })
  })),
  inheritColor: [
    {
      props: ({ ownerState }) => ownerState.variant === "soft" && ownerState.color === "default",
      style: ({ theme }) => ({
        backgroundColor: alpha3(theme.palette.grey[500], 0.16),
        "&:hover": { backgroundColor: alpha3(theme.palette.grey[500], 0.32) }
      })
    }
  ]
};
var MuiChip = {
  /** **************************************
   * DEFAULT PROPS
   *************************************** */
  defaultProps: { deleteIcon: /* @__PURE__ */ jsx2(ChipDeleteIcon, {}) },
  variants: [
    /**
     * @variant soft
     */
    ...softVariant.inheritColor,
    ...softVariant.colors
  ],
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: ({ ownerState, theme }) => {
      const styled2 = {
        colors: styleColors(ownerState, (color2) => ({
          [`& .${chipClasses.avatar}`]: {
            color: theme.palette[color2].lighter,
            backgroundColor: theme.palette[color2].dark
          }
        })),
        disabled: {
          [`&.${chipClasses.disabled}`]: {
            opacity: 1,
            [`& .${chipClasses.avatar}`]: {
              color: theme.palette.action.disabled,
              backgroundColor: theme.palette.action.disabledBackground
            },
            ...ownerState.variant === "outlined" && {
              color: theme.palette.action.disabled,
              borderColor: theme.palette.action.disabledBackground
            },
            ...["filled", "soft"].includes(ownerState.variant) && {
              color: theme.palette.action.disabled,
              backgroundColor: theme.palette.action.disabledBackground
            }
          }
        }
      };
      return {
        // variants: [
        //   /**
        //    * @variant soft
        //    */
        //   softVariant.inheritColor,
        //   softVariant.colors,
        // ].flat(),
        ...styled2.colors,
        ...styled2.disabled
      };
    },
    label: ({ theme }) => ({ fontWeight: theme.typography.fontWeightMedium }),
    icon: { color: "currentColor" },
    deleteIcon: {
      opacity: 0.48,
      color: "currentColor",
      "&:hover": { opacity: 1, color: "currentColor" }
    },
    /**
     * @sizes
     */
    sizeMedium: ({ theme }) => ({ borderRadius: theme.shape.borderRadius * 1.25 }),
    sizeSmall: ({ theme }) => ({ borderRadius: theme.shape.borderRadius }),
    /**
     * @variant filled
     */
    filled: ({ ownerState, theme }) => {
      const styled2 = {
        defaultColor: {
          ...!ownerState.disabled && ownerState.color === "default" && {
            color: theme.palette.common.white,
            backgroundColor: theme.palette.text.primary,
            [`& .${chipClasses.avatar}`]: { color: theme.palette.text.primary },
            "&:hover": { backgroundColor: theme.palette.grey[700] },
            ...theme.applyStyles("dark", {
              color: theme.palette.grey[800],
              "&:hover": { backgroundColor: theme.palette.grey[100] }
            })
          }
        }
      };
      return { ...styled2.defaultColor };
    },
    /**
     * @variant outlined
     */
    outlined: ({ ownerState, theme }) => {
      const styled2 = {
        defaultColor: {
          ...!ownerState.disabled && ownerState.color === "default" && {
            borderColor: alpha3(theme.palette.grey[500], 0.32)
          }
        }
      };
      return { ...styled2.defaultColor };
    }
  }
};
var chip = { MuiChip };

// src/tokens/theme/components/link.tsx
var MuiLink = {
  /** **************************************
   * DEFAULT PROPS
   *************************************** */
  defaultProps: { underline: "hover" },
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {}
};
var link = { MuiLink };

// src/tokens/theme/components/tabs.tsx
import { tabClasses } from "@mui/material/Tab";
var MuiTabs = {
  /** **************************************
   * DEFAULT PROPS
   *************************************** */
  defaultProps: { textColor: "inherit", variant: "scrollable", allowScrollButtonsMobile: true },
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    list: ({ ownerState, theme }) => ({
      ...ownerState.variant !== "fullWidth" && {
        gap: "24px",
        [theme.breakpoints.up("sm")]: { gap: "40px" }
      }
    }),
    indicator: { backgroundColor: "currentColor" }
  }
};
var MuiTab = {
  /** **************************************
   * DEFAULT PROPS
   *************************************** */
  defaultProps: { disableRipple: true, iconPosition: "start" },
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: ({ theme }) => ({
      opacity: 1,
      minWidth: 48,
      minHeight: 48,
      padding: theme.spacing(1, 0),
      color: theme.palette.text.secondary,
      fontWeight: theme.typography.fontWeightMedium,
      lineHeight: theme.typography.body2.lineHeight,
      [`&.${tabClasses.selected}`]: {
        color: theme.palette.text.primary,
        fontWeight: theme.typography.fontWeightSemiBold
      }
    })
  }
};
var tabs = { MuiTabs, MuiTab };

// src/tokens/theme/components/form.tsx
import { inputLabelClasses } from "@mui/material/InputLabel";
var MuiFormLabel = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: ({ theme }) => ({
      ...theme.typography.body2,
      color: theme.palette.text.disabled,
      [`&.${inputLabelClasses.shrink}`]: {
        ...theme.typography.body1,
        fontWeight: 600,
        color: theme.palette.text.secondary,
        [`&.${inputLabelClasses.focused}`]: { color: theme.palette.text.primary },
        [`&.${inputLabelClasses.error}`]: { color: theme.palette.error.main },
        [`&.${inputLabelClasses.disabled}`]: { color: theme.palette.text.disabled },
        [`&.${inputLabelClasses.filled}`]: { transform: "translate(12px, 6px) scale(0.75)" }
      }
    })
  }
};
var MuiFormHelperText = {
  /** **************************************
   * DEFAULT PROPS
   *************************************** */
  defaultProps: { component: "div" },
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: { root: ({ theme }) => ({ marginTop: theme.spacing(1) }) }
};
var MuiFormControlLabel = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: { label: ({ theme }) => ({ ...theme.typography.body2 }) }
};
var form = { MuiFormLabel, MuiFormHelperText, MuiFormControlLabel };

// src/tokens/theme/components/table.tsx
import { alpha as alpha4 } from "@mui/material/styles";
import { tableRowClasses } from "@mui/material/TableRow";
import { tableCellClasses } from "@mui/material/TableCell";
var MuiTableContainer = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: ({ theme }) => ({
      position: "relative",
      scrollbarWidth: "thin",
      scrollbarColor: `${alpha4(theme.palette.text.disabled, 0.4)} ${alpha4(theme.palette.text.disabled, 0.08)}`
    })
  }
};
var MuiTable = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: ({ theme }) => ({ "--palette-TableCell-border": theme.palette.divider })
  }
};
var MuiTableRow = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: ({ theme }) => ({
      [`&.${tableRowClasses.selected}`]: {
        backgroundColor: alpha4(theme.palette.primary.dark, 0.04),
        "&:hover": { backgroundColor: alpha4(theme.palette.primary.dark, 0.08) }
      },
      "&:last-of-type": { [`& .${tableCellClasses.root}`]: { borderColor: "transparent" } }
    })
  }
};
var MuiTableCell = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: { borderBottomStyle: "dashed" },
    head: ({ theme }) => ({
      fontSize: 14,
      color: theme.palette.text.secondary,
      fontWeight: theme.typography.fontWeightSemiBold,
      backgroundColor: theme.palette.background.neutral
    }),
    stickyHeader: ({ theme }) => ({
      backgroundColor: theme.palette.background.paper,
      backgroundImage: `linear-gradient(to bottom, ${theme.palette.background.neutral}, ${theme.palette.background.neutral})`
    }),
    paddingCheckbox: ({ theme }) => ({ paddingLeft: theme.spacing(1) })
  }
};
var MuiTablePagination = {
  /** **************************************
   * DEFAULT PROPS
   *************************************** */
  defaultProps: {
    backIconButtonProps: { size: "small" },
    nextIconButtonProps: { size: "small" },
    slotProps: { select: { name: "table-pagination-select" } }
  },
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: { width: "100%" },
    toolbar: { height: 64 },
    actions: { marginRight: 8 },
    select: ({ theme }) => ({
      paddingLeft: 8,
      display: "flex",
      alignItems: "center",
      "&:focus": { borderRadius: theme.shape.borderRadius }
    }),
    selectIcon: {
      right: 4,
      width: 16,
      height: 16,
      top: "calc(50% - 8px)"
    }
  }
};
var table = {
  MuiTable,
  MuiTableRow,
  MuiTableCell,
  MuiTableContainer,
  MuiTablePagination
};

// src/tokens/theme/components/alert.tsx
import SvgIcon2 from "@mui/material/SvgIcon";
import { alpha as alpha5 } from "@mui/material/styles";
import { alertClasses } from "@mui/material/Alert";
import { jsx as jsx3 } from "react/jsx-runtime";
var AlertInfoIcon = (props) => /* @__PURE__ */ jsx3(SvgIcon2, { ...props, children: /* @__PURE__ */ jsx3(
  "path",
  {
    fill: "currentColor",
    fillRule: "evenodd",
    d: "M22 12c0 5.523-4.477 10-10 10S2 17.523 2 12S6.477 2 12 2s10 4.477 10 10m-10 5.75a.75.75 0 0 0 .75-.75v-6a.75.75 0 0 0-1.5 0v6c0 .414.336.75.75.75M12 7a1 1 0 1 1 0 2a1 1 0 0 1 0-2",
    clipRule: "evenodd"
  }
) });
var AlertSuccessIcon = (props) => /* @__PURE__ */ jsx3(SvgIcon2, { ...props, children: /* @__PURE__ */ jsx3(
  "path",
  {
    fill: "currentColor",
    fillRule: "evenodd",
    d: "M22 12c0 5.523-4.477 10-10 10S2 17.523 2 12S6.477 2 12 2s10 4.477 10 10m-5.97-3.03a.75.75 0 0 1 0 1.06l-5 5a.75.75 0 0 1-1.06 0l-2-2a.75.75 0 1 1 1.06-1.06l1.47 1.47l2.235-2.235L14.97 8.97a.75.75 0 0 1 1.06 0",
    clipRule: "evenodd"
  }
) });
var AlertWarningIcon = (props) => /* @__PURE__ */ jsx3(SvgIcon2, { ...props, children: /* @__PURE__ */ jsx3(
  "path",
  {
    fill: "currentColor",
    fillRule: "evenodd",
    d: "M5.312 10.762C8.23 5.587 9.689 3 12 3c2.31 0 3.77 2.587 6.688 7.762l.364.644c2.425 4.3 3.638 6.45 2.542 8.022S17.786 21 12.364 21h-.728c-5.422 0-8.134 0-9.23-1.572s.117-3.722 2.542-8.022zM12 7.25a.75.75 0 0 1 .75.75v5a.75.75 0 0 1-1.5 0V8a.75.75 0 0 1 .75-.75M12 17a1 1 0 1 0 0-2a1 1 0 0 0 0 2",
    clipRule: "evenodd"
  }
) });
var AlertErrorIcon = (props) => /* @__PURE__ */ jsx3(SvgIcon2, { ...props, children: /* @__PURE__ */ jsx3(
  "path",
  {
    fill: "currentColor",
    fillRule: "evenodd",
    d: "M7.843 3.802C9.872 2.601 10.886 2 12 2c1.114 0 2.128.6 4.157 1.802l.686.406c2.029 1.202 3.043 1.803 3.6 2.792c.557.99.557 2.19.557 4.594v.812c0 2.403 0 3.605-.557 4.594c-.557.99-1.571 1.59-3.6 2.791l-.686.407C14.128 21.399 13.114 22 12 22c-1.114 0-2.128-.6-4.157-1.802l-.686-.407c-2.029-1.2-3.043-1.802-3.6-2.791C3 16.01 3 14.81 3 12.406v-.812C3 9.19 3 7.989 3.557 7c.557-.99 1.571-1.59 3.6-2.792zM13 16a1 1 0 1 1-2 0a1 1 0 0 1 2 0m-1-9.75a.75.75 0 0 1 .75.75v6a.75.75 0 0 1-1.5 0V7a.75.75 0 0 1 .75-.75",
    clipRule: "evenodd"
  }
) });
var COLORS2 = ["info", "success", "warning", "error"];
function styleColors2(ownerState, styles) {
  const outputStyle = COLORS2.reduce((acc, color2) => {
    if (ownerState.severity === color2) {
      acc = styles(color2);
    }
    return acc;
  }, {});
  return outputStyle;
}
var MuiAlert = {
  /** **************************************
   * DEFAULT PROPS
   *************************************** */
  defaultProps: {
    iconMapping: {
      error: /* @__PURE__ */ jsx3(AlertErrorIcon, {}),
      info: /* @__PURE__ */ jsx3(AlertInfoIcon, {}),
      success: /* @__PURE__ */ jsx3(AlertSuccessIcon, {}),
      warning: /* @__PURE__ */ jsx3(AlertWarningIcon, {})
    }
  },
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    icon: { opacity: 1 },
    /**
     * @variant standard
     */
    standard: ({ ownerState, theme }) => {
      const styled2 = {
        colors: styleColors2(ownerState, (color2) => ({
          color: theme.palette[color2].darker,
          backgroundColor: theme.palette[color2].lighter,
          ...theme.applyStyles("dark", {
            color: theme.palette[color2].lighter,
            backgroundColor: theme.palette[color2].darker
          }),
          [`& .${alertClasses.icon}`]: {
            color: theme.palette[color2].main,
            ...theme.applyStyles("dark", {
              color: theme.palette[color2].light
            })
          }
        }))
      };
      return { ...styled2.colors };
    },
    /**
     * @variant filled
     */
    filled: ({ ownerState, theme }) => {
      const styled2 = {
        colors: styleColors2(ownerState, (color2) => ({
          color: theme.palette[color2].contrastText
        }))
      };
      return { ...styled2.colors };
    },
    /**
     * @variant outlined
     */
    outlined: ({ ownerState, theme }) => {
      const styled2 = {
        colors: styleColors2(ownerState, (color2) => ({
          backgroundColor: alpha5(theme.palette[color2].main, 0.08),
          color: theme.palette[color2].dark,
          border: `solid 1px ${alpha5(theme.palette[color2].main, 0.16)}`,
          ...theme.applyStyles("dark", {
            color: theme.palette[color2].light
          }),
          [`& .${alertClasses.icon}`]: { color: theme.palette[color2].main }
        }))
      };
      return { ...styled2.colors };
    }
  }
};
var MuiAlertTitle = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: ({ theme }) => ({
      marginBottom: theme.spacing(0.5),
      fontWeight: theme.typography.fontWeightSemiBold
    })
  }
};
var alert = { MuiAlert, MuiAlertTitle };

// src/tokens/theme/components/stack.tsx
var MuiStack = {
  /** **************************************
   * DEFAULT PROPS
   *************************************** */
  defaultProps: { useFlexGap: true },
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {}
};
var stack = { MuiStack };

// src/tokens/theme/components/paper.tsx
import { alpha as alpha6 } from "@mui/material/styles";
var MuiPaper = {
  /** **************************************
   * DEFAULT PROPS
   *************************************** */
  defaultProps: { elevation: 0 },
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: { backgroundImage: "none" },
    outlined: ({ theme }) => ({
      borderColor: alpha6(theme.palette.grey[500], 0.16)
    })
  }
};
var paper = { MuiPaper };

// src/tokens/theme/components/badge.tsx
var dotBaseStyles = (theme) => ({
  width: 10,
  zIndex: 9,
  height: 10,
  padding: 0,
  top: "auto",
  right: "14%",
  bottom: "14%",
  minWidth: "auto",
  transform: "scale(1) translate(50%, 50%)",
  "&::before, &::after": {
    content: "''",
    borderRadius: 1,
    backgroundColor: theme.palette.common.white
  }
});
var MuiBadge = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    dot: { borderRadius: "50%" },
    badge: ({ ownerState, theme }) => ({
      /**
       * @variant online
       */
      ...ownerState.variant === "online" && {
        ...dotBaseStyles(theme),
        backgroundColor: theme.palette.success.main
      },
      /**
       * @variant always
       */
      ...ownerState.variant === "always" && {
        ...dotBaseStyles(theme),
        backgroundColor: theme.palette.warning.main,
        "&::before": { width: 2, height: 4, transform: "translate(1px, -1px)" },
        "&::after": { width: 2, height: 4, transform: "translate(0, 1px) rotate(125deg)" }
      },
      /**
       * @variant busy
       */
      ...ownerState.variant === "busy" && {
        ...dotBaseStyles(theme),
        backgroundColor: theme.palette.error.main,
        "&::before": { width: 6, height: 2 }
      },
      /**
       * @variant offline
       */
      ...ownerState.variant === "offline" && {
        ...dotBaseStyles(theme),
        backgroundColor: theme.palette.text.disabled,
        "&::before": { width: 6, height: 6, borderRadius: "50%" }
      },
      /**
       * @variant invisible
       */
      ...ownerState.variant === "invisible" && {
        display: "none"
      }
    })
  }
};
var badge = { MuiBadge };

// src/tokens/theme/components/radio.tsx
import SvgIcon3 from "@mui/material/SvgIcon";
import { radioClasses } from "@mui/material/Radio";
import { jsx as jsx4 } from "react/jsx-runtime";
var RadioIcon = (props) => /* @__PURE__ */ jsx4(SvgIcon3, { ...props, children: /* @__PURE__ */ jsx4(
  "path",
  {
    d: "M12 2C13.9778 2 15.9112 2.58649 17.5557 3.6853C19.2002 4.78412 20.4819 6.3459 21.2388 8.17317C21.9957 10.0004 22.1937 12.0111 21.8079 13.9509C21.422 15.8907 20.4696 17.6725 19.0711 19.0711C17.6725 20.4696 15.8907 21.422 13.9509 21.8079C12.0111 22.1937 10.0004 21.9957 8.17317 21.2388C6.3459 20.4819 4.78412 19.2002 3.6853 17.5557C2.58649 15.9112 2 13.9778 2 12C2 6.477 6.477 2 12 2ZM12 3.5C9.74566 3.5 7.58365 4.39553 5.98959 5.98959C4.39553 7.58365 3.5 9.74566 3.5 12C3.5 14.2543 4.39553 16.4163 5.98959 18.0104C7.58365 19.6045 9.74566 20.5 12 20.5C14.2543 20.5 16.4163 19.6045 18.0104 18.0104C19.6045 16.4163 20.5 14.2543 20.5 12C20.5 9.74566 19.6045 7.58365 18.0104 5.98959C16.4163 4.39553 14.2543 3.5 12 3.5Z",
    fill: "currentColor"
  }
) });
var RadioCheckedIcon = (props) => /* @__PURE__ */ jsx4(SvgIcon3, { ...props, children: /* @__PURE__ */ jsx4(
  "path",
  {
    fillRule: "evenodd",
    clipRule: "evenodd",
    d: "M12 2C6.477 2 2 6.477 2 12C2 17.523 6.477 22 12 22C17.523 22 22 17.523 22 12C22 6.477 17.523 2 12 2ZM12 8C10.9391 8 9.92172 8.42143 9.17157 9.17157C8.42143 9.92172 8 10.9391 8 12C8 13.0609 8.42143 14.0783 9.17157 14.8284C9.92172 15.5786 10.9391 16 12 16C13.0609 16 14.0783 15.5786 14.8284 14.8284C15.5786 14.0783 16 13.0609 16 12C16 10.9391 15.5786 9.92172 14.8284 9.17157C14.0783 8.42143 13.0609 8 12 8Z",
    fill: "currentColor"
  }
) });
var MuiRadio = {
  /** **************************************
   * DEFAULT PROPS
   *************************************** */
  defaultProps: { size: "small", icon: /* @__PURE__ */ jsx4(RadioIcon, {}), checkedIcon: /* @__PURE__ */ jsx4(RadioCheckedIcon, {}) },
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: ({ ownerState, theme }) => ({
      padding: theme.spacing(1),
      ...ownerState.color === "default" && {
        [`&.${radioClasses.checked}`]: { color: theme.palette.text.primary }
      },
      [`&.${radioClasses.disabled}`]: { color: theme.palette.action.disabled }
    })
  }
};
var radio = { MuiRadio };

// src/tokens/theme/components/appbar.tsx
var MuiAppBar = {
  /** **************************************
   * DEFAULT PROPS
   *************************************** */
  defaultProps: { color: "transparent" },
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: { root: { boxShadow: "none" } }
};
var appBar = { MuiAppBar };

// src/tokens/theme/components/dialog.tsx
var MuiDialog = {
  /** **************************************
   * DEFAULT PROPS
   *************************************** */
  defaultProps: {
    /**
     * TODO: Should be removed in MUI next.
     * @see https://github.com/mui/material-ui/issues/43106
     */
    closeAfterTransition: false
  },
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    paper: ({ ownerState, theme }) => ({
      boxShadow: customShadows(theme).dialog,
      borderRadius: theme.shape.borderRadius * 2,
      ...!ownerState.fullScreen && { margin: theme.spacing(2) }
    }),
    paperFullScreen: { borderRadius: 0 }
  }
};
var MuiDialogTitle = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: { root: ({ theme }) => ({ padding: theme.spacing(3) }) }
};
var MuiDialogContent = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: ({ theme }) => ({ padding: theme.spacing(0, 3) }),
    dividers: ({ theme }) => ({
      borderTop: 0,
      borderBottomStyle: "dashed",
      paddingBottom: theme.spacing(3)
    })
  }
};
var MuiDialogActions = {
  /** **************************************
   * DEFAULT PROPS
   *************************************** */
  defaultProps: { disableSpacing: true },
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: ({ theme }) => ({
      padding: theme.spacing(3),
      "& > :not(:first-of-type)": { marginLeft: theme.spacing(1.5) }
    })
  }
};
var dialog = {
  MuiDialog,
  MuiDialogTitle,
  MuiDialogContent,
  MuiDialogActions
};

// src/tokens/theme/components/avatar.tsx
import { alpha as alpha7 } from "@mui/material/styles";
import { avatarGroupClasses } from "@mui/material/AvatarGroup";
var COLORS3 = ["primary", "secondary", "info", "success", "warning", "error"];
var colorDefault = () => "default";
var avatarColors = {
  colors: COLORS3.map((color2) => ({
    props: ({ ownerState }) => ownerState.color === color2,
    style: ({ theme }) => ({
      color: theme.palette[color2].contrastText,
      backgroundColor: theme.palette[color2].main
    })
  })),
  defaultColor: [
    {
      props: ({ ownerState }) => ownerState.color === "default",
      style: ({ theme }) => ({
        color: theme.palette.text.secondary,
        backgroundColor: alpha7(theme.palette.grey[500], 0.24)
      })
    }
  ]
};
var MuiAvatar = {
  variants: [...avatarColors.defaultColor, ...avatarColors.colors],
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: {
      // variants: [avatarColors.defaultColor, avatarColors.colors].flat()
    },
    rounded: ({ theme }) => ({ borderRadius: theme.shape.borderRadius * 1.5 }),
    colorDefault: ({ ownerState, theme }) => {
      const color2 = colorDefault();
      return {
        ...!!ownerState.alt && {
          ...color2 !== "default" ? {
            color: theme.palette[color2].contrastText,
            backgroundColor: theme.palette[color2].main
          } : {
            color: theme.palette.text.secondary,
            backgroundColor: alpha7(theme.palette.grey[500], 0.24)
          }
        }
      };
    }
  }
};
var MuiAvatarGroup = {
  /** **************************************
   * DEFAULT PROPS
   *************************************** */
  defaultProps: { max: 4 },
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: ({ ownerState }) => ({
      justifyContent: "flex-end",
      ...ownerState.variant === "compact" && {
        width: 40,
        height: 40,
        position: "relative",
        [`& .${avatarGroupClasses.avatar}`]: {
          margin: 0,
          width: 28,
          height: 28,
          position: "absolute",
          "&:first-of-type": { left: 0, bottom: 0, zIndex: 9 },
          "&:last-of-type": { top: 0, right: 0 }
        }
      }
    }),
    avatar: ({ theme }) => ({
      fontSize: 16,
      fontWeight: theme.typography.fontWeightSemiBold,
      "&:first-of-type": {
        fontSize: 12,
        color: theme.palette.primary.dark,
        backgroundColor: theme.palette.primary.lighter
      }
    })
  }
};
var avatar = { MuiAvatar, MuiAvatarGroup };

// src/tokens/theme/components/drawer.tsx
import { alpha as alpha8 } from "@mui/material/styles";
var MuiDrawer = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    paperAnchorRight: ({ ownerState, theme }) => ({
      ...ownerState.variant === "temporary" && {
        ...theme.mixins.paperStyles(theme),
        boxShadow: `-40px 40px 80px -8px ${alpha8(theme.palette.grey[500], 0.24)}`,
        ...theme.applyStyles("dark", {
          boxShadow: `-40px 40px 80px -8px ${alpha8(theme.palette.common.black, 0.24)}`
        })
      }
    }),
    paperAnchorLeft: ({ ownerState, theme }) => ({
      ...ownerState.variant === "temporary" && {
        ...theme.mixins.paperStyles(theme),
        boxShadow: `40px 40px 80px -8px ${alpha8(theme.palette.grey[500], 0.24)}`,
        ...theme.applyStyles("dark", {
          boxShadow: `40px 40px 80px -8px  ${alpha8(theme.palette.common.black, 0.24)}`
        })
      }
    })
  }
};
var drawer = { MuiDrawer };

// src/tokens/theme/components/select.tsx
import SvgIcon4 from "@mui/material/SvgIcon";
import { jsx as jsx5 } from "react/jsx-runtime";
var ArrowDownIcon = (props) => /* @__PURE__ */ jsx5(SvgIcon4, { ...props, children: /* @__PURE__ */ jsx5(
  "path",
  {
    fill: "currentColor",
    d: "M12 16a1 1 0 0 1-.64-.23l-6-5a1 1 0 1 1 1.28-1.54L12 13.71l5.36-4.32a1 1 0 0 1 1.41.15a1 1 0 0 1-.14 1.46l-6 4.83A1 1 0 0 1 12 16"
  }
) });
var MuiSelect = {
  /** **************************************
   * DEFAULT PROPS
   *************************************** */
  defaultProps: { IconComponent: ArrowDownIcon },
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    icon: {
      right: 10,
      width: 18,
      height: 18,
      top: "calc(50% - 9px)"
    }
  }
};
var MuiNativeSelect = {
  /** **************************************
   * DEFAULT PROPS
   *************************************** */
  defaultProps: { IconComponent: ArrowDownIcon },
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    icon: {
      right: 10,
      width: 18,
      height: 18,
      top: "calc(50% - 9px)"
    }
  }
};
var select = { MuiSelect, MuiNativeSelect };

// src/tokens/theme/components/rating.tsx
import { alpha as alpha9 } from "@mui/material/styles";
import { ratingClasses } from "@mui/material/Rating";
import SvgIcon5, { svgIconClasses } from "@mui/material/SvgIcon";
import { jsx as jsx6 } from "react/jsx-runtime";
var RatingIcon = (props) => /* @__PURE__ */ jsx6(SvgIcon5, { ...props, children: /* @__PURE__ */ jsx6("path", { d: "M17.56,21 C17.4000767,21.0006435 17.2423316,20.9629218 17.1,20.89 L12,18.22 L6.9,20.89 C6.56213339,21.067663 6.15259539,21.0374771 5.8444287,20.8121966 C5.53626201,20.5869161 5.38323252,20.2058459 5.45,19.83 L6.45,14.2 L2.33,10.2 C2.06805623,9.93860108 1.9718844,9.55391377 2.08,9.2 C2.19824414,8.83742187 2.51242293,8.57366684 2.89,8.52 L8.59,7.69 L11.1,2.56 C11.2670864,2.21500967 11.6166774,1.99588989 12,1.99588989 C12.3833226,1.99588989 12.7329136,2.21500967 12.9,2.56 L15.44,7.68 L21.14,8.51 C21.5175771,8.56366684 21.8317559,8.82742187 21.95,9.19 C22.0581156,9.54391377 21.9619438,9.92860108 21.7,10.19 L17.58,14.19 L18.58,19.82 C18.652893,20.2027971 18.4967826,20.5930731 18.18,20.82 C17.9989179,20.9468967 17.7808835,21.010197 17.56,21 L17.56,21 Z" }) });
var MuiRating = {
  /** **************************************
   * DEFAULT PROPS
   *************************************** */
  defaultProps: { emptyIcon: /* @__PURE__ */ jsx6(RatingIcon, {}), icon: /* @__PURE__ */ jsx6(RatingIcon, {}) },
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: { [`&.${ratingClasses.disabled}`]: { opacity: 0.48 } },
    iconEmpty: ({ theme }) => ({ color: alpha9(theme.palette.grey[500], 0.48) }),
    sizeSmall: { [`& .${svgIconClasses.root}`]: { width: 20, height: 20 } },
    sizeMedium: { [`& .${svgIconClasses.root}`]: { width: 24, height: 24 } },
    sizeLarge: { [`& .${svgIconClasses.root}`]: { width: 28, height: 28 } }
  }
};
var rating = { MuiRating };

// src/tokens/theme/components/slider.tsx
import { alpha as alpha10 } from "@mui/material/styles";
import { sliderClasses } from "@mui/material/Slider";
var SIZE = {
  rail: { small: 6, medium: 10 },
  thumb: { small: 16, medium: 20 },
  mark: { small: 4, medium: 6 }
};
var MuiSlider = {
  /** **************************************
   * DEFAULT PROPS
   *************************************** */
  defaultProps: { size: "small" },
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: ({ theme }) => ({
      variants: [
        /** @color inherit */
        {
          props: ({ ownerState }) => ownerState.color === "inherit",
          style: () => ({
            [`& .${sliderClasses.markActive}`]: {
              ...theme.applyStyles("dark", {
                backgroundColor: alpha10(theme.palette.grey[800], 0.48)
              })
            }
          })
        },
        /** @state disabled */
        {
          props: ({ ownerState }) => !!ownerState.disabled,
          style: () => ({
            [`&.${sliderClasses.disabled}`]: {
              color: alpha10(theme.palette.grey[500], theme.palette.action.disabledOpacity)
            }
          })
        }
      ],
      [`& .${sliderClasses.thumb}`]: {
        borderWidth: 1,
        borderStyle: "solid",
        width: SIZE.thumb.medium,
        height: SIZE.thumb.medium,
        boxShadow: customShadows(theme).z1,
        color: theme.palette.common.white,
        borderColor: alpha10(theme.palette.grey[500], 0.08),
        "&::before": {
          opacity: 0.4,
          boxShadow: "none",
          width: "calc(100% - 4px)",
          height: "calc(100% - 4px)",
          backgroundImage: `linear-gradient(180deg, ${theme.palette.grey[500]}, transparent)`,
          ...theme.applyStyles("dark", {
            opacity: 0.8
          })
        }
      }
    }),
    rail: ({ theme }) => ({
      opacity: 0.12,
      height: SIZE.rail.medium,
      backgroundColor: theme.palette.grey[500]
    }),
    track: { height: SIZE.rail.medium },
    mark: ({ style, theme }) => ({
      width: 1,
      height: SIZE.mark.medium,
      backgroundColor: alpha10(theme.palette.grey[500], 0.48),
      // start mark
      '&[data-index="0"]': { display: "none" },
      // end mark
      ...style?.left === "100%" && { display: "none" }
    }),
    markActive: ({ theme }) => ({
      backgroundColor: alpha10(theme.palette.common.white, 0.64)
    }),
    markLabel: ({ theme }) => ({
      fontSize: theme.typography.pxToRem(13),
      color: theme.palette.text.disabled
    }),
    valueLabel: ({ theme }) => ({
      borderRadius: 8,
      backgroundColor: theme.palette.grey[800],
      ...theme.applyStyles("dark", {
        backgroundColor: theme.palette.grey[700]
      })
    }),
    sizeSmall: {
      [`& .${sliderClasses.thumb}`]: { width: SIZE.thumb.small, height: SIZE.thumb.small },
      [`& .${sliderClasses.rail}`]: { height: SIZE.rail.small },
      [`& .${sliderClasses.track}`]: { height: SIZE.rail.small },
      [`& .${sliderClasses.mark}`]: { height: SIZE.mark.small }
    }
  }
};
var slider = { MuiSlider };

// src/tokens/theme/components/button.tsx
import { alpha as alpha11 } from "@mui/material/styles";
import { buttonClasses } from "@mui/material/Button";
var COLORS4 = ["primary", "secondary", "info", "success", "warning", "error"];
function styleColors3(ownerState, styles) {
  const outputStyle = COLORS4.reduce((acc, color2) => {
    if (!ownerState.disabled && ownerState.color === color2) {
      acc = styles(color2);
    }
    return acc;
  }, {});
  return outputStyle;
}
var MuiButtonBase = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: { root: ({ theme }) => ({ fontFamily: theme.typography.fontFamily }) }
};
var softVariant2 = {
  colors: COLORS4.map((color2) => ({
    props: ({ ownerState }) => !ownerState.disabled && ownerState.variant === "soft" && ownerState.color === color2,
    style: ({ theme }) => ({
      color: theme.palette[color2].dark,
      backgroundColor: alpha11(theme.palette[color2].main, 0.16),
      "&:hover": { backgroundColor: alpha11(theme.palette[color2].main, 0.32) },
      ...theme.applyStyles("dark", {
        color: theme.palette[color2].light
      })
    })
  })),
  base: [
    {
      props: ({ ownerState }) => ownerState.variant === "soft",
      style: ({ theme }) => ({
        backgroundColor: alpha11(theme.palette.grey[500], 0.08),
        "&:hover": { backgroundColor: alpha11(theme.palette.grey[500], 0.24) },
        [`&.${buttonClasses.disabled}`]: {
          backgroundColor: theme.palette.action.disabledBackground
        }
      })
    }
  ]
};
var MuiButton = {
  /** **************************************
   * DEFAULT PROPS
   *************************************** */
  defaultProps: { color: "inherit", disableElevation: true },
  variants: [...softVariant2.base, ...softVariant2.colors],
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: {},
    /**
     * @variant contained
     */
    contained: ({ theme, ownerState }) => {
      const styled2 = {
        colors: styleColors3(ownerState, (color2) => ({
          "&:hover": { boxShadow: customShadows(theme)[color2] }
        })),
        inheritColor: {
          ...ownerState.color === "inherit" && !ownerState.disabled && {
            color: theme.palette.common.white,
            backgroundColor: theme.palette.grey[800],
            "&:hover": {
              boxShadow: customShadows(theme).z8,
              backgroundColor: theme.palette.grey[700]
            },
            ...theme.applyStyles("dark", {
              color: theme.palette.grey[800],
              backgroundColor: theme.palette.common.white,
              "&:hover": { backgroundColor: theme.palette.grey[400] }
            })
          }
        }
      };
      return { ...styled2.inheritColor, ...styled2.colors };
    },
    /**
     * @variant outlined
     */
    outlined: ({ theme, ownerState }) => {
      const styled2 = {
        colors: styleColors3(ownerState, (color2) => ({
          borderColor: alpha11(theme.palette[color2].main, 0.48)
        })),
        inheritColor: {
          ...ownerState.color === "inherit" && !ownerState.disabled && {
            borderColor: alpha11(theme.palette.grey[500], 0.32),
            "&:hover": { backgroundColor: theme.palette.action.hover }
          }
        },
        base: {
          "&:hover": { borderColor: "currentColor", boxShadow: "0 0 0 0.75px currentColor" }
        }
      };
      return { ...styled2.base, ...styled2.inheritColor, ...styled2.colors };
    },
    /**
     * @variant text
     */
    text: ({ ownerState, theme }) => {
      const styled2 = {
        inheritColor: {
          ...ownerState.color === "inherit" && !ownerState.disabled && {
            "&:hover": { backgroundColor: theme.palette.action.hover }
          }
        }
      };
      return { ...styled2.inheritColor };
    },
    /**
     * @sizes
     */
    sizeSmall: ({ ownerState }) => ({
      height: 30,
      ...ownerState.variant === "text" ? { paddingLeft: "4px", paddingRight: "4px" } : { paddingLeft: "8px", paddingRight: "8px" }
    }),
    sizeMedium: ({ ownerState }) => ({
      ...ownerState.variant === "text" ? { paddingLeft: "8px", paddingRight: "8px" } : { paddingLeft: "12px", paddingRight: "12px" }
    }),
    sizeLarge: ({ ownerState }) => ({
      height: 48,
      ...ownerState.variant === "text" ? { paddingLeft: "10px", paddingRight: "10px" } : { paddingLeft: "16px", paddingRight: "16px" }
    })
  }
};
var button = { MuiButtonBase, MuiButton };

// src/tokens/theme/components/button-fab.tsx
import { alpha as alpha12 } from "@mui/material/styles";
import { fabClasses } from "@mui/material/Fab";
var COLORS5 = ["primary", "secondary", "info", "success", "warning", "error"];
var DEFAULT_COLORS = ["default", "inherit"];
var EXTENDED_VARIANT = ["extended", "outlinedExtended", "softExtended"];
var FILLED_VARIANT = ["circular", "extended"];
var OUTLINED_VARIANT = ["outlined", "outlinedExtended"];
var SOFT_VARIANT = ["soft", "softExtended"];
var filledVariant = {
  colors: COLORS5.map((color2) => ({
    props: ({ ownerState }) => !ownerState.disabled && FILLED_VARIANT.includes(ownerState.variant) && ownerState.color === color2,
    style: ({ theme }) => ({
      boxShadow: customShadows(theme)[color2],
      "&:hover": { boxShadow: "none" }
    })
  })),
  base: [
    {
      props: ({ ownerState }) => FILLED_VARIANT.includes(ownerState.variant) && DEFAULT_COLORS.includes(ownerState.color),
      style: ({ theme }) => ({
        boxShadow: customShadows(theme).z8,
        /**
         * @color default
         */
        color: theme.palette.grey[800],
        backgroundColor: theme.palette.grey[300],
        "&:hover": { boxShadow: "none", backgroundColor: theme.palette.grey[400] },
        /**
         * @color inherit
         */
        [`&.${fabClasses.colorInherit}`]: {
          color: theme.palette.common.white,
          backgroundColor: theme.palette.text.primary,
          "&:hover": { backgroundColor: theme.palette.grey[700] },
          ...theme.applyStyles("dark", {
            color: theme.palette.grey[800],
            "&:hover": { backgroundColor: theme.palette.grey[400] }
          })
        }
      })
    }
  ]
};
var outlinedVariant = {
  colors: COLORS5.map((color2) => ({
    props: ({ ownerState }) => !ownerState.disabled && OUTLINED_VARIANT.includes(ownerState.variant) && ownerState.color === color2,
    style: ({ theme }) => ({
      color: theme.palette[color2].main,
      border: `solid 1px ${alpha12(theme.palette[color2].main, 0.48)}`,
      "&:hover": { backgroundColor: alpha12(theme.palette[color2].main, 0.08) }
    })
  })),
  base: [
    {
      props: ({ ownerState }) => OUTLINED_VARIANT.includes(ownerState.variant),
      style: ({ theme }) => ({
        boxShadow: "none",
        backgroundColor: "transparent",
        color: theme.palette.text.secondary,
        border: `solid 1px ${alpha12(theme.palette.grey[500], 0.32)}`,
        "&:hover": {
          borderColor: "currentColor",
          boxShadow: "0 0 0 0.75px currentColor",
          backgroundColor: theme.palette.action.hover
        },
        [`&.${fabClasses.colorInherit}`]: { color: theme.palette.text.primary },
        [`&.${fabClasses.disabled}`]: {
          backgroundColor: "transparent",
          border: `1px solid ${theme.palette.action.disabledBackground}`
        }
      })
    }
  ]
};
var softVariant3 = {
  colors: COLORS5.map((color2) => ({
    props: ({ ownerState }) => !ownerState.disabled && SOFT_VARIANT.includes(ownerState.variant) && ownerState.color === color2,
    style: ({ theme }) => ({
      boxShadow: "none",
      color: theme.palette[color2].dark,
      backgroundColor: alpha12(theme.palette[color2].main, 0.16),
      "&:hover": {
        boxShadow: "none",
        backgroundColor: alpha12(theme.palette[color2].main, 0.32)
      },
      ...theme.applyStyles("dark", {
        color: theme.palette[color2].light
      })
    })
  })),
  base: [
    {
      props: ({ ownerState }) => SOFT_VARIANT.includes(ownerState.variant) && DEFAULT_COLORS.includes(ownerState.color),
      style: ({ theme }) => ({
        /**
         * @color default
         */
        boxShadow: "none",
        color: theme.palette.grey[800],
        backgroundColor: theme.palette.grey[300],
        "&:hover": { boxShadow: "none", backgroundColor: theme.palette.grey[400] },
        /**
         * @color inherit
         */
        [`&.${fabClasses.colorInherit}`]: {
          color: theme.palette.text.primary,
          backgroundColor: alpha12(theme.palette.grey[500], 0.08),
          "&:hover": { backgroundColor: alpha12(theme.palette.grey[500], 0.24) }
        }
      })
    }
  ]
};
var sizes = [
  {
    props: ({ ownerState }) => EXTENDED_VARIANT.includes(ownerState.variant),
    style: ({ theme }) => ({
      height: 48,
      width: "auto",
      minHeight: 48,
      borderRadius: 48 / 2,
      gap: theme.spacing(1),
      padding: theme.spacing(0, 2),
      [`&.${fabClasses.sizeSmall}`]: {
        height: 34,
        minHeight: 34,
        borderRadius: 34 / 2,
        gap: theme.spacing(0.5),
        padding: theme.spacing(0, 1)
      },
      [`&.${fabClasses.sizeMedium}`]: { height: 40, minHeight: 40, borderRadius: 40 / 2 }
    })
  }
];
var MuiFab = {
  /** **************************************
   * DEFAULT PROPS
   *************************************** */
  defaultProps: { color: "primary" },
  variants: [
    ...filledVariant.base,
    ...filledVariant.colors,
    ...outlinedVariant.base,
    ...outlinedVariant.colors,
    ...softVariant3.base,
    ...softVariant3.colors,
    ...sizes
  ],
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: {
      // variants: [
      //   /**
      //    * @variant filled
      //    */
      //   filledVariant.base,
      //   filledVariant.colors,
      //   /**
      //    * @variant outlined
      //    */
      //   outlinedVariant.base,
      //   outlinedVariant.colors,
      //   /**
      //    * @variant soft
      //    */
      //   softVariant.base,
      //   softVariant.colors,
      //   /**
      //    * @sizes
      //    */
      //   sizes,
      // ].flat(),
    }
  }
};
var fab = { MuiFab };

// src/tokens/theme/components/tooltip.tsx
import { tooltipClasses } from "@mui/material/Tooltip";
var MuiTooltip = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    tooltip: ({ theme }) => ({
      backgroundColor: theme.palette.grey[800],
      ...theme.applyStyles("dark", {
        backgroundColor: theme.palette.grey[700]
      })
    }),
    arrow: ({ theme }) => ({
      color: theme.palette.grey[800],
      ...theme.applyStyles("dark", {
        color: theme.palette.grey[700]
      })
    }),
    popper: {
      [`&.${tooltipClasses.popper}[data-popper-placement*="bottom"] .${tooltipClasses.tooltip}`]: {
        marginTop: 12
      },
      [`&.${tooltipClasses.popper}[data-popper-placement*="top"] .${tooltipClasses.tooltip}`]: {
        marginBottom: 12
      },
      [`&.${tooltipClasses.popper}[data-popper-placement*="right"] .${tooltipClasses.tooltip}`]: {
        marginLeft: 12
      },
      [`&.${tooltipClasses.popper}[data-popper-placement*="left"] .${tooltipClasses.tooltip}`]: {
        marginRight: 12
      }
    }
  }
};
var tooltip = { MuiTooltip };

// src/tokens/theme/components/popover.tsx
import { listClasses } from "@mui/material/List";
var MuiPopover = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    paper: ({ theme }) => ({
      ...theme.mixins.paperStyles(theme, { dropdown: true }),
      [`& .${listClasses.root}`]: { paddingTop: 0, paddingBottom: 0 }
    })
  }
};
var popover = { MuiPopover };

// src/tokens/theme/components/stepper.tsx
var MuiStepConnector = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: { line: ({ theme }) => ({ borderColor: theme.palette.divider }) }
};
var stepper = { MuiStepConnector };

// src/tokens/theme/components/switch.tsx
import { alpha as alpha13 } from "@mui/material/styles";
import { switchClasses } from "@mui/material/Switch";
var MuiSwitch = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: { alignItems: "center" },
    switchBase: ({ ownerState, theme }) => ({
      top: "unset",
      transform: "translateX(6px)",
      [`&.${switchClasses.checked}`]: {
        [`& .${switchClasses.thumb}`]: {
          ...ownerState.color === "default" && {
            ...theme.applyStyles("dark", {
              color: theme.palette.grey[800]
            })
          }
        },
        [`&+.${switchClasses.track}`]: {
          opacity: 1,
          ...ownerState.color === "default" && {
            backgroundColor: theme.palette.text.primary
          }
        }
      },
      [`&.${switchClasses.disabled}`]: {
        [`& .${switchClasses.thumb}`]: {
          opacity: 1,
          ...theme.applyStyles("dark", {
            opacity: 0.48
          })
        },
        [`&+.${switchClasses.track}`]: { opacity: 0.48 }
      }
    }),
    track: ({ theme }) => ({
      opacity: 1,
      borderRadius: 10,
      backgroundColor: alpha13(theme.palette.grey[500], 0.48)
    }),
    thumb: ({ theme }) => ({ color: theme.palette.common.white }),
    sizeMedium: {
      [`& .${switchClasses.track}`]: { height: 20 },
      [`& .${switchClasses.thumb}`]: { width: 14, height: 14 }
    },
    sizeSmall: {
      [`& .${switchClasses.track}`]: { height: 16 },
      [`& .${switchClasses.thumb}`]: { width: 10, height: 10 }
    }
  }
};
var switches = { MuiSwitch };

// src/tokens/theme/components/svg-icon.tsx
var MuiSvgIcon = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: { fontSizeLarge: { width: 32, height: 32, fontSize: "inherit" } }
};
var svgIcon = { MuiSvgIcon };

// src/tokens/theme/components/skeleton.tsx
import { alpha as alpha14 } from "@mui/material/styles";
var MuiSkeleton = {
  /** **************************************
   * DEFAULT PROPS
   *************************************** */
  defaultProps: { animation: "wave", variant: "rounded" },
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: ({ theme }) => ({
      backgroundColor: alpha14(theme.palette.grey[400], 0.12)
    }),
    rounded: ({ theme }) => ({ borderRadius: theme.shape.borderRadius * 2 })
  }
};
var skeleton = { MuiSkeleton };

// src/tokens/theme/components/backdrop.tsx
import { alpha as alpha15 } from "@mui/material/styles";
var MuiBackdrop = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: ({ theme }) => ({
      backgroundColor: alpha15(theme.palette.grey[800], 0.48)
    }),
    invisible: { background: "transparent" }
  }
};
var backdrop = { MuiBackdrop };

// src/tokens/theme/components/progress.tsx
import { alpha as alpha16 } from "@mui/material/styles";
var COLORS6 = ["primary", "secondary", "info", "success", "warning", "error"];
function styleColors4(ownerState, styles) {
  const outputStyle = COLORS6.reduce((acc, color2) => {
    if (ownerState.color === color2) {
      acc = styles(color2);
    }
    return acc;
  }, {});
  return outputStyle;
}
var MuiLinearProgress = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: ({ theme, ownerState }) => {
      const styled2 = {
        colors: styleColors4(ownerState, (color2) => ({
          backgroundColor: alpha16(theme.palette[color2].main, 0.24)
        })),
        inheritColor: {
          ...ownerState.color === "inherit" && {
            "&::before": { display: "none" },
            backgroundColor: alpha16(theme.palette.text.primary, 0.24)
          }
        }
      };
      return {
        borderRadius: 4,
        ...ownerState.variant !== "buffer" && { ...styled2.inheritColor, ...styled2.colors }
      };
    },
    bar: { borderRadius: "inherit" }
  }
};
var progress = { MuiLinearProgress };

// src/tokens/theme/components/checkbox.tsx
import SvgIcon6 from "@mui/material/SvgIcon";
import { checkboxClasses as checkboxClasses2 } from "@mui/material/Checkbox";
import { jsx as jsx7 } from "react/jsx-runtime";
var CheckboxIcon = (props) => /* @__PURE__ */ jsx7(SvgIcon6, { ...props, children: /* @__PURE__ */ jsx7("path", { d: "M17.9 2.318A5 5 0 0 1 22.895 7.1l.005.217v10a5 5 0 0 1-4.783 4.995l-.217.005h-10a5 5 0 0 1-4.995-4.783l-.005-.217v-10a5 5 0 0 1 4.783-4.996l.217-.004h10Zm-.5 1.5h-9a4 4 0 0 0-4 4v9a4 4 0 0 0 4 4h9a4 4 0 0 0 4-4v-9a4 4 0 0 0-4-4Z" }) });
var CheckboxCheckedIcon = (props) => /* @__PURE__ */ jsx7(SvgIcon6, { ...props, children: /* @__PURE__ */ jsx7("path", { d: "M17 2a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm-1.625 7.255-4.13 4.13-1.75-1.75a.881.881 0 0 0-1.24 0c-.34.34-.34.89 0 1.24l2.38 2.37c.17.17.39.25.61.25.23 0 .45-.08.62-.25l4.75-4.75c.34-.34.34-.89 0-1.24a.881.881 0 0 0-1.24 0Z" }) });
var CheckboxIndeterminateIcon = (props) => /* @__PURE__ */ jsx7(SvgIcon6, { ...props, children: /* @__PURE__ */ jsx7("path", { d: "M17,2 C19.7614,2 22,4.23858 22,7 L22,7 L22,17 C22,19.7614 19.7614,22 17,22 L17,22 L7,22 C4.23858,22 2,19.7614 2,17 L2,17 L2,7 C2,4.23858 4.23858,2 7,2 L7,2 Z M15,11 L9,11 C8.44772,11 8,11.4477 8,12 C8,12.5523 8.44772,13 9,13 L15,13 C15.5523,13 16,12.5523 16,12 C16,11.4477 15.5523,11 15,11 Z" }) });
var MuiCheckbox = {
  /** **************************************
   * DEFAULT PROPS
   *************************************** */
  defaultProps: {
    size: "small",
    icon: /* @__PURE__ */ jsx7(CheckboxIcon, {}),
    checkedIcon: /* @__PURE__ */ jsx7(CheckboxCheckedIcon, {}),
    indeterminateIcon: /* @__PURE__ */ jsx7(CheckboxIndeterminateIcon, {})
  },
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: ({ ownerState, theme }) => ({
      padding: theme.spacing(1),
      ...ownerState.color === "default" && {
        [`&.${checkboxClasses2.checked}`]: { color: theme.palette.text.primary }
      },
      [`&.${checkboxClasses2.disabled}`]: { color: theme.palette.action.disabled }
    })
  }
};
var checkbox = { MuiCheckbox };

// src/tokens/theme/components/accordion.tsx
import { accordionClasses } from "@mui/material/Accordion";
import { typographyClasses } from "@mui/material/Typography";
import { accordionSummaryClasses } from "@mui/material/AccordionSummary";
var MuiAccordion = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: ({ theme }) => ({
      backgroundColor: "transparent",
      [`&.${accordionClasses.expanded}`]: {
        boxShadow: customShadows(theme).z8,
        borderRadius: theme.shape.borderRadius,
        backgroundColor: theme.palette.background.paper
      },
      [`&.${accordionClasses.disabled}`]: { backgroundColor: "transparent" }
    })
  }
};
var MuiAccordionSummary = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: ({ theme }) => ({
      paddingLeft: theme.spacing(2),
      paddingRight: theme.spacing(1),
      [`&.${accordionSummaryClasses.disabled}`]: {
        opacity: 1,
        color: theme.palette.action.disabled,
        [`& .${typographyClasses.root}`]: { color: "inherit" }
      }
    }),
    expandIconWrapper: { color: "inherit" }
  }
};
var accordion = { MuiAccordion, MuiAccordionSummary };

// src/tokens/theme/components/textfield.tsx
import { alpha as alpha17 } from "@mui/material/styles";
import { inputBaseClasses } from "@mui/material/InputBase";
import { filledInputClasses } from "@mui/material/FilledInput";
import { outlinedInputClasses } from "@mui/material/OutlinedInput";
var MuiInputBase = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: ({ theme }) => ({
      [`&.${inputBaseClasses.disabled}`]: { "& svg": { color: theme.palette.text.disabled } },
      [`& .${inputBaseClasses.input}:focus`]: { borderRadius: "inherit" }
    }),
    input: ({ theme }) => ({
      fontSize: theme.typography.pxToRem(15),
      [theme.breakpoints.down("sm")]: {
        // This will prevent zoom in Safari min font size ~ 16px
        fontSize: theme.typography.pxToRem(16)
      },
      "&::placeholder": { opacity: 1, color: theme.palette.text.disabled }
    })
  }
};
var MuiInput = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    underline: ({ theme }) => ({
      "&::before": { borderBottomColor: alpha17(theme.palette.grey[500], 0.32) },
      "&::after": { borderBottomColor: theme.palette.text.primary }
    })
  }
};
var MuiOutlinedInput = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: ({ theme }) => ({
      [`&.${outlinedInputClasses.focused}`]: {
        [`& .${outlinedInputClasses.notchedOutline}`]: {
          borderColor: theme.palette.text.primary
        }
      },
      [`&.${outlinedInputClasses.error}`]: {
        [`& .${outlinedInputClasses.notchedOutline}`]: {
          borderColor: theme.palette.error.main
        }
      },
      [`&.${outlinedInputClasses.disabled}`]: {
        [`& .${outlinedInputClasses.notchedOutline}`]: {
          borderColor: theme.palette.action.disabledBackground
        }
      }
    }),
    notchedOutline: ({ theme }) => ({
      borderColor: alpha17(theme.palette.grey[500], 0.2),
      transition: theme.transitions.create(["border-color"], {
        duration: theme.transitions.duration.shortest
      })
    })
  }
};
var MuiFilledInput = {
  /** **************************************
   * DEFAULT PROPS
   *************************************** */
  defaultProps: { disableUnderline: true },
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: ({ theme }) => ({
      borderRadius: theme.shape.borderRadius,
      backgroundColor: alpha17(theme.palette.grey[500], 0.08),
      "&:hover": { backgroundColor: alpha17(theme.palette.grey[500], 0.16) },
      [`&.${filledInputClasses.focused}`]: {
        backgroundColor: alpha17(theme.palette.grey[500], 0.16)
      },
      [`&.${filledInputClasses.error}`]: {
        backgroundColor: alpha17(theme.palette.error.main, 0.08),
        [`&.${filledInputClasses.focused}`]: {
          backgroundColor: alpha17(theme.palette.error.main, 0.16)
        }
      },
      [`&.${filledInputClasses.disabled}`]: {
        backgroundColor: theme.palette.action.disabledBackground
      }
    })
  }
};
var MuiTextField = {
  /** **************************************
   * DEFAULT PROPS
   *************************************** */
  defaultProps: { variant: "outlined" },
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {}
};
var textfield = {
  MuiInput,
  MuiInputBase,
  MuiFilledInput,
  MuiOutlinedInput,
  MuiTextField
};

// src/tokens/theme/components/typography.tsx
var MuiTypography = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {}
};
var typography2 = { MuiTypography };

// src/tokens/theme/components/pagination.tsx
import { alpha as alpha18 } from "@mui/material/styles";
import { paginationItemClasses } from "@mui/material/PaginationItem";
var COLORS7 = ["primary", "secondary", "info", "success", "warning", "error"];
var softVariant4 = {
  colors: COLORS7.map((color2) => ({
    props: ({ ownerState }) => !ownerState.disabled && ownerState.variant === "soft" && ownerState.color === color2,
    style: ({ theme }) => ({
      [`& .${paginationItemClasses.root}`]: {
        [`&.${paginationItemClasses.selected}`]: {
          fontWeight: theme.typography.fontWeightSemiBold,
          color: theme.palette[color2].dark,
          backgroundColor: alpha18(theme.palette[color2].main, 0.08),
          "&:hover": { backgroundColor: alpha18(theme.palette[color2].main, 0.16) },
          ...theme.applyStyles("dark", {
            color: theme.palette[color2].light
          })
        }
      }
    })
  })),
  standardColor: [
    {
      props: ({ ownerState }) => ownerState.variant === "soft" && ownerState.color === "standard",
      style: ({ theme }) => ({
        [`& .${paginationItemClasses.root}`]: {
          [`&.${paginationItemClasses.selected}`]: {
            fontWeight: theme.typography.fontWeightSemiBold,
            backgroundColor: alpha18(theme.palette.grey[500], 0.08),
            "&:hover": { backgroundColor: alpha18(theme.palette.grey[500], 0.16) }
          }
        }
      })
    }
  ]
};
var MuiPagination = {
  variants: [
    /**
     * @variant soft
     */
    ...softVariant4.standardColor,
    ...softVariant4.colors
  ],
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: {
      // variants: [
      //   /**
      //    * @variant soft
      //    */
      //   softVariant.standardColor,
      //   softVariant.colors,
      // ].flat(),
    },
    /**
     * @variant text
     */
    text: ({ ownerState, theme }) => ({
      [`& .${paginationItemClasses.root}`]: {
        [`&.${paginationItemClasses.selected}`]: {
          fontWeight: theme.typography.fontWeightSemiBold,
          ...ownerState.color === "standard" && {
            color: theme.palette.common.white,
            backgroundColor: theme.palette.text.primary,
            "&:hover": { backgroundColor: theme.palette.grey[700] },
            ...theme.applyStyles("dark", {
              color: theme.palette.grey[800],
              "&:hover": { backgroundColor: theme.palette.grey[100] }
            })
          }
        }
      }
    }),
    /**
     * @variant outlined
     */
    outlined: ({ ownerState, theme }) => ({
      [`& .${paginationItemClasses.root}`]: {
        borderColor: alpha18(theme.palette.grey[500], 0.24),
        [`&.${paginationItemClasses.selected}`]: {
          borderColor: "currentColor",
          fontWeight: theme.typography.fontWeightSemiBold,
          ...ownerState.color === "standard" && {
            backgroundColor: alpha18(theme.palette.grey[500], 0.08)
          }
        }
      }
    })
  }
};
var pagination = { MuiPagination };

// src/tokens/theme/components/breadcrumbs.tsx
var MuiBreadcrumbs = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    ol: ({ theme }) => ({ rowGap: theme.spacing(0.5), columnGap: theme.spacing(2) }),
    li: ({ theme }) => ({ display: "inline-flex", "& > *": { ...theme.typography.body2 } }),
    separator: { margin: 0 }
  }
};
var breadcrumbs = { MuiBreadcrumbs };

// src/tokens/theme/components/button-group.tsx
import { alpha as alpha19 } from "@mui/material/styles";
import { buttonGroupClasses } from "@mui/material/ButtonGroup";
var COLORS8 = ["primary", "secondary", "info", "success", "warning", "error"];
function styleColors5(ownerState, styles) {
  const outputStyle = COLORS8.reduce((acc, color2) => {
    if (!ownerState.disabled && ownerState.color === color2) {
      acc = styles(color2);
    }
    return acc;
  }, {});
  return outputStyle;
}
var buttonClasses2 = `& .${buttonGroupClasses.firstButton}, & .${buttonGroupClasses.middleButton}`;
var softVariant5 = {
  colors: COLORS8.map((color2) => ({
    props: ({ ownerState }) => !ownerState.disabled && ownerState.variant === "soft" && ownerState.color === color2,
    style: ({ theme }) => ({
      [buttonClasses2]: {
        borderColor: alpha19(theme.palette[color2].dark, 0.24),
        ...theme.applyStyles("dark", {
          borderColor: alpha19(theme.palette[color2].light, 0.24)
        })
      },
      [`&.${buttonGroupClasses.vertical}`]: {
        [buttonClasses2]: {
          borderColor: alpha19(theme.palette[color2].dark, 0.24),
          ...theme.applyStyles("dark", {
            borderColor: alpha19(theme.palette[color2].light, 0.24)
          })
        }
      }
    })
  })),
  base: [
    {
      props: ({ ownerState }) => ownerState.variant === "soft",
      style: ({ theme }) => ({
        [buttonClasses2]: {
          borderRight: `solid 1px ${alpha19(theme.palette.grey[500], 0.32)}`,
          [`&.${buttonGroupClasses.disabled}`]: {
            borderColor: theme.palette.action.disabledBackground
          }
        },
        [`&.${buttonGroupClasses.vertical}`]: {
          [buttonClasses2]: {
            borderRight: "none",
            borderBottom: `solid 1px ${alpha19(theme.palette.grey[500], 0.32)}`,
            [`&.${buttonGroupClasses.disabled}`]: {
              borderColor: theme.palette.action.disabledBackground
            }
          }
        }
      })
    }
  ]
};
var MuiButtonGroup = {
  /** **************************************
   * DEFAULT PROPS
   *************************************** */
  defaultProps: { disableElevation: true },
  variants: [
    /**
     * @variant soft
     */
    ...softVariant5.base,
    ...softVariant5.colors
  ],
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: {},
    /**
     * @variant contained
     */
    contained: ({ theme, ownerState }) => {
      const styled2 = {
        colors: styleColors5(ownerState, (color2) => ({
          [buttonClasses2]: { borderColor: alpha19(theme.palette[color2].dark, 0.48) }
        })),
        inheritColor: {
          ...ownerState.color === "inherit" && {
            [buttonClasses2]: { borderColor: alpha19(theme.palette.grey[500], 0.32) }
          }
        },
        disabled: {
          ...ownerState.disabled && {
            [buttonClasses2]: {
              [`&.${buttonGroupClasses.disabled}`]: {
                borderColor: theme.palette.action.disabledBackground
              }
            }
          }
        }
      };
      return { ...styled2.inheritColor, ...styled2.colors, ...styled2.disabled };
    },
    /**
     * @variant outlined
     */
    outlined: ({ theme, ownerState }) => {
      const styled2 = {
        inheritColor: {
          ...ownerState.color === "inherit" && {
            [`& .${buttonGroupClasses.grouped}`]: {
              "&:hover": { borderColor: theme.palette.text.primary }
            }
          }
        }
      };
      return { ...styled2.inheritColor };
    },
    /**
     * @variant text
     */
    text: ({ theme, ownerState }) => {
      const styled2 = {
        colors: styleColors5(ownerState, (color2) => ({
          [buttonClasses2]: { borderColor: alpha19(theme.palette[color2].main, 0.48) }
        })),
        inheritColor: {
          ...ownerState.color === "inherit" && {
            [buttonClasses2]: { borderColor: alpha19(theme.palette.grey[500], 0.32) }
          }
        },
        disabled: {
          ...ownerState.disabled && {
            [buttonClasses2]: {
              [`&.${buttonGroupClasses.disabled}`]: {
                borderColor: theme.palette.action.disabledBackground
              }
            }
          }
        }
      };
      return { ...styled2.inheritColor, ...styled2.colors, ...styled2.disabled };
    }
  }
};
var buttonGroup = { MuiButtonGroup };

// src/tokens/theme/components/autocomplete.tsx
import { alpha as alpha20 } from "@mui/material/styles";
import SvgIcon7, { svgIconClasses as svgIconClasses2 } from "@mui/material/SvgIcon";
import { autocompleteClasses as autocompleteClasses2 } from "@mui/material/Autocomplete";
import { jsx as jsx8 } from "react/jsx-runtime";
var ArrowDownIcon2 = (props) => /* @__PURE__ */ jsx8(SvgIcon7, { ...props, children: /* @__PURE__ */ jsx8(
  "path",
  {
    fill: "currentColor",
    d: "M12 16a1 1 0 0 1-.64-.23l-6-5a1 1 0 1 1 1.28-1.54L12 13.71l5.36-4.32a1 1 0 0 1 1.41.15a1 1 0 0 1-.14 1.46l-6 4.83A1 1 0 0 1 12 16"
  }
) });
var MuiAutocomplete = {
  /** **************************************
   * DEFAULT PROPS
   *************************************** */
  defaultProps: { popupIcon: /* @__PURE__ */ jsx8(ArrowDownIcon2, {}) },
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: ({ theme }) => ({
      [`& span.${autocompleteClasses2.tag}`]: {
        ...theme.typography.subtitle2,
        height: 24,
        minWidth: 24,
        lineHeight: "24px",
        textAlign: "center",
        padding: theme.spacing(0, 0.75),
        color: theme.palette.text.secondary,
        borderRadius: theme.shape.borderRadius,
        backgroundColor: alpha20(theme.palette.grey[500], 0.16)
      }
    }),
    paper: ({ theme }) => ({ ...theme.mixins.paperStyles(theme, { dropdown: true }) }),
    listbox: ({ theme }) => ({
      padding: 0,
      [`& .${autocompleteClasses2.option}`]: { ...theme.mixins.menuItemStyles(theme) }
    }),
    endAdornment: { [`& .${svgIconClasses2.root}`]: { width: 18, height: 18 } }
  }
};
var autocomplete = { MuiAutocomplete };

// src/tokens/theme/components/button-toggle.tsx
import { alpha as alpha21 } from "@mui/material/styles";
import { toggleButtonClasses } from "@mui/material/ToggleButton";
var COLORS9 = ["primary", "secondary", "info", "success", "warning", "error"];
function styleColors6(ownerState, styles) {
  const outputStyle = COLORS9.reduce((acc, color2) => {
    if (!ownerState.disabled && ownerState.color === color2) {
      acc = styles(color2);
    }
    return acc;
  }, {});
  return outputStyle;
}
var MuiToggleButton = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: ({ theme, ownerState }) => {
      const styled2 = {
        colors: styleColors6(ownerState, (color2) => ({
          "&:hover": {
            borderColor: alpha21(theme.palette[color2].main, 0.48),
            backgroundColor: alpha21(theme.palette[color2].main, theme.palette.action.hoverOpacity)
          }
        })),
        selected: {
          [`&.${toggleButtonClasses.selected}`]: {
            borderColor: "currentColor",
            boxShadow: "0 0 0 0.75px currentColor"
          }
        },
        disabled: {
          ...ownerState.disabled && {
            [`&.${toggleButtonClasses.selected}`]: {
              color: theme.palette.action.disabled,
              backgroundColor: theme.palette.action.selected,
              borderColor: theme.palette.action.disabledBackground
            }
          }
        }
      };
      return {
        fontWeight: theme.typography.fontWeightSemiBold,
        ...styled2.colors,
        ...styled2.selected,
        ...styled2.disabled
      };
    }
  }
};
var MuiToggleButtonGroup = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: ({ theme }) => ({
      gap: 4,
      padding: 4,
      border: `solid 1px ${alpha21(theme.palette.grey[500], 0.08)}`
    }),
    grouped: {
      [`&.${toggleButtonClasses.root}`]: { border: "none", borderRadius: "inherit" },
      [`&.${toggleButtonClasses.selected}`]: { boxShadow: "none" }
    }
  }
};
var toggleButton = { MuiToggleButton, MuiToggleButtonGroup };

// src/tokens/theme/components/index.ts
var components = {
  ...fab,
  ...card,
  ...link,
  ...form,
  ...tabs,
  ...chip,
  ...menu,
  ...list,
  ...stack,
  ...paper,
  ...table,
  ...alert,
  ...badge,
  ...radio,
  ...dialog,
  ...appBar,
  ...avatar,
  ...drawer,
  ...slider,
  ...rating,
  ...select,
  ...button,
  ...stepper,
  ...tooltip,
  ...popover,
  ...svgIcon,
  ...skeleton,
  ...backdrop,
  ...progress,
  ...switches,
  ...checkbox,
  ...accordion,
  ...textfield,
  ...typography2,
  ...pagination,
  ...breadcrumbs,
  ...buttonGroup,
  ...autocomplete,
  ...toggleButton
};

// src/tokens/create-ice-theme.ts
function createIceTheme(mode = "light", overrides = {}) {
  return createTheme2(
    {
      palette: createPalette(mode),
      shadows: createShadows(mode),
      shape: { borderRadius: 8 },
      typography,
      mixins,
      components
    },
    overrides
  );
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
import { useMemo, useEffect, useContext, createContext } from "react";
import { ThemeProvider } from "@mui/material/styles";
import ScopedCssBaseline from "@mui/material/ScopedCssBaseline";

// src/shared/locale.ts
var DEFAULT_LOCALE = "id-ID";
var activeLocale = DEFAULT_LOCALE;
function setActiveLocale(locale) {
  activeLocale = locale || DEFAULT_LOCALE;
}
function getActiveLocale() {
  return activeLocale;
}

// src/shared/format-number.ts
var activeLocale2 = null;
function setFormatNumberLocale(locale) {
  activeLocale2 = locale;
}
function formatNumberLocale() {
  return activeLocale2;
}
var DEFAULT_LOCALE2 = { code: "en-US", currency: "USD" };
function processInput(inputValue) {
  if (inputValue == null || Number.isNaN(inputValue)) return null;
  return Number(inputValue);
}
function fNumber(inputValue, options) {
  const locale = formatNumberLocale() || DEFAULT_LOCALE2;
  const number = processInput(inputValue);
  if (number === null) return "";
  const fm = new Intl.NumberFormat(locale.code, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
    ...options
  }).format(number);
  return fm;
}

// src/provider/ice-kit-provider.tsx
import { jsx as jsx9 } from "react/jsx-runtime";
var IceKitContext = createContext(null);
function IceKitProvider({
  children,
  labels,
  locale = "id-ID",
  currency = "IDR",
  theme = "light",
  ...rest
}) {
  useEffect(() => {
    setActiveLocale(locale);
    setFormatNumberLocale({ code: locale, currency });
  }, [locale, currency]);
  const value = useMemo(
    () => ({
      ...rest,
      locale,
      currency,
      labels: { ...defaultLabels, ...labels }
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      rest.client,
      rest.cache,
      rest.onNotify,
      rest.renderLink,
      rest.tteMandatoryFacilityCodes,
      rest.onConfidenceComputed,
      labels,
      locale,
      currency
    ]
  );
  const iceTheme = useMemo(() => theme === "inherit" ? null : createIceTheme(theme), [theme]);
  const content = /* @__PURE__ */ jsx9(IceKitContext.Provider, { value, children });
  return iceTheme ? /* @__PURE__ */ jsx9(ThemeProvider, { theme: iceTheme, children: /* @__PURE__ */ jsx9(ScopedCssBaseline, { sx: { backgroundColor: "transparent" }, children: content }) }) : content;
}
function useIceKit() {
  const ctx = useContext(IceKitContext);
  if (!ctx) {
    throw new Error("ice-kit-ui: wrap your tree in <IceKitProvider client={...}>.");
  }
  return ctx;
}
function useOptionalIceKit() {
  return useContext(IceKitContext);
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
import { alpha as alpha22 } from "@mui/material/styles";
function softSx(color2 = "default") {
  return (theme) => {
    const neutral = color2 === "default" || color2 === "inherit";
    const base2 = neutral ? theme.palette.grey[500] : theme.palette[color2].main;
    const text = neutral ? theme.palette.text.secondary : theme.palette[color2][theme.palette.mode === "dark" ? "light" : "dark"];
    return {
      color: text,
      backgroundColor: alpha22(base2, 0.16),
      "&:hover": { backgroundColor: alpha22(base2, 0.32) }
    };
  };
}
var neutralBg = (theme) => theme.palette.background.neutral ?? alpha22(theme.palette.grey[500], 0.08);
var tone = (theme, color2, key) => {
  const p = theme.palette[color2];
  return p[key] ?? (key === "lighter" ? alpha22(p.main, 0.16) : p.dark);
};
var iceShadow = (theme, size) => {
  const s = customShadows(theme);
  const v = { sm: s.z1, md: s.z8, lg: s.z16 }[size];
  return size === "lg" ? v : `var(--ice-shadow-${size}, ${v})`;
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
function findAcsnIdentifierInServiceRequest(sr) {
  if (!sr || !Array.isArray(sr.identifier)) return null;
  const acsnId = sr.identifier.find((it) => {
    const hasAcsnType = it.type?.coding?.some(
      (c) => c.code === "ACSN" || c.code?.toLowerCase() === "acsn"
    );
    const hasAcsnSystem = it.system && it.system.toString().toLowerCase().includes("/acsn/");
    return hasAcsnType || hasAcsnSystem;
  });
  if (!acsnId || !acsnId.system || !acsnId.value) return null;
  return {
    system: acsnId.system,
    value: acsnId.value
  };
}

export {
  Icon,
  getActiveLocale,
  createIceTheme,
  fNumber,
  tteLabels,
  costLabels,
  claimLabels,
  dicomLabels,
  commonLabels,
  viewerLabels,
  historyLabels,
  emrDocsLabels,
  emrNotesLabels,
  emrDialogsLabels,
  emrRenderersLabels,
  defaultLabels,
  IceKitProvider,
  useIceKit,
  useOptionalIceKit,
  useIceClient,
  useLabels,
  softSx,
  neutralBg,
  tone,
  iceShadow,
  extractStudyUidFromIdentifier,
  findAcsnIdentifierInServiceRequest
};
//# sourceMappingURL=chunk-AEDJRXAY.js.map