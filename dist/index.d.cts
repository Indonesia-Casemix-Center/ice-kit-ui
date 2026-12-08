import * as react from 'react';
import react__default, { ReactNode } from 'react';
import { SxProps, Theme, CSSObject, ThemeOptions } from '@mui/material/styles';
import * as _emotion_styled from '@emotion/styled';
import * as _mui_system from '@mui/system';
import * as _mui_material from '@mui/material';
import * as _iconify_react from '@iconify/react';
import { PaperProps } from '@mui/material/Paper';
import { PopoverProps } from '@mui/material/Popover';
import { Dayjs } from 'dayjs';
import Box from '@mui/material/Box';
import { ChipProps } from '@mui/material/Chip';

type TagColor = 'default' | 'primary' | 'secondary' | 'info' | 'success' | 'warning' | 'error';
type TagVariant = 'filled' | 'outlined' | 'soft' | 'inverted';
interface TagProps extends Omit<React.ComponentProps<'span'>, 'color'> {
    sx?: SxProps<Theme>;
    disabled?: boolean;
    color?: TagColor;
    variant?: TagVariant;
    endIcon?: React.ReactNode;
    startIcon?: React.ReactNode;
}
/** Theme-agnostic replacement for the app's `Label` (soft / filled / outlined / inverted). */
declare function Tag({ sx, endIcon, children, startIcon, disabled, variant, color, ...other }: TagProps): react.JSX.Element;

declare const icons: {
    readonly 'eva:arrow-back-fill': {
        readonly body: "<path fill=\"currentColor\" d=\"M19 11H7.14l3.63-4.36a1 1 0 1 0-1.54-1.28l-5 6a1 1 0 0 0-.09.15c0 .05 0 .08-.07.13A1 1 0 0 0 4 12a1 1 0 0 0 .07.36c0 .05 0 .08.07.13a1 1 0 0 0 .09.15l5 6A1 1 0 0 0 10 19a1 1 0 0 0 .64-.23a1 1 0 0 0 .13-1.41L7.14 13H19a1 1 0 0 0 0-2\"/>";
    };
    readonly 'eva:arrow-circle-up-outline': {
        readonly body: "<path fill=\"currentColor\" d=\"M12.71 7.29a1 1 0 0 0-.32-.21A1 1 0 0 0 12 7h-.1a.8.8 0 0 0-.27.06a.7.7 0 0 0-.19.11a1 1 0 0 0-.13.09l-3 2.86a1 1 0 0 0 1.38 1.45L11 10.34V16a1 1 0 0 0 2 0v-5.59l1.29 1.3a1 1 0 0 0 1.42 0a1 1 0 0 0 0-1.42Z\"/><path fill=\"currentColor\" d=\"M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2m0 18a8 8 0 1 1 8-8a8 8 0 0 1-8 8\"/>";
    };
    readonly 'eva:arrow-down-fill': {
        readonly body: "<path fill=\"currentColor\" d=\"M12 17a1.72 1.72 0 0 1-1.33-.64l-4.21-5.1a2.1 2.1 0 0 1-.26-2.21A1.76 1.76 0 0 1 7.79 8h8.42a1.76 1.76 0 0 1 1.59 1.05a2.1 2.1 0 0 1-.26 2.21l-4.21 5.1A1.72 1.72 0 0 1 12 17\"/>";
    };
    readonly 'eva:arrow-downward-fill': {
        readonly body: "<path fill=\"currentColor\" d=\"M18.77 13.36a1 1 0 0 0-1.41-.13L13 16.86V5a1 1 0 0 0-2 0v11.86l-4.36-3.63a1 1 0 1 0-1.28 1.54l6 5l.15.09l.13.07a1 1 0 0 0 .72 0l.13-.07l.15-.09l6-5a1 1 0 0 0 .13-1.41\"/>";
    };
    readonly 'eva:arrow-forward-fill': {
        readonly body: "<path fill=\"currentColor\" d=\"M5 13h11.86l-3.63 4.36a1 1 0 0 0 1.54 1.28l5-6a1 1 0 0 0 .09-.15c0-.05.05-.08.07-.13A1 1 0 0 0 20 12a1 1 0 0 0-.07-.36c0-.05-.05-.08-.07-.13a1 1 0 0 0-.09-.15l-5-6A1 1 0 0 0 14 5a1 1 0 0 0-.64.23a1 1 0 0 0-.13 1.41L16.86 11H5a1 1 0 0 0 0 2\"/>";
    };
    readonly 'eva:arrow-ios-back-fill': {
        readonly body: "<path fill=\"currentColor\" d=\"M13.83 19a1 1 0 0 1-.78-.37l-4.83-6a1 1 0 0 1 0-1.27l5-6a1 1 0 0 1 1.54 1.28L10.29 12l4.32 5.36a1 1 0 0 1-.78 1.64\"/>";
    };
    readonly 'eva:arrow-ios-downward-fill': {
        readonly body: "<path fill=\"currentColor\" d=\"M12 16a1 1 0 0 1-.64-.23l-6-5a1 1 0 1 1 1.28-1.54L12 13.71l5.36-4.32a1 1 0 0 1 1.41.15a1 1 0 0 1-.14 1.46l-6 4.83A1 1 0 0 1 12 16\"/>";
    };
    readonly 'eva:arrow-right-fill': {
        readonly body: "<path fill=\"currentColor\" d=\"M10.46 18a2.2 2.2 0 0 1-.91-.2a1.76 1.76 0 0 1-1.05-1.59V7.79A1.76 1.76 0 0 1 9.55 6.2a2.1 2.1 0 0 1 2.21.26l5.1 4.21a1.7 1.7 0 0 1 0 2.66l-5.1 4.21a2.06 2.06 0 0 1-1.3.46\"/>";
    };
    readonly 'eva:arrow-upward-fill': {
        readonly body: "<path fill=\"currentColor\" d=\"M5.23 10.64a1 1 0 0 0 1.41.13L11 7.14V19a1 1 0 0 0 2 0V7.14l4.36 3.63a1 1 0 1 0 1.28-1.54l-6-5l-.15-.09l-.13-.07a1 1 0 0 0-.72 0l-.13.07l-.15.09l-6 5a1 1 0 0 0-.13 1.41\"/>";
    };
    readonly 'eva:checkmark-fill': {
        readonly body: "<path fill=\"currentColor\" d=\"M9.86 18a1 1 0 0 1-.73-.32l-4.86-5.17a1 1 0 1 1 1.46-1.37l4.12 4.39l8.41-9.2a1 1 0 1 1 1.48 1.34l-9.14 10a1 1 0 0 1-.73.33Z\"/>";
    };
    readonly 'eva:close-fill': {
        readonly body: "<path fill='currentColor' d='M12 10.586l4.95-4.95 1.414 1.414L13.414 12l4.95 4.95-1.414 1.414L12 13.414l-4.95 4.95-1.414-1.414L10.586 12l-4.95-4.95L7.05 5.636z'/>";
    };
    readonly 'eva:copy-fill': {
        readonly body: "<path fill=\"currentColor\" d=\"M18 9h-3V5.67A2.68 2.68 0 0 0 12.33 3H5.67A2.68 2.68 0 0 0 3 5.67v6.66A2.68 2.68 0 0 0 5.67 15H9v3a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3v-6a3 3 0 0 0-3-3m-9 3v1H5.67a.67.67 0 0 1-.67-.67V5.67A.67.67 0 0 1 5.67 5h6.66a.67.67 0 0 1 .67.67V9h-1a3 3 0 0 0-3 3\"/>";
    };
    readonly 'eva:external-link-fill': {
        readonly body: "<path fill=\"currentColor\" d=\"M20 11a1 1 0 0 0-1 1v6a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h6a1 1 0 0 0 0-2H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3v-6a1 1 0 0 0-1-1\"/><path fill=\"currentColor\" d=\"M16 5h1.58l-6.29 6.28a1 1 0 0 0 0 1.42a1 1 0 0 0 1.42 0L19 6.42V8a1 1 0 0 0 1 1a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1h-4a1 1 0 0 0 0 2\"/>";
    };
    readonly 'eva:more-horizontal-fill': {
        readonly body: "<circle cx=\"12\" cy=\"12\" r=\"2\" fill=\"currentColor\"/><circle cx=\"19\" cy=\"12\" r=\"2\" fill=\"currentColor\"/><circle cx=\"5\" cy=\"12\" r=\"2\" fill=\"currentColor\"/>";
    };
    readonly 'ic:round-fit-screen': {
        readonly width: 24;
        readonly height: 24;
        readonly body: "<path fill=\"currentColor\" d=\"M18 4h2c1.1 0 2 .9 2 2v2c0 .55-.45 1-1 1s-1-.45-1-1V6h-2c-.55 0-1-.45-1-1s.45-1 1-1M4 8V6h2c.55 0 1-.45 1-1s-.45-1-1-1H4c-1.1 0-2 .9-2 2v2c0 .55.45 1 1 1s1-.45 1-1m16 8v2h-2c-.55 0-1 .45-1 1s.45 1 1 1h2c1.1 0 2-.9 2-2v-2c0-.55-.45-1-1-1s-1 .45-1 1M6 18H4v-2c0-.55-.45-1-1-1s-1 .45-1 1v2c0 1.1.9 2 2 2h2c.55 0 1-.45 1-1s-.45-1-1-1M16 8H8c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2v-4c0-1.1-.9-2-2-2\"/>";
    };
    readonly 'ic:round-gps-fixed': {
        readonly width: 24;
        readonly height: 24;
        readonly body: "<path fill=\"currentColor\" d=\"M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4s4-1.79 4-4s-1.79-4-4-4m8.94 3A8.994 8.994 0 0 0 13 3.06V2c0-.55-.45-1-1-1s-1 .45-1 1v1.06A8.994 8.994 0 0 0 3.06 11H2c-.55 0-1 .45-1 1s.45 1 1 1h1.06A8.994 8.994 0 0 0 11 20.94V22c0 .55.45 1 1 1s1-.45 1-1v-1.06A8.994 8.994 0 0 0 20.94 13H22c.55 0 1-.45 1-1s-.45-1-1-1zM12 19c-3.87 0-7-3.13-7-7s3.13-7 7-7s7 3.13 7 7s-3.13 7-7 7\"/>";
    };
    readonly 'ic:round-restart-alt': {
        readonly width: 24;
        readonly height: 24;
        readonly body: "<path fill=\"currentColor\" d=\"M12 5V3.21c0-.45-.54-.67-.85-.35l-2.8 2.79c-.2.2-.2.51 0 .71l2.79 2.79c.32.31.86.09.86-.36V7c3.31 0 6 2.69 6 6c0 2.72-1.83 5.02-4.31 5.75c-.42.12-.69.52-.69.95c0 .65.62 1.16 1.25.97A7.99 7.99 0 0 0 20 13c0-4.42-3.58-8-8-8m-6 8c0-1.34.44-2.58 1.19-3.59c.3-.4.26-.95-.09-1.31c-.42-.42-1.14-.38-1.5.1a7.99 7.99 0 0 0 4.15 12.47c.63.19 1.25-.32 1.25-.97c0-.43-.27-.83-.69-.95C7.83 18.02 6 15.72 6 13\"/>";
    };
    readonly 'ic:round-tune': {
        readonly width: 24;
        readonly height: 24;
        readonly body: "<path fill=\"currentColor\" d=\"M3 18c0 .55.45 1 1 1h5v-2H4c-.55 0-1 .45-1 1M3 6c0 .55.45 1 1 1h9V5H4c-.55 0-1 .45-1 1m10 14v-1h7c.55 0 1-.45 1-1s-.45-1-1-1h-7v-1c0-.55-.45-1-1-1s-1 .45-1 1v4c0 .55.45 1 1 1s1-.45 1-1M7 10v1H4c-.55 0-1 .45-1 1s.45 1 1 1h3v1c0 .55.45 1 1 1s1-.45 1-1v-4c0-.55-.45-1-1-1s-1 .45-1 1m14 2c0-.55-.45-1-1-1h-9v2h9c.55 0 1-.45 1-1m-5-3c.55 0 1-.45 1-1V7h3c.55 0 1-.45 1-1s-.45-1-1-1h-3V4c0-.55-.45-1-1-1s-1 .45-1 1v4c0 .55.45 1 1 1\"/>";
    };
    readonly 'mdi:ambulance': {
        readonly width: 24;
        readonly height: 24;
        readonly body: "<path fill=\"currentColor\" d=\"M18 18.5a1.5 1.5 0 0 0 1.5-1.5a1.5 1.5 0 0 0-1.5-1.5a1.5 1.5 0 0 0-1.5 1.5a1.5 1.5 0 0 0 1.5 1.5m1.5-9H17V12h4.46zM6 18.5A1.5 1.5 0 0 0 7.5 17A1.5 1.5 0 0 0 6 15.5A1.5 1.5 0 0 0 4.5 17A1.5 1.5 0 0 0 6 18.5M20 8l3 4v5h-2a3 3 0 0 1-3 3a3 3 0 0 1-3-3H9a3 3 0 0 1-3 3a3 3 0 0 1-3-3H1V6c0-1.11.89-2 2-2h14v4zM8 6v3H5v2h3v3h2v-3h3V9h-3V6z\"/>";
    };
    readonly 'mingcute:close-line': {
        readonly body: "<g fill=\"none\" fill-rule=\"evenodd\"><path d=\"m12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z\"/><path fill=\"currentColor\" d=\"m12 13.414l5.657 5.657a1 1 0 0 0 1.414-1.414L13.414 12l5.657-5.657a1 1 0 0 0-1.414-1.414L12 10.586L6.343 4.929A1 1 0 0 0 4.93 6.343L10.586 12l-5.657 5.657a1 1 0 1 0 1.414 1.414z\"/></g>";
    };
    readonly 'solar:bill-list-bold': {
        readonly body: "<path fill=\"currentColor\" fill-rule=\"evenodd\" d=\"M7.245 2h9.51c1.159 0 1.738 0 2.206.163a3.05 3.05 0 0 1 1.881 1.936C21 4.581 21 5.177 21 6.37v14.004c0 .858-.985 1.314-1.608.744a.946.946 0 0 0-1.284 0l-.483.442a1.657 1.657 0 0 1-2.25 0a1.657 1.657 0 0 0-2.25 0a1.657 1.657 0 0 1-2.25 0a1.657 1.657 0 0 0-2.25 0a1.657 1.657 0 0 1-2.25 0l-.483-.442a.946.946 0 0 0-1.284 0c-.623.57-1.608.114-1.608-.744V6.37c0-1.193 0-1.79.158-2.27c.3-.913.995-1.629 1.881-1.937C5.507 2 6.086 2 7.245 2M7 6.75a.75.75 0 0 0 0 1.5h.5a.75.75 0 0 0 0-1.5zm3.5 0a.75.75 0 0 0 0 1.5H17a.75.75 0 0 0 0-1.5zM7 10.25a.75.75 0 0 0 0 1.5h.5a.75.75 0 0 0 0-1.5zm3.5 0a.75.75 0 0 0 0 1.5H17a.75.75 0 0 0 0-1.5zM7 13.75a.75.75 0 0 0 0 1.5h.5a.75.75 0 0 0 0-1.5zm3.5 0a.75.75 0 0 0 0 1.5H17a.75.75 0 0 0 0-1.5z\" clip-rule=\"evenodd\"/>";
    };
    readonly 'solar:bus-bold': {
        readonly width: 24;
        readonly height: 24;
        readonly body: "<path fill=\"currentColor\" fill-rule=\"evenodd\" d=\"M12 2C8.22876 2 6.34315 2 5.17157 3.17157C4.10848 4.23467 4.01004 5.8857 4.00093 9H3C2.44772 9 2 9.44772 2 10V11C2 11.3148 2.14819 11.6111 2.4 11.8L4 13C4.00911 16.1143 4.10848 17.7653 5.17157 18.8284C5.41375 19.0706 5.68645 19.2627 6 19.4151V20.9999C6 21.5522 6.44772 21.9999 7 21.9999H8.5C9.05228 21.9999 9.5 21.5522 9.5 20.9999V19.9815C10.2271 20 11.0542 20 12 20C12.9458 20 13.7729 20 14.5 19.9815V20.9999C14.5 21.5522 14.9477 21.9999 15.5 21.9999H17C17.5523 21.9999 18 21.5522 18 20.9999V19.4151C18.3136 19.2627 18.5862 19.0706 18.8284 18.8284C19.8915 17.7653 19.9909 16.1143 20 13L21.6 11.8C21.8518 11.6111 22 11.3148 22 11V10C22 9.44772 21.5523 9 21 9H19.9991C19.99 5.8857 19.8915 4.23467 18.8284 3.17157C17.6569 2 15.7712 2 12 2ZM5.5 9.5C5.5 10.9142 5.5 11.6213 5.93934 12.0607C6.37868 12.5 7.08579 12.5 8.5 12.5H12H15.5C16.9142 12.5 17.6213 12.5 18.0607 12.0607C18.5 11.6213 18.5 10.9142 18.5 9.5V7C18.5 5.58579 18.5 4.87868 18.0607 4.43934C17.6213 4 16.9142 4 15.5 4H12H8.5C7.08579 4 6.37868 4 5.93934 4.43934C5.5 4.87868 5.5 5.58579 5.5 7V9.5ZM6.25 16C6.25 15.5858 6.58579 15.25 7 15.25H8.5C8.91421 15.25 9.25 15.5858 9.25 16C9.25 16.4142 8.91421 16.75 8.5 16.75H7C6.58579 16.75 6.25 16.4142 6.25 16ZM17.75 16C17.75 15.5858 17.4142 15.25 17 15.25H15.5C15.0858 15.25 14.75 15.5858 14.75 16C14.75 16.4142 15.0858 16.75 15.5 16.75H17C17.4142 16.75 17.75 16.4142 17.75 16Z\" clip-rule=\"evenodd\"/>";
    };
    readonly 'solar:chart-2-linear': {
        readonly width: 24;
        readonly height: 24;
        readonly body: "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-width=\"1.5\"><path stroke-linejoin=\"round\" d=\"M3 22H21\"/><path d=\"M5 19C4.05719 19 3.58579 19 3.29289 18.7071C3 18.4142 3 17.9428 3 17V11C3 10.0572 3 9.58579 3.29289 9.29289C3.58579 9 4.05719 9 5 9C5.94281 9 6.41421 9 6.70711 9.29289C7 9.58579 7 10.0572 7 11V17C7 17.9428 7 18.4142 6.70711 18.7071C6.41421 19 5.94281 19 5 19Z\"/><path d=\"M12 19C11.0572 19 10.5858 19 10.2929 18.7071C10 18.4142 10 17.9428 10 17V7C10 6.05719 10 5.58579 10.2929 5.29289C10.5858 5 11.0572 5 12 5C12.9428 5 13.4142 5 13.7071 5.29289C14 5.58579 14 6.05719 14 7V17C14 17.9428 14 18.4142 13.7071 18.7071C13.4142 19 12.9428 19 12 19Z\"/><path d=\"M19 19C18.0572 19 17.5858 19 17.2929 18.7071C17 18.4142 17 17.9428 17 17V4C17 3.05719 17 2.58579 17.2929 2.29289C17.5858 2 18.0572 2 19 2C19.9428 2 20.4142 2 20.7071 2.29289C21 2.58579 21 3.05719 21 4V17C21 17.9428 21 18.4142 20.7071 18.7071C20.4142 19 19.9428 19 19 19Z\"/></g>";
    };
    readonly 'solar:chat-round-dots-bold': {
        readonly body: "<path fill=\"currentColor\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M22 12C22 17.523 17.523 22 12 22C10.4551 22.002 8.93095 21.6446 7.548 20.956C7.19414 20.7727 6.78538 20.7254 6.399 20.823L4.173 21.419C3.95267 21.4778 3.72075 21.4776 3.50053 21.4184C3.2803 21.3593 3.07951 21.2432 2.91831 21.0819C2.75712 20.9206 2.64119 20.7197 2.58216 20.4995C2.52312 20.2792 2.52307 20.0473 2.582 19.827L3.177 17.601C3.28 17.216 3.221 16.809 3.043 16.453C2.376 15.112 2 13.6 2 12C2 6.477 6.477 2 12 2C17.523 2 22 6.477 22 12ZM15.2929 12.7071C15.1054 12.5196 15 12.2652 15 12C15 11.7348 15.1054 11.4804 15.2929 11.2929C15.4804 11.1054 15.7348 11 16 11C16.2652 11 16.5196 11.1054 16.7071 11.2929C16.8946 11.4804 17 11.7348 17 12C17 12.2652 16.8946 12.5196 16.7071 12.7071C16.5196 12.8946 16.2652 13 16 13C15.7348 13 15.4804 12.8946 15.2929 12.7071ZM11.2929 12.7071C11.1054 12.5196 11 12.2652 11 12C11 11.7348 11.1054 11.4804 11.2929 11.2929C11.4804 11.1054 11.7348 11 12 11C12.2652 11 12.5196 11.1054 12.7071 11.2929C12.8946 11.4804 13 11.7348 13 12C13 12.2652 12.8946 12.5196 12.7071 12.7071C12.5196 12.8946 12.2652 13 12 13C11.7348 13 11.4804 12.8946 11.2929 12.7071ZM7.29289 12.7071C7.10536 12.5196 7 12.2652 7 12C7 11.7348 7.10536 11.4804 7.29289 11.2929C7.48043 11.1054 7.73478 11 8 11C8.26522 11 8.51957 11.1054 8.70711 11.2929C8.89464 11.4804 9 11.7348 9 12C9 12.2652 8.89464 12.5196 8.70711 12.7071C8.51957 12.8946 8.26522 13 8 13C7.73478 13 7.48043 12.8946 7.29289 12.7071Z\" />";
    };
    readonly 'solar:check-circle-bold': {
        readonly body: "<path fill=\"currentColor\" fill-rule=\"evenodd\" d=\"M22 12c0 5.523-4.477 10-10 10S2 17.523 2 12S6.477 2 12 2s10 4.477 10 10m-5.97-3.03a.75.75 0 0 1 0 1.06l-5 5a.75.75 0 0 1-1.06 0l-2-2a.75.75 0 1 1 1.06-1.06l1.47 1.47l2.235-2.235L14.97 8.97a.75.75 0 0 1 1.06 0\" clip-rule=\"evenodd\"/>";
    };
    readonly 'solar:clock-circle-bold': {
        readonly body: "<path fill=\"currentColor\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M12 22C17.523 22 22 17.523 22 12C22 6.477 17.523 2 12 2C6.477 2 2 6.477 2 12C2 17.523 6.477 22 12 22ZM12.5303 7.46967C12.3897 7.32902 12.1989 7.25 12 7.25C11.8011 7.25 11.6103 7.32902 11.4697 7.46967C11.329 7.61032 11.25 7.80109 11.25 8V12C11.2502 12.1988 11.3293 12.3895 11.47 12.53L13.97 15.03C14.0387 15.1037 14.1215 15.1628 14.2135 15.2038C14.3055 15.2448 14.4048 15.2668 14.5055 15.2686C14.6062 15.2704 14.7062 15.2518 14.7996 15.2141C14.893 15.1764 14.9778 15.1203 15.049 15.049C15.1203 14.9778 15.1764 14.893 15.2141 14.7996C15.2518 14.7062 15.2704 14.6062 15.2686 14.5055C15.2668 14.4048 15.2448 14.3055 15.2038 14.2135C15.1628 14.1215 15.1037 14.0387 15.03 13.97L12.75 11.69V8C12.75 7.80109 12.671 7.61032 12.5303 7.46967Z\"/>";
    };
    readonly 'solar:close-circle-bold': {
        readonly body: "<path fill=\"currentColor\" fill-rule=\"evenodd\" d=\"M22 12c0 5.523-4.477 10-10 10S2 17.523 2 12S6.477 2 12 2s10 4.477 10 10M8.97 8.97a.75.75 0 0 1 1.06 0L12 10.94l1.97-1.97a.75.75 0 0 1 1.06 1.06L13.06 12l1.97 1.97a.75.75 0 0 1-1.06 1.06L12 13.06l-1.97 1.97a.75.75 0 0 1-1.06-1.06L10.94 12l-1.97-1.97a.75.75 0 0 1 0-1.06\" clip-rule=\"evenodd\"/>";
    };
    readonly 'solar:danger-bold': {
        readonly body: "<path fill=\"currentColor\" fill-rule=\"evenodd\" d=\"M7.843 3.802C9.872 2.601 10.886 2 12 2s2.128.6 4.157 1.802l.686.406c2.029 1.202 3.043 1.803 3.6 2.792c.557.99.557 2.19.557 4.594v.812c0 2.403 0 3.605-.557 4.594s-1.571 1.59-3.6 2.791l-.686.407C14.128 21.399 13.114 22 12 22s-2.128-.6-4.157-1.802l-.686-.407c-2.029-1.2-3.043-1.802-3.6-2.791C3 16.01 3 14.81 3 12.406v-.812C3 9.19 3 7.989 3.557 7s1.571-1.59 3.6-2.792zM13 16a1 1 0 1 1-2 0a1 1 0 0 1 2 0m-1-9.75a.75.75 0 0 1 .75.75v6a.75.75 0 0 1-1.5 0V7a.75.75 0 0 1 .75-.75\" clip-rule=\"evenodd\"/>";
    };
    readonly 'solar:danger-triangle-bold': {
        readonly body: "<path fill=\"currentColor\" fill-rule=\"evenodd\" d=\"M5.312 10.762C8.23 5.587 9.689 3 12 3s3.77 2.587 6.688 7.762l.364.644c2.425 4.3 3.638 6.45 2.542 8.022S17.786 21 12.364 21h-.728c-5.422 0-8.134 0-9.23-1.572s.117-3.722 2.542-8.022zM12 7.25a.75.75 0 0 1 .75.75v5a.75.75 0 0 1-1.5 0V8a.75.75 0 0 1 .75-.75M12 17a1 1 0 1 0 0-2a1 1 0 0 0 0 2\" clip-rule=\"evenodd\"/>";
    };
    readonly 'solar:double-alt-arrow-right-bold-duotone': {
        readonly body: "<path fill=\"currentColor\" d=\"M6.25 19a.75.75 0 0 0 1.32.488l6-7a.75.75 0 0 0 0-.976l-6-7A.75.75 0 0 0 6.25 5z\" opacity=\"0.4\"/><path fill=\"currentColor\" fill-rule=\"evenodd\" d=\"M10.512 19.57a.75.75 0 0 1-.081-1.058L16.012 12l-5.581-6.512a.75.75 0 1 1 1.139-.976l6 7a.75.75 0 0 1 0 .976l-6 7a.75.75 0 0 1-1.058.082\" clip-rule=\"evenodd\"/>";
    };
    readonly 'solar:download-linear': {
        readonly body: "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-width=\"1.5\"><path d=\"M17 9.002c2.175.012 3.353.109 4.121.877C22 10.758 22 12.172 22 15v1c0 2.829 0 4.243-.879 5.122C20.243 22 18.828 22 16 22H8c-2.828 0-4.243 0-5.121-.878C2 20.242 2 18.829 2 16v-1c0-2.828 0-4.242.879-5.121c.768-.768 1.946-.865 4.121-.877\"/><path stroke-linejoin=\"round\" d=\"M12 2v13m0 0l-3-3.5m3 3.5l3-3.5\"/></g>";
    };
    readonly 'solar:file-text-bold': {
        readonly body: "<path fill=\"currentColor\" fill-rule=\"evenodd\" d=\"M14 22h-4c-3.771 0-5.657 0-6.828-1.172S2 17.771 2 14v-4c0-3.771 0-5.657 1.172-6.828S6.239 2 10.03 2c.606 0 1.091 0 1.5.017q-.02.12-.02.244l-.01 2.834c0 1.097 0 2.067.105 2.848c.114.847.375 1.694 1.067 2.386c.69.69 1.538.952 2.385 1.066c.781.105 1.751.105 2.848.105h4.052c.043.534.043 1.19.043 2.063V14c0 3.771 0 5.657-1.172 6.828S17.771 22 14 22m-8.75-7.5a.75.75 0 0 1 .75-.75h8a.75.75 0 0 1 0 1.5H6a.75.75 0 0 1-.75-.75m0 3.5a.75.75 0 0 1 .75-.75h5.5a.75.75 0 0 1 0 1.5H6a.75.75 0 0 1-.75-.75\" clip-rule=\"evenodd\"/><path fill=\"currentColor\" d=\"m19.352 7.617l-3.96-3.563c-1.127-1.015-1.69-1.523-2.383-1.788L13 5c0 2.357 0 3.536.732 4.268S15.643 10 18 10h3.58c-.362-.704-1.012-1.288-2.228-2.383\"/>";
    };
    readonly 'solar:heart-bold': {
        readonly body: "<path fill=\"currentColor\" d=\"M2 9.137C2 14 6.02 16.591 8.962 18.911C10 19.729 11 20.5 12 20.5s2-.77 3.038-1.59C17.981 16.592 22 14 22 9.138S16.5.825 12 5.501C7.5.825 2 4.274 2 9.137\"/>";
    };
    readonly 'solar:info-circle-bold': {
        readonly body: "<path fill=\"currentColor\" fill-rule=\"evenodd\" d=\"M22 12c0 5.523-4.477 10-10 10S2 17.523 2 12S6.477 2 12 2s10 4.477 10 10m-10 5.75a.75.75 0 0 0 .75-.75v-6a.75.75 0 0 0-1.5 0v6c0 .414.336.75.75.75M12 7a1 1 0 1 1 0 2a1 1 0 0 1 0-2\" clip-rule=\"evenodd\"/>";
    };
    readonly 'solar:pulse-bold': {
        readonly body: "<path fill=\"currentColor\" fill-rule=\"evenodd\" d=\"M3.464 3.464C2 4.93 2 7.286 2 12s0 7.071 1.464 8.535C4.93 22 7.286 22 12 22s7.071 0 8.535-1.465C22 19.072 22 16.714 22 12s0-7.071-1.465-8.536C19.072 2 16.714 2 12 2S4.929 2 3.464 3.464m11.635 8.63c-.184-.302-.365-.597-.541-.807c-.187-.224-.515-.532-1.017-.512s-.804.353-.973.591c-.159.225-.315.532-.475.848l-1.988 3.92q-.11.22-.193.377l-.238-.351l-.176-.266a11 11 0 0 0-.557-.788a2.2 2.2 0 0 0-.682-.59a2.2 2.2 0 0 0-.87-.24c-.272-.026-.597-.026-.964-.026H5a.75.75 0 0 0 0 1.5h1.394c.407 0 .661 0 .856.019c.18.017.254.044.301.07c.047.025.111.07.225.211c.123.152.265.363.49.702l.187.279c.188.283.373.56.553.759c.192.213.522.497 1.01.468c.486-.029.78-.35.947-.584c.154-.219.305-.517.459-.82l1.987-3.918q.117-.23.203-.395q.1.158.233.377l.654 1.068c.2.327.378.616.55.844c.186.247.399.469.692.633s.593.23.901.26c.284.027.623.027 1.006.027H19a.75.75 0 0 0 0-1.5h-1.32c-.424 0-.69 0-.894-.02c-.188-.019-.264-.049-.312-.076c-.049-.027-.114-.076-.227-.227c-.124-.163-.263-.39-.485-.752z\" clip-rule=\"evenodd\"/>";
    };
    readonly 'solar:restart-bold': {
        readonly body: "<path fill=\"currentColor\" d=\"M18.258 3.508a.75.75 0 0 1 .463.693v4.243a.75.75 0 0 1-.75.75h-4.243a.75.75 0 0 1-.53-1.28L14.8 6.31a7.25 7.25 0 1 0 4.393 5.783a.75.75 0 0 1 1.488-.187A8.75 8.75 0 1 1 15.93 5.18l1.51-1.51a.75.75 0 0 1 .817-.162\"/>";
    };
    readonly 'solar:restart-linear': {
        readonly body: "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\" d=\"m18.364 8.05l-.707-.707a8 8 0 1 0 2.28 4.658m-1.573-3.95h-4.243m4.243 0V3.807\"/>";
    };
    readonly 'solar:smartphone-2-bold': {
        readonly body: "<path fill=\"currentColor\" fill-rule=\"evenodd\" d=\"M5.172 3.172C4 4.343 4 6.229 4 10v4c0 3.771 0 5.657 1.172 6.828S8.229 22 12 22s5.657 0 6.828-1.172S20 17.771 20 14v-4c0-3.771 0-5.657-1.172-6.828S15.771 2 12 2S6.343 2 5.172 3.172M9 4.25a.75.75 0 0 0 0 1.5h6a.75.75 0 0 0 0-1.5zM12 19a2 2 0 1 0 0-4a2 2 0 0 0 0 4\" clip-rule=\"evenodd\"/>";
    };
    readonly 'solar:thermometer-bold': {
        readonly width: 24;
        readonly height: 24;
        readonly body: "<path fill=\"currentColor\" fill-rule=\"evenodd\" d=\"M5.96229 20.1739L5.57866 20.5576C4.98875 21.1475 4.03233 21.1475 3.44243 20.5576C2.85252 19.9677 2.85252 19.0112 3.44243 18.4213L3.82606 18.0377C4.25869 17.6051 4.47121 16.9992 4.40364 16.3911L4.31485 15.592C4.2135 14.6799 4.53228 13.7711 5.18123 13.1222L14.1236 4.17981C15.6967 2.60673 18.2471 2.60673 19.8202 4.17981C21.3933 5.75288 21.3933 8.30334 19.8202 9.87642L18.9265 10.7701L17.626 9.46967C17.3331 9.17678 16.8583 9.17678 16.5654 9.46967C16.2725 9.76256 16.2725 10.2374 16.5654 10.5303L17.8658 11.8308L15.7271 13.9696L14.4266 12.6691C14.1337 12.3762 13.6588 12.3762 13.3659 12.6691C13.0731 12.962 13.0731 13.4369 13.3659 13.7298L14.6664 15.0302L12.5178 17.1788L11.2173 15.8784C10.9244 15.5855 10.4496 15.5855 10.1567 15.8784C9.86379 16.1713 9.86379 16.6461 10.1567 16.939L11.4571 18.2395L10.8778 18.8188C10.2289 19.4677 9.32013 19.7865 8.40799 19.6851L7.60886 19.5964C7.00076 19.5288 6.39492 19.7413 5.96229 20.1739ZM16.0303 9.03033C16.3232 8.73744 16.3232 8.26256 16.0303 7.96967C15.7374 7.67678 15.2626 7.67678 14.9697 7.96967L8.46967 14.4697C8.17678 14.7626 8.17678 15.2374 8.46967 15.5303C8.76256 15.8232 9.23744 15.8232 9.53033 15.5303L16.0303 9.03033Z\" clip-rule=\"evenodd\"/>";
    };
    readonly 'solar:transfer-horizontal-bold-duotone': {
        readonly body: "<path fill=\"currentColor\" d=\"M10.25 4a.75.75 0 0 0-1.303-.507l-5.5 6A.75.75 0 0 0 4 10.75h16a.75.75 0 0 0 0-1.5h-9.75z\"/><path fill=\"currentColor\" d=\"M13.75 20v-5.25H4a.75.75 0 0 1 0-1.5h16a.75.75 0 0 1 .553 1.257l-5.5 6A.75.75 0 0 1 13.75 20\" opacity=\"0.4\"/>";
    };
    readonly 'solar:user-bold': {
        readonly body: "<circle cx=\"12\" cy=\"6\" r=\"4\" fill=\"currentColor\"/><path fill=\"currentColor\" d=\"M20 17.5c0 2.485 0 4.5-8 4.5s-8-2.015-8-4.5S7.582 13 12 13s8 2.015 8 4.5\"/>";
    };
    readonly 'solar:verified-check-bold': {
        readonly body: "<path fill=\"currentColor\" fill-rule=\"evenodd\" d=\"M9.592 3.2a6 6 0 0 1-.495.399c-.298.2-.633.338-.985.408c-.153.03-.313.043-.632.068c-.801.064-1.202.096-1.536.214a2.71 2.71 0 0 0-1.655 1.655c-.118.334-.15.735-.214 1.536a6 6 0 0 1-.068.632c-.07.352-.208.687-.408.985c-.087.13-.191.252-.399.495c-.521.612-.782.918-.935 1.238c-.353.74-.353 1.6 0 2.34c.153.32.414.626.935 1.238c.208.243.312.365.399.495c.2.298.338.633.408.985c.03.153.043.313.068.632c.064.801.096 1.202.214 1.536a2.71 2.71 0 0 0 1.655 1.655c.334.118.735.15 1.536.214c.319.025.479.038.632.068c.352.07.687.209.985.408c.13.087.252.191.495.399c.612.521.918.782 1.238.935c.74.353 1.6.353 2.34 0c.32-.153.626-.414 1.238-.935c.243-.208.365-.312.495-.399c.298-.2.633-.338.985-.408c.153-.03.313-.043.632-.068c.801-.064 1.202-.096 1.536-.214a2.71 2.71 0 0 0 1.655-1.655c.118-.334.15-.735.214-1.536c.025-.319.038-.479.068-.632c.07-.352.209-.687.408-.985c.087-.13.191-.252.399-.495c.521-.612.782-.918.935-1.238c.353-.74.353-1.6 0-2.34c-.153-.32-.414-.626-.935-1.238a6 6 0 0 1-.399-.495a2.7 2.7 0 0 1-.408-.985a6 6 0 0 1-.068-.632c-.064-.801-.096-1.202-.214-1.536a2.71 2.71 0 0 0-1.655-1.655c-.334-.118-.735-.15-1.536-.214a6 6 0 0 1-.632-.068a2.7 2.7 0 0 1-.985-.408a6 6 0 0 1-.495-.399c-.612-.521-.918-.782-1.238-.935a2.71 2.71 0 0 0-2.34 0c-.32.153-.626.414-1.238.935m6.781 6.663a.814.814 0 0 0-1.15-1.15l-4.85 4.85l-1.596-1.595a.814.814 0 0 0-1.15 1.15l2.17 2.17a.814.814 0 0 0 1.15 0z\" clip-rule=\"evenodd\"/>";
    };
    readonly 'solar:waterdrops-bold': {
        readonly width: 24;
        readonly height: 24;
        readonly body: "<path fill=\"currentColor\" d=\"M10 17.8333C10 20.1345 8.20914 22 6 22C3.79086 22 2 20.1345 2 17.8333C2 16.3935 3.56593 14.4718 4.73823 13.2349C5.43222 12.5026 6.56778 12.5026 7.26177 13.2349C8.43407 14.4718 10 16.3935 10 17.8333Z\"/><path fill=\"currentColor\" d=\"M22 17.8333C22 20.1345 20.2091 22 18 22C15.7909 22 14 20.1345 14 17.8333C14 16.3935 15.5659 14.4718 16.7382 13.2349C17.4322 12.5026 18.5678 12.5026 19.2618 13.2349C20.4341 14.4718 22 16.3935 22 17.8333Z\"/><path fill=\"currentColor\" d=\"M16 7.83331C16 10.1345 14.2091 12 12 12C9.79086 12 8 10.1345 8 7.83331C8 6.39349 9.56593 4.47177 10.7382 3.23485C11.4322 2.50261 12.5678 2.50261 13.2618 3.23485C14.4341 4.47177 16 6.39349 16 7.83331Z\"/>";
    };
    readonly 'solar:wind-bold': {
        readonly width: 24;
        readonly height: 24;
        readonly body: "<path fill=\"currentColor\" fill-rule=\"evenodd\" d=\"M6.25 5.5C6.25 3.70508 7.70507 2.25 9.5 2.25C11.2949 2.25 12.75 3.70507 12.75 5.5C12.75 7.29493 11.2949 8.75 9.5 8.75H3C2.58579 8.75 2.25 8.41421 2.25 8C2.25 7.58579 2.58579 7.25 3 7.25H9.5C10.4665 7.25 11.25 6.4665 11.25 5.5C11.25 4.5335 10.4665 3.75 9.5 3.75C8.5335 3.75 7.75 4.5335 7.75 5.5V5.85714C7.75 6.27136 7.41421 6.60714 7 6.60714C6.58579 6.60714 6.25 6.27136 6.25 5.85714V5.5ZM14.25 7.5C14.25 5.15279 16.1528 3.25 18.5 3.25C20.8472 3.25 22.75 5.15279 22.75 7.5C22.75 9.84721 20.8472 11.75 18.5 11.75H2C1.58579 11.75 1.25 11.4142 1.25 11C1.25 10.5858 1.58579 10.25 2 10.25H18.5C20.0188 10.25 21.25 9.01878 21.25 7.5C21.25 5.98122 20.0188 4.75 18.5 4.75C16.9812 4.75 15.75 5.98122 15.75 7.5V8C15.75 8.41421 15.4142 8.75 15 8.75C14.5858 8.75 14.25 8.41421 14.25 8V7.5ZM3.25 14C3.25 13.5858 3.58579 13.25 4 13.25H18.5C20.8472 13.25 22.75 15.1528 22.75 17.5C22.75 19.8472 20.8472 21.75 18.5 21.75C16.1528 21.75 14.25 19.8472 14.25 17.5V17C14.25 16.5858 14.5858 16.25 15 16.25C15.4142 16.25 15.75 16.5858 15.75 17V17.5C15.75 19.0188 16.9812 20.25 18.5 20.25C20.0188 20.25 21.25 19.0188 21.25 17.5C21.25 15.9812 20.0188 14.75 18.5 14.75H4C3.58579 14.75 3.25 14.4142 3.25 14Z\" clip-rule=\"evenodd\"/>";
    };
};
type IconName = keyof typeof icons;

type IconProps = Omit<React.ComponentProps<typeof IconRoot>, 'icon'> & {
    /** Bundled icon name (all icons the library uses are bundled; other Iconify names load online). */
    icon: IconName | (string & {});
    width?: number | string;
    height?: number | string;
};
declare function Icon({ icon, width, height, sx, ...other }: IconProps): react.JSX.Element;
declare const IconRoot: _emotion_styled.StyledComponent<react.SVGProps<SVGSVGElement> & _iconify_react.IconifyIconProps & _mui_system.MUIStyledCommonProps<_mui_material.Theme>, {}, {}>;

type ChartProps = Omit<React.ComponentProps<'div'>, 'children'> & {
    type: string;
    series: unknown;
    options?: unknown;
    sx?: SxProps<Theme>;
};
declare function Chart({ type, series, options, sx, ...other }: ChartProps): react.JSX.Element;

type UsePopoverReturn = {
    open: boolean;
    anchorEl: HTMLElement | null;
    onOpen: (event: React.MouseEvent<HTMLElement>) => void;
    onClose: () => void;
    setAnchorEl: (el: HTMLElement | null) => void;
};
/** Open/close state for a Popover anchored to the clicked element. */
declare function usePopover(): UsePopoverReturn;
type IcePopoverProps = PopoverProps & {
    /** Accepted for API compatibility with the FE popover; the arrow is not rendered. */
    slotProps?: PopoverProps['slotProps'] & {
        arrow?: unknown;
        paper?: PaperProps;
    };
};
declare function Popover({ children, slotProps, ...other }: IcePopoverProps): react.JSX.Element;

/**
 * @Docs
 * https://day.js.org/docs/en/display/format
 */
/**
 * Default timezones
 * https://day.js.org/docs/en/timezone/set-default-timezone#docsNav
 *
 */
type DatePickerFormat = Dayjs | Date | string | number | null | undefined;

type DateTimeProps = Omit<TagProps, 'children'> & {
    date: DatePickerFormat;
    /** dayjs format template. Default `DD MMM YYYY HH:mm`. */
    format?: string;
};
/** Formatted date/time tag. Renders nothing for invalid dates. */
declare function DateTime({ date, format, variant, color, sx, ...other }: DateTimeProps): react.JSX.Element | null;

type ScrollAreaProps = React.ComponentProps<typeof Box> & {
    fillContent?: boolean;
    sx?: SxProps<Theme>;
};
/** Plain scrollable container (replaces the simplebar-based Scrollbar). */
declare function ScrollArea({ children, sx, ...other }: ScrollAreaProps): react.JSX.Element;

type BreadcrumbLink$1 = {
    name?: string;
    href?: string;
    icon?: React.ReactNode;
};
type BreadcrumbsProps = {
    heading?: string;
    links?: BreadcrumbLink$1[];
    action?: React.ReactNode;
    sx?: SxProps<Theme>;
    /** Override link rendering (e.g. router link). Falls back to provider `renderLink`, then `<a>`. */
    renderLink?: (props: {
        href: string;
        children: React.ReactNode;
    }) => React.ReactNode;
};
declare function Breadcrumbs({ heading, links, action, sx, renderLink }: BreadcrumbsProps): react.JSX.Element;

type SoftColor = 'default' | 'inherit' | 'primary' | 'secondary' | 'info' | 'success' | 'warning' | 'error';
declare function softSx(color?: SoftColor): (theme: Theme) => {
    color: string;
    backgroundColor: string;
    '&:hover': {
        backgroundColor: string;
    };
};
/** Minimals `background.neutral`; the ice theme defines it, other themes get a grey wash. */
declare const neutralBg: (theme: Theme) => string;
/** Minimals `palette.X.lighter` / `.darker`; falls back to a soft tint / `dark` on other themes. */
declare const tone: (theme: Theme, color: "primary" | "secondary" | "info" | "success" | "warning" | "error", key: "lighter" | "darker") => string;
/** Minimals `theme.customShadows` z1 (sm) / z8 (md) / z16 (lg); overridable with `--ice-shadow-*`. */
declare const iceShadow: (theme: Theme, size: "sm" | "md" | "lg") => string;

type CopyableChipProps = Omit<ChipProps, 'onClick' | 'label' | 'variant'> & {
    /** `soft` (default, as in the console) is drawn with `softSx`, so it works under any MUI theme. */
    variant?: ChipProps['variant'] | 'soft';
    value: string;
    type?: 'id' | 'default';
    onCopy?: (value: string) => void;
    /** FHIR code system URI shown in the tooltip when wrapping a terminology code. */
    system?: string;
    tooltipText?: string;
    copiedTooltipText?: string;
    tooltipPlacement?: 'top' | 'bottom' | 'left' | 'right';
};
declare function CopyableChip({ value, type, onCopy, system, tooltipText, tooltipPlacement, copiedTooltipText, variant, color, size, sx, ...other }: CopyableChipProps): react.JSX.Element;

/**
 * InagrouperResponse represents the response from INA Grouper service
 */
type InagrouperResponse = {
    diag_lists: string;
    proc_lists: string;
    mdc_number: string;
    mdc_description: string;
    drg_code: string;
    drg_description: string;
    grouper_version: string;
    logic_version: string;
};
/**
 * Idrg represents Indonesian DRG (Diagnosis Related Group) information
 * Extends InagrouperResponse with additional cost weight fields
 */
type Idrg = {
    diag_lists: string;
    proc_lists: string;
    mdc_number: string;
    mdc_description: string;
    drg_code: string;
    drg_description: string;
    grouper_version: string;
    logic_version: string;
    cost_weight: string;
    sa_cost_weight: string;
    ch_cost_weight: string;
    adj_cost_weight: string;
    total_cost_weight: string;
};
/**
 * Ventilator represents ventilator usage information
 * StartDttm and StopDttm are optional and may be omitted if empty or "0000-00-00 00:00:00"
 */
type Ventilator = {
    use_ind: string;
    start_dttm?: string;
    stop_dttm?: string;
};
/**
 * ApgarScore represents APGAR score information
 */
type ApgarScore = {
    menit_1: {
        appearance: string;
        pulse: string;
        grimace: string;
        activity: string;
        respiration: string;
    };
    menit_5: {
        appearance: string;
        pulse: string;
        grimace: string;
        activity: string;
        respiration: string;
    };
};
/**
 * Delivery represents delivery information
 */
type Delivery = {
    delivery_sequence: string;
    delivery_method: string;
    delivery_dttm: string;
    letak_janin: string;
    kondisi: string;
    use_manual: string;
    use_forcep: string;
    use_vacuum: string;
    shk_spesimen_ambil: string;
    shk_spesimen_dttm: string;
    shk_lokasi: string;
    shk_alasan: string;
};
/**
 * Persalinan represents childbirth information
 */
type Persalinan = {
    usia_kehamilan: string;
    gravida: string;
    partus: string;
    abortus: string;
    onset_kontraksi: string;
    delivery?: Delivery[];
};
/**
 * BillingGroup represents billing group amounts
 */
type BillingGroup = {
    procedure_amt: string;
    surgical_amt: string;
    consul_amt: string;
    expert_amt: string;
    nursing_amt: string;
    ancillary_amt: string;
    blood_amt: string;
    laboratory_amt: string;
    radiology_amt: string;
    rehab_amt: string;
    room_amt: string;
    intensive_amt: string;
    drug_amt: string;
    device_amt: string;
    consumable_amt: string;
    device_rent_amt: string;
    drug_chronic_amt: string;
    drug_chemo_amt: string;
};
/**
 * SelisihBiaya represents cost difference information
 */
type SelisihBiaya = {
    nilai: string;
    pembayar: string;
    naik_kelas: string;
};
/**
 * C2 represents claim category 2 data
 */
type C2 = {
    upgrade_class_ind: string;
    upgrade_class_class: string;
    upgrade_class_los: string;
    upgrade_class_payor: unknown;
    add_payment_amt: string;
    add_payment_pct: string;
    grouper_dttm: string;
    cob_id: string;
    admission_tm: string;
    discharge_tm: string;
    birth_tm: string;
    sitb_response: unknown;
    cara_masuk: string;
    sistole: string;
    diastole: string;
    billing_group: BillingGroup;
    selisih_biaya: SelisihBiaya;
    ventilator?: Ventilator;
    dializer_single_use: string;
    alteplase_ind: string;
    kantong_darah: string;
    apgar_score?: ApgarScore;
    persalinan?: Persalinan;
};
type CodeExpanded = {
    rank: number;
    code: string;
    display: string;
};
/**
 * Claim represents a JKN (Jaminan Kesehatan Nasional) claim
 * This is the single source of truth for claim data structure
 */
type Claim = {
    kode_rs: string;
    kelas_rs: string;
    kelas_rawat: string;
    kode_tarif: string;
    ptd: string;
    admission_date: string;
    discharge_date: string;
    birth_date: string;
    birth_weight: string;
    sex: string;
    discharge_status: string;
    nama_pasien: string;
    mrn: string;
    umur_tahun: number;
    umur_hari: number;
    nokartu: string;
    diaglist: string;
    diaglist_expanded: CodeExpanded[];
    proclist: string;
    proclist_expanded: CodeExpanded[];
    dpjp: string;
    sep: string;
    adl1: string;
    adl2: string;
    in_sp: string;
    in_sr: string;
    in_si: string;
    in_sd: string;
    inacbg: string;
    subacute: string;
    chronic: string;
    sp: string;
    sr: string;
    si: string;
    sd: string;
    deskripsi_inacbg: string;
    tarif_inacbg: string;
    tarif_subacute: string;
    tarif_chronic: string;
    deskripsi_sp: string;
    tarif_sp: string;
    deskripsi_sr: string;
    tarif_sr: string;
    deskripsi_si: string;
    tarif_si: string;
    deskripsi_sd: string;
    tarif_sd: string;
    total_tarif: string;
    tarif_rs: string;
    tarif_poli_eks: string;
    los: string;
    icu_indikator: string;
    icu_los: string;
    vent_hour: string;
    payor_id: string;
    coder_id: string;
    versi_inacbg: string;
    versi_grouper: string;
    c1: string;
    c2: C2;
    c3: string;
    c4: string;
    inagrouper_response?: InagrouperResponse;
    idrg?: Idrg;
    satusehat_encounter: string[];
    satusehat_organization_id: string;
    satusehat_patient: string;
    satusehat_claim_id: string;
    satusehat_coverage_id: string;
    hash_id: string;
    inserted_at?: string;
    updated_at?: string;
    api_1?: string;
    api_2?: string;
    api_3?: string;
    api_4?: string;
    api_5?: string;
    api_6?: string;
};
/**
 * ClaimDetail - Full claim detail type for detail views
 * This is essentially the full Claim type
 */
type ClaimDetail = Claim;

type Paging = {
    totalPages: number;
    totalElement: number;
    page: number;
    size: number;
    hasNext: boolean;
    hasPrevious: boolean;
};
type CommonResponse<T> = {
    statusCode: number;
    message: string;
    data: T;
    paging: Paging;
};

/** FHIR search Bundle returned by `GET /fhir/Provenance?target=...` (raw, not wrapped). */
type ProvenanceSearchBundle = {
    resourceType?: string;
    type?: string;
    total?: number;
    entry?: Array<{
        fullUrl?: string;
        resource?: {
            resourceType?: string;
            id?: string;
            signature?: Array<{
                data?: string;
            }>;
            target?: Array<string | {
                reference?: string;
            }>;
            [key: string]: unknown;
        };
    }>;
};
type ProvenanceSummary = {
    id: string;
    recorded?: string;
    hasSignatureData: boolean;
    signer?: string | null;
    signedDate?: string | null;
    signatureType?: string | null;
    resource: Record<string, unknown>;
};
type ResourceProvenanceResult = {
    exists: boolean;
    created?: boolean;
    resourceType: string;
    resourceId: string;
    /** @deprecated Use resourceId for Composition targets */
    compositionId?: string;
    targetReference: string;
    count: number;
    provenance: ProvenanceSummary[];
    /** Current resource meta.versionId from revinclude match entry */
    currentVersionId?: string | null;
    /** From best Provenance target history segment */
    signedVersionId?: string | null;
    /** true when both versions known and differ */
    contentChanged?: boolean;
};

/** Minimal HTTP request function; satisfied by an axios instance's `request` or `createFetchRequest()`. */
type IceRequestConfig = {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
    url: string;
    params?: Record<string, unknown>;
    data?: unknown;
    responseType?: 'json' | 'blob';
    signal?: AbortSignal;
};
type IceRequest = <T = unknown>(config: IceRequestConfig) => Promise<{
    data: T;
}>;
declare class IceClientError extends Error {
    status?: number;
    code?: string;
    aborted: boolean;
    constructor(message: string, opts?: {
        status?: number;
        code?: string;
        aborted?: boolean;
    });
}
type FhirBundle = {
    resourceType: string;
    entry?: Array<{
        fullUrl?: string;
        resource?: any;
    }>;
    total?: number;
    [key: string]: any;
};
/** Any FHIR resource; narrow on `resourceType` at the call site. */
type FhirResource = {
    resourceType: string;
    id?: string;
    [key: string]: any;
};
type FhirHistoryBundle = {
    resourceType: 'Bundle';
    type: 'history';
    total?: number;
    entry?: Array<{
        fullUrl?: string;
        resource?: {
            resourceType: string;
            id?: string;
            meta?: {
                versionId?: string;
                lastUpdated?: string;
            };
            [key: string]: unknown;
        };
    }>;
    link?: Array<{
        relation: string;
        url: string;
    }>;
};
type ImagingStudyRenderedParams = {
    studyUid: string;
    seriesUid: string;
    instanceUid: string;
};
/** Everything the viewer needs from a backend. Implement it yourself or use `createIceClient`. */
interface IceClient {
    getEncounterEverything(encounterId: string, signal?: AbortSignal): Promise<FhirBundle>;
    getClaimDetailBySep?(sep: string, signal?: AbortSignal): Promise<CommonResponse<ClaimDetail>>;
    getPatientById?(patientId: string): Promise<FhirResource>;
    searchEncountersBySubject(patientId: string): Promise<FhirBundle>;
    searchCoverageEligibilityResponseBySep(sep: string): Promise<FhirBundle>;
    getFhirResourceHistory(resourceType: string, resourceId: string, signal?: AbortSignal, searchParams?: Record<string, string> | URLSearchParams): Promise<FhirHistoryBundle>;
    fetchFhirHistoryPage(nextUrl: string, signal?: AbortSignal): Promise<FhirHistoryBundle>;
    getFhirResourceVersion(resourceType: string, resourceId: string, versionId: string, signal?: AbortSignal): Promise<unknown>;
    /** Provenance search pinned to one resource version (`Type/id/_history/{versionId}`). Optional. */
    searchProvenanceByVersionTarget?(resourceType: string, resourceId: string, versionId: string, signal?: AbortSignal): Promise<ProvenanceSearchBundle>;
    getResourceProvenance(resourceType: string, resourceId: string, signal?: AbortSignal, subject?: string): Promise<CommonResponse<ResourceProvenanceResult>>;
    ensureResourceProvenance(resourceType: string, resourceId: string, signal?: AbortSignal, subject?: string, parentProvenanceId?: string): Promise<CommonResponse<ResourceProvenanceResult>>;
    getImagingStudiesByIdentifier(params: {
        system: string;
        value: string;
    }): Promise<FhirResource[]>;
    getImagingStudyRendered(params: ImagingStudyRenderedParams): Promise<Blob>;
    getImagingStudyDicom(params: ImagingStudyRenderedParams, signal?: AbortSignal): Promise<Blob>;
    /** API root used for direct DICOM (WADO-URI) requests, absolute or root-relative, e.g. `/api`. */
    baseUrl?: string;
    /** WADO-RS root (e.g. `/api/imaging-study/dicom-web`). */
    dicomWebRoot?: string;
    /** Extra headers for direct DICOM/PDF fetches (the client's own requests handle auth themselves). */
    getAuthHeaders?(): Record<string, string>;
    /** Send cookies on direct DICOM/PDF fetches. */
    withCredentials?: boolean;
}
type IceCacheOptions = {
    /** Persist claim detail + encounter bundles in sessionStorage (contains PHI). Default false. */
    encounterBundles?: boolean;
    /** Override the session storage backend. */
    sessionStorage?: Storage;
};
/** Overall claim-confidence result handed to `onConfidenceComputed`. */
type ConfidenceSummary = {
    percentage: number;
    passed: number;
    total: number;
    status: 'success' | 'warning' | 'error';
};
type IceLabels = Record<string, string>;
/** One entry of the host's TTE (e-signature) cart, as shown by the library. */
type TteCartItem = {
    /** `ResourceType/id` of the signable resource. */
    targetReference: string;
    resourceType?: string;
    title?: string;
    encounterId?: string;
    ensuringProvenance?: boolean;
    signed?: boolean;
    contentChanged?: boolean;
    [key: string]: unknown;
};
/** Encounter bundle handed to the host so it can build its own signing cart. */
type TteSyncedEncounter = {
    encounterId: string;
    bundle: unknown;
    groupMeta: {
        label: string;
        sortKey: number;
    };
};
/**
 * Optional bridge to the host app's TTE signing cart. The library only lists cart state and
 * lets the user jump to the related resource; signing itself stays in the host.
 */
type TteAdapter = {
    /** Master switch (replaces the FE `isTteSigningEnabled` flag). Default false. */
    enabled?: boolean;
    items?: TteCartItem[];
    isItemSelected?: (targetReference: string) => boolean;
    highlightItem?: (targetReference: string) => void;
    /** Open the host's cart UI. */
    openCart?: () => void;
    /** Bumps per resource when the host reset its provenance, forcing a refetch. */
    provenanceResetRevisions?: Record<string, number>;
    /** Called when the user picks a cart item; default scrolls to the resource anchor. */
    onJumpToResource?: (item: TteCartItem) => void;
    /** Shows per-resource "add to cart" buttons when provided; the host owns the state. */
    onToggleResource?: (resource: any, selected: boolean) => void;
    /** Receives the loaded encounters so the host can build its cart. */
    syncEncounters?: (encounters: TteSyncedEncounter[]) => void;
    renderItemActions?: (item: TteCartItem) => ReactNode;
    /** Extra actions in the signature dialog footer (e.g. the host's "reset provenance" button). */
    renderSignatureActions?: (ctx: TteSignatureActionsContext) => ReactNode;
};
type TteSignatureActionsContext = {
    resourceType: string;
    resourceId: string;
    subject?: string;
    provenance: unknown;
    /** Call after the host action succeeded: refreshes provenance and closes the dialog. */
    onDone: () => void;
};
type IceKitConfig = {
    client: IceClient;
    labels?: Partial<IceLabels>;
    locale?: string;
    currency?: string;
    /**
     * Look of the viewer. `'light'` (default) / `'dark'` scope the claims-console theme to the library
     * subtree; `'inherit'` uses the host's MUI theme.
     */
    theme?: 'light' | 'dark' | 'inherit';
    cache?: IceCacheOptions;
    /** Optional bridge to the host's TTE signing cart. */
    tte?: TteAdapter;
    /** Facility codes (`kode_rs`) where TTE counts as mandatory in the claim-confidence score. */
    tteMandatoryFacilityCodes?: string[];
    /** Called when claim confidence is (re)computed, e.g. so the host can cache it. */
    onConfidenceComputed?: (sep: string, result: ConfidenceSummary) => void;
    /** Called for transient messages the library would otherwise toast. */
    onNotify?: (message: string, severity: 'success' | 'info' | 'warning' | 'error') => void;
    /** Render a link (e.g. with your router). Default renders `<a href>`. */
    renderLink?: (props: {
        href: string;
        children: ReactNode;
        className?: string;
    }) => ReactNode;
};

type UseTteReturn = {
    enabled: boolean;
    adapter: TteAdapter | undefined;
    items: TteCartItem[];
    isItemSelected: (targetReference: string) => boolean;
    highlightItem: (targetReference: string) => void;
    openCart: () => void;
    provenanceResetRevisions: Record<string, number>;
    canToggle: boolean;
};
/** Never throws: without an adapter every field is a safe no-op / empty value. */
declare function useTte(): UseTteReturn;

type TteCartPanelProps = {
    /** Override the adapter's items. */
    items?: TteCartItem[];
    /** Called after the viewer scrolled to (or failed to find) the resource. */
    onItemClick?: (item: TteCartItem) => void;
};
/**
 * Read-only list of the host's TTE cart. Clicking an item jumps to the related resource
 * (`adapter.onJumpToResource`, falling back to scrolling to the resource anchor).
 * Renders nothing when TTE is disabled or the cart is empty.
 */
declare function TteCartPanel({ items: itemsProp, onItemClick }: TteCartPanelProps): react.JSX.Element | null;

declare const iceTokens: readonly ["background", "foreground", "card", "card-foreground", "primary", "primary-foreground", "secondary", "muted", "muted-foreground", "accent", "info", "success", "warning", "destructive", "border", "ring", "radius", "shadow-sm", "shadow-md", "font-sans", "font-mono"];
type IceToken = (typeof iceTokens)[number];
/** `iceVar('primary', '#00a76f')` → `var(--ice-primary, #00a76f)`. Always pass a fallback. */
declare const iceVar: (token: IceToken, fallback: string) => string;

/** Storage namespace for everything the library may persist (opt-in; contains PHI). */
declare const CACHE_PREFIX = "ice-kit:";
declare const cacheKeys: {
    readonly encounters: (fetchKey: string) => string;
};
declare function getSessionStorage(override?: Storage): Storage | undefined;
declare function getLocalStorage(): Storage | undefined;
/** Remove everything the library cached. Call on logout. */
declare function clearIceKitCache(storages?: Storage[]): void;

declare const tteLabels: Record<string, string>;

declare const costLabels: Record<string, string>;

declare const claimLabels: Record<string, string>;

declare const dicomLabels: Record<string, string>;

declare const commonLabels: Record<string, string>;

declare const viewerLabels: Record<string, string>;

declare const historyLabels: Record<string, string>;

declare const emrDocsLabels: Record<string, string>;

declare const emrNotesLabels: Record<string, string>;

declare const emrDialogsLabels: Record<string, string>;

declare const emrRenderersLabels: Record<string, string>;

/**
 * Default (Indonesian) UI labels. Keys are grouped by area (`viewer.*`, `emr.*`, `cost.*`,
 * `claim.*`, `dicom.*`, `history.*`, `tte.*`, `common.*`). Populated incrementally while
 * hardcoded strings are extracted (see docs/modules/12-i18n-labels-tests-fixtures.md).
 */
declare const defaultLabels: Record<string, string>;

/**
 * Generates a border gradient CSS object.
 *
 * @param {BorderGradientProps} props - The properties for the border gradient.
 * @param {string} [props.color] - The gradient color.
 * @param {string} [props.padding='2px'] - The padding inside the border.
 * @returns {CSSObject} The CSS object for the border gradient.
 *
 * @example
 * ...theme.mixins.borderGradient({ color: `to right, ${theme.palette.primary.main}, ${alpha(theme.palette.primary.mainChannel, 0.2)}`, padding: '4px' }),
 */
type BorderGradientProps = {
    color?: string;
    padding?: string;
};
declare function borderGradient(props?: BorderGradientProps): CSSObject;

/**
 * @usage
 * ...theme.mixins.textGradient(`to right, ${theme.palette.text.primary}, ${alpha(theme.palette.text.primary, 0.2)}`
 */
declare function textGradient(color?: string): CSSObject;
type MaxLineProps = {
    line: number;
    persistent?: Partial<React.CSSProperties>;
};
declare function maxLine({ line, persistent }: MaxLineProps): CSSObject;

/**
 * Generates a background gradient CSS object.
 *
 * @param {BgGradientProps} props - The properties for the background gradient.
 * @param {string[]} props.images - The background images or gradients.
 * @param {string[]} [props.sizes] - The sizes of the background images.
 * @param {string[]} [props.positions] - The positions of the background images.
 * @param {string[]} [props.repeats] - The repeat settings for the background images.
 * @returns {CSSObject} The CSS object for the background gradient.
 *
 * @example
 * ...theme.mixins.bgGradient({
 *   images: [
 *     `linear-gradient(0deg, ${alpha(theme.palette.primary.darker, 0.8)}, ${alpha(theme.palette.primary.darker, 0.8)})`,
 *     `url(/assets/background/overlay.png)`,
 *   ],
 *   sizes: ['cover', '80px 80px'],
 *   positions: ['center', 'top right'],
 * });
 */
type BgGradientProps = {
    images: string[];
    sizes?: string[];
    positions?: string[];
    repeats?: string[];
};
declare function bgGradient({ sizes, repeats, images, positions }: BgGradientProps): CSSObject;
/**
 * Generates a background blur CSS object.
 *
 * @param {BgBlurProps} props - The properties for the background blur.
 * @param {string} props.color - The background color.
 * @param {number} [props.blur=6] - The blur intensity.
 * @param {string} [props.imgUrl] - The background image URL.
 * @returns {CSSObject} The CSS object for the background blur.
 *
 * @example
 * ...theme.mixins.bgBlur({
 *   color: alpha(theme.palette.background.paper, 0.8),
 *   imgUrl: '/assets/background/overlay.png',
 *   blur: 6,
 * });
 */
type BgBlurProps = {
    color: string;
    blur?: number;
    imgUrl?: string;
};
declare function bgBlur({ color, blur, imgUrl }: BgBlurProps): CSSObject;

/**
 * Generates styles for menu items.
 *
 * @param {Theme} theme - The theme object.
 * @returns {CSSObject} The CSS object for menu item styles.
 *
 * @example
 * ...theme.mixins.menuItemStyles(theme)
 */
declare function menuItemStyles(theme: Theme): CSSObject;
/**
 * Generates styles for paper components.
 *
 * @param {PaperStyleOptions} props - The properties for the paper styles.
 * @param {Theme} props.theme - The theme object.
 * @param {string} [props.color] - The background color.
 * @param {boolean} [props.dropdown] - Whether the paper is a dropdown.
 * @returns {CSSObject} The CSS object for paper styles.
 *
 * @example
 * ...theme.mixins.paperStyles(theme, { dropdown: true, blur: 20, color: alpha(theme.palette.background.default, 0.9) }),
 */
type PaperStyleOptions = {
    blur?: number;
    color?: string;
    dropdown?: boolean;
};
declare function paperStyles(theme: Theme, options?: PaperStyleOptions): CSSObject;

type MixinsExtend = {
    hideScrollX: CSSObject;
    hideScrollY: CSSObject;
    bgBlur: typeof bgBlur;
    maxLine: typeof maxLine;
    bgGradient: typeof bgGradient;
    paperStyles: typeof paperStyles;
    textGradient: typeof textGradient;
    borderGradient: typeof borderGradient;
    menuItemStyles: typeof menuItemStyles;
};

/**
 * TypeScript (type definition and extension)
 * @to {@link file://./../../extend-theme-types.d.ts}
 */
type ChipExtendVariant = {
    soft: true;
};

/**
 * TypeScript (type definition and extension)
 * @to {@link file://./../../extend-theme-types.d.ts}
 */
type BadgeExtendVariant = {
    always: true;
    busy: true;
    online: true;
    offline: true;
    invisible: true;
};

/**
 * TypeScript (type definition and extension)
 * @to {@link file://./../../extend-theme-types.d.ts}
 */
type SliderExtendColor = {
    inherit: true;
};

/**
 * TypeScript (type definition and extension)
 * @to {@link file://./../../extend-theme-types.d.ts}
 */
type ButtonExtendVariant = {
    soft: true;
};

/**
 * TypeScript (type definition and extension)
 * @to {@link file://./../../extend-theme-types.d.ts}
 */
type FabExtendVariant = {
    outlined: true;
    outlinedExtended: true;
    soft: true;
    softExtended: true;
};

/**
 * TypeScript (type definition and extension)
 * @to {@link file://./../../extend-theme-types.d.ts}
 */
type AvatarGroupExtendVariant = {
    compact: true;
};

/**
 * TypeScript (type definition and extension)
 * @to {@link file://./../../extend-theme-types.d.ts}
 */
type ButtonGroupExtendVariant = {
    soft: true;
};

/**
 * TypeScript (type definition and extension)
 * @to {@link file://./../../extend-theme-types.d.ts}
 */
type PaginationExtendVariant = {
    soft: true;
};
type PaginationExtendColor = {
    info: true;
    success: true;
    warning: true;
    error: true;
};

declare module '@mui/material/styles' {
    interface Shape {
        borderRadius: number;
    }
    interface TypeBackground {
        neutral: string;
    }
    interface PaletteColor {
        lighter: string;
        darker: string;
    }
    interface SimplePaletteColorOptions {
        lighter?: string;
        darker?: string;
    }
    interface TypographyVariants {
        fontWeightSemiBold: React.CSSProperties['fontWeight'];
        fontSecondaryFamily: React.CSSProperties['fontFamily'];
    }
    interface TypographyVariantsOptions {
        fontWeightSemiBold?: React.CSSProperties['fontWeight'];
        fontSecondaryFamily?: React.CSSProperties['fontFamily'];
    }
    interface Mixins extends MixinsExtend {
    }
    interface MixinsOptions extends Partial<MixinsExtend> {
    }
}
declare module '@mui/material/AvatarGroup' {
    interface AvatarGroupPropsVariantOverrides extends AvatarGroupExtendVariant {
    }
}
declare module '@mui/material/Badge' {
    interface BadgePropsVariantOverrides extends BadgeExtendVariant {
    }
}
declare module '@mui/material/Button' {
    interface ButtonPropsVariantOverrides extends ButtonExtendVariant {
    }
}
declare module '@mui/material/ButtonGroup' {
    interface ButtonGroupPropsVariantOverrides extends ButtonGroupExtendVariant {
    }
}
declare module '@mui/material/Fab' {
    interface FabPropsVariantOverrides extends FabExtendVariant {
    }
}
declare module '@mui/material/Chip' {
    interface ChipPropsVariantOverrides extends ChipExtendVariant {
    }
}
declare module '@mui/material/Pagination' {
    interface PaginationPropsVariantOverrides extends PaginationExtendVariant {
    }
    interface PaginationPropsColorOverrides extends PaginationExtendColor {
    }
}
declare module '@mui/material/Slider' {
    interface SliderPropsColorOverrides extends SliderExtendColor {
    }
}

/**
 * MUI theme that reproduces the claims console look (palette, Public Sans/Barlow typography,
 * shadows, component overrides). Load the fonts in the host app (`@fontsource-variable/public-sans`,
 * `@fontsource/barlow`); without them the system font is used.
 */
declare function createIceTheme(mode?: 'light' | 'dark', overrides?: ThemeOptions): _mui_material.Theme;

/**
 * Rewrite an absolute or relative FHIR history `link.next` URL to a console-relative
 * `/fhir/{Type}/{id}/_history?...` path. Returns null if the URL cannot be mapped safely.
 */
declare function rewriteFhirHistoryNextUrl(nextUrl: string): string | null;
type CreateIceClientOptions = {
    request: IceRequest;
    /** Absolute or relative root for direct DICOM-web fetches, e.g. `/api`. Default `''`. */
    baseUrl?: string;
    getAuthHeaders?: () => Record<string, string>;
    withCredentials?: boolean;
};
/** Client for the claims-console backend endpoints. */
declare function createIceClient({ request, baseUrl, getAuthHeaders, withCredentials, }: CreateIceClientOptions): IceClient;

type IceKitContextValue = Required<Pick<IceKitConfig, 'locale' | 'currency'>> & Omit<IceKitConfig, 'labels' | 'locale' | 'currency'> & {
    labels: Record<string, string>;
};
type IceKitProviderProps = IceKitConfig & {
    children: ReactNode;
};
declare function IceKitProvider({ children, labels, locale, currency, theme, ...rest }: IceKitProviderProps): react.JSX.Element;
declare function useIceKit(): IceKitContextValue;
declare function useOptionalIceKit(): IceKitContextValue | null;
declare function useIceClient(): IceClient;
/** Look up a label; falls back to the key's default or the key itself. */
declare function useLabels(): (key: string, fallback?: string) => string;

type CreateFetchRequestOptions = {
    baseUrl?: string;
    headers?: () => Record<string, string>;
    credentials?: RequestCredentials;
};
/** `fetch`-based IceRequest, for projects that do not use axios. */
declare function createFetchRequest({ baseUrl, headers, credentials, }?: CreateFetchRequestOptions): IceRequest;

declare function ClaimViewer({ claimDetail, onOpenRaw, }: {
    claimDetail: ClaimDetail;
    onOpenRaw?: (p: any) => void;
}): react__default.JSX.Element;

type EncounterEverythingBundle = any;
type FetchClaimStrategy = () => Promise<ClaimDetail | null>;
type FetchEncounterBundles = (encounterIds: string[]) => Promise<{
    bundles: EncounterEverythingBundle[];
    failedIds: string[];
}>;
type UseEncounterDataOptions = {
    fetchStrategy: FetchClaimStrategy;
    /** Backend client. Defaults to the one from `IceKitProvider`. */
    client?: IceClient;
    /** Persist results in sessionStorage (PHI!). Defaults to provider `cache.encounterBundles` (false). */
    cache?: boolean;
    autoFetch?: boolean;
    /**
     * Stable id for this claim view (e.g. facility + SEP). When set:
     * - avoids refetch when the parent re-renders and passes a new `fetchStrategy` reference
     * - when caching is enabled, restores from sessionStorage on full page reload until `refetch()` runs
     */
    fetchKey?: string;
    /** Fired when claim detail is applied, including a sessionStorage restore that skips `fetchStrategy`. */
    onClaimLoaded?: (claim: ClaimDetail | null) => void;
    /** When set, loads all encounter bundles in one call and skips cross-encounter expansion. */
    fetchEncounterBundles?: FetchEncounterBundles;
    /** Called when the primary load throws (before the generic error message is set). */
    onLoadError?: (error: unknown) => void;
};

type BreadcrumbLink = {
    name: string;
    label?: string;
    href?: string;
};
type BreadcrumbConfig = {
    heading: string;
    links: BreadcrumbLink[];
    backHref?: string;
    onBack?: () => void;
};
type IntegratedViewerProps = {
    /** Claim loader. Optional when `encounterIds` is given (claim-less mode). */
    fetchStrategy?: FetchClaimStrategy;
    /** Claim-less mode: render these encounters from their bundles only. Implies `hideClaimSection`. */
    encounterIds?: string[];
    breadcrumbConfig: BreadcrumbConfig;
    /** Stable id (e.g. SEP + facility) so encounters are not refetched on parent re-renders; enables session cache across reload. */
    fetchKey?: string;
    /** Fired when claim detail is applied, including a session cache restore that skips `fetchStrategy`. */
    onClaimLoaded?: (claim: ClaimDetail | null) => void;
    hideClaimSection?: boolean;
    filterConfig?: {
        filterClinicalImpression?: boolean;
    };
    fetchEncounterBundles?: UseEncounterDataOptions['fetchEncounterBundles'];
    onLoadError?: UseEncounterDataOptions['onLoadError'];
};
declare function IntegratedViewer({ fetchStrategy: fetchStrategyProp, encounterIds, breadcrumbConfig, fetchKey, onClaimLoaded, hideClaimSection: hideClaimSectionProp, filterConfig, fetchEncounterBundles, onLoadError, }: IntegratedViewerProps): react.JSX.Element;

type ResourceRendererProps = {
    resource: any;
    everything: any[];
    showCaptions?: boolean;
    isOdd?: boolean;
    asResult?: boolean;
    options?: {
        onOpenDicom?: (is: any) => void;
        studyObservationsCache?: Record<string, any[]>;
        studyReportsCache?: Record<string, any[]>;
        extractStudyUid?: (identifiers: any[]) => string | null;
    };
};
/** Register (or override) a renderer for a FHIR resourceType. Returns an unregister function. */
declare function registerResourceRenderer(resourceType: string, component: React.ComponentType<ResourceRendererProps>): () => void;

export { type BreadcrumbLink$1 as BreadcrumbLink, Breadcrumbs, type BreadcrumbsProps, CACHE_PREFIX, Chart, type ChartProps, type ClaimDetail, ClaimViewer, type CommonResponse, type ConfidenceSummary, CopyableChip, type CopyableChipProps, type CreateFetchRequestOptions, type CreateIceClientOptions, DateTime, type DateTimeProps, type FhirBundle, type FhirHistoryBundle, type FhirResource, type IceCacheOptions, type IceClient, IceClientError, type IceKitConfig, IceKitProvider, type IceKitProviderProps, type IceLabels, type IcePopoverProps, type IceRequest, type IceRequestConfig, type IceToken, Icon, type IconName, type IconProps, type ImagingStudyRenderedParams, IntegratedViewer, Popover, type ResourceProvenanceResult, type ResourceRendererProps, ScrollArea, type ScrollAreaProps, type SoftColor, Tag, type TagColor, type TagProps, type TagVariant, type TteAdapter, type TteCartItem, TteCartPanel, type TteCartPanelProps, type TteSignatureActionsContext, type TteSyncedEncounter, type UsePopoverReturn, type UseTteReturn, cacheKeys, claimLabels, clearIceKitCache, commonLabels, costLabels, createFetchRequest, createIceClient, createIceTheme, defaultLabels, dicomLabels, emrDialogsLabels, emrDocsLabels, emrNotesLabels, emrRenderersLabels, getLocalStorage, getSessionStorage, historyLabels, iceShadow, iceTokens, iceVar, neutralBg, registerResourceRenderer, rewriteFhirHistoryNextUrl, softSx, tone, tteLabels, useIceClient, useIceKit, useLabels, useOptionalIceKit, usePopover, useTte, viewerLabels };
