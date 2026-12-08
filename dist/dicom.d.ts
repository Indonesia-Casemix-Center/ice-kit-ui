import * as react from 'react';

type DicomViewerProps = {
    open: boolean;
    study: any | null;
    seriesIndex: number;
    instanceIndex: number;
    seriesThumbnails: Record<number, string>;
    onClose: () => void;
    onSeriesChange: (index: number) => void;
    onInstanceChange: (index: number) => void;
};
declare function DicomViewer({ open, study, seriesIndex, instanceIndex, seriesThumbnails, onClose, onSeriesChange, onInstanceChange, }: DicomViewerProps): react.JSX.Element;

type CornerstoneAuth = {
    withCredentials: boolean;
    getHeaders?: () => Record<string, string>;
};
/** Auth for Cornerstone's XHR image loading. Call before `initCornerstone()`. */
declare function configureCornerstoneAuth(next: Partial<CornerstoneAuth>): void;
declare function initCornerstone(): Promise<void>;

export { DicomViewer, configureCornerstoneAuth, initCornerstone };
