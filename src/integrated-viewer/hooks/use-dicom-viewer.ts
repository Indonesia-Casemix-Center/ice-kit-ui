import { useState, useCallback } from 'react';

import { useIceClient } from '~/provider/ice-kit-provider';

import { extractStudyUidFromIdentifier } from '../utils/dicom-helpers';

type UseDicomViewerOptions = {
  fetchThumbnailUrl?: (studyUid: string, seriesUid: string, instanceUid: string) => Promise<string>;
};

export function useDicomViewer(options: UseDicomViewerOptions = {}) {
  const { fetchThumbnailUrl: customFetchThumbnailUrl } = options;
  const client = useIceClient();

  // DICOM viewer state
  const [dicomModalOpen, setDicomModalOpen] = useState(false);
  const [dicomStudy, setDicomStudy] = useState<any | null>(null);
  const [dicomSeriesIndex, setDicomSeriesIndex] = useState(0);
  const [dicomInstanceIndex, setDicomInstanceIndex] = useState(0);
  const [dicomSeriesThumbnails, setDicomSeriesThumbnails] = useState<Record<number, string>>({});

  // Default fetch functions using API for thumbnails
  const defaultFetchThumbnailUrl = useCallback(
    async (studyUid: string, seriesUid: string, instanceUid: string) => {
      try {
        const blob = await client.getImagingStudyRendered({ studyUid, seriesUid, instanceUid });
        return URL.createObjectURL(blob);
      } catch (err) {
        console.error('Error fetching thumbnail image', err);
        throw err;
      }
    },
    [client]
  );

  const fetchThumbnailUrl = customFetchThumbnailUrl || defaultFetchThumbnailUrl;

  const prefetchSeriesThumbnails = useCallback(
    async (study: any) => {
      if (!study) return;
      const studyUid = study?.uid || extractStudyUidFromIdentifier(study?.identifier || []);
      if (!studyUid || !Array.isArray(study.series)) return;

      const results = await Promise.all(
        study.series.map(async (series: any, idx: number) => {
          const seriesUid = series?.uid;
          const firstInstance = series?.instance?.[0];
          const firstInstanceUid = firstInstance?.uid;
          if (!seriesUid || !firstInstanceUid) return null;

          const seriesModality = (series?.modality?.code || series?.modality || '').toUpperCase();
          const studyModality = (
            study?.modality?.[0]?.code ||
            study?.modality?.[0] ||
            study?.modality ||
            ''
          ).toUpperCase();
          const sopClass = firstInstance?.sopClass?.code || firstInstance?.sopClass;
          const isDoc =
            seriesModality === 'DOC' ||
            studyModality === 'DOC' ||
            sopClass === '1.2.840.10008.5.1.4.1.1.104.1';

          if (isDoc) return null;

          try {
            const url = await fetchThumbnailUrl(studyUid, seriesUid, firstInstanceUid);
            return { idx, url };
          } catch (err) {
            console.error('Failed to load thumbnail for series', seriesUid, err);
            return null;
          }
        })
      );

      setDicomSeriesThumbnails((prev) => {
        const next = { ...prev };
        results.forEach((item) => {
          if (item) {
            next[item.idx] = item.url;
          }
        });
        return next;
      });
    },
    [fetchThumbnailUrl]
  );

  const openDicomModal = useCallback(
    (imagingStudyRes: any) => {
      const res = imagingStudyRes || null;
      setDicomSeriesThumbnails({});
      setDicomStudy(res);
      setDicomSeriesIndex(0);
      setDicomInstanceIndex(0);
      setDicomModalOpen(true);

      if (res) {
        void prefetchSeriesThumbnails(res);
      }
    },
    [prefetchSeriesThumbnails]
  );

  const closeDicomModal = useCallback(() => {
    setDicomModalOpen(false);
    setDicomStudy(null);
    setDicomSeriesThumbnails((prev) => {
      // Clean up object URLs
      Object.values(prev).forEach((url) => {
        try {
          URL.revokeObjectURL(url);
        } catch {
          /* ignore */
        }
      });
      return {};
    });
  }, []);

  const handleSeriesChange = useCallback((index: number) => {
    setDicomSeriesIndex(index);
    setDicomInstanceIndex(0);
  }, []);

  const handleInstanceChange = useCallback((index: number) => {
    setDicomInstanceIndex(index);
  }, []);

  return {
    // State
    dicomModalOpen,
    dicomStudy,
    dicomSeriesIndex,
    dicomInstanceIndex,
    dicomSeriesThumbnails,
    // Actions
    openDicomModal,
    closeDicomModal,
    handleSeriesChange,
    handleInstanceChange,
  };
}
