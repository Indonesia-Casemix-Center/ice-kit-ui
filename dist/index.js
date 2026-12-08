import {
  IceKitProvider,
  Icon,
  claimLabels,
  commonLabels,
  costLabels,
  createIceTheme,
  defaultLabels,
  dicomLabels,
  emrDialogsLabels,
  emrDocsLabels,
  emrNotesLabels,
  emrRenderersLabels,
  extractStudyUidFromIdentifier,
  fNumber,
  findAcsnIdentifierInServiceRequest,
  getActiveLocale,
  historyLabels,
  iceShadow,
  neutralBg,
  softSx,
  tone,
  tteLabels,
  useIceClient,
  useIceKit,
  useLabels,
  useOptionalIceKit,
  viewerLabels
} from "./chunk-AEDJRXAY.js";

// src/ui/tag.tsx
import { alpha, styled } from "@mui/material/styles";
import { jsx, jsxs } from "react/jsx-runtime";
var TagRoot = styled("span", {
  shouldForwardProp: (prop) => !["color", "variant", "disabled", "sx"].includes(prop)
})(({
  color,
  variant,
  disabled,
  theme
}) => {
  const { palette } = theme;
  const isDark = palette.mode === "dark";
  const tone2 = color === "default" ? null : palette[color];
  const fg = palette.text.primary;
  let colors;
  if (!tone2) {
    colors = {
      filled: { color: isDark ? palette.grey[800] : palette.common.white, backgroundColor: fg },
      outlined: { color: fg, backgroundColor: "transparent", border: `1px solid ${fg}` },
      soft: { color: palette.text.secondary, backgroundColor: alpha(palette.grey[500], 0.16) },
      inverted: { color: palette.grey[800], backgroundColor: palette.grey[300] }
    }[variant];
  } else {
    colors = {
      filled: { color: tone2.contrastText, backgroundColor: tone2.main },
      outlined: {
        color: tone2.main,
        backgroundColor: "transparent",
        border: `1px solid ${tone2.main}`
      },
      soft: {
        color: isDark ? tone2.light : tone2.dark,
        backgroundColor: alpha(tone2.main, 0.16)
      },
      inverted: { color: tone2.dark, backgroundColor: tone2.light }
    }[variant];
  }
  return {
    height: 24,
    minWidth: 24,
    lineHeight: 0,
    flexShrink: 0,
    cursor: "default",
    alignItems: "center",
    whiteSpace: "nowrap",
    display: "inline-flex",
    gap: theme.spacing(0.75),
    justifyContent: "center",
    padding: theme.spacing(0, 0.75),
    fontSize: theme.typography.pxToRem(12),
    fontWeight: theme.typography.fontWeightBold,
    borderRadius: Number(theme.shape.borderRadius) * 0.75,
    ...colors,
    ...disabled && { opacity: 0.48, pointerEvents: "none" }
  };
});
var TagIcon = styled("span")({
  width: 16,
  height: 16,
  flexShrink: 0,
  "& svg, img": { width: "100%", height: "100%", objectFit: "cover" }
});
function Tag({
  sx,
  endIcon,
  children,
  startIcon,
  disabled,
  variant = "soft",
  color = "default",
  ...other
}) {
  return /* @__PURE__ */ jsxs(TagRoot, { color, variant, disabled, sx, ...other, children: [
    startIcon && /* @__PURE__ */ jsx(TagIcon, { children: startIcon }),
    typeof children === "string" ? children.charAt(0).toUpperCase() + children.slice(1) : children,
    endIcon && /* @__PURE__ */ jsx(TagIcon, { children: endIcon })
  ] });
}

// src/ui/chart.tsx
import { lazy, Suspense, useState, useEffect } from "react";
import Box from "@mui/material/Box";
import { jsx as jsx2 } from "react/jsx-runtime";
var LazyChart = lazy(
  () => import("react-apexcharts").then((m) => ({ default: m.default }))
);
function Chart({ type, series, options, sx, ...other }) {
  const [isClient, setIsClient] = useState(false);
  useEffect(() => setIsClient(true), []);
  return /* @__PURE__ */ jsx2(
    Box,
    {
      dir: "ltr",
      sx: [
        { width: "100%", flexShrink: 0, position: "relative" },
        ...Array.isArray(sx) ? sx : [sx]
      ],
      ...other,
      children: isClient && /* @__PURE__ */ jsx2(Suspense, { fallback: null, children: /* @__PURE__ */ jsx2(LazyChart, { type, series, options, width: "100%", height: "100%" }) })
    }
  );
}

// src/ui/popover.tsx
import { useState as useState2, useCallback } from "react";
import MuiPopover from "@mui/material/Popover";
import { jsx as jsx3 } from "react/jsx-runtime";
function usePopover() {
  const [anchorEl, setAnchorEl] = useState2(null);
  const onOpen = useCallback((event) => {
    setAnchorEl(event.currentTarget);
  }, []);
  const onClose = useCallback(() => setAnchorEl(null), []);
  return { open: Boolean(anchorEl), anchorEl, onOpen, onClose, setAnchorEl };
}
function Popover({ children, slotProps, ...other }) {
  const { paper, ...rest } = slotProps ?? {};
  delete rest.arrow;
  return /* @__PURE__ */ jsx3(
    MuiPopover,
    {
      anchorOrigin: { vertical: "bottom", horizontal: "right" },
      transformOrigin: { vertical: "top", horizontal: "right" },
      slotProps: {
        ...rest,
        paper: {
          ...paper ?? {},
          sx: [
            { width: "auto", overflow: "inherit" },
            ...Array.isArray(paper?.sx) ? paper.sx : [paper?.sx]
          ]
        }
      },
      ...other,
      children
    }
  );
}

// src/shared/format-time.ts
import dayjs from "dayjs";
var formatPatterns = {
  dateTime: "DD MMM YYYY h:mm a",
  // 17 Apr 2022 12:00 am
  date: "DD MMM YYYY",
  // 17 Apr 2022
  time: "h:mm a",
  // 12:00 am
  split: {
    dateTime: "DD/MM/YYYY h:mm a",
    // 17/04/2022 12:00 am
    date: "DD/MM/YYYY"
    // 17/04/2022
  },
  paramCase: {
    dateTime: "DD-MM-YYYY h:mm a",
    // 17-04-2022 12:00 am
    date: "DD-MM-YYYY"
    // 17-04-2022
  }
};
var isValidDate = (date) => date !== null && date !== void 0 && dayjs(date).isValid();
function fDateTime(date, template) {
  if (!isValidDate(date)) {
    return "Invalid date";
  }
  return dayjs(date).format(template ?? formatPatterns.dateTime);
}
function fDate(date, template) {
  if (!isValidDate(date)) {
    return "Invalid date";
  }
  return dayjs(date).format(template ?? formatPatterns.date);
}
function calculateDuration(start, end) {
  if (!start || !end) return null;
  try {
    const startDate = new Date(start);
    const endDate = new Date(end);
    const diffTime = endDate.getTime() - startDate.getTime();
    const diffMinutes = Math.floor(diffTime / (1e3 * 60));
    if (diffMinutes < 0) return null;
    if (diffMinutes >= 60 * 24) {
      const days = Math.floor(diffMinutes / (60 * 24));
      const remainingHours = Math.floor(diffMinutes % (60 * 24) / 60);
      return `${days} hari${remainingHours ? ` ${remainingHours} jam` : ""}`;
    }
    if (diffMinutes >= 60) {
      const hours = Math.floor(diffMinutes / 60);
      const remainingMinutes = diffMinutes % 60;
      return `${hours} jam${remainingMinutes ? ` ${remainingMinutes} menit` : ""}`;
    }
    return `${diffMinutes} menit`;
  } catch {
    return null;
  }
}

// src/ui/date-time.tsx
import { jsx as jsx4 } from "react/jsx-runtime";
function DateTime({
  date,
  format = "DD MMM YYYY HH:mm",
  variant = "outlined",
  color = "default",
  sx,
  ...other
}) {
  const formatted = fDateTime(date, format);
  if (formatted === "Invalid date") return null;
  return /* @__PURE__ */ jsx4(
    Tag,
    {
      color,
      variant,
      sx: [
        { width: "fit-content", maxWidth: "unset", minWidth: 0, fontWeight: 400 },
        ...Array.isArray(sx) ? sx : [sx]
      ],
      ...other,
      children: formatted
    }
  );
}

// src/ui/scroll-area.tsx
import Box2 from "@mui/material/Box";
import { jsx as jsx5 } from "react/jsx-runtime";
function ScrollArea({ children, sx, ...other }) {
  return /* @__PURE__ */ jsx5(
    Box2,
    {
      sx: [
        {
          overflow: "auto",
          maxHeight: "100%",
          scrollbarWidth: "thin",
          scrollbarColor: "var(--ice-muted-foreground, rgba(145,158,171,0.48)) transparent"
        },
        ...Array.isArray(sx) ? sx : [sx]
      ],
      ...other,
      children
    }
  );
}

// src/ui/breadcrumbs.tsx
import Box3 from "@mui/material/Box";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import MuiBreadcrumbs from "@mui/material/Breadcrumbs";
import { Fragment, jsx as jsx6, jsxs as jsxs2 } from "react/jsx-runtime";
function Breadcrumbs({ heading, links = [], action, sx, renderLink }) {
  const providerRender = useOptionalIceKit()?.renderLink;
  const render = renderLink ?? providerRender;
  const lastIndex = links.length - 1;
  return /* @__PURE__ */ jsx6(Box3, { sx: [{ mb: 3 }, ...Array.isArray(sx) ? sx : [sx]], children: /* @__PURE__ */ jsxs2(Box3, { sx: { display: "flex", alignItems: "flex-end" }, children: [
    /* @__PURE__ */ jsxs2(Box3, { sx: { flexGrow: 1 }, children: [
      heading && /* @__PURE__ */ jsx6(Typography, { variant: "h4", sx: { mb: 2 }, children: heading }),
      links.length > 0 && /* @__PURE__ */ jsx6(MuiBreadcrumbs, { children: links.map((link, index) => {
        const content = /* @__PURE__ */ jsxs2(Fragment, { children: [
          link.icon,
          link.name
        ] });
        if (!link.href || index === lastIndex) {
          return /* @__PURE__ */ jsx6(Typography, { variant: "body2", color: "text.disabled", children: content }, link.name ?? index);
        }
        return render ? /* @__PURE__ */ jsx6("span", { children: render({ href: link.href, children: content }) }, link.name ?? index) : /* @__PURE__ */ jsx6(
          Link,
          {
            href: link.href,
            variant: "body2",
            color: "text.primary",
            underline: "hover",
            children: content
          },
          link.name ?? index
        );
      }) })
    ] }),
    action && /* @__PURE__ */ jsx6(Box3, { sx: { flexShrink: 0 }, children: action })
  ] }) });
}

// src/ui/copyable-chip.tsx
import { useState as useState3 } from "react";
import Chip from "@mui/material/Chip";
import Tooltip from "@mui/material/Tooltip";
import { jsx as jsx7 } from "react/jsx-runtime";
function formatDisplayValue(value, type) {
  if (type === "id" && value.length > 10) {
    return `${value.slice(0, 2)}...${value.slice(-4)}`;
  }
  return value;
}
function CopyableChip({
  value,
  type = "default",
  onCopy,
  system,
  tooltipText,
  tooltipPlacement = "bottom",
  copiedTooltipText,
  variant = "soft",
  color = "default",
  size = "small",
  sx,
  ...other
}) {
  const [copied, setCopied] = useState3(false);
  const labels = useOptionalIceKit()?.labels ?? defaultLabels;
  const displayValue = formatDisplayValue(value, type);
  const isTruncated = type === "id" && value.length > 10;
  const getTooltipTitle = () => {
    if (copied) {
      return copiedTooltipText ?? labels["common.copied"];
    }
    if (tooltipText) {
      return tooltipText;
    }
    if (system) {
      return system;
    }
    if (isTruncated) {
      return value;
    }
    return labels["common.clickToCopy"];
  };
  const tooltipTitle = getTooltipTitle();
  const handleCopy = async (e) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2e3);
      onCopy?.(value);
    } catch (error) {
      console.error("Failed to copy to clipboard:", error);
      const textArea = document.createElement("textarea");
      textArea.value = value;
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand("copy");
        setCopied(true);
        setTimeout(() => setCopied(false), 2e3);
        onCopy?.(value);
      } catch (err) {
        console.error("Fallback copy failed:", err);
      }
      document.body.removeChild(textArea);
    }
  };
  return /* @__PURE__ */ jsx7(Tooltip, { title: tooltipTitle, placement: tooltipPlacement, children: /* @__PURE__ */ jsx7("span", { children: /* @__PURE__ */ jsx7(
    Chip,
    {
      label: displayValue,
      onClick: handleCopy,
      variant: variant === "soft" ? "filled" : variant,
      color,
      size,
      sx: [
        variant === "soft" ? softSx(color) : {},
        {
          cursor: "pointer",
          userSelect: "none",
          opacity: 0.75,
          "&:hover": {
            opacity: 0.9
          },
          width: "fit-content",
          maxWidth: "unset",
          minWidth: 0
        },
        ...Array.isArray(sx) ? sx : [sx]
      ],
      ...other
    }
  ) }) });
}

// src/tte/use-tte.ts
var EMPTY_ITEMS = [];
var EMPTY_REVISIONS = {};
var noop = () => {
};
function useTte() {
  const adapter = useOptionalIceKit()?.tte;
  return {
    adapter,
    enabled: adapter?.enabled ?? false,
    items: adapter?.items ?? EMPTY_ITEMS,
    isItemSelected: adapter?.isItemSelected ?? (() => false),
    highlightItem: adapter?.highlightItem ?? noop,
    openCart: adapter?.openCart ?? noop,
    provenanceResetRevisions: adapter?.provenanceResetRevisions ?? EMPTY_REVISIONS,
    canToggle: Boolean(adapter?.onToggleResource)
  };
}

// src/tte/tte-cart-panel.tsx
import Box4 from "@mui/material/Box";
import List from "@mui/material/List";
import Typography2 from "@mui/material/Typography";
import ListItemText from "@mui/material/ListItemText";
import ListItemButton from "@mui/material/ListItemButton";

// src/integrated-viewer/utils/tte-resource-anchor.ts
var TTE_TARGET_REFERENCE_ATTR = "data-tte-target-reference";
function getTteTargetSelector(targetReference) {
  return `[${TTE_TARGET_REFERENCE_ATTR}="${CSS.escape(targetReference)}"]`;
}
function scrollToTteResource(targetReference, headerOffset = 110) {
  const el = document.querySelector(getTteTargetSelector(targetReference));
  if (!el) {
    return false;
  }
  const scrollTarget = el.closest('[id^="enc-composition-"]') ?? el.closest(".MuiCard-root") ?? el;
  const offsetPosition = scrollTarget.getBoundingClientRect().top + window.scrollY - headerOffset;
  window.scrollTo({
    top: offsetPosition,
    behavior: "smooth"
  });
  return true;
}

// src/tte/tte-cart-panel.tsx
import { jsx as jsx8, jsxs as jsxs3 } from "react/jsx-runtime";
function statusOf(item) {
  if (item.signed) return { label: "Sudah TTE", color: "success" };
  if (item.ensuringProvenance) return { label: "Menyiapkan", color: "warning" };
  return { label: "Belum TTE", color: "default" };
}
function TteCartPanel({ items: itemsProp, onItemClick }) {
  const { enabled, adapter, items: adapterItems } = useTte();
  const t = useLabels();
  const items = itemsProp ?? adapterItems;
  if (!enabled || items.length === 0) {
    return null;
  }
  const handleClick = (item) => {
    if (adapter?.onJumpToResource) {
      adapter.onJumpToResource(item);
    } else {
      scrollToTteResource(item.targetReference);
    }
    onItemClick?.(item);
  };
  return /* @__PURE__ */ jsxs3(Box4, { id: "tte-cart-panel", children: [
    /* @__PURE__ */ jsx8(Typography2, { variant: "subtitle2", sx: { px: 2, pt: 1 }, children: t("tte.cart.title", "Daftar TTE") }),
    /* @__PURE__ */ jsx8(List, { dense: true, disablePadding: true, children: items.map((item) => {
      const status = statusOf(item);
      return /* @__PURE__ */ jsxs3(ListItemButton, { onClick: () => handleClick(item), children: [
        /* @__PURE__ */ jsx8(
          ListItemText,
          {
            primary: item.title ?? item.targetReference,
            secondary: item.title ? item.targetReference : void 0
          }
        ),
        /* @__PURE__ */ jsx8(Tag, { color: status.color, children: status.label }),
        adapter?.renderItemActions?.(item)
      ] }, item.targetReference);
    }) })
  ] });
}

// src/tokens/tokens.ts
var iceTokens = [
  "background",
  "foreground",
  "card",
  "card-foreground",
  "primary",
  "primary-foreground",
  "secondary",
  "muted",
  "muted-foreground",
  "accent",
  "info",
  "success",
  "warning",
  "destructive",
  "border",
  "ring",
  "radius",
  "shadow-sm",
  "shadow-md",
  "font-sans",
  "font-mono"
];
var iceVar = (token, fallback) => `var(--ice-${token}, ${fallback})`;

// src/provider/types.ts
var IceClientError = class extends Error {
  constructor(message, opts = {}) {
    super(message);
    this.name = "IceClientError";
    this.status = opts.status;
    this.code = opts.code;
    this.aborted = Boolean(opts.aborted);
  }
};

// src/provider/cache.ts
var CACHE_PREFIX = "ice-kit:";
var cacheKeys = {
  encounters: (fetchKey) => `${CACHE_PREFIX}encounters:${fetchKey}`
};
function safe(getStorage) {
  try {
    return getStorage();
  } catch {
    return void 0;
  }
}
function getSessionStorage(override) {
  return override ?? safe(() => typeof window !== "undefined" ? window.sessionStorage : void 0);
}
function getLocalStorage() {
  return safe(() => typeof window !== "undefined" ? window.localStorage : void 0);
}
function clearIceKitCache(storages = []) {
  const targets = [getSessionStorage(), getLocalStorage(), ...storages].filter(
    Boolean
  );
  targets.forEach((storage) => {
    Object.keys(storage).filter((k) => k.startsWith(CACHE_PREFIX)).forEach((k) => storage.removeItem(k));
  });
}

// src/client/endpoints.ts
var enc = encodeURIComponent;
var endpoints = {
  encounterEverything: (id) => `/fhir/Encounter/${id}/$everything`,
  claimDetail: (sep) => `/claims/${sep}/detail`,
  patient: (id) => `/fhir/patient/${id}`,
  encounters: "/fhir/encounter",
  coverageEligibilityResponse: "/fhir/CoverageEligibilityResponse",
  history: (type, id) => `/fhir/${enc(type)}/${enc(id)}/_history`,
  version: (type, id, vid) => `/fhir/${enc(type)}/${enc(id)}/_history/${enc(vid)}`,
  provenance: (type, id) => `/fhir/${enc(type)}/${enc(id)}/provenance`,
  provenanceSearch: "/fhir/Provenance",
  imagingStudy: "/imaging-study",
  imagingStudyRendered: "/imaging-study/rendered",
  imagingStudyDicom: "/imaging-study/dicom",
  dicomWeb: "/imaging-study/dicom-web"
};

// src/client/create-ice-client.ts
function rewriteFhirHistoryNextUrl(nextUrl) {
  try {
    const base = typeof window !== "undefined" && window.location?.origin ? window.location.origin : "https://localhost";
    const parsed = new URL(nextUrl, base);
    const match = parsed.pathname.match(/(?:\/fhir-r4\/v1|\/fhir)\/([^/]+)\/([^/]+)\/_history\/?$/);
    if (!match) {
      return null;
    }
    const [, resourceType, resourceId] = match;
    return `${endpoints.history(decodeURIComponent(resourceType), decodeURIComponent(resourceId))}${parsed.search}`;
  } catch {
    return null;
  }
}
function createIceClient({
  request,
  baseUrl = "",
  getAuthHeaders,
  withCredentials = true
}) {
  const get = (url, extra = {}) => request({ method: "GET", url, ...extra }).then((res) => res.data);
  return {
    getEncounterEverything: (id, signal) => get(endpoints.encounterEverything(id), { signal }),
    getClaimDetailBySep: (sep, signal) => get(endpoints.claimDetail(sep), { signal }),
    getPatientById: (id) => get(endpoints.patient(id)),
    searchEncountersBySubject: (patientId) => {
      const subject = patientId.startsWith("Patient/") ? patientId : `Patient/${patientId}`;
      return get(endpoints.encounters, { params: { subject } });
    },
    searchCoverageEligibilityResponseBySep: (sep) => get(endpoints.coverageEligibilityResponse, { params: { identifier: sep } }),
    getFhirResourceHistory: (type, id, signal, searchParams) => {
      const params = searchParams instanceof URLSearchParams ? Object.fromEntries(searchParams.entries()) : searchParams;
      return get(endpoints.history(type, id), { signal, params });
    },
    fetchFhirHistoryPage: (nextUrl, signal) => {
      const rewritten = rewriteFhirHistoryNextUrl(nextUrl);
      if (!rewritten) {
        return Promise.reject(new Error(`Unable to rewrite FHIR history next URL: ${nextUrl}`));
      }
      return get(rewritten, { signal });
    },
    getFhirResourceVersion: (type, id, vid, signal) => get(endpoints.version(type, id, vid), { signal }),
    searchProvenanceByVersionTarget: (type, id, vid, signal) => get(endpoints.provenanceSearch, {
      signal,
      params: { target: `${type}/${id}/_history/${vid}` }
    }),
    getResourceProvenance: (type, id, signal, subject) => get(endpoints.provenance(type, id), {
      signal,
      params: subject ? { subject } : void 0
    }),
    ensureResourceProvenance: (type, id, signal, subject, parentProvenanceId) => {
      const params = {};
      if (subject) params.subject = subject;
      if (parentProvenanceId) params.parentProvenanceId = parentProvenanceId;
      return request({
        method: "POST",
        url: endpoints.provenance(type, id),
        data: {},
        signal,
        params: Object.keys(params).length ? params : void 0
      }).then((res) => res.data);
    },
    getImagingStudiesByIdentifier: (params) => get(endpoints.imagingStudy, { params }).then(
      (payload) => Array.isArray(payload?.entry) ? payload.entry.map((e) => e.resource || e) : []
    ),
    getImagingStudyRendered: (params) => get(endpoints.imagingStudyRendered, { params, responseType: "blob" }),
    getImagingStudyDicom: (params, signal) => get(endpoints.imagingStudyDicom, { params, responseType: "blob", signal }),
    baseUrl,
    dicomWebRoot: `${baseUrl}${endpoints.dicomWeb}`,
    getAuthHeaders,
    withCredentials
  };
}

// src/client/create-fetch-request.ts
function createFetchRequest({
  baseUrl = "",
  headers,
  credentials = "include"
} = {}) {
  return async (config) => {
    const url = new URL(`${baseUrl}${config.url}`, "http://placeholder.local");
    Object.entries(config.params ?? {}).forEach(([k, v]) => {
      if (v !== void 0 && v !== null) url.searchParams.set(k, String(v));
    });
    const target = `${baseUrl}${config.url.split("?")[0]}${url.search}`;
    let res;
    try {
      res = await fetch(target, {
        method: config.method ?? "GET",
        credentials,
        signal: config.signal,
        headers: {
          ...config.data !== void 0 ? { "Content-Type": "application/json" } : {},
          ...headers?.() ?? {}
        },
        body: config.data !== void 0 ? JSON.stringify(config.data) : void 0
      });
    } catch (err) {
      const aborted = err?.name === "AbortError";
      throw new IceClientError(err?.message ?? "Network error", { aborted });
    }
    if (!res.ok) {
      let message = res.statusText;
      try {
        const body = await res.json();
        message = body?.message ?? message;
      } catch {
      }
      throw new IceClientError(message, { status: res.status });
    }
    if (config.responseType === "blob") return { data: await res.blob() };
    const text = await res.text();
    if (!text) return { data: void 0 };
    try {
      return { data: JSON.parse(text) };
    } catch {
      throw new IceClientError("Invalid JSON in response", { status: res.status });
    }
  };
}

// src/claim-viewer/claim-viewer.tsx
import Box5 from "@mui/material/Box";
import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Paper from "@mui/material/Paper";
import Avatar from "@mui/material/Avatar";
import Divider from "@mui/material/Divider";
import Typography3 from "@mui/material/Typography";
import CardContent from "@mui/material/CardContent";

// src/integrated-viewer/emr-detail/components/renderers/resource-actions-menu.tsx
import MenuItem from "@mui/material/MenuItem";
import MenuList from "@mui/material/MenuList";
import IconButton from "@mui/material/IconButton";

// src/integrated-viewer/contexts/view-json-context.tsx
import { useContext, createContext } from "react";
import { jsx as jsx9 } from "react/jsx-runtime";
var ViewJsonContext = createContext(void 0);
function ViewJsonProvider({ value, children }) {
  return /* @__PURE__ */ jsx9(ViewJsonContext.Provider, { value, children });
}
function useViewJsonContext() {
  return useContext(ViewJsonContext);
}

// src/integrated-viewer/contexts/fhir-simulation-mode-context.tsx
import { useContext as useContext2, createContext as createContext2 } from "react";
import { jsx as jsx10 } from "react/jsx-runtime";
var FhirSimulationModeContext = createContext2(false);
function useOptionalFhirSimulationMode() {
  return useContext2(FhirSimulationModeContext);
}

// src/integrated-viewer/contexts/integrated-viewer-context.tsx
import { useContext as useContext3, createContext as createContext3 } from "react";

// src/integrated-viewer/hooks/use-dicom-viewer.ts
import { useState as useState4, useCallback as useCallback2 } from "react";
function useDicomViewer(options = {}) {
  const { fetchThumbnailUrl: customFetchThumbnailUrl } = options;
  const client = useIceClient();
  const [dicomModalOpen, setDicomModalOpen] = useState4(false);
  const [dicomStudy, setDicomStudy] = useState4(null);
  const [dicomSeriesIndex, setDicomSeriesIndex] = useState4(0);
  const [dicomInstanceIndex, setDicomInstanceIndex] = useState4(0);
  const [dicomSeriesThumbnails, setDicomSeriesThumbnails] = useState4({});
  const defaultFetchThumbnailUrl = useCallback2(
    async (studyUid, seriesUid, instanceUid) => {
      try {
        const blob = await client.getImagingStudyRendered({ studyUid, seriesUid, instanceUid });
        return URL.createObjectURL(blob);
      } catch (err) {
        console.error("Error fetching thumbnail image", err);
        throw err;
      }
    },
    [client]
  );
  const fetchThumbnailUrl = customFetchThumbnailUrl || defaultFetchThumbnailUrl;
  const prefetchSeriesThumbnails = useCallback2(
    async (study) => {
      if (!study) return;
      const studyUid = study?.uid || extractStudyUidFromIdentifier(study?.identifier || []);
      if (!studyUid || !Array.isArray(study.series)) return;
      const results = await Promise.all(
        study.series.map(async (series, idx) => {
          const seriesUid = series?.uid;
          const firstInstance = series?.instance?.[0];
          const firstInstanceUid = firstInstance?.uid;
          if (!seriesUid || !firstInstanceUid) return null;
          const seriesModality = (series?.modality?.code || series?.modality || "").toUpperCase();
          const studyModality = (study?.modality?.[0]?.code || study?.modality?.[0] || study?.modality || "").toUpperCase();
          const sopClass = firstInstance?.sopClass?.code || firstInstance?.sopClass;
          const isDoc = seriesModality === "DOC" || studyModality === "DOC" || sopClass === "1.2.840.10008.5.1.4.1.1.104.1";
          if (isDoc) return null;
          try {
            const url = await fetchThumbnailUrl(studyUid, seriesUid, firstInstanceUid);
            return { idx, url };
          } catch (err) {
            console.error("Failed to load thumbnail for series", seriesUid, err);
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
  const openDicomModal = useCallback2(
    (imagingStudyRes) => {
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
  const closeDicomModal = useCallback2(() => {
    setDicomModalOpen(false);
    setDicomStudy(null);
    setDicomSeriesThumbnails((prev) => {
      Object.values(prev).forEach((url) => {
        try {
          URL.revokeObjectURL(url);
        } catch {
        }
      });
      return {};
    });
  }, []);
  const handleSeriesChange = useCallback2((index) => {
    setDicomSeriesIndex(index);
    setDicomInstanceIndex(0);
  }, []);
  const handleInstanceChange = useCallback2((index) => {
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
    handleInstanceChange
  };
}

// src/integrated-viewer/hooks/use-imaging-study-cache.ts
import { useRef, useState as useState5, useCallback as useCallback3 } from "react";
function createAcsnKey(system, value) {
  return `${system}|${value}`;
}
function useImagingStudyCache(options = {}) {
  const {
    fetchImagingStudiesByIdentifier: customFetchImagingStudiesByIdentifier,
    fetchObservationsForStudy: customFetchObservationsForStudy,
    fetchDiagnosticReportsForStudy: customFetchDiagnosticReportsForStudy
  } = options;
  const client = useIceClient();
  const [imagingStudyCache, setImagingStudyCache] = useState5({});
  const [imagingStudyLoading, setImagingStudyLoading] = useState5({});
  const [studyObservationsCache, setStudyObservationsCache] = useState5({});
  const [studyReportsCache, setStudyReportsCache] = useState5({});
  const [studyFetchLoading, setStudyFetchLoading] = useState5({});
  const acsnFetchStatusRef = useRef({});
  const defaultFetchImagingStudiesByIdentifier = useCallback3(
    async (system, value) => {
      if (!system || !value) return [];
      try {
        const studies = await client.getImagingStudiesByIdentifier({ system, value });
        return Array.isArray(studies) ? studies : [];
      } catch (err) {
        console.error("Error fetching ImagingStudy via backend identifier API", err);
        return [];
      }
    },
    [client]
  );
  const defaultFetchObservationsForStudy = useCallback3(
    async (studyId, patientId) => {
      if (!studyId || !patientId) return [];
      return [];
    },
    []
  );
  const defaultFetchDiagnosticReportsForStudy = useCallback3(
    async (studyId, patientId) => {
      if (!studyId || !patientId) return [];
      return [];
    },
    []
  );
  const fetchImagingStudiesByIdentifier = customFetchImagingStudiesByIdentifier || defaultFetchImagingStudiesByIdentifier;
  const fetchObservationsForStudy = customFetchObservationsForStudy || defaultFetchObservationsForStudy;
  const fetchDiagnosticReportsForStudy = customFetchDiagnosticReportsForStudy || defaultFetchDiagnosticReportsForStudy;
  const loadStudiesAndRelatedDataForSR = useCallback3(
    async (sr, encounterKey, patientId) => {
      if (!sr || !encounterKey) return;
      const srResource = sr.raw || sr;
      const acsn = findAcsnIdentifierInServiceRequest(srResource);
      if (!acsn) {
        return;
      }
      const acsnKey = createAcsnKey(acsn.system, acsn.value);
      const fetchStatus = acsnFetchStatusRef.current[acsnKey];
      if (fetchStatus === "fetching") {
        return;
      }
      if (fetchStatus === "fetched") {
        setImagingStudyCache((prev) => {
          const existing = prev[encounterKey] || [];
          const allCachedStudies = Object.values(prev).flat();
          const matchingStudies = allCachedStudies.filter((study) => {
            const studyAcsn = study.identifier?.find(
              (id) => id.system === acsn.system && id.value === acsn.value
            );
            return !!studyAcsn;
          });
          const newStudies = matchingStudies.filter(
            (study) => !existing.some((existingStudy) => existingStudy.id === study.id)
          );
          if (newStudies.length > 0) {
            return { ...prev, [encounterKey]: [...existing, ...newStudies] };
          }
          return prev;
        });
        return;
      }
      acsnFetchStatusRef.current[acsnKey] = "fetching";
      const cacheKey = encounterKey;
      setImagingStudyLoading((prev) => ({ ...prev, [cacheKey]: true }));
      try {
        const studies = await fetchImagingStudiesByIdentifier(acsn.system, acsn.value);
        acsnFetchStatusRef.current[acsnKey] = "fetched";
        if (studies && studies.length) {
          setImagingStudyCache((prev) => {
            const existing = prev[cacheKey] || [];
            const newStudies = studies.filter(
              (newStudy) => !existing.some((existingStudy) => existingStudy.id === newStudy.id)
            );
            return { ...prev, [cacheKey]: [...existing, ...newStudies] };
          });
          for (const st of studies) {
            const studyId = st.id;
            if (!studyId) continue;
            setStudyFetchLoading((prev) => {
              if (prev[studyId]) return prev;
              return { ...prev, [studyId]: true };
            });
            try {
              const [obsList, drList] = await Promise.all([
                fetchObservationsForStudy(studyId, patientId),
                fetchDiagnosticReportsForStudy(studyId, patientId)
              ]);
              setStudyObservationsCache((prev) => ({ ...prev, [studyId]: obsList }));
              setStudyReportsCache((prev) => ({ ...prev, [studyId]: drList }));
            } finally {
              setStudyFetchLoading((prev) => ({ ...prev, [studyId]: false }));
            }
          }
        } else {
          setImagingStudyCache((prev) => ({ ...prev, [cacheKey]: [] }));
        }
      } catch (err) {
        console.error("Error loading ImagingStudy for ServiceRequest:", err);
        delete acsnFetchStatusRef.current[acsnKey];
      } finally {
        setImagingStudyLoading((prev) => ({ ...prev, [cacheKey]: false }));
      }
    },
    [fetchImagingStudiesByIdentifier, fetchObservationsForStudy, fetchDiagnosticReportsForStudy]
  );
  return {
    // Cache state
    imagingStudyCache,
    studyObservationsCache,
    studyReportsCache,
    // Loading state
    imagingStudyLoading,
    studyFetchLoading,
    // Actions
    loadStudiesAndRelatedDataForSR
  };
}

// src/integrated-viewer/emr-detail/hooks/use-evidence-drawer.ts
import { useState as useState6, useCallback as useCallback4 } from "react";
function useEvidenceDrawer() {
  const [drawerOpen, setDrawerOpen] = useState6(false);
  const [drawerPayload, setDrawerPayload] = useState6(null);
  const handleOpenRaw = useCallback4((payload) => {
    setDrawerPayload(payload);
    setDrawerOpen(true);
  }, []);
  const handleCloseRaw = useCallback4(() => {
    setDrawerOpen(false);
    setTimeout(() => setDrawerPayload(null), 200);
  }, []);
  return {
    drawerOpen,
    drawerPayload,
    handleOpenRaw,
    handleCloseRaw
  };
}

// src/integrated-viewer/hooks/use-signature-verification.ts
import { useState as useState7, useCallback as useCallback5 } from "react";

// src/integrated-viewer/utils/fhir-helpers.ts
function formatCurrency(value, options) {
  if (value == null || value === "") return "-";
  const num = typeof value === "string" ? Number(value) : value;
  if (Number.isNaN(num)) return String(value);
  const maximumFractionDigits = options?.maximumFractionDigits ?? 0;
  const digitOptions = {
    minimumFractionDigits: 0,
    maximumFractionDigits
  };
  if (options?.withCurrencySymbol === false) {
    return num.toLocaleString(getActiveLocale(), digitOptions);
  }
  return num.toLocaleString(getActiveLocale(), {
    style: "currency",
    currency: "IDR",
    ...digitOptions
  });
}
var CHARGE_ITEM_UNIT_PRICE_EXTENSION_URL = "https://fhir.kemkes.go.id/r4/StructureDefinition/unitPrice";
var CHARGE_ITEM_TOTAL_PRICE_EXTENSION_URL = "https://fhir.kemkes.go.id/r4/StructureDefinition/totalPrice";
function getExtensionValueMoney(resource, url) {
  if (!resource?.extension || !url) return void 0;
  const ext = resource.extension.find((e) => e.url === url);
  const raw = ext?.valueMoney?.value;
  if (raw === null || raw === void 0 || raw === "") return void 0;
  const num = typeof raw === "number" ? raw : Number(raw);
  return Number.isFinite(num) ? num : void 0;
}
function getChargeItemUnitPrice(resource) {
  return getExtensionValueMoney(resource, CHARGE_ITEM_UNIT_PRICE_EXTENSION_URL);
}
function getChargeItemTotalPrice(resource) {
  return getExtensionValueMoney(resource, CHARGE_ITEM_TOTAL_PRICE_EXTENSION_URL);
}
function prettyDate(v) {
  if (!v) return "N/A";
  try {
    const d = new Date(v);
    if (isNaN(d.getTime())) return v;
    return d.toLocaleString();
  } catch {
    return v;
  }
}
function entriesFrom(enc2) {
  if (!enc2) return [];
  if (Array.isArray(enc2)) return enc2;
  if (Array.isArray(enc2.entry)) return enc2.entry.map((e) => e.resource || e);
  if (Array.isArray(enc2?.resource)) return enc2.resource;
  return [];
}
function isEnteredInError(resource) {
  if (!resource) return false;
  if (resource.status === "entered-in-error") return true;
  if (resource.lifecycleStatus === "entered-in-error") return true;
  const codings = resource.verificationStatus?.coding;
  if (Array.isArray(codings) && codings.some((c) => c?.code === "entered-in-error")) {
    return true;
  }
  return false;
}
function getResourcesByType(entriesOrEnc, type) {
  const arr = Array.isArray(entriesOrEnc) ? entriesOrEnc : entriesFrom(entriesOrEnc);
  return arr.map((e) => e.resource ? e.resource : e).filter((r) => r && r.resourceType === type && !isEnteredInError(r));
}
function getEncounterIdFromResources(entriesOrEnc) {
  const encounters = getResourcesByType(entriesOrEnc, "Encounter");
  return encounters[0]?.id;
}
function lookupRefResource(ref, bundleEntries = []) {
  if (!ref) return null;
  try {
    const parts = ref.split("/");
    if (parts.length < 2) {
      const short = ref.split("/").pop();
      if (!short) return null;
      const entries2 = entriesFrom(bundleEntries);
      const found2 = entries2.find((e) => {
        const actualResource = e.resource || e;
        return actualResource.id === short || actualResource.fullUrl && actualResource.fullUrl.endsWith(short);
      });
      const res2 = found2 ? found2.resource || found2 : null;
      if (res2 && isEnteredInError(res2)) return null;
      return res2;
    }
    const resourceType = parts[0];
    const resourceId = parts[1];
    if (!resourceType || !resourceId) {
      return null;
    }
    const entries = entriesFrom(bundleEntries);
    const found = entries.find((resource) => {
      const actualResource = resource.resource || resource;
      return actualResource.resourceType === resourceType && actualResource.id === resourceId;
    });
    const res = found ? found.resource || found : null;
    if (res && isEnteredInError(res)) return null;
    return res;
  } catch {
    return null;
  }
}
function mapServiceRequests(entries) {
  return getResourcesByType(entries, "ServiceRequest").map((sr) => ({
    id: sr.id,
    code: sr.code?.coding?.[0]?.display || sr.code?.text,
    status: sr.status,
    authoredOn: sr.authoredOn,
    intent: sr.intent,
    subject: sr.subject?.reference || sr.subject?.display,
    raw: sr
  }));
}
function srIsImaging(sr) {
  if (!sr) return false;
  const codeStr = (sr.code || "").toString().toLowerCase();
  const catCode = (sr.raw?.category?.[0]?.coding?.[0]?.code || sr.category?.[0]?.coding?.[0]?.code || "")?.toString();
  const catDisplay = (sr.raw?.category?.[0]?.coding?.[0]?.display || sr.category?.[0]?.coding?.[0]?.display || "")?.toString().toLowerCase();
  return codeStr.includes("x-ray") || codeStr.includes("radiologi") || codeStr.includes("imaging") || catDisplay.includes("x-ray") || catDisplay.includes("radiologi") || catDisplay.includes("imaging") || catCode === "363679005";
}
function getDpjpFromEncounter(encounter) {
  if (!encounter || !Array.isArray(encounter.participant)) {
    return null;
  }
  const atndParticipant = encounter.participant.find((participant) => {
    if (!Array.isArray(participant.type)) {
      return false;
    }
    return participant.type.some((type) => {
      if (!Array.isArray(type.coding)) {
        return false;
      }
      return type.coding.some((coding) => coding.code === "ATND");
    });
  });
  if (!atndParticipant || !atndParticipant.individual) {
    return null;
  }
  return {
    display: atndParticipant.individual.display,
    reference: atndParticipant.individual.reference
  };
}
var V3_ACT_CODE_INPATIENT = "IMP";
function codingImpliesInpatient(coding) {
  if (!coding || typeof coding !== "object") {
    return false;
  }
  const code = String(coding.code || "").toUpperCase();
  const display = String(coding.display || "").toLowerCase();
  if (code === V3_ACT_CODE_INPATIENT) {
    return true;
  }
  if (display.includes("inpatient") || display.includes("rawat inap")) {
    return true;
  }
  return false;
}
function encounterClassValueImpliesInpatient(encClass) {
  if (!encClass || typeof encClass !== "object") {
    return false;
  }
  if (codingImpliesInpatient(encClass)) {
    return true;
  }
  const classCodings = encClass.coding;
  return Array.isArray(classCodings) && classCodings.some(codingImpliesInpatient);
}
function isInpatientEncounter(encounter) {
  if (!encounter || encounter.resourceType === "Bundle") {
    return false;
  }
  if (encounterClassValueImpliesInpatient(encounter.class)) {
    return true;
  }
  if (Array.isArray(encounter.classHistory)) {
    return encounter.classHistory.some((h) => encounterClassValueImpliesInpatient(h?.class));
  }
  return false;
}
function isEmergencyEncounter(encounter) {
  if (!encounter || encounter.resourceType === "Bundle") {
    return false;
  }
  const codingImpliesEmergency = (coding) => {
    if (!coding || typeof coding !== "object") return false;
    const code = String(coding.code || "").toUpperCase();
    const display = String(coding.display || "").toLowerCase();
    return code === "EMER" || code === "EMERGENCY" || display.includes("emergency") || display.includes("gawat darurat");
  };
  const valImpliesEmergency = (encClass) => {
    if (!encClass || typeof encClass !== "object") return false;
    if (codingImpliesEmergency(encClass)) return true;
    const codings = encClass.coding;
    return Array.isArray(codings) && codings.some(codingImpliesEmergency);
  };
  if (valImpliesEmergency(encounter.class)) {
    return true;
  }
  if (Array.isArray(encounter.classHistory)) {
    return encounter.classHistory.some((h) => valImpliesEmergency(h?.class));
  }
  return false;
}
function getPractitionerName(reference, bundleEntries = []) {
  if (!reference) return null;
  let refString = null;
  let displayFallback = null;
  if (typeof reference === "string") {
    refString = reference;
  } else {
    refString = reference.reference || null;
    displayFallback = reference.display?.trim() || null;
  }
  if (displayFallback) {
    return displayFallback;
  }
  if (!refString) return null;
  const getRefId = (ref) => {
    const parts = ref.split("/");
    return parts.length > 1 ? parts.pop() || ref : ref;
  };
  if (!refString.startsWith("Practitioner/") && !refString.startsWith("Patient/")) {
    return displayFallback || getRefId(refString);
  }
  const resource = lookupRefResource(refString, bundleEntries);
  if (!resource || resource.resourceType !== "Practitioner" && resource.resourceType !== "Patient") {
    return displayFallback || getRefId(refString);
  }
  if (!resource.name || !Array.isArray(resource.name) || resource.name.length === 0) {
    return displayFallback || getRefId(refString);
  }
  const name = resource.name[0];
  if (name.text) {
    return name.text;
  }
  const nameParts = [];
  if (name.prefix && Array.isArray(name.prefix) && name.prefix.length > 0) {
    nameParts.push(...name.prefix);
  } else if (name.prefix) {
    nameParts.push(name.prefix);
  }
  if (name.given && Array.isArray(name.given) && name.given.length > 0) {
    nameParts.push(...name.given);
  } else if (name.given) {
    nameParts.push(name.given);
  }
  if (name.family) {
    nameParts.push(name.family);
  }
  if (name.suffix && Array.isArray(name.suffix) && name.suffix.length > 0) {
    nameParts.push(...name.suffix);
  } else if (name.suffix) {
    nameParts.push(name.suffix);
  }
  if (nameParts.length > 0) {
    return nameParts.join(" ");
  }
  return displayFallback || getRefId(refString);
}
function getResourcesByTypeAndCode(entriesOrEnc, resourceType, code, system, categoryCode, categorySystem) {
  const resources = getResourcesByType(entriesOrEnc, resourceType);
  if (!code && !categoryCode) {
    return resources;
  }
  return resources.filter((resource) => {
    if (code && system) {
      const codeMatch = resource.code?.coding?.some(
        (coding) => coding.code === code && isSameCodingSystem(coding.system, system)
      );
      if (codeMatch) return true;
    }
    if (categoryCode && categorySystem) {
      const categoryMatch = resource.category?.some(
        (cat) => cat.coding?.some(
          (coding) => coding.code === categoryCode && coding.system === categorySystem
        )
      );
      if (categoryMatch) return true;
    }
    if (code && !system) {
      const codeMatch = resource.code?.coding?.some((coding) => coding.code === code);
      if (codeMatch) return true;
    }
    return false;
  });
}
function extractEncounterLocations(encounter) {
  if (!encounter || !Array.isArray(encounter.location) || encounter.location.length === 0) {
    return [];
  }
  const SERVICE_CLASS_OUTPATIENT_SYSTEM = "http://terminology.kemkes.go.id/CodeSystem/locationServiceClass-Outpatient";
  const SERVICE_CLASS_INPATIENT_SYSTEM = "http://terminology.kemkes.go.id/CodeSystem/locationServiceClass-Inpatient";
  const UPGRADE_CLASS_SYSTEM = "http://terminology.kemkes.go.id/CodeSystem/locationUpgradeClass";
  const SERVICE_CLASS_EXTENSION_URL = "https://fhir.kemkes.go.id/r4/StructureDefinition/ServiceClass";
  return encounter.location.filter((loc) => loc.location).map((loc) => {
    const result = {
      location: loc.location,
      period: loc.period
    };
    const serviceClassExtension = loc.extension?.find(
      (ext) => ext.url === SERVICE_CLASS_EXTENSION_URL
    );
    if (serviceClassExtension?.extension) {
      const valueExtension = serviceClassExtension.extension.find(
        (ext) => ext.url === "value"
      );
      if (valueExtension?.valueCodeableConcept?.coding) {
        const serviceClassCoding = valueExtension.valueCodeableConcept.coding.find(
          (coding) => coding.system === SERVICE_CLASS_OUTPATIENT_SYSTEM || coding.system === SERVICE_CLASS_INPATIENT_SYSTEM
        );
        if (serviceClassCoding) {
          result.serviceClass = serviceClassCoding;
        }
      }
      const upgradeExtension = serviceClassExtension.extension.find(
        (ext) => ext.url === "upgradeClassIndicator"
      );
      if (upgradeExtension?.valueCodeableConcept?.coding) {
        const upgradeCoding = upgradeExtension.valueCodeableConcept.coding.find(
          (coding) => coding.system === UPGRADE_CLASS_SYSTEM
        );
        if (upgradeCoding) {
          result.upgradeClassIndicator = upgradeCoding;
        }
      }
    }
    return result;
  });
}
function isSameCodingSystem(a, b) {
  if (!a || !b) return false;
  const normalize = (s) => s.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/+$/, "");
  return normalize(a) === normalize(b);
}
function findSectionReferences(composition, code, system) {
  if (!composition || !code || !system) {
    return [];
  }
  const references = [];
  const collectAllReferences = (sec) => {
    if (Array.isArray(sec.entry)) {
      sec.entry.forEach((entry) => {
        if (entry.reference) {
          references.push(entry.reference);
        }
      });
    }
    if (Array.isArray(sec.section)) {
      sec.section.forEach((nested) => {
        collectAllReferences(nested);
      });
    }
  };
  const searchSections = (sections = []) => {
    if (!Array.isArray(sections)) {
      return;
    }
    sections.forEach((section) => {
      const codeableConcept = section.code;
      if (codeableConcept?.coding && Array.isArray(codeableConcept.coding)) {
        const matches = codeableConcept.coding.some(
          (coding) => coding.code === code && isSameCodingSystem(coding.system, system)
        );
        if (matches) {
          collectAllReferences(section);
          return;
        }
      }
      if (Array.isArray(section.section)) {
        searchSections(section.section);
      }
    });
  };
  if (Array.isArray(composition.section)) {
    searchSections(composition.section);
  }
  return references;
}
function observationHasComponent(observation) {
  if (!observation) {
    return false;
  }
  return Array.isArray(observation.component) && observation.component.length > 0;
}
var ABNORMAL_INTERPRETATION_CODES = /* @__PURE__ */ new Set([
  "A",
  "AA",
  "H",
  "HH",
  "HU",
  "HX",
  "L",
  "LL",
  "LU",
  "LX",
  "POS",
  "DET",
  "RR",
  "WR",
  "R",
  "<",
  ">",
  "EX"
]);
var NORMAL_INTERPRETATION_CODES = /* @__PURE__ */ new Set(["N", "NEG", "ND", "NR"]);
var ABNORMAL_INTERPRETATION_TEXT_PATTERN = /\b(abnormal|anomali|high|low|critical|kritis|tinggi|rendah|positive|positif)\b/i;
function isAbnormalObservationInterpretation(interpretation) {
  if (interpretation == null) return false;
  if (typeof interpretation === "string") {
    const trimmed = interpretation.trim();
    if (!trimmed || trimmed === "-") return false;
    const upper = trimmed.toUpperCase();
    if (NORMAL_INTERPRETATION_CODES.has(upper)) return false;
    if (ABNORMAL_INTERPRETATION_CODES.has(upper)) return true;
    return ABNORMAL_INTERPRETATION_TEXT_PATTERN.test(trimmed);
  }
  const firstCoding = Array.isArray(interpretation.coding) ? interpretation.coding[0] : void 0;
  const code = typeof firstCoding?.code === "string" ? firstCoding.code.trim().toUpperCase() : "";
  if (code) {
    if (NORMAL_INTERPRETATION_CODES.has(code)) return false;
    if (ABNORMAL_INTERPRETATION_CODES.has(code)) return true;
  }
  const displayCandidates = [
    typeof firstCoding?.display === "string" ? firstCoding.display : "",
    typeof interpretation.text === "string" ? interpretation.text : ""
  ];
  for (const text of displayCandidates) {
    const trimmed = text.trim();
    if (!trimmed || trimmed === "-") continue;
    const upper = trimmed.toUpperCase();
    if (NORMAL_INTERPRETATION_CODES.has(upper)) return false;
    if (ABNORMAL_INTERPRETATION_CODES.has(upper)) return true;
    if (ABNORMAL_INTERPRETATION_TEXT_PATTERN.test(trimmed)) return true;
  }
  return false;
}
function getCodeableConceptDisplay(value, fallback = "") {
  if (value == null) return fallback;
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    const asString = String(value).trim();
    return asString || fallback;
  }
  if (typeof value !== "object") return fallback;
  const obj = value;
  if (typeof obj.text === "string" && obj.text.trim()) return obj.text.trim();
  const firstCoding = Array.isArray(obj.coding) ? obj.coding[0] : void 0;
  if (firstCoding && typeof firstCoding === "object") {
    const coding = firstCoding;
    if (typeof coding.display === "string" && coding.display.trim()) return coding.display.trim();
    if (typeof coding.code === "string" && coding.code.trim()) return coding.code.trim();
  }
  if (typeof obj.display === "string" && obj.display.trim()) return obj.display.trim();
  if (typeof obj.code === "string" && obj.code.trim()) return obj.code.trim();
  return fallback;
}
function isObservationValueStringOnly(observation) {
  if (!observation) return false;
  if (observation.valueString === void 0 || observation.valueString === null) {
    return false;
  }
  if (observation.valueQuantity !== void 0 && observation.valueQuantity !== null) {
    const qty = observation.valueQuantity;
    if (qty.value !== void 0 && qty.value !== null) {
      return false;
    }
  }
  if (observation.valueCodeableConcept !== void 0 && observation.valueCodeableConcept !== null) {
    const cc = observation.valueCodeableConcept;
    if (cc.text) return false;
    if (Array.isArray(cc.coding) && cc.coding.length > 0) return false;
  }
  return true;
}
function getObservationValue(observation) {
  if (!observation) return "";
  if (observation.valueQuantity !== void 0 && observation.valueQuantity !== null) {
    const qty = observation.valueQuantity;
    if (qty.value !== void 0 && qty.value !== null) {
      return `${qty.value}${qty.unit ? ` ${qty.unit}` : ""}`;
    }
  }
  if (observation.valueCodeableConcept !== void 0 && observation.valueCodeableConcept !== null) {
    const cc = observation.valueCodeableConcept;
    if (cc.text) return cc.text;
    if (Array.isArray(cc.coding) && cc.coding.length > 0) {
      const firstCoding = cc.coding[0];
      return firstCoding.display || firstCoding.code || "";
    }
  }
  if (observation.valueString !== void 0 && observation.valueString !== null) {
    return String(observation.valueString);
  }
  if (observation.valueBoolean !== void 0 && observation.valueBoolean !== null) {
    return observation.valueBoolean ? "Yes" : "No";
  }
  if (observation.valueInteger !== void 0 && observation.valueInteger !== null) {
    return String(observation.valueInteger);
  }
  if (observation.valueRange !== void 0 && observation.valueRange !== null) {
    const range = observation.valueRange;
    const low = range.low ? `${range.low.value ?? ""}${range.low.unit ? ` ${range.low.unit}` : ""}` : null;
    const high = range.high ? `${range.high.value ?? ""}${range.high.unit ? ` ${range.high.unit}` : ""}` : null;
    if (low && high) return `${low} - ${high}`;
    if (low) return `\u2265 ${low}`;
    if (high) return `\u2264 ${high}`;
  }
  if (observation.valueRatio !== void 0 && observation.valueRatio !== null) {
    const ratio = observation.valueRatio;
    const num = ratio.numerator ? `${ratio.numerator.value ?? ""}${ratio.numerator.unit ? ` ${ratio.numerator.unit}` : ""}` : "";
    const den = ratio.denominator ? `${ratio.denominator.value ?? ""}${ratio.denominator.unit ? ` ${ratio.denominator.unit}` : ""}` : "";
    if (num && den) return `${num} / ${den}`;
    if (num) return num;
  }
  if (observation.valueTime !== void 0 && observation.valueTime !== null) {
    return String(observation.valueTime);
  }
  if (observation.valueDateTime !== void 0 && observation.valueDateTime !== null) {
    try {
      const date = new Date(observation.valueDateTime);
      if (!isNaN(date.getTime())) {
        return date.toLocaleString();
      }
    } catch {
    }
    return String(observation.valueDateTime);
  }
  if (observation.valuePeriod !== void 0 && observation.valuePeriod !== null) {
    const period = observation.valuePeriod;
    const start = period.start ? new Date(period.start).toLocaleString() : null;
    const end = period.end ? new Date(period.end).toLocaleString() : null;
    if (start && end) return `${start} - ${end}`;
    if (start) return `From ${start}`;
    if (end) return `Until ${end}`;
  }
  if (observationHasComponent(observation)) {
    return "HAS_COMPONENT";
  }
  return "";
}
function getFriendlyCodeSystemName(system) {
  if (!system) return "";
  const normalized = system.trim().toLowerCase();
  const systemMap = {
    // SNOMED CT
    "http://snomed.info/sct": "SNOMED CT",
    "http://www.snomed.org": "SNOMED CT",
    // LOINC
    "http://loinc.org": "LOINC",
    "http://loinc.org/rdf": "LOINC",
    // ICD systems (various formats - non-HL7)
    "http://www.icd10data.com/icd10pcs": "ICD-10-PCS",
    "http://www.icd10data.com/icd10cm": "ICD-10-CM",
    // RxNorm
    "http://www.nlm.nih.gov/research/umls/rxnorm": "RxNorm",
    "http://rxnav.nlm.nih.gov/REST/Ndfrt": "RxNorm",
    // CPT
    "http://www.ama-assn.org/go/cpt": "CPT",
    "http://www.ama-assn.org/go/cpt4": "CPT-4",
    // HCPCS
    "https://www.cms.gov/Medicare/Coding/HCPCSReleaseCodeSets": "HCPCS",
    "http://www.cms.gov/Medicare/Coding/HCPCSReleaseCodeSets": "HCPCS",
    // NCI
    "http://ncimeta.nci.nih.gov": "NCI",
    "http://ncit.nci.nih.gov": "NCI",
    // UNII
    "http://fdasis.nlm.nih.gov": "UNII",
    // ISO
    "urn:iso:std:iso:3166": "ISO 3166",
    "urn:iso:std:iso:4217": "ISO 4217",
    // Kemkes Indonesia systems
    "http://terminology.kemkes.go.id/codesystem/icd-10": "ICD-10",
    "http://terminology.kemkes.go.id/codesystem/kfa": "KFA",
    "http://terminology.kemkes.go.id/codesystem/kptl": "KPTL"
  };
  if (systemMap[normalized]) {
    return systemMap[normalized];
  }
  if (normalized.includes("hl7.org")) {
    const hl7SidMatch = normalized.match(/http:\/\/hl7\.org\/fhir\/sid\/(.+)/);
    if (hl7SidMatch && hl7SidMatch[1]) {
      return hl7SidMatch[1].toUpperCase().replace(/-/g, "-");
    }
    const hl7FhirMatch = normalized.match(/http:\/\/hl7\.org\/fhir\/(.+)/);
    if (hl7FhirMatch && hl7FhirMatch[1]) {
      const name = hl7FhirMatch[1].replace(/-/g, " ").replace(/\//g, " ");
      return name.split(" ").map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(" ");
    }
    const hl7TermMatch = normalized.match(/http:\/\/terminology\.hl7\.org\/CodeSystem\/(.+)/);
    if (hl7TermMatch && hl7TermMatch[1]) {
      const name = hl7TermMatch[1].replace(/^v\d+-/, "").replace(/-/g, " ");
      return name.split(" ").map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(" ");
    }
    const hl7GenericMatch = normalized.match(/http:\/\/[^/]*hl7\.org[^/]*\/(.+)/);
    if (hl7GenericMatch && hl7GenericMatch[1]) {
      const name = hl7GenericMatch[1].split("/").pop() || hl7GenericMatch[1];
      return name.replace(/-/g, " ").replace(/_/g, " ").toUpperCase();
    }
    return "HL7";
  }
  const kemkesMatch = normalized.match(
    /http:\/\/terminology\.kemkes\.go\.id\/(?:code|Code)System\/(.+)/
  );
  if (kemkesMatch && kemkesMatch[1]) {
    return kemkesMatch[1].toUpperCase();
  }
  try {
    const url = new URL(system);
    const hostname = url.hostname;
    let friendly = hostname.replace(/^www\./, "").replace(/\.org$/, "").replace(/\.com$/, "").replace(/\.gov$/, "").replace(/\.edu$/, "").replace(/\.net$/, "").replace(/\.info$/, "");
    const pathSegments = url.pathname.split("/").filter(Boolean);
    if (pathSegments.length > 0) {
      const lastSegment = pathSegments[pathSegments.length - 1];
      if (lastSegment && !lastSegment.includes(".") && lastSegment.length < 50) {
        friendly = lastSegment.toUpperCase();
      }
    }
    if (friendly.length > 0) {
      return friendly.toUpperCase();
    }
  } catch {
  }
  return system;
}
function findSectionObject(composition, code, system) {
  if (!composition || !code || !system) {
    return null;
  }
  const searchSections = (sections = []) => {
    if (!Array.isArray(sections)) {
      return null;
    }
    for (const section of sections) {
      const codeableConcept = section.code;
      if (codeableConcept?.coding && Array.isArray(codeableConcept.coding)) {
        const matches = codeableConcept.coding.some(
          (c) => c.code === code && isSameCodingSystem(c.system, system)
        );
        if (matches) {
          return section;
        }
      }
      if (Array.isArray(section.section)) {
        const found = searchSections(section.section);
        if (found) return found;
      }
    }
    return null;
  };
  if (Array.isArray(composition.section)) {
    return searchSections(composition.section);
  }
  return null;
}
function extractCoverageEligibilityResponse(resources) {
  if (!resources) return void 0;
  if (Array.isArray(resources)) {
    const directResponses = getResourcesByType(resources, "CoverageEligibilityResponse");
    if (directResponses && directResponses.length > 0) return directResponses[0];
    for (const item of resources) {
      const itemResponses = getResourcesByType(item, "CoverageEligibilityResponse");
      if (itemResponses && itemResponses.length > 0) {
        return itemResponses[0];
      }
    }
    return void 0;
  }
  const responses = getResourcesByType(resources, "CoverageEligibilityResponse");
  return responses && responses.length > 0 ? responses[0] : void 0;
}
function extractSepFromCoverageEligibilityResponse(covEligRes) {
  if (!covEligRes) return void 0;
  const identifiers = covEligRes.identifier;
  if (!Array.isArray(identifiers) || identifiers.length === 0) return void 0;
  const claimNumId = identifiers.find(
    (id) => id?.system?.includes("claim-number") || id?.use === "official" || id?.type?.coding?.some((c) => c?.code === "NIIP")
  );
  if (claimNumId?.value) return claimNumId.value;
  const otherId = identifiers.find((id) => id?.value && !id?.system?.includes("/creator"));
  return otherId?.value;
}
function extractParticipantNoFromCoverageEligibilityResponse(covEligRes) {
  if (!covEligRes) return void 0;
  const contained = covEligRes.contained;
  if (Array.isArray(contained)) {
    const coverage = contained.find((c) => c?.resourceType === "Coverage");
    if (coverage?.subscriberId && coverage.subscriberId !== "-") {
      return coverage.subscriberId;
    }
    const covIdentifier = coverage?.identifier?.find((id) => id?.value);
    if (covIdentifier?.value && covIdentifier.value !== "-") {
      return covIdentifier.value;
    }
  }
  return void 0;
}
var TRIAGE_INDEX_CODE = "273887006";
var TRIAGE_LEVEL_BY_SNOMED_CODE = {
  "371240000": 1,
  // Red color
  "371242008": 2,
  // Orange color
  "371244009": 3,
  // Yellow color
  "371246006": 4,
  // Green color
  "405738005": 5
  // Blue color
};
var TRIAGE_LEVEL_BORDER_COLOR = {
  1: "#d32f2f",
  // Merah
  2: "#ed6c02",
  // Oranye
  3: "#f9a825",
  // Kuning
  4: "#2e7d32",
  // Hijau
  5: "#0288d1"
  // Biru
};
function isTriageIndexObservation(resource) {
  if (!resource || resource.resourceType !== "Observation") return false;
  const coding = resource.code?.coding;
  if (!Array.isArray(coding)) return false;
  return coding.some((c) => c?.code === TRIAGE_INDEX_CODE);
}
function getTriageValueCoding(resource) {
  if (!isTriageIndexObservation(resource)) return null;
  const codings = resource.valueCodeableConcept?.coding;
  if (!Array.isArray(codings)) return null;
  for (const coding of codings) {
    const code = coding?.code;
    if (typeof code === "string" && code in TRIAGE_LEVEL_BY_SNOMED_CODE) {
      return {
        code,
        display: typeof coding?.display === "string" ? coding.display : "",
        system: typeof coding?.system === "string" ? coding.system : ""
      };
    }
  }
  return null;
}
function getTriageLevel(resource) {
  if (!isTriageIndexObservation(resource)) return null;
  const colorCoding = getTriageValueCoding(resource);
  if (colorCoding) {
    return TRIAGE_LEVEL_BY_SNOMED_CODE[colorCoding.code];
  }
  const cc = resource.valueCodeableConcept;
  if (!cc) return null;
  const codings = Array.isArray(cc.coding) ? cc.coding : [];
  const textCandidates = [
    typeof cc.text === "string" ? cc.text : "",
    ...codings.map((c) => typeof c?.display === "string" ? c.display : "")
  ];
  for (const text of textCandidates) {
    const match = text.match(/level\s*([1-5])/i);
    if (match) {
      return Number(match[1]);
    }
  }
  return null;
}
function getTriageBorderColor(resource) {
  const level = getTriageLevel(resource);
  if (level == null) return null;
  return TRIAGE_LEVEL_BORDER_COLOR[level];
}

// src/integrated-viewer/utils/provenance-helpers.ts
function getTargetReference(resource) {
  if (!resource?.id || !resource?.resourceType) {
    return null;
  }
  return `${resource.resourceType}/${resource.id}`;
}
function provenanceHasSignatureData(provenance) {
  const data = provenance?.signature?.[0]?.data;
  return typeof data === "string" && data.trim() !== "";
}
function provenanceSortKey(provenance) {
  return provenance.meta?.lastUpdated || provenance.recorded || "";
}
function decodeJwtPayload(jwt) {
  try {
    const parts = jwt.split(".");
    if (parts.length < 2) {
      return null;
    }
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}
function isValidCoordinate(value) {
  return typeof value === "number" && Number.isFinite(value);
}
function extractSigningLocationFromProvenance(provenance) {
  const locationRef = provenance?.location?.reference;
  if (!locationRef?.startsWith("#")) {
    return null;
  }
  const containedId = locationRef.slice(1);
  const containedLocation = provenance?.contained?.find(
    (resource) => resource.id === containedId && resource.resourceType === "Location"
  );
  const latitude = containedLocation?.position?.latitude;
  const longitude = containedLocation?.position?.longitude;
  if (!isValidCoordinate(latitude) || !isValidCoordinate(longitude)) {
    return null;
  }
  return {
    display: provenance?.location?.display || containedLocation?.name || null,
    latitude,
    longitude
  };
}
function buildMapEmbedUrl(latitude, longitude) {
  const delta = 0.01;
  const bbox = [longitude - delta, latitude - delta, longitude + delta, latitude + delta].join(",");
  const marker = `${latitude}%2C${longitude}`;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${marker}`;
}
function decodeSignatureDataToJwt(signatureData) {
  if (!signatureData || typeof signatureData !== "string") {
    return null;
  }
  const trimmed = signatureData.trim();
  if (!trimmed) {
    return null;
  }
  try {
    const jwt = atob(trimmed);
    if (jwt.split(".").length < 2) {
      return null;
    }
    return jwt;
  } catch {
    return null;
  }
}
function extractKidFromSignatureData(signatureData) {
  const jwt = decodeSignatureDataToJwt(signatureData);
  if (!jwt) {
    return null;
  }
  const payload = decodeJwtPayload(jwt);
  const kid = payload?.kid;
  return typeof kid === "string" && kid.trim() !== "" ? kid : null;
}
function pickBestProvenanceMatches(provenanceResources) {
  if (!provenanceResources?.length) {
    return [];
  }
  return [...provenanceResources].sort((left, right) => {
    const leftSigned = provenanceHasSignatureData(left);
    const rightSigned = provenanceHasSignatureData(right);
    if (leftSigned !== rightSigned) {
      return leftSigned ? -1 : 1;
    }
    const leftKey = provenanceSortKey(left);
    const rightKey = provenanceSortKey(right);
    return rightKey.localeCompare(leftKey);
  });
}
function extractHistoryVersionId(reference, resourceType, resourceId) {
  if (!reference || typeof reference !== "string") {
    return null;
  }
  const trimmed = reference.trim();
  if (!trimmed) {
    return null;
  }
  if (resourceType && resourceId) {
    const prefix = `${resourceType}/${resourceId}/_history/`;
    if (trimmed.startsWith(prefix)) {
      const rest = trimmed.slice(prefix.length);
      const versionId2 = rest.split("/")[0]?.trim();
      return versionId2 || null;
    }
    return null;
  }
  const marker = "/_history/";
  const idx = trimmed.indexOf(marker);
  if (idx < 0) {
    return null;
  }
  const versionId = trimmed.slice(idx + marker.length).split("/")[0]?.trim();
  return versionId || null;
}
function extractResourceVersionId(resource) {
  const versionId = resource?.meta?.versionId;
  if (typeof versionId !== "string") {
    return null;
  }
  const trimmed = versionId.trim();
  return trimmed || null;
}
function extractSignedVersionId(resource, provenanceResources) {
  if (!resource?.resourceType || !resource?.id) {
    return null;
  }
  const best = pickBestProvenanceMatches(provenanceResources)[0];
  if (!best?.target || !Array.isArray(best.target)) {
    return null;
  }
  for (const target of best.target) {
    const targetRef = typeof target === "string" ? target : target?.reference;
    const versionId = extractHistoryVersionId(targetRef, resource.resourceType, resource.id);
    if (versionId) {
      return versionId;
    }
  }
  return null;
}
function extractProvenancesFromSearchBundle(bundle) {
  if (!bundle?.entry?.length) {
    return [];
  }
  return bundle.entry.map((entry) => entry.resource).filter((resource) => {
    if (!resource) {
      return false;
    }
    return !resource.resourceType || resource.resourceType === "Provenance";
  });
}
function provenanceSearchBundleHasSignature(bundle) {
  return extractProvenancesFromSearchBundle(bundle).some(
    (resource) => provenanceHasSignatureData(resource)
  );
}
function extractSignedProvenancesFromSearchBundle(bundle) {
  return extractProvenancesFromSearchBundle(bundle).filter(
    (resource) => provenanceHasSignatureData(resource)
  );
}
function resolveTteProvenanceVerdict(resource, provenanceResources, options) {
  const resources = provenanceResources ?? [];
  if (!resources.length) {
    return { kind: "none" };
  }
  const hasUnsigned = resources.some((prov) => !provenanceHasSignatureData(prov));
  if (hasUnsigned) {
    return { kind: "unsigned" };
  }
  const matched = pickBestProvenanceMatches(resources);
  const currentVersion = typeof options?.currentVersionId === "string" && options.currentVersionId.trim() || extractResourceVersionId(resource);
  const signedVersion = extractSignedVersionId(resource, matched);
  const contentChanged = Boolean(
    currentVersion && signedVersion && currentVersion !== signedVersion
  );
  return { kind: "signed", contentChanged };
}
function findProvenanceForResource(resource, entriesOrEnc) {
  const resourceReference = getTargetReference(resource);
  if (!resourceReference) return [];
  const resourceId = resource.id;
  const provenanceResources = getResourcesByType(entriesOrEnc, "Provenance");
  const exactMatches = [];
  const fuzzyMatches = [];
  for (const prov of provenanceResources) {
    let exact = false;
    let fuzzy = false;
    if (Array.isArray(prov.target)) {
      for (const target of prov.target) {
        const targetRef = typeof target === "string" ? target : target.reference;
        if (!targetRef) continue;
        if (targetRef === resourceReference) {
          exact = true;
          break;
        }
        if (targetRef.endsWith(`/${resourceId}`) || targetRef.includes(`${resource.resourceType}/${resourceId}`)) {
          fuzzy = true;
        }
      }
    }
    if (!exact && Array.isArray(prov.entity)) {
      for (const entity of prov.entity) {
        const whatRef = typeof entity?.what === "string" ? entity.what : entity?.what?.reference;
        if (!whatRef) continue;
        if (whatRef === resourceReference) {
          exact = true;
          break;
        }
        if (whatRef.endsWith(`/${resourceId}`) || whatRef.includes(`${resource.resourceType}/${resourceId}`)) {
          fuzzy = true;
        }
      }
    }
    if (exact) {
      exactMatches.push(prov);
    } else if (fuzzy) {
      fuzzyMatches.push(prov);
    }
  }
  return pickBestProvenanceMatches(exactMatches.length > 0 ? exactMatches : fuzzyMatches);
}
function hasProvenanceSignatureData(provenanceResources) {
  if (!provenanceResources?.length) {
    return false;
  }
  return provenanceResources.some((prov) => provenanceHasSignatureData(prov));
}
function extractSignatureFromProvenance(provenanceResources) {
  if (!provenanceResources || provenanceResources.length === 0) return null;
  for (const prov of provenanceResources) {
    if (prov.signature && Array.isArray(prov.signature) && prov.signature.length > 0) {
      for (const sig of prov.signature) {
        if (sig.data) {
          const sigData = sig.data;
          if (typeof sigData === "string" && sigData.trim() !== "") {
            return sigData.length > 50 ? `${sigData.substring(0, 50)}...` : sigData;
          }
        }
      }
    }
    if (prov.agent && Array.isArray(prov.agent)) {
      for (const agent of prov.agent) {
        if (agent.who?.reference && agent.who.reference.includes("Practitioner")) {
          if (agent.signature && Array.isArray(agent.signature) && agent.signature.length > 0) {
            const agentSig = agent.signature[0];
            if (agentSig.data && typeof agentSig.data === "string" && agentSig.data.trim() !== "") {
              return agentSig.data.length > 50 ? `${agentSig.data.substring(0, 50)}...` : agentSig.data;
            }
          }
          if (!agent.signature) {
            return agent.who.display || agent.who.reference.split("/").pop() || null;
          }
        }
      }
    }
  }
  return null;
}
function validateProvenanceSignature(provenance, targetResource) {
  if (!provenance || !targetResource) {
    return {
      isValid: false,
      signer: null,
      signedDate: null,
      signatureType: null,
      kid: null,
      message: "Provenance atau resource target tidak tersedia"
    };
  }
  const resourceRef = getTargetReference(targetResource);
  const targets = provenance.target || [];
  const targetsResource = targets.some((t) => {
    const ref = typeof t === "string" ? t : t.reference;
    return ref && resourceRef && (ref === resourceRef || ref.includes(targetResource.id));
  });
  if (!targetsResource) {
    return {
      isValid: false,
      signer: null,
      signedDate: null,
      signatureType: null,
      kid: null,
      message: `Provenance tidak menargetkan ${targetResource.resourceType} ini`
    };
  }
  const signatures = provenance.signature || [];
  if (signatures.length === 0) {
    return {
      isValid: false,
      signer: null,
      signedDate: null,
      signatureType: null,
      kid: null,
      message: "Tidak ada signature ditemukan di Provenance"
    };
  }
  const firstSignature = signatures[0];
  const signer = firstSignature.who?.display || firstSignature.who?.reference || null;
  const signedDate = firstSignature.when || provenance.recorded || null;
  const sigTypeObj = firstSignature.type?.[0];
  let signatureType = null;
  if (sigTypeObj) {
    const display = sigTypeObj.display;
    const code = sigTypeObj.code;
    if (display && code && display !== code) {
      signatureType = `${display} | ${code}`;
    } else {
      signatureType = display || code || null;
    }
  }
  const hasSignatureData = !!firstSignature.data;
  const kid = hasSignatureData && typeof firstSignature.data === "string" ? extractKidFromSignatureData(firstSignature.data) : null;
  const isValid = hasSignatureData && signer !== null;
  return {
    isValid,
    signer,
    signedDate,
    signatureType,
    kid,
    message: isValid ? "Signature valid - Signature data tersedia dan signer teridentifikasi" : hasSignatureData ? "Signature data tersedia tetapi signer tidak teridentifikasi" : "Signature data tidak ditemukan"
  };
}

// src/integrated-viewer/hooks/use-signature-verification.ts
function useSignatureVerification() {
  const [signatureVerifyDialogOpen, setSignatureVerifyDialogOpen] = useState7(false);
  const [signatureVerifyData, setSignatureVerifyData] = useState7(
    null
  );
  const verifySignature = useCallback5((provenance, composition) => {
    if (!provenance || !composition) {
      return;
    }
    const validationResult = validateProvenanceSignature(provenance, composition);
    setSignatureVerifyData({
      provenance,
      validationResult
    });
    setSignatureVerifyDialogOpen(true);
  }, []);
  const closeDialog = useCallback5(() => {
    setSignatureVerifyDialogOpen(false);
    setTimeout(() => {
      setSignatureVerifyData(null);
    }, 200);
  }, []);
  return {
    signatureVerifyDialogOpen,
    signatureVerifyData,
    verifySignature,
    closeDialog
  };
}

// src/integrated-viewer/emr-detail/hooks/use-resource-history-panel.ts
import { useState as useState8, useCallback as useCallback6 } from "react";
var INITIAL_RESOURCE_HISTORY_STATE = {
  open: false,
  resourceType: null,
  resourceId: null,
  sourcePayload: null,
  context: {},
  selectedVersionId: null,
  selectedResource: null
};
function applyOpenHistory(params) {
  return {
    open: true,
    resourceType: params.resourceType,
    resourceId: params.resourceId,
    sourcePayload: params.sourcePayload,
    context: params.context ?? {},
    selectedVersionId: null,
    selectedResource: null
  };
}
function applySelectVersion(prev, versionId, resource) {
  return {
    ...prev,
    selectedVersionId: versionId,
    selectedResource: resource
  };
}
function applyClearSelection(prev) {
  return {
    ...prev,
    selectedVersionId: null,
    selectedResource: null
  };
}
function useResourceHistoryPanel() {
  const [state, setState] = useState8(INITIAL_RESOURCE_HISTORY_STATE);
  const openHistory = useCallback6((params) => {
    setState(applyOpenHistory(params));
  }, []);
  const closeHistory = useCallback6(() => {
    setState(INITIAL_RESOURCE_HISTORY_STATE);
  }, []);
  const selectVersion = useCallback6((versionId, resource) => {
    setState((prev) => applySelectVersion(prev, versionId, resource));
  }, []);
  const clearSelection = useCallback6(() => {
    setState((prev) => applyClearSelection(prev));
  }, []);
  return {
    state,
    openHistory,
    closeHistory,
    selectVersion,
    clearSelection
  };
}

// src/integrated-viewer/contexts/integrated-viewer-context.tsx
import { jsx as jsx11 } from "react/jsx-runtime";
var EncounterEverythingContext = createContext3(null);
function EncounterEverythingProvider({
  children,
  dicomViewerOptions,
  imagingStudyCacheOptions
}) {
  const dicomViewer = useDicomViewer(dicomViewerOptions);
  const imagingStudyCache = useImagingStudyCache(imagingStudyCacheOptions);
  const signatureVerification = useSignatureVerification();
  const evidenceDrawer = useEvidenceDrawer();
  const resourceHistoryPanel = useResourceHistoryPanel();
  const value = {
    dicomViewer,
    imagingStudyCache,
    signatureVerification,
    evidenceDrawer,
    resourceHistoryPanel
  };
  return /* @__PURE__ */ jsx11(EncounterEverythingContext.Provider, { value, children });
}
function useEncounterEverythingContext() {
  const context = useContext3(EncounterEverythingContext);
  if (!context) {
    throw new Error(
      "useEncounterEverythingContext must be used within EncounterEverythingProvider"
    );
  }
  return context;
}
function useOptionalEncounterEverythingContext() {
  return useContext3(EncounterEverythingContext);
}

// src/integrated-viewer/emr-detail/components/renderers/resource-actions-menu.tsx
import { Fragment as Fragment2, jsx as jsx12, jsxs as jsxs4 } from "react/jsx-runtime";
function ResourceActionsMenu({ payload, onOpen, historyContext }) {
  const t = useLabels();
  const menuActions = usePopover();
  const isSimulation = useOptionalFhirSimulationMode();
  const viewJsonContext = useViewJsonContext();
  const encounterContext = useOptionalEncounterEverythingContext();
  const handleOpenRaw = onOpen ?? viewJsonContext?.onOpenRaw;
  const openHistory = viewJsonContext?.onOpenHistory ?? encounterContext?.resourceHistoryPanel.openHistory;
  const resourceType = payload?.resourceType;
  const resourceId = payload?.id;
  const canViewHistory = !isSimulation && Boolean(resourceType && resourceId && openHistory);
  const handleViewJson = () => {
    menuActions.onClose();
    if (payload && handleOpenRaw) {
      handleOpenRaw(payload);
    }
  };
  const handleViewHistory = () => {
    menuActions.onClose();
    if (!resourceType || !resourceId || !payload || !openHistory) {
      return;
    }
    openHistory({
      resourceType,
      resourceId,
      sourcePayload: payload,
      context: historyContext
    });
  };
  return /* @__PURE__ */ jsxs4(Fragment2, { children: [
    /* @__PURE__ */ jsx12(
      IconButton,
      {
        size: "small",
        "aria-label": t("emr.renderers.actions.resourceActions", "resource actions"),
        onClick: menuActions.onOpen,
        children: /* @__PURE__ */ jsx12(Icon, { icon: "eva:more-horizontal-fill", width: 18, height: 18 })
      }
    ),
    /* @__PURE__ */ jsx12(
      Popover,
      {
        open: menuActions.open,
        anchorEl: menuActions.anchorEl,
        onClose: menuActions.onClose,
        slotProps: { arrow: { placement: "right-top" } },
        children: /* @__PURE__ */ jsxs4(MenuList, { children: [
          /* @__PURE__ */ jsxs4(MenuItem, { onClick: handleViewJson, disabled: !handleOpenRaw || !payload, children: [
            /* @__PURE__ */ jsx12(Icon, { icon: "solar:file-text-bold" }),
            t("emr.renderers.actions.viewJson", "View JSON")
          ] }),
          !isSimulation && /* @__PURE__ */ jsxs4(MenuItem, { onClick: handleViewHistory, disabled: !canViewHistory, children: [
            /* @__PURE__ */ jsx12(Icon, { icon: "solar:clock-circle-bold" }),
            t("emr.renderers.actions.viewHistory", "View History")
          ] })
        ] })
      }
    )
  ] });
}

// src/claim-viewer/claim-viewer.tsx
import { Fragment as Fragment3, jsx as jsx13, jsxs as jsxs5 } from "react/jsx-runtime";
function ClaimViewer({
  claimDetail,
  onOpenRaw
}) {
  const t = useLabels();
  const avatarLabel = (claimDetail?.nama_pasien || "\u2014").split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase();
  const billing = claimDetail?.c2?.billing_group || {};
  const upgradeKelasMap = {
    kelas_1: "Kelas 1",
    kelas_2: "Kelas 2",
    vip: "Kelas VIP",
    vvip: "Kelas VVIP"
  };
  const upgradeClassNarrative = claimDetail?.c2?.upgrade_class_class ? upgradeKelasMap[claimDetail.c2.upgrade_class_class] || claimDetail.c2.upgrade_class_class : "-";
  const dischargeStatusMap = {
    "1": "Atas Persetujuan Dokter",
    "2": "Dirujuk",
    "3": "Pulang Paksa",
    "4": "Meninggal",
    "5": "Lain-lain"
  };
  const dischargeStatusNarrative = claimDetail?.discharge_status ? dischargeStatusMap[claimDetail.discharge_status] || claimDetail.discharge_status : "-";
  const kodeTarifMap = {
    RSCM: "KELAS A RSCM",
    RSPON: "KELAS A RSPON",
    RSJP: "KELAS A RSJP",
    RSAB: "KELAS A RSAB",
    AP: "KELAS A PEMERINTAH",
    AS: "KELAS A SWASTA",
    BP: "KELAS B PEMERINTAH",
    BS: "KELAS B SWASTA",
    CP: "KELAS C PEMERINTAH",
    CS: "KELAS C SWASTA",
    DP: "KELAS D PEMERINTAH",
    DS: "KELAS D SWASTA"
  };
  const kodeTarifNarrative = claimDetail?.kode_tarif ? kodeTarifMap[claimDetail.kode_tarif] || claimDetail.kode_tarif : "-";
  const caraMasukMap = {
    "hosp-trans": "Rujukan dari rumah sakit lain",
    emd: "Dari unit gawat darurat",
    outp: "Dari unit rawat jalan",
    born: "Lahir di rumah sakit",
    gp: "Rujukan dari dokter umum",
    mp: "Rujukan dari dokter spesialis",
    nursing: "Dari panti jompo",
    psych: "Dari rumah sakit jiwa",
    rehab: "Dari fasilitas rehabilitasi",
    other: "Lainnya"
  };
  const caraMasukNarrative = claimDetail?.c2?.cara_masuk ? caraMasukMap[claimDetail.c2.cara_masuk] || claimDetail.c2.cara_masuk : "-";
  const billingOrder = [
    // Row 1
    { key: "procedure_amt", label: "Prosedur Non Bedah" },
    { key: "surgical_amt", label: "Prosedur Bedah" },
    { key: "consul_amt", label: "Konsultasi" },
    // Row 2
    { key: "expert_amt", label: "Tenaga Ahli" },
    { key: "nursing_amt", label: "Keperawatan" },
    { key: "ancillary_amt", label: "Penunjang" },
    // Row 3
    { key: "radiology_amt", label: "Radiologi" },
    { key: "laboratory_amt", label: "Laboratorium" },
    { key: "blood_amt", label: "Pelayanan Darah" },
    // Row 4
    { key: "rehab_amt", label: "Rehabilitasi" },
    { key: "room_amt", label: "Kamar / Akomodasi" },
    { key: "intensive_amt", label: "Rawat Intensif" },
    // Row 5
    { key: "drug_amt", label: "Obat" },
    { key: "drug_chronic_amt", label: "Obat Kronis" },
    { key: "drug_chemo_amt", label: "Obat Kemoterapi" },
    // Row 6
    { key: "device_amt", label: "Alkes" },
    { key: "consumable_amt", label: "BMHP" },
    { key: "device_rent_amt", label: "Sewa Alat" }
  ];
  const orderedBillingItems = billingOrder.map((item) => ({
    ...item,
    value: billing[item.key]
  })).filter((item) => item.value !== void 0 && item.value !== null && item.value !== "");
  return /* @__PURE__ */ jsx13(Card, { sx: { mb: 2, borderRadius: 2 }, children: /* @__PURE__ */ jsxs5(CardContent, { children: [
    /* @__PURE__ */ jsxs5(
      Box5,
      {
        sx: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", px: 2 },
        children: [
          /* @__PURE__ */ jsxs5(
            Box5,
            {
              sx: {
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "1fr 1fr" },
                gap: 2
              },
              children: [
                /* @__PURE__ */ jsxs5(Stack, { direction: "row", spacing: 2, alignItems: "center", children: [
                  /* @__PURE__ */ jsx13(Avatar, { sx: { bgcolor: "primary.main" }, children: avatarLabel }),
                  /* @__PURE__ */ jsxs5(Box5, { children: [
                    /* @__PURE__ */ jsx13(Typography3, { variant: "h6", children: claimDetail.nama_pasien }),
                    /* @__PURE__ */ jsxs5(
                      Box5,
                      {
                        sx: {
                          display: "grid",
                          gridTemplateColumns: "auto 1fr",
                          gap: 0.5,
                          mt: 0.5,
                          alignItems: "center"
                        },
                        children: [
                          /* @__PURE__ */ jsx13(Typography3, { variant: "caption", color: "text.secondary", sx: { textAlign: "left" }, children: t("claim.noSep", "No SEP") }),
                          /* @__PURE__ */ jsxs5(Box5, { sx: { display: "flex", alignItems: "center" }, children: [
                            ":",
                            " ",
                            claimDetail?.sep ? /* @__PURE__ */ jsx13(CopyableChip, { value: claimDetail.sep }) : /* @__PURE__ */ jsx13(Typography3, { variant: "caption", color: "text.secondary", children: "-" })
                          ] }),
                          /* @__PURE__ */ jsx13(Typography3, { variant: "caption", color: "text.secondary", sx: { textAlign: "left" }, children: t("claim.noPeserta", "No Peserta") }),
                          /* @__PURE__ */ jsxs5(Box5, { sx: { display: "flex", alignItems: "center" }, children: [
                            ":",
                            " ",
                            claimDetail?.nokartu ? /* @__PURE__ */ jsx13(CopyableChip, { value: claimDetail.nokartu }) : /* @__PURE__ */ jsx13(Typography3, { variant: "caption", color: "text.secondary", children: "-" })
                          ] })
                        ]
                      }
                    )
                  ] })
                ] }),
                /* @__PURE__ */ jsxs5(
                  Box5,
                  {
                    sx: {
                      display: "grid",
                      gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "1fr 1fr 1fr" },
                      gap: 2
                    },
                    children: [
                      /* @__PURE__ */ jsxs5(Box5, { sx: { mt: 1 }, children: [
                        /* @__PURE__ */ jsx13(Typography3, { variant: "caption", color: "text.secondary", children: t("claim.birthDate", "TANGGAL LAHIR") }),
                        /* @__PURE__ */ jsx13(Typography3, { variant: "body2", children: claimDetail.birth_date ? /* @__PURE__ */ jsx13(DateTime, { date: claimDetail.birth_date, format: formatPatterns.date }) : "-" })
                      ] }),
                      /* @__PURE__ */ jsxs5(Box5, { sx: { mt: 1 }, children: [
                        /* @__PURE__ */ jsx13(Typography3, { variant: "caption", color: "text.secondary", children: t("claim.age", "UMUR") }),
                        /* @__PURE__ */ jsxs5(Typography3, { variant: "body2", children: [
                          claimDetail.umur_tahun,
                          " ",
                          t("claim.years", "TAHUN")
                        ] })
                      ] }),
                      /* @__PURE__ */ jsxs5(Box5, { sx: { mt: 1 }, children: [
                        /* @__PURE__ */ jsx13(Typography3, { variant: "caption", color: "text.secondary", children: t("claim.gender", "JENIS KELAMIN") }),
                        /* @__PURE__ */ jsx13(Typography3, { variant: "body2", children: claimDetail.sex === "1" ? t("claim.genderMale", "Laki-laki") : claimDetail.sex === "2" ? t("claim.genderFemale", "Perempuan") : "-" })
                      ] })
                    ]
                  }
                )
              ]
            }
          ),
          /* @__PURE__ */ jsx13(Stack, { direction: "row", spacing: 1, alignItems: "center", children: /* @__PURE__ */ jsx13(
            ResourceActionsMenu,
            {
              payload: claimDetail,
              onOpen: () => onOpenRaw?.(claimDetail)
            }
          ) })
        ]
      }
    ),
    /* @__PURE__ */ jsx13(Divider, { sx: { my: 2 } }),
    /* @__PURE__ */ jsxs5(Box5, { id: "claim-kunjungan", children: [
      /* @__PURE__ */ jsx13(Box5, { sx: { px: 2 }, children: /* @__PURE__ */ jsx13(Typography3, { color: "primary", variant: "h6", children: t("claim.visitInfo", "Informasi Kunjungan") }) }),
      /* @__PURE__ */ jsxs5(Box5, { sx: { display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2 }, children: [
        /* @__PURE__ */ jsx13(Paper, { sx: { px: 2 }, children: /* @__PURE__ */ jsxs5(Box5, { sx: { mt: 1 }, children: [
          /* @__PURE__ */ jsx13(Typography3, { variant: "caption", color: "text.secondary", children: t("claim.treatmentType", "JENIS RAWAT") }),
          /* @__PURE__ */ jsx13(Typography3, { variant: "body2", children: claimDetail.ptd == "2" ? t("claim.outpatient", "Rawat Jalan") : claimDetail.ptd == "1" ? t("claim.inpatient", "Rawat Inap") : "-" })
        ] }) }),
        /* @__PURE__ */ jsx13(Paper, { sx: { px: 2 }, children: /* @__PURE__ */ jsxs5(
          Box5,
          {
            sx: { display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2 },
            children: [
              /* @__PURE__ */ jsxs5(Box5, { children: [
                /* @__PURE__ */ jsx13(Typography3, { variant: "caption", color: "text.secondary", children: t("claim.treatmentPeriod", "WAKTU PERAWATAN") }),
                /* @__PURE__ */ jsxs5(Typography3, { variant: "body2", children: [
                  claimDetail.admission_date ? /* @__PURE__ */ jsx13(DateTime, { date: claimDetail.admission_date, format: formatPatterns.date }) : "-",
                  " ",
                  "-",
                  " ",
                  claimDetail.discharge_date ? /* @__PURE__ */ jsx13(DateTime, { date: claimDetail.discharge_date, format: formatPatterns.date }) : "-"
                ] })
              ] }),
              /* @__PURE__ */ jsxs5(Box5, { children: [
                /* @__PURE__ */ jsx13(Typography3, { variant: "caption", color: "text.secondary", children: t("claim.los", "LOS") }),
                /* @__PURE__ */ jsxs5(Typography3, { variant: "body2", children: [
                  claimDetail.los,
                  " ",
                  t("claim.days", "hari")
                ] })
              ] })
            ]
          }
        ) }),
        /* @__PURE__ */ jsx13(Paper, { sx: { px: 2 }, children: /* @__PURE__ */ jsxs5(Box5, { children: [
          /* @__PURE__ */ jsx13(Typography3, { variant: "caption", color: "text.secondary", children: t("claim.admitSource", "CARA MASUK") }),
          /* @__PURE__ */ jsx13(Typography3, { variant: "body2", children: caraMasukNarrative })
        ] }) }),
        /* @__PURE__ */ jsx13(Paper, { sx: { px: 2 }, children: /* @__PURE__ */ jsxs5(
          Box5,
          {
            sx: { display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2 },
            children: [
              claimDetail.umur_hari <= 28 && /* @__PURE__ */ jsxs5(Box5, { children: [
                /* @__PURE__ */ jsx13(Typography3, { variant: "caption", color: "text.secondary", children: t("claim.birthWeight", "BERAT LAHIR") }),
                /* @__PURE__ */ jsxs5(Typography3, { variant: "body2", children: [
                  fNumber(claimDetail.birth_weight),
                  " ",
                  t("claim.gram", "gram")
                ] })
              ] }),
              /* @__PURE__ */ jsxs5(Box5, { children: [
                /* @__PURE__ */ jsx13(Typography3, { variant: "caption", color: "text.secondary", children: t("claim.entitledClass", "KELAS HAK") }),
                /* @__PURE__ */ jsxs5(Typography3, { variant: "body2", children: [
                  t("claim.classPrefix", "Kelas"),
                  " ",
                  claimDetail.kelas_rawat
                ] })
              ] })
            ]
          }
        ) }),
        claimDetail.c2.upgrade_class_ind == "1" && /* @__PURE__ */ jsxs5(Fragment3, { children: [
          /* @__PURE__ */ jsx13(Paper, { sx: { px: 2 }, children: /* @__PURE__ */ jsxs5(Box5, { children: [
            /* @__PURE__ */ jsx13(Typography3, { variant: "caption", color: "text.secondary", children: t("claim.upgradeClass", "NAIK KELAS") }),
            /* @__PURE__ */ jsx13(Typography3, { variant: "body2", children: upgradeClassNarrative })
          ] }) }),
          /* @__PURE__ */ jsx13(Paper, { sx: { px: 2 }, children: /* @__PURE__ */ jsxs5(Box5, { children: [
            /* @__PURE__ */ jsx13(Typography3, { variant: "caption", color: "text.secondary", children: t("claim.upgradeClassDays", "LAMA HARI NAIK KELAS") }),
            /* @__PURE__ */ jsxs5(Typography3, { variant: "body2", children: [
              fNumber(claimDetail.c2.upgrade_class_los),
              " ",
              t("claim.days", "hari")
            ] })
          ] }) })
        ] }),
        claimDetail.c2.ventilator?.use_ind == "1" && /* @__PURE__ */ jsxs5(Fragment3, { children: [
          /* @__PURE__ */ jsx13(Paper, { sx: { px: 2 }, children: /* @__PURE__ */ jsxs5(Box5, { children: [
            /* @__PURE__ */ jsx13(Typography3, { variant: "caption", color: "text.secondary", children: t("claim.ventilator", "VENTILATOR") }),
            /* @__PURE__ */ jsxs5(Typography3, { variant: "body2", children: [
              fDateTime(claimDetail.c2.ventilator?.start_dttm),
              " -",
              " ",
              fDateTime(claimDetail.c2.ventilator?.stop_dttm)
            ] })
          ] }) }),
          /* @__PURE__ */ jsx13(Paper, { sx: { px: 2 }, children: /* @__PURE__ */ jsxs5(Box5, { children: [
            /* @__PURE__ */ jsx13(Typography3, { variant: "caption", color: "text.secondary", children: t("claim.intensiveCare", "RAWAT INTENSIF") }),
            /* @__PURE__ */ jsxs5(Typography3, { variant: "body2", children: [
              fNumber(claimDetail.icu_los),
              " ",
              t("claim.days", "hari")
            ] })
          ] }) })
        ] }),
        /* @__PURE__ */ jsx13(Paper, { sx: { px: 2 }, children: /* @__PURE__ */ jsxs5(Box5, { sx: { mt: 1 }, children: [
          /* @__PURE__ */ jsx13(Typography3, { variant: "caption", color: "text.secondary", children: t("claim.dpjp", "DPJP") }),
          /* @__PURE__ */ jsx13(Typography3, { variant: "body2", children: claimDetail.dpjp })
        ] }) }),
        /* @__PURE__ */ jsx13(Paper, { sx: { px: 2 }, children: /* @__PURE__ */ jsxs5(Box5, { sx: { mt: 1 }, children: [
          /* @__PURE__ */ jsx13(Typography3, { variant: "caption", color: "text.secondary", children: t("claim.dischargeStatus", "CARA PULANG") }),
          /* @__PURE__ */ jsx13(Typography3, { variant: "body2", children: dischargeStatusNarrative })
        ] }) }),
        /* @__PURE__ */ jsx13(Paper, { sx: { px: 2 }, children: /* @__PURE__ */ jsxs5(Box5, { sx: { mt: 1 }, children: [
          /* @__PURE__ */ jsx13(Typography3, { variant: "caption", color: "text.secondary", children: t("claim.tariffType", "JENIS TARIF") }),
          /* @__PURE__ */ jsxs5(Typography3, { variant: "body2", children: [
            t("claim.tariffPrefix", "TARIF"),
            " ",
            kodeTarifNarrative
          ] })
        ] }) })
      ] })
    ] }),
    /* @__PURE__ */ jsx13(Divider, { sx: { my: 2 } }),
    /* @__PURE__ */ jsxs5(Box5, { id: "claim-inacbg", children: [
      /* @__PURE__ */ jsx13(Box5, { sx: { px: 2 }, children: /* @__PURE__ */ jsx13(Typography3, { color: "primary", variant: "h6", children: t("claim.inacbgDetail", "Detail INACBG") }) }),
      /* @__PURE__ */ jsxs5(Box5, { children: [
        /* @__PURE__ */ jsx13(Paper, { sx: { px: 2, mt: 1 }, children: /* @__PURE__ */ jsxs5(Box5, { sx: { mt: 1 }, children: [
          /* @__PURE__ */ jsx13(Typography3, { variant: "caption", color: "text.secondary", children: t("claim.diagnosis", "DIAGNOSA") }),
          claimDetail.diaglist_expanded && claimDetail.diaglist_expanded.length > 0 ? /* @__PURE__ */ jsx13(Box5, { sx: { mt: 0.5 }, children: claimDetail.diaglist_expanded.map((diag, idx) => /* @__PURE__ */ jsx13(Typography3, { variant: "body2", component: "div", sx: { mb: 0.5 }, children: diag.display || diag.code ? /* @__PURE__ */ jsxs5(Fragment3, { children: [
            diag.display,
            " ",
            diag.code && /* @__PURE__ */ jsx13(CopyableChip, { value: diag.code }),
            " ",
            /* @__PURE__ */ jsx13(Typography3, { variant: "body2", component: "span", color: "textSecondary", children: diag.rank == 1 ? t("claim.primary", "primary") : t("claim.secondary", "secondary") })
          ] }) : "-" }, idx)) }) : /* @__PURE__ */ jsx13(Typography3, { variant: "body2", children: "-" })
        ] }) }),
        /* @__PURE__ */ jsx13(Paper, { sx: { px: 2, mt: 3 }, children: /* @__PURE__ */ jsxs5(Box5, { sx: { mt: 1 }, children: [
          /* @__PURE__ */ jsx13(Typography3, { variant: "caption", color: "text.secondary", children: t("claim.procedure", "PROSEDUR") }),
          claimDetail.proclist_expanded && claimDetail.proclist_expanded.length > 0 ? /* @__PURE__ */ jsx13(Box5, { sx: { mt: 0.5 }, children: claimDetail.proclist_expanded.map((proc, idx) => /* @__PURE__ */ jsxs5(Typography3, { variant: "body2", component: "div", sx: { mb: 0.5 }, children: [
            proc.display,
            " ",
            /* @__PURE__ */ jsx13(CopyableChip, { value: proc.code })
          ] }, idx)) }) : /* @__PURE__ */ jsx13(Typography3, { variant: "body2", children: "-" })
        ] }) })
      ] }),
      /* @__PURE__ */ jsxs5(Box5, { sx: { mt: 2, display: "flex", justifyContent: "space-between", gap: 2 }, children: [
        /* @__PURE__ */ jsx13(Paper, { sx: { px: 2 }, children: /* @__PURE__ */ jsxs5(Box5, { sx: { mt: 1 }, children: [
          /* @__PURE__ */ jsx13(Typography3, { variant: "caption", color: "text.secondary", children: t("claim.inacbg", "INACBG") }),
          /* @__PURE__ */ jsx13(Box5, { sx: { mt: 0, display: "flex", gap: 1 }, children: /* @__PURE__ */ jsxs5(Typography3, { variant: "body2", component: "div", children: [
            claimDetail.deskripsi_inacbg,
            " ",
            /* @__PURE__ */ jsx13(CopyableChip, { value: claimDetail.inacbg })
          ] }) })
        ] }) }),
        /* @__PURE__ */ jsx13(Paper, { sx: { px: 2, textAlign: "right" }, children: /* @__PURE__ */ jsxs5(Box5, { sx: { mt: 1 }, children: [
          /* @__PURE__ */ jsx13(Typography3, { variant: "caption", color: "text.secondary", children: t("claim.valueIdr", "NILAI IDR") }),
          /* @__PURE__ */ jsx13(Typography3, { variant: "body1", children: fNumber(claimDetail.tarif_inacbg) })
        ] }) })
      ] }),
      claimDetail.sp != "None" && /* @__PURE__ */ jsxs5(Box5, { sx: { mt: 0.5, display: "flex", justifyContent: "space-between", gap: 2 }, children: [
        /* @__PURE__ */ jsx13(Paper, { sx: { px: 2 }, children: /* @__PURE__ */ jsx13(Box5, { sx: { mt: 0, display: "flex", gap: 1 }, children: /* @__PURE__ */ jsxs5(Typography3, { variant: "body2", children: [
          claimDetail.deskripsi_sp || "-",
          " ",
          claimDetail.sp && /* @__PURE__ */ jsx13(Tag, { variant: "soft", children: claimDetail.sp })
        ] }) }) }),
        /* @__PURE__ */ jsx13(Paper, { sx: { px: 2, textAlign: "right" }, children: /* @__PURE__ */ jsx13(Box5, { sx: { mt: 0 }, children: /* @__PURE__ */ jsx13(Typography3, { variant: "body1", children: fNumber(claimDetail.tarif_sp) }) }) })
      ] }),
      claimDetail.sr != "None" && /* @__PURE__ */ jsxs5(Box5, { sx: { mt: 0.5, display: "flex", justifyContent: "space-between", gap: 2 }, children: [
        /* @__PURE__ */ jsx13(Paper, { sx: { px: 2 }, children: /* @__PURE__ */ jsx13(Box5, { sx: { mt: 0, display: "flex", gap: 1 }, children: /* @__PURE__ */ jsxs5(Typography3, { variant: "body2", children: [
          claimDetail.deskripsi_sr || "-",
          " ",
          claimDetail.sr && /* @__PURE__ */ jsx13(Tag, { variant: "soft", children: claimDetail.sr })
        ] }) }) }),
        /* @__PURE__ */ jsx13(Paper, { sx: { px: 2, textAlign: "right" }, children: /* @__PURE__ */ jsx13(Box5, { sx: { mt: 0 }, children: /* @__PURE__ */ jsx13(Typography3, { variant: "body1", children: fNumber(claimDetail.tarif_sr) }) }) })
      ] }),
      claimDetail.sd != "None" && /* @__PURE__ */ jsxs5(Box5, { sx: { mt: 0.5, display: "flex", justifyContent: "space-between", gap: 2 }, children: [
        /* @__PURE__ */ jsx13(Paper, { sx: { px: 2 }, children: /* @__PURE__ */ jsx13(Box5, { sx: { mt: 0, display: "flex", gap: 1 }, children: /* @__PURE__ */ jsxs5(Typography3, { variant: "body2", children: [
          claimDetail.deskripsi_sd || "-",
          " ",
          claimDetail.sd && /* @__PURE__ */ jsx13(Tag, { variant: "soft", children: claimDetail.sd })
        ] }) }) }),
        /* @__PURE__ */ jsx13(Paper, { sx: { px: 2, textAlign: "right" }, children: /* @__PURE__ */ jsx13(Box5, { sx: { mt: 0 }, children: /* @__PURE__ */ jsx13(Typography3, { variant: "body1", children: fNumber(claimDetail.tarif_sd) }) }) })
      ] }),
      claimDetail.si != "None" && /* @__PURE__ */ jsxs5(Box5, { sx: { mt: 0.5, display: "flex", justifyContent: "space-between", gap: 2 }, children: [
        /* @__PURE__ */ jsx13(Paper, { sx: { px: 2 }, children: /* @__PURE__ */ jsx13(Box5, { sx: { mt: 0, display: "flex", gap: 1 }, children: /* @__PURE__ */ jsxs5(Typography3, { variant: "body2", children: [
          claimDetail.deskripsi_si || "-",
          " ",
          claimDetail.si && /* @__PURE__ */ jsx13(Tag, { variant: "soft", children: claimDetail.si })
        ] }) }) }),
        /* @__PURE__ */ jsx13(Paper, { sx: { px: 2, textAlign: "right" }, children: /* @__PURE__ */ jsx13(Box5, { sx: { mt: 0 }, children: /* @__PURE__ */ jsx13(Typography3, { variant: "body1", children: fNumber(claimDetail.tarif_si) }) }) })
      ] }),
      claimDetail.subacute != "None" && /* @__PURE__ */ jsxs5(Box5, { sx: { mt: 0.5, display: "flex", justifyContent: "space-between", gap: 2 }, children: [
        /* @__PURE__ */ jsx13(Paper, { sx: { px: 2 }, children: /* @__PURE__ */ jsx13(Box5, { sx: { mt: 0, display: "flex", gap: 1 }, children: /* @__PURE__ */ jsxs5(Typography3, { variant: "body2", children: [
          t("claim.subacute", "SUB ACUTE"),
          " (",
          t("claim.adlScore", "ADL SCORE"),
          " ",
          claimDetail.adl1 || "-",
          ")",
          " ",
          claimDetail.subacute && /* @__PURE__ */ jsx13(Tag, { variant: "soft", children: claimDetail.subacute })
        ] }) }) }),
        /* @__PURE__ */ jsx13(Paper, { sx: { px: 2, textAlign: "right" }, children: /* @__PURE__ */ jsx13(Box5, { sx: { mt: 0 }, children: /* @__PURE__ */ jsx13(Typography3, { variant: "body1", children: fNumber(claimDetail.tarif_subacute) }) }) })
      ] }),
      claimDetail.chronic != "None" && /* @__PURE__ */ jsxs5(Box5, { sx: { mt: 0.5, display: "flex", justifyContent: "space-between", gap: 2 }, children: [
        /* @__PURE__ */ jsx13(Paper, { sx: { px: 2 }, children: /* @__PURE__ */ jsx13(Box5, { sx: { mt: 0, display: "flex", gap: 1 }, children: /* @__PURE__ */ jsxs5(Typography3, { variant: "body2", children: [
          t("claim.chronic", "CHRONIC"),
          " (",
          t("claim.adlScore", "ADL SCORE"),
          " ",
          claimDetail.adl2 || "-",
          ")",
          " ",
          claimDetail.chronic && /* @__PURE__ */ jsx13(Tag, { variant: "soft", children: claimDetail.chronic })
        ] }) }) }),
        /* @__PURE__ */ jsx13(Paper, { sx: { px: 2, textAlign: "right" }, children: /* @__PURE__ */ jsx13(Box5, { sx: { mt: 0 }, children: /* @__PURE__ */ jsx13(Typography3, { variant: "body1", children: fNumber(claimDetail.tarif_chronic) }) }) })
      ] }),
      /* @__PURE__ */ jsx13(Paper, { sx: { px: 2 }, children: /* @__PURE__ */ jsxs5(Box5, { sx: { mt: 3, textAlign: "right" }, children: [
        /* @__PURE__ */ jsx13(Typography3, { variant: "caption", color: "text.secondary", children: t("claim.totalClaimIdr", "TOTAL KLAIM IDR") }),
        /* @__PURE__ */ jsx13(Typography3, { variant: "h6", children: fNumber(claimDetail.total_tarif) })
      ] }) })
    ] }),
    /* @__PURE__ */ jsx13(Divider, { sx: { my: 2 } }),
    /* @__PURE__ */ jsxs5(Box5, { id: "claim-billing", children: [
      /* @__PURE__ */ jsx13(Box5, { sx: { px: 2 }, children: /* @__PURE__ */ jsx13(Typography3, { color: "primary", variant: "h6", children: t("claim.billing", "Billing") }) }),
      /* @__PURE__ */ jsx13(Box5, { sx: { mt: 2 }, children: /* @__PURE__ */ jsxs5(Paper, { sx: { px: 2 }, children: [
        /* @__PURE__ */ jsx13(Box5, { children: orderedBillingItems.length > 0 ? /* @__PURE__ */ jsx13(Grid, { container: true, columnSpacing: 2, rowSpacing: 1, children: orderedBillingItems.map((item) => /* @__PURE__ */ jsx13(Grid, { size: { xs: 12, sm: 6, md: 4, lg: 4 }, children: /* @__PURE__ */ jsxs5(
          Box5,
          {
            sx: (theme) => ({
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              borderBottom: 1,
              borderWidth: 0.5,
              borderColor: theme.palette.divider
            }),
            children: [
              /* @__PURE__ */ jsx13(
                Box5,
                {
                  sx: {
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap"
                  },
                  children: /* @__PURE__ */ jsx13(Typography3, { variant: "body2", children: item.label })
                }
              ),
              /* @__PURE__ */ jsx13(Typography3, { variant: "body2", children: fNumber(item.value) })
            ]
          }
        ) }, item.key)) }) : /* @__PURE__ */ jsx13(Typography3, { variant: "body2", color: "text.secondary", children: t("claim.noBillingGroupData", "No billing group data") }) }),
        /* @__PURE__ */ jsxs5(Box5, { sx: { mt: 3, textAlign: "right" }, children: [
          /* @__PURE__ */ jsx13(Typography3, { variant: "caption", color: "text.secondary", children: t("claim.totalBillingIdr", "TOTAL BILLING IDR") }),
          /* @__PURE__ */ jsx13(Typography3, { variant: "h6", children: fNumber(claimDetail.tarif_rs) })
        ] })
      ] }) })
    ] })
  ] }) });
}

// src/integrated-viewer/integrated-viewer.tsx
import {
  lazy as lazy3,
  useRef as useRef6,
  useMemo as useMemo13,
  useState as useState30,
  Activity,
  Suspense as Suspense3,
  useEffect as useEffect10,
  useCallback as useCallback13
} from "react";
import Box49 from "@mui/material/Box";
import Menu from "@mui/material/Menu";
import Paper11 from "@mui/material/Paper";
import Button12 from "@mui/material/Button";
import Tooltip8 from "@mui/material/Tooltip";
import Divider18 from "@mui/material/Divider";
import { alpha as alpha8 } from "@mui/material/styles";
import MenuItem2 from "@mui/material/MenuItem";
import Skeleton from "@mui/material/Skeleton";
import IconButton13 from "@mui/material/IconButton";
import Typography44 from "@mui/material/Typography";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText2 from "@mui/material/ListItemText";
import ListItemButton3 from "@mui/material/ListItemButton";
import CircularProgress4 from "@mui/material/CircularProgress";

// src/integrated-viewer/emr-detail/emr-detail.tsx
import { memo, lazy as lazy2, useState as useState22, Suspense as Suspense2, useCallback as useCallback9 } from "react";
import Box39 from "@mui/material/Box";
import Card13 from "@mui/material/Card";
import Typography35 from "@mui/material/Typography";
import CardContent13 from "@mui/material/CardContent";

// src/integrated-viewer/emr-detail/components/soap-card.tsx
import Stack6 from "@mui/material/Stack";
import Divider5 from "@mui/material/Divider";
import Typography23 from "@mui/material/Typography";
import AccordionDetails2 from "@mui/material/AccordionDetails";
import AccordionSummary2 from "@mui/material/AccordionSummary";
import Accordion2, { accordionClasses as accordionClasses2 } from "@mui/material/Accordion";

// src/integrated-viewer/emr-detail/components/soap-section.tsx
import Box26 from "@mui/material/Box";
import Typography22 from "@mui/material/Typography";

// src/integrated-viewer/emr-detail/components/resource-renderer.tsx
import Box25 from "@mui/material/Box";
import Typography21 from "@mui/material/Typography";

// src/integrated-viewer/emr-detail/components/renderers/spri-renderer.tsx
import Box10 from "@mui/material/Box";
import Typography6 from "@mui/material/Typography";

// src/integrated-viewer/emr-detail/components/document-tte-section.tsx
import Box8 from "@mui/material/Box";
import Typography5 from "@mui/material/Typography";

// src/integrated-viewer/emr-detail/components/tte-status-label.tsx
import Box6 from "@mui/material/Box";
import Tooltip2 from "@mui/material/Tooltip";
import CircularProgress from "@mui/material/CircularProgress";
import { jsx as jsx14, jsxs as jsxs6 } from "react/jsx-runtime";
var STATUS_CONFIG = {
  checking: {
    labelKey: "emr.docs.tteStatusChecking",
    defaultLabel: "Memeriksa...",
    color: "default",
    icon: "solar:clock-circle-bold",
    clickable: false
  },
  creating: {
    labelKey: "emr.docs.tteStatusCreating",
    defaultLabel: "Membuat TTE...",
    color: "info",
    icon: "solar:clock-circle-bold",
    clickable: false
  },
  none: {
    labelKey: "emr.docs.tteStatusNone",
    defaultLabel: "Buat TTE",
    color: "warning",
    icon: "solar:danger-triangle-bold",
    clickable: false
  },
  unsigned: {
    labelKey: "emr.docs.tteStatusUnsigned",
    defaultLabel: "Belum TTE",
    color: "warning",
    icon: "solar:smartphone-2-bold",
    clickable: false
  },
  inCart: {
    labelKey: "emr.docs.tteStatusInCart",
    defaultLabel: "Dalam Bulk TTE",
    color: "info",
    icon: "solar:bill-list-bold",
    clickable: false
  },
  signed: {
    labelKey: "emr.docs.tteStatusSigned",
    defaultLabel: "Sudah TTE",
    color: "success",
    icon: "solar:check-circle-bold",
    clickable: true
  }
};
function TteStatusLabel({
  status,
  createEnabled = true,
  contentChanged = false,
  onVerify
}) {
  const t = useLabels();
  const { enabled: isTteSigningEnabled } = useTte();
  const displayStatus = status === "none" && !isTteSigningEnabled ? "unsigned" : status;
  const config = STATUS_CONFIG[displayStatus];
  const isLoading = status === "checking" || status === "creating";
  const createUnavailable = status === "none" && !createEnabled && isTteSigningEnabled;
  const showContentChanged = status === "signed" && contentChanged;
  const isClickable = config.clickable && Boolean(onVerify);
  const handleClick = () => {
    if (status === "signed" && onVerify) {
      onVerify();
    }
  };
  return /* @__PURE__ */ jsxs6(Box6, { sx: { display: "inline-flex", alignItems: "center", gap: 0.75, flexWrap: "wrap" }, children: [
    /* @__PURE__ */ jsx14(
      Tag,
      {
        variant: "soft",
        color: createUnavailable ? "default" : config.color,
        onClick: createUnavailable ? void 0 : isClickable ? handleClick : void 0,
        startIcon: isLoading ? /* @__PURE__ */ jsx14(Box6, { component: "span", sx: { display: "inline-flex", lineHeight: 0 }, children: /* @__PURE__ */ jsx14(CircularProgress, { size: 14 }) }) : /* @__PURE__ */ jsx14(Icon, { icon: config.icon }),
        sx: {
          cursor: createUnavailable ? "default" : isClickable ? "pointer" : "default"
        },
        children: createUnavailable ? t("emr.docs.tteUnavailable", "TTE tidak tersedia") : t(config.labelKey, config.defaultLabel)
      }
    ),
    showContentChanged && /* @__PURE__ */ jsx14(Tooltip2, { title: t("emr.docs.documentChangedAfterTte", "Dokumen berubah setelah TTE."), children: /* @__PURE__ */ jsx14(
      Tag,
      {
        variant: "soft",
        color: "warning",
        startIcon: /* @__PURE__ */ jsx14(Icon, { icon: "solar:danger-triangle-bold" }),
        children: t("emr.docs.hasChanges", "Ada perubahan")
      }
    ) })
  ] });
}

// src/integrated-viewer/emr-detail/hooks/use-provenance.ts
import { useQuery } from "@tanstack/react-query";
import { useRef as useRef2, useMemo, useState as useState9, useEffect as useEffect2, useCallback as useCallback7 } from "react";

// src/shared/types/provenance.ts
var PROVENANCE_ENSURE_RESOURCE_TYPES = [
  "Composition",
  "ServiceRequest",
  "DocumentReference",
  "DiagnosticReport"
];

// src/shared/constants/terminology.ts
var KEMKES_TERMINOLOGY_SYSTEM = "http://terminology.kemkes.go.id";
var CLINICAL_IMPRESSION_ASSESSMENT_CODE = "TK000056";
var KEMKES_SPRI_REQUEST_CODE = "spri";
var KEMKES_SURAT_PENGANTAR_RUJUKAN_OBSERVATION_CODE = "OC000034";

// src/integrated-viewer/utils/soap-mapper.ts
function isChiefComplaint(condition) {
  const category = condition.category?.[0];
  const catCode = category?.coding?.[0]?.code || "";
  const catDisplay = (category?.coding?.[0]?.display || category?.text || "").toLowerCase();
  const codeDisplay = (condition.code?.coding?.[0]?.display || "").toLowerCase();
  const tags = condition.meta?.tag || [];
  const hasComplaintTag = tags.some(
    (t) => (t.code || "").toLowerCase() === "chief-complaint" || (t.display || "").toLowerCase().includes("complaint")
  );
  return catCode === "complaint" || catDisplay.includes("complaint") || codeDisplay.includes("chief complaint") || codeDisplay.includes("keluhan utama") || hasComplaintTag;
}
function isHPI(clinicalImpression) {
  const description = (clinicalImpression.description || clinicalImpression.summary || "").toLowerCase();
  const codeDisplay = (clinicalImpression.code?.coding?.[0]?.display || "").toLowerCase();
  const tags = clinicalImpression.meta?.tag || [];
  const hasHPITag = tags.some(
    (t) => (t.code || "").toLowerCase().includes("hpi") || (t.display || "").toLowerCase().includes("history-of-present-illness")
  );
  return description.includes("history of present illness") || description.includes("hpi") || description.includes("riwayat penyakit sekarang") || codeDisplay.includes("history of present illness") || codeDisplay.includes("history of disorder") || clinicalImpression.code?.coding?.some((c) => c.code === "312850006") || hasHPITag;
}
function isPastMedicalHistory(resource, encounterStart) {
  if (resource.resourceType === "Condition") {
    const category = resource.category?.[0];
    const catCode = category?.coding?.[0]?.code || "";
    const tags = resource.meta?.tag || [];
    const hasPMHTag = tags.some(
      (t) => (t.code || "").toLowerCase().includes("pmh") || (t.display || "").toLowerCase().includes("past-medical-history")
    );
    const onset = resource.onsetDateTime || resource.onsetPeriod?.start;
    const isBeforeEncounter = encounterStart && onset && new Date(onset) < new Date(encounterStart);
    return catCode === "problem-list-item" && isBeforeEncounter || hasPMHTag || isBeforeEncounter && resource.verificationStatus?.coding?.[0]?.code === "confirmed";
  }
  if (resource.resourceType === "Procedure") {
    const performed = resource.performedDateTime || resource.performedPeriod?.start;
    const isBeforeEncounter = encounterStart && performed && new Date(performed) < new Date(encounterStart);
    const tags = resource.meta?.tag || [];
    const hasPastTag = tags.some(
      (t) => (t.code || "").toLowerCase().includes("past-procedure") || (t.display || "").toLowerCase().includes("surgical-history")
    );
    return isBeforeEncounter || hasPastTag;
  }
  return false;
}
function isPastMedication(medicationStatement, encounterStart) {
  const effectiveStart = medicationStatement.effectivePeriod?.start || medicationStatement.effectiveDateTime;
  const isBeforeEncounter = encounterStart && effectiveStart && new Date(effectiveStart) < new Date(encounterStart);
  const category = medicationStatement.category?.coding?.[0]?.code || "";
  const catDisplay = (medicationStatement.category?.coding?.[0]?.display || "").toLowerCase();
  const tags = medicationStatement.meta?.tag || [];
  const hasHistoryTag = tags.some(
    (t) => (t.code || "").toLowerCase().includes("medication-history") || (t.display || "").toLowerCase().includes("past-medication")
  );
  return isBeforeEncounter || hasHistoryTag || category === "past" || catDisplay.includes("history");
}
function isAllergy(allergyIntolerance) {
  return allergyIntolerance.resourceType === "AllergyIntolerance";
}
function isSocialHistory(resource) {
  if (resource.resourceType === "Observation") {
    const category = resource.category?.[0];
    const catCode = category?.coding?.[0]?.code || "";
    const catSystem = (category?.coding?.[0]?.system || "").toLowerCase();
    const codeDisplay = (resource.code?.coding?.[0]?.display || "").toLowerCase();
    const tags = resource.meta?.tag || [];
    const hasSocialTag = tags.some(
      (t) => (t.code || "").toLowerCase().includes("social-history")
    );
    return catCode === "social-history" || catSystem.includes("observation-category") && catCode === "social-history" || codeDisplay.includes("social history") || codeDisplay.includes("riwayat sosial") || hasSocialTag;
  }
  if (resource.resourceType === "QuestionnaireResponse") {
    const tags = resource.meta?.tag || [];
    const questionnaire = (resource.questionnaire || "").toLowerCase();
    return tags.some((t) => (t.code || "").toLowerCase().includes("social-history")) || questionnaire.includes("social-history");
  }
  return false;
}
function isFamilyHistory(familyMemberHistory) {
  return familyMemberHistory.resourceType === "FamilyMemberHistory";
}
function getFamilyHistoryKey(resource) {
  const rel = (resource.relationship?.coding?.[0]?.display || resource.relationship?.coding?.[0]?.code || resource.relationship?.text || "").toLowerCase().trim();
  const conditionObj = resource.condition?.[0];
  const cond = (conditionObj?.code?.coding?.[0]?.display || conditionObj?.code?.coding?.[0]?.code || conditionObj?.code?.text || "").toLowerCase().trim();
  const onset = String(
    conditionObj?.onsetString || conditionObj?.onsetAge?.value || conditionObj?.onsetDate || ""
  ).toLowerCase().trim();
  const outcome = (conditionObj?.outcome?.coding?.[0]?.display || conditionObj?.outcome?.coding?.[0]?.code || conditionObj?.outcome?.text || "").toLowerCase().trim();
  const note = (resource.note?.[0]?.text || "").toLowerCase().trim();
  if (!rel && !cond && !note) {
    return resource.id || JSON.stringify(resource);
  }
  return `${rel}|${cond}|${onset}|${outcome}|${note}`;
}
function getResourceTimestamp(resource) {
  if (resource.date) {
    const t = new Date(resource.date).getTime();
    if (!isNaN(t)) return t;
  }
  if (resource.meta?.lastUpdated) {
    const t = new Date(resource.meta.lastUpdated).getTime();
    if (!isNaN(t)) return t;
  }
  if (resource.period?.start) {
    const t = new Date(resource.period.start).getTime();
    if (!isNaN(t)) return t;
  }
  return 0;
}
function deduplicateFamilyHistory(list) {
  const map = /* @__PURE__ */ new Map();
  list.forEach((item) => {
    const key = getFamilyHistoryKey(item);
    const existing = map.get(key);
    if (!existing) {
      map.set(key, item);
    } else {
      const tExisting = getResourceTimestamp(existing);
      const tItem = getResourceTimestamp(item);
      if (tItem > tExisting) {
        map.set(key, item);
      } else if (tItem === tExisting) {
        const bExisting = existing.__soapBundleIndex ?? 0;
        const bItem = item.__soapBundleIndex ?? 0;
        if (bItem >= bExisting) {
          map.set(key, item);
        }
      }
    }
  });
  return Array.from(map.values());
}
function isReviewOfSystems(condition) {
  const category = condition.category?.[0];
  const catDisplay = (category?.coding?.[0]?.display || category?.text || "").toLowerCase();
  const codeDisplay = (condition.code?.coding?.[0]?.display || "").toLowerCase();
  const tags = condition.meta?.tag || [];
  const hasROSTag = tags.some(
    (t) => (t.code || "").toLowerCase().includes("ros") || (t.display || "").toLowerCase().includes("review-of-systems")
  );
  return catDisplay.includes("review of systems") || catDisplay.includes("ros") || codeDisplay.includes("review of systems") || hasROSTag;
}
function isVitalSign(observation) {
  const category = observation.category?.[0];
  const catCode = category?.coding?.[0]?.code || "";
  const catSystem = (category?.coding?.[0]?.system || "").toLowerCase();
  const codeDisplay = (observation.code?.coding?.[0]?.display || observation.code?.text || "").toLowerCase();
  const codeCode = (observation.code?.coding?.[0]?.code || "").toLowerCase();
  const vitalSignTerms = [
    "blood pressure",
    "systolic",
    "diastolic",
    "heart rate",
    "pulse",
    "temperature",
    "respiratory rate",
    "oxygen saturation",
    "sp02",
    "tanda vital",
    "tekanan darah",
    "nadi",
    "suhu",
    "pernapasan"
  ];
  return catCode === "vital-signs" || catSystem.includes("observation-category") && catCode === "vital-signs" || vitalSignTerms.some((term) => codeDisplay.includes(term)) || codeCode.startsWith("85354") || // LOINC vital signs panel
  codeCode.startsWith("8867") || // Heart rate
  codeCode.startsWith("9279");
}
function isAnthropometry(observation) {
  const codeDisplay = (observation.code?.coding?.[0]?.display || observation.code?.text || "").toLowerCase();
  const codeCode = (observation.code?.coding?.[0]?.code || "").toLowerCase();
  const anthropometryTerms = [
    "height",
    "weight",
    "bmi",
    "body mass index",
    "head circumference",
    "waist circumference",
    "tinggi",
    "berat",
    "lingkar kepala"
  ];
  return anthropometryTerms.some((term) => codeDisplay.includes(term)) || codeCode.startsWith("29463") || // Body weight
  codeCode.startsWith("8302") || // Body height
  codeCode.startsWith("3137") || // Head circumference
  codeCode.startsWith("39156-5");
}
function isPhysicalExamination(observation) {
  if (isVitalSign(observation) || isAnthropometry(observation)) {
    return false;
  }
  const category = observation.category?.[0];
  const catCode = category?.coding?.[0]?.code || "";
  const catDisplay = (category?.coding?.[0]?.display || category?.text || "").toLowerCase();
  const codeDisplay = (observation.code?.coding?.[0]?.display || observation.code?.text || "").toLowerCase();
  const tags = observation.meta?.tag || [];
  const hasExamTag = tags.some(
    (t) => (t.code || "").toLowerCase().includes("physical-exam") || (t.display || "").toLowerCase().includes("physical-examination")
  );
  return catCode === "exam" || catDisplay.includes("physical examination") || catDisplay.includes("pemeriksaan fisik") || codeDisplay.includes("physical examination") || codeDisplay.includes("pemeriksaan fisik") || hasExamTag;
}
function isLaboratoryResult(resource) {
  if (resource.resourceType === "Observation") {
    const category = resource.category?.[0];
    const catCode = category?.coding?.[0]?.code || "";
    const catSystem = (category?.coding?.[0]?.system || "").toLowerCase();
    const codeDisplay = (resource.code?.coding?.[0]?.display || resource.code?.text || "").toLowerCase();
    const tags = resource.meta?.tag || [];
    const hasLabTag = tags.some(
      (t) => (t.code || "").toLowerCase().includes("laboratory") || (t.code || "").toLowerCase().includes("lab")
    );
    return catCode === "laboratory" || catSystem.includes("observation-category") && catCode === "laboratory" || codeDisplay.includes("laboratory") || codeDisplay.includes("lab") || codeDisplay.includes("laboratorium") || hasLabTag;
  }
  if (resource.resourceType === "DiagnosticReport") {
    const category = resource.category?.[0];
    const catCode = (category?.coding?.[0]?.code || "").toUpperCase();
    const catDisplay = (category?.coding?.[0]?.display || category?.text || "").toLowerCase();
    const codeDisplay = (resource.code?.coding?.[0]?.display || resource.code?.text || "").toLowerCase();
    const labCategoryCodes = /* @__PURE__ */ new Set([
      "LAB",
      "CH",
      "HM",
      "MB",
      "MCB",
      "MYC",
      "PAR",
      "PHR",
      "PAT",
      "URN",
      "BG",
      "BLB",
      "CG",
      "CP",
      "EC",
      "EN",
      "GE",
      "IMM",
      "OSL",
      "PF",
      "RC",
      "SR",
      "SP",
      "TX",
      "VR"
    ]);
    if (labCategoryCodes.has(catCode)) {
      return true;
    }
    return catCode === "LAB" || catDisplay.includes("laboratory") || catDisplay.includes("lab") || catDisplay.includes("chemistry") || catDisplay.includes("hematology") || catDisplay.includes("microbiology") || catDisplay.includes("pathology") || codeDisplay.includes("laboratory") || codeDisplay.includes("lab");
  }
  return false;
}
function isImagingResult(resource) {
  if (resource.resourceType === "ImagingStudy") {
    return true;
  }
  if (resource.resourceType === "Observation") {
    const category = resource.category?.[0];
    const catCode = category?.coding?.[0]?.code || "";
    const catSystem = (category?.coding?.[0]?.system || "").toLowerCase();
    const derivedFrom = resource.derivedFrom || [];
    const hasImagingRef = derivedFrom.some(
      (ref) => (ref.reference || "").includes("ImagingStudy") || (ref.display || "").toLowerCase().includes("imaging")
    );
    const tags = resource.meta?.tag || [];
    const hasImagingTag = tags.some(
      (t) => (t.code || "").toLowerCase().includes("imaging") || (t.code || "").toLowerCase().includes("radiology")
    );
    return catCode === "imaging" || catSystem.includes("observation-category") && catCode === "imaging" || hasImagingRef || hasImagingTag;
  }
  if (resource.resourceType === "DiagnosticReport") {
    const category = resource.category?.[0];
    const catCode = (category?.coding?.[0]?.code || "").toUpperCase();
    const catDisplay = (category?.coding?.[0]?.display || category?.text || "").toLowerCase();
    const codeDisplay = (resource.code?.coding?.[0]?.display || resource.code?.text || "").toLowerCase();
    const imagingStudy = resource.imagingStudy || [];
    const hasImagingRef = imagingStudy.length > 0;
    const labCategoryCodes = /* @__PURE__ */ new Set([
      "LAB",
      "CH",
      "HM",
      "MB",
      "MCB",
      "MYC",
      "PAR",
      "PHR",
      "PAT",
      "URN",
      "BG",
      "BLB",
      "CG",
      "CP",
      "EC",
      "EN",
      "GE",
      "IMM",
      "OSL",
      "PF",
      "RC",
      "SR",
      "SP",
      "TX",
      "VR"
    ]);
    if (labCategoryCodes.has(catCode)) {
      return false;
    }
    const radCategoryCodes = /* @__PURE__ */ new Set(["RAD", "CT", "XRC", "IMG", "CUS", "OUS", "RUS", "RX"]);
    if (radCategoryCodes.has(catCode)) {
      return true;
    }
    return catDisplay.includes("radiology") || catDisplay.includes("imaging") || catDisplay.includes("radiologi") || catDisplay.includes("radiograph") || codeDisplay.includes("x-ray") || codeDisplay.includes("ct") || codeDisplay.includes("mri") || codeDisplay.includes("ultrasound") || codeDisplay.includes("scan") || hasImagingRef;
  }
  return false;
}
function isOtherDiagnosticTest(resource) {
  if (resource.resourceType === "Observation") {
    if (isVitalSign(resource) || isAnthropometry(resource) || isPhysicalExamination(resource) || isLaboratoryResult(resource) || isImagingResult(resource)) {
      return false;
    }
    const category = resource.category?.[0];
    const catCode = category?.coding?.[0]?.code || "";
    const catDisplay = (category?.coding?.[0]?.display || category?.text || "").toLowerCase();
    return catCode === "procedure" || catDisplay.includes("diagnostic") || catDisplay.includes("test");
  }
  if (resource.resourceType === "DiagnosticReport") {
    if (isLaboratoryResult(resource) || isImagingResult(resource)) {
      return false;
    }
    const category = resource.category?.[0];
    const catCode = category?.coding?.[0]?.code || "";
    const catDisplay = (category?.coding?.[0]?.display || category?.text || "").toLowerCase();
    return catCode !== "LAB" && catCode !== "RAD" && (catDisplay.includes("diagnostic") || catDisplay.includes("test"));
  }
  return false;
}
function isKemkesSurveyReferralLetterObservation(observation) {
  if (observation?.resourceType !== "Observation") {
    return false;
  }
  const categories = Array.isArray(observation.category) ? observation.category : [];
  const hasSurveyCategory = categories.some(
    (cat) => (Array.isArray(cat?.coding) ? cat.coding : []).some(
      (c) => c?.code === "survey" && String(c?.system || "").toLowerCase().includes("observation-category")
    )
  );
  if (!hasSurveyCategory) {
    return false;
  }
  const codings = observation.code?.coding;
  if (!Array.isArray(codings)) {
    return false;
  }
  const kemkesPrefix = KEMKES_TERMINOLOGY_SYSTEM.toLowerCase();
  return codings.some(
    (c) => c?.code === KEMKES_SURAT_PENGANTAR_RUJUKAN_OBSERVATION_CODE && String(c?.system || "").toLowerCase().startsWith(kemkesPrefix)
  );
}
function isOtherFinding(resource) {
  if (resource.resourceType === "Observation") {
    if (isKemkesSurveyReferralLetterObservation(resource)) {
      return false;
    }
    return !(isVitalSign(resource) || isAnthropometry(resource) || isPhysicalExamination(resource) || isLaboratoryResult(resource) || isImagingResult(resource) || isOtherDiagnosticTest(resource) || isSocialHistory(resource));
  }
  if (resource.resourceType === "Condition") {
    const category = resource.category?.[0];
    const catCode = category?.coding?.[0]?.code || "";
    return catCode === "finding";
  }
  return false;
}
function isAssessment(clinicalImpression) {
  if (isHPI(clinicalImpression)) {
    return false;
  }
  const codings = clinicalImpression.code?.coding;
  if (!Array.isArray(codings)) {
    return false;
  }
  return codings.some(
    (c) => c?.code === CLINICAL_IMPRESSION_ASSESSMENT_CODE && c?.system === KEMKES_TERMINOLOGY_SYSTEM
  );
}
function isPrimaryDiagnosis(condition, encounter) {
  const category = condition.category?.[0];
  const catCode = category?.coding?.[0]?.code || "";
  const encounterDiagnoses = encounter?.diagnosis || [];
  const isPrimaryInEncounter = encounterDiagnoses.some((diag) => {
    const conditionRef = diag.condition?.reference || "";
    const conditionId = condition.id || "";
    const matches = conditionRef.includes(conditionId) || conditionRef.endsWith(conditionId);
    if (matches) {
      const use = diag.use?.coding?.[0]?.code || "";
      const useDisplay = (diag.use?.coding?.[0]?.display || "").toLowerCase();
      return use === "primary" || useDisplay.includes("primary");
    }
    return false;
  });
  const hasSeverity = !!condition.severity;
  const hasStage = !!condition.stage;
  return catCode === "encounter-diagnosis" && isPrimaryInEncounter || catCode === "encounter-diagnosis" && (hasSeverity || hasStage) || isPrimaryInEncounter;
}
function isComplicationOrComorbidity(condition, encounter) {
  if (isPrimaryDiagnosis(condition, encounter)) {
    return false;
  }
  const category = condition.category?.[0];
  const catCode = category?.coding?.[0]?.code || "";
  const encounterDiagnoses = encounter?.diagnosis || [];
  const isSecondaryInEncounter = encounterDiagnoses.some((diag) => {
    const conditionRef = diag.condition?.reference || "";
    const conditionId = condition.id || "";
    const matches = conditionRef.includes(conditionId) || conditionRef.endsWith(conditionId);
    if (matches) {
      const use = diag.use?.coding?.[0]?.code || "";
      const useDisplay = (diag.use?.coding?.[0]?.display || "").toLowerCase();
      return use === "secondary" || useDisplay.includes("secondary") || useDisplay.includes("comorbidity");
    }
    return false;
  });
  const hasSeverity = !!condition.severity;
  const hasStage = !!condition.stage;
  return catCode === "encounter-diagnosis" && isSecondaryInEncounter || catCode === "encounter-diagnosis" && (hasSeverity || hasStage) && !isPrimaryDiagnosis(condition, encounter);
}
function isDifferentialDiagnosis(condition) {
  const verificationStatus = condition.verificationStatus?.coding?.[0]?.code || "";
  const verificationDisplay = (condition.verificationStatus?.coding?.[0]?.display || "").toLowerCase();
  const clinicalStatus = condition.clinicalStatus?.coding?.[0]?.code || "";
  const clinicalDisplay = (condition.clinicalStatus?.coding?.[0]?.display || "").toLowerCase();
  const tags = condition.meta?.tag || [];
  const hasDifferentialTag = tags.some(
    (t) => (t.code || "").toLowerCase().includes("differential-diagnosis") || (t.display || "").toLowerCase().includes("differential")
  );
  return verificationStatus === "differential" || verificationDisplay.includes("differential") || clinicalStatus === "differential" || clinicalDisplay.includes("differential") || hasDifferentialTag;
}
function isPrognosis(resource) {
  if (resource.resourceType === "ClinicalImpression") {
    const description = (resource.description || resource.summary || "").toLowerCase();
    const tags = resource.meta?.tag || [];
    const hasPrognosisTag = tags.some(
      (t) => (t.code || "").toLowerCase().includes("prognosis")
    );
    const codeCodings = resource.code?.coding || [];
    const hasPrognosisCode = codeCodings.some((c) => {
      const code = c.code || "";
      const display = (c.display || "").toLowerCase();
      return code === "20481000" || display.includes("prognosis") || display.includes("prognosa");
    });
    const hasPrognosisConcept = Array.isArray(resource.prognosisCodeableConcept) && resource.prognosisCodeableConcept.length > 0;
    return description.includes("prognosis") || description.includes("prognosa") || hasPrognosisTag || hasPrognosisCode || hasPrognosisConcept;
  }
  if (resource.resourceType === "RiskAssessment") {
    return true;
  }
  return false;
}
function isMedicationPrescription(medicationRequest) {
  return medicationRequest.resourceType === "MedicationRequest";
}
function isPrescriptionDocumentReference(resource) {
  if (!resource || resource.resourceType !== "DocumentReference") {
    return false;
  }
  const typeCodings = Array.isArray(resource.type?.coding) ? resource.type.coding : [];
  const hasPrescriptionTypeCode = typeCodings.some((c) => {
    const code = c.code || "";
    const display = (c.display || "").toLowerCase();
    return code === "57833-6" || display.includes("prescription");
  });
  if (hasPrescriptionTypeCode) {
    return true;
  }
  const categoryCodings = Array.isArray(resource.category) ? resource.category.flatMap((cat) => Array.isArray(cat.coding) ? cat.coding : []) : [];
  const hasPlanOfCareCategory = categoryCodings.some((c) => c.code === "18776-5");
  const description = (resource.description || "").toLowerCase();
  const masterIdentifierSystem = (resource.masterIdentifier?.system || "").toLowerCase();
  const identifierSystems = (resource.identifier || []).map(
    (id) => (id.system || "").toLowerCase()
  );
  const hasPrescriptionIdentifier = masterIdentifierSystem.includes("prescription") || identifierSystems.some((sys) => sys.includes("prescription"));
  if (hasPlanOfCareCategory && (hasPrescriptionIdentifier || description.includes("obat") || description.includes("resep"))) {
    return true;
  }
  return false;
}
function hasLabOrRadiologyCategoryCode(serviceRequest) {
  if (!serviceRequest || !serviceRequest.category || !Array.isArray(serviceRequest.category)) {
    return false;
  }
  return serviceRequest.category.some((cat) => {
    if (!cat.coding || !Array.isArray(cat.coding)) {
      return false;
    }
    return cat.coding.some((coding) => {
      const code = coding.code || "";
      return code === "363679005" || code === "108252007" || code === "TK000028";
    });
  });
}
function hasOrderIntent(serviceRequest) {
  const intent = (serviceRequest.intent || "").toLowerCase();
  return intent === "order" || intent === "plan" || intent === "original-order" || intent === "reflex-order" || intent === "filler-order" || intent === "instance-order";
}
function isDiagnosticTestOrdered(serviceRequest) {
  if (hasLabOrRadiologyCategoryCode(serviceRequest)) {
    return hasOrderIntent(serviceRequest);
  }
  const status = (serviceRequest.status || "").toLowerCase();
  const codeDisplay = (serviceRequest.code?.coding?.[0]?.display || serviceRequest.code?.text || "").toLowerCase();
  const isLab = codeDisplay.includes("lab") || codeDisplay.includes("laboratory") || codeDisplay.includes("laboratorium");
  const isImaging = codeDisplay.includes("x-ray") || codeDisplay.includes("radiologi") || codeDisplay.includes("imaging") || codeDisplay.includes("ct") || codeDisplay.includes("mri") || codeDisplay.includes("ultrasound");
  const isDiagnostic = isLab || isImaging || codeDisplay.includes("diagnostic");
  return hasOrderIntent(serviceRequest) && isDiagnostic && status !== "completed" && status !== "cancelled";
}
function hasKPTLOrICD9CMCodeSystem(resource) {
  if (!resource || !resource.code || !resource.code.coding) {
    return false;
  }
  const codings = Array.isArray(resource.code.coding) ? resource.code.coding : [resource.code.coding];
  return codings.some((coding) => {
    const system = (coding.system || "").toLowerCase();
    return system.includes("kptl") || system.includes("icd-9-cm") || system === "http://terminology.kemkes.go.id/codesystem/kptl" || system === "http://hl7.org/fhir/sid/icd-9-cm";
  });
}
function isProcedureOrCarePlanned(resource) {
  if (resource.resourceType === "ServiceRequest") {
    if (isDiagnosticTestOrdered(resource)) {
      return false;
    }
    const status = (resource.status || "").toLowerCase();
    const codeDisplay = (resource.code?.coding?.[0]?.display || resource.code?.text || "").toLowerCase();
    const isProcedure = codeDisplay.includes("procedure") || codeDisplay.includes("prosedur") || codeDisplay.includes("surgery") || codeDisplay.includes("operasi");
    return hasOrderIntent(resource) && isProcedure && status !== "completed" && status !== "cancelled";
  }
  if (resource.resourceType === "Procedure") {
    if (hasKPTLOrICD9CMCodeSystem(resource)) {
      return true;
    }
    const status = (resource.status || "").toLowerCase();
    return status === "preparation" || status === "in-progress" || status === "not-done" || status === "planned";
  }
  if (resource.resourceType === "CarePlan" || resource.resourceType === "Goal") {
    return true;
  }
  return false;
}
function isDiet(nutritionOrder) {
  return nutritionOrder.resourceType === "NutritionOrder";
}
function isPatientEducation(communication) {
  const category = communication.category?.[0];
  const catCode = category?.coding?.[0]?.code || "";
  const catDisplay = (category?.coding?.[0]?.display || category?.text || "").toLowerCase();
  const tags = communication.meta?.tag || [];
  const hasEducationTag = tags.some(
    (t) => (t.code || "").toLowerCase().includes("patient-education") || (t.code || "").toLowerCase().includes("education")
  );
  return catCode === "instruction" || catDisplay.includes("education") || catDisplay.includes("edukasi") || hasEducationTag;
}
var SNOMED_EDUCATION_CODE = "409073007";
function isEducationProcedure(procedure) {
  const rawCategory = procedure.category;
  const categories = Array.isArray(rawCategory) ? rawCategory : rawCategory ? [rawCategory] : [];
  return categories.some((category) => {
    const codings = Array.isArray(category?.coding) ? category.coding : [];
    const labels = [category?.text, ...codings.map((c) => c?.display)].filter(Boolean).map((label) => label.toLowerCase());
    return codings.some((c) => c?.code === SNOMED_EDUCATION_CODE) || labels.some((label) => label.includes("education") || label.includes("edukasi"));
  });
}
function isFollowUpAppointment(appointment) {
  return appointment.resourceType === "Appointment";
}
function isReferral(serviceRequest) {
  const codeDisplay = (serviceRequest.code?.coding?.[0]?.display || serviceRequest.code?.text || "").toLowerCase();
  const codeCode = serviceRequest.code?.coding?.[0]?.code || "";
  const category = serviceRequest.category?.[0];
  const catCode = category?.coding?.[0]?.code || "";
  const catDisplay = (category?.coding?.[0]?.display || category?.text || "").toLowerCase();
  const tags = serviceRequest.meta?.tag || [];
  const hasReferralTag = tags.some((t) => (t.code || "").toLowerCase().includes("referral"));
  return hasOrderIntent(serviceRequest) && (codeDisplay.includes("referral") || codeDisplay.includes("rujukan") || codeCode === "390906007" || // SNOMED referral code
  catCode === "referral" || catDisplay.includes("referral") || hasReferralTag);
}
function isSuratPerintahRawatInap(serviceRequest) {
  if (!serviceRequest || serviceRequest.resourceType !== "ServiceRequest") {
    return false;
  }
  const codings = serviceRequest.code?.coding;
  if (!Array.isArray(codings)) {
    return false;
  }
  const hasSpriCoding = codings.some(
    (c) => c.system === KEMKES_TERMINOLOGY_SYSTEM && (c.code || "") === KEMKES_SPRI_REQUEST_CODE
  );
  return hasSpriCoding && hasOrderIntent(serviceRequest);
}
function categorizeResource(resource, encounter) {
  if (!resource || !resource.resourceType) {
    return null;
  }
  const encounterStart = encounter?.period?.start;
  const resourceType = resource.resourceType;
  if (resourceType === "Device" || resourceType === "DeviceRequest" || resourceType === "DeviceUseStatement" || resourceType === "SupplyRequest" || resourceType === "SupplyDelivery") {
    return {
      section: "P",
      subsection: "Penggunaan Alkes",
      resource,
      order: 3,
      reason: "Device or Supply resource - belongs to Plan section under Penggunaan Alkes"
    };
  }
  if (resourceType === "Condition") {
    if (isChiefComplaint(resource)) {
      return {
        section: "S",
        subsection: "Chief Complaints",
        resource,
        order: 0,
        reason: "Condition identified as chief complaint based on category, code, or meta.tag"
      };
    }
    if (isPastMedicalHistory(resource, encounterStart)) {
      return {
        section: "S",
        subsection: "Past Medical History",
        resource,
        order: 0,
        reason: "Condition identified as past medical history based on onset date before encounter or meta.tag"
      };
    }
    if (isReviewOfSystems(resource)) {
      return {
        section: "S",
        subsection: "Review of Systems / Other Findings",
        resource,
        order: 0,
        reason: "Condition identified as review of systems based on category, code, or meta.tag"
      };
    }
  }
  if (resourceType === "ClinicalImpression") {
    if (isHPI(resource)) {
      return {
        section: "S",
        subsection: "History of Present Illness (HPI)",
        resource,
        order: 0,
        reason: "ClinicalImpression identified as HPI based on description, code, or meta.tag"
      };
    }
  }
  if (resourceType === "Procedure") {
    if (isEducationProcedure(resource)) {
      return {
        section: "P",
        subsection: "Patient Educations",
        resource,
        order: 0,
        reason: 'Procedure identified as patient education based on category SNOMED 409073007 or display "Education"'
      };
    }
    if (isPastMedicalHistory(resource, encounterStart)) {
      return {
        section: "S",
        subsection: "Past Medical History",
        resource,
        order: 0,
        reason: "Procedure identified as past medical history based on performed date before encounter or meta.tag"
      };
    }
    if (hasKPTLOrICD9CMCodeSystem(resource)) {
      return {
        section: "P",
        subsection: "Procedure / Care Planned",
        resource,
        order: 0,
        reason: "Procedure identified as planned procedure based on KPTL or ICD-9-CM code system"
      };
    }
  }
  if (resourceType === "MedicationStatement") {
    if (isPastMedication(resource, encounterStart)) {
      return {
        section: "S",
        subsection: "Past Medications / Personal Medication Lists",
        resource,
        order: 0,
        reason: "MedicationStatement identified as past medication based on effective date before encounter, category, or meta.tag"
      };
    }
  }
  if (isAllergy(resource)) {
    return {
      section: "S",
      subsection: "Allergies",
      resource,
      order: 0,
      reason: "AllergyIntolerance resource - all allergies belong to Subjective section"
    };
  }
  if (isSocialHistory(resource)) {
    return {
      section: "S",
      subsection: "Social History",
      resource,
      order: 0,
      reason: "Resource identified as social history based on category, code, or meta.tag"
    };
  }
  if (isFamilyHistory(resource)) {
    return {
      section: "S",
      subsection: "Family History",
      resource,
      order: 0,
      reason: "FamilyMemberHistory resource - all family history belongs to Subjective section"
    };
  }
  if (resourceType === "Observation") {
    if (isVitalSign(resource)) {
      return {
        section: "O",
        subsection: "Vital Signs",
        resource,
        order: 0,
        reason: 'Observation identified as vital sign based on category code "vital-signs" or LOINC codes'
      };
    }
    if (isAnthropometry(resource)) {
      return {
        section: "O",
        subsection: "Anthropometry",
        resource,
        order: 0,
        reason: "Observation identified as anthropometry based on LOINC codes or display name"
      };
    }
    if (isPhysicalExamination(resource)) {
      return {
        section: "O",
        subsection: "Physical Examinations",
        resource,
        order: 0,
        reason: "Observation identified as physical examination based on category, code, or meta.tag"
      };
    }
    if (isLaboratoryResult(resource)) {
      return {
        section: "O",
        subsection: "Laboratory Results",
        resource,
        order: 0,
        reason: 'Observation identified as laboratory result based on category code "laboratory" or meta.tag'
      };
    }
    if (isImagingResult(resource)) {
      return {
        section: "O",
        subsection: "Imaging Study / Radiology Results",
        resource,
        order: 0,
        reason: 'Observation identified as imaging result based on category code "imaging", derivedFrom reference, or meta.tag'
      };
    }
    if (isOtherDiagnosticTest(resource)) {
      return {
        section: "O",
        subsection: "Other Diagnostic Test Results",
        resource,
        order: 0,
        reason: "Observation identified as other diagnostic test based on category or code"
      };
    }
    if (isOtherFinding(resource)) {
      return {
        section: "O",
        subsection: "Other Findings",
        resource,
        order: 0,
        reason: "Observation identified as other finding (fallback for uncategorized observations)"
      };
    }
  }
  if (resourceType === "DiagnosticReport") {
    if (isLaboratoryResult(resource)) {
      return {
        section: "O",
        subsection: "Laboratory Results",
        resource,
        order: 0,
        reason: 'DiagnosticReport identified as laboratory result based on category code "LAB" or display name'
      };
    }
    if (isImagingResult(resource)) {
      return {
        section: "O",
        subsection: "Imaging Study / Radiology Results",
        resource,
        order: 0,
        reason: 'DiagnosticReport identified as imaging result based on category code "RAD", imagingStudy reference, or display name'
      };
    }
    if (isOtherDiagnosticTest(resource)) {
      return {
        section: "O",
        subsection: "Other Diagnostic Test Results",
        resource,
        order: 0,
        reason: "DiagnosticReport identified as other diagnostic test (not lab or imaging)"
      };
    }
  }
  if (isImagingResult(resource)) {
    return {
      section: "O",
      subsection: "Imaging Study / Radiology Results",
      resource,
      order: 0,
      reason: "ImagingStudy resource - all imaging studies belong to Objective section"
    };
  }
  if (resourceType === "Condition" && isOtherFinding(resource)) {
    return {
      section: "O",
      subsection: "Other Findings",
      resource,
      order: 0,
      reason: "Condition identified as objective finding based on category or verificationStatus"
    };
  }
  if (resourceType === "ClinicalImpression") {
    if (isAssessment(resource)) {
      return {
        section: "A",
        subsection: "Assessment (Notes/Narratives)",
        resource,
        order: 0,
        reason: "ClinicalImpression identified as assessment: Kemkes terminology code TK000056 (rasional klinis)"
      };
    }
    if (isPrognosis(resource)) {
      return {
        section: "A",
        subsection: "Prognosis",
        resource,
        order: 0,
        reason: "ClinicalImpression identified as prognosis based on description or meta.tag"
      };
    }
  }
  if (resourceType === "Condition") {
    if (isPrimaryDiagnosis(resource, encounter)) {
      return {
        section: "A",
        subsection: "Diagnosa Kunjungan",
        resource,
        order: 0,
        reason: 'Condition identified as primary diagnosis based on encounter.diagnosis.use="primary" or presence of severity/stage'
      };
    }
    if (isComplicationOrComorbidity(resource, encounter)) {
      return {
        section: "A",
        subsection: "Complications + Comorbidities (with severity/stage)",
        resource,
        order: 0,
        reason: 'Condition identified as complication/comorbidity based on encounter.diagnosis.use="secondary" or severity/stage with non-primary status'
      };
    }
    if (isDifferentialDiagnosis(resource)) {
      return {
        section: "A",
        subsection: "Differential Diagnosis",
        resource,
        order: 0,
        reason: 'Condition identified as differential diagnosis based on verificationStatus="differential" or meta.tag'
      };
    }
  }
  if (isPrognosis(resource)) {
    return {
      section: "A",
      subsection: "Prognosis",
      resource,
      order: 0,
      reason: "RiskAssessment resource - all risk assessments belong to Assessment section"
    };
  }
  if (isMedicationPrescription(resource)) {
    return {
      section: "P",
      subsection: "Medication (Prescription)",
      resource,
      order: 0,
      reason: "MedicationRequest resource - all medication prescriptions belong to Plan section"
    };
  }
  if (isPrescriptionDocumentReference(resource)) {
    return {
      section: "P",
      subsection: "Medication (Prescription)",
      resource,
      order: 0,
      reason: "DocumentReference resource - prescription for medication belongs to Plan section under Medication (Prescription)"
    };
  }
  if (resourceType === "MedicationAdministration") {
    return {
      section: "P",
      subsection: "Medication (Prescription)",
      resource,
      order: 0,
      reason: "MedicationAdministration resource - belongs to Plan section under Medication (Prescription)"
    };
  }
  if (resourceType === "MedicationDispense") {
    return {
      section: "P",
      subsection: "Medication (Prescription)",
      resource,
      order: 0,
      reason: "MedicationDispense resource - belongs to Plan section under Medication (Prescription)"
    };
  }
  if (resourceType === "ServiceRequest") {
    if (isDiagnosticTestOrdered(resource)) {
      const reason = hasLabOrRadiologyCategoryCode(resource) ? "ServiceRequest identified as diagnostic test order based on category code 363679005 (Radiology) or 108252007 (Laboratory)" : 'ServiceRequest identified as diagnostic test order based on intent="order"/"plan" and diagnostic code';
      return {
        section: "P",
        subsection: "Diagnostic Test Ordered",
        resource,
        order: 0,
        reason
      };
    }
    if (isReferral(resource)) {
      return {
        section: "P",
        subsection: "Referral to Other Specialists",
        resource,
        order: 0,
        reason: 'ServiceRequest identified as referral based on intent="order"/"plan" and referral code/category/meta.tag'
      };
    }
    if (isProcedureOrCarePlanned(resource)) {
      return {
        section: "P",
        subsection: "Procedure / Care Planned",
        resource,
        order: 0,
        reason: 'ServiceRequest identified as procedure order based on intent="order"/"plan" and procedure code'
      };
    }
  }
  if (resourceType === "Procedure" && isProcedureOrCarePlanned(resource)) {
    return {
      section: "P",
      subsection: "Procedure / Care Planned",
      resource,
      order: 0,
      reason: 'Procedure identified as planned procedure based on status="preparation"/"in-progress"/"not-done"'
    };
  }
  if (isProcedureOrCarePlanned(resource)) {
    return {
      section: "P",
      subsection: "Procedure / Care Planned",
      resource,
      order: 0,
      reason: "CarePlan or Goal resource - all care plans and goals belong to Plan section"
    };
  }
  if (isDiet(resource)) {
    return {
      section: "P",
      subsection: "Diet",
      resource,
      order: 0,
      reason: "NutritionOrder resource - all nutrition orders belong to Plan section"
    };
  }
  if (isPatientEducation(resource)) {
    return {
      section: "P",
      subsection: "Patient Educations",
      resource,
      order: 0,
      reason: 'Communication identified as patient education based on category="instruction" or meta.tag'
    };
  }
  if (isFollowUpAppointment(resource)) {
    return {
      section: "P",
      subsection: "Follow Up Appointments",
      resource,
      order: 0,
      reason: "Appointment resource - all appointments belong to Plan section"
    };
  }
  if (resourceType === "Condition") {
    return {
      section: "A",
      subsection: "Diagnosa",
      resource,
      order: 1,
      reason: "Condition defaulted to Assessment section (primary diagnosis) - no specific categorization criteria matched"
    };
  }
  if (resourceType === "Observation") {
    if (isKemkesSurveyReferralLetterObservation(resource)) {
      return null;
    }
    return {
      section: "O",
      subsection: "Other Findings",
      resource,
      order: 0,
      reason: "Observation defaulted to Objective section (other findings) - no specific categorization criteria matched"
    };
  }
  return null;
}
var MED_REVIEW_QUESTIONNAIRE = "https://fhir.kemkes.go.id/Questionnaire/Q0007";
var pushUnique = (collection, resource) => {
  if (!resource) return;
  if (!resource.id) {
    collection.push(resource);
    return;
  }
  if (!collection.some((item) => item && item.id === resource.id)) {
    collection.push(resource);
  }
};
function normalizeQuestionnaireUrl(url) {
  if (!url) return "";
  return url.toString().toLowerCase();
}
function isMedicationReviewQuestionnaire(resource) {
  if (!resource || resource.resourceType !== "QuestionnaireResponse") return false;
  const qUrl = normalizeQuestionnaireUrl(resource.questionnaire);
  return qUrl.includes("/questionnaire/q0007") || qUrl === MED_REVIEW_QUESTIONNAIRE.toLowerCase();
}
function parseReference(ref) {
  if (!ref) return null;
  const reference = typeof ref === "string" ? ref : ref.reference || "";
  if (!reference) return null;
  const sanitized = reference.replace(/^https?:\/\//i, "");
  const parts = sanitized.split("/");
  if (parts.length < 2) return null;
  const idPart = parts.pop();
  const typePart = parts.pop();
  if (!typePart || !idPart) return null;
  const cleanId = idPart.split("?")[0];
  return {
    type: typePart,
    id: cleanId,
    key: `${typePart}/${cleanId}`
  };
}
function groupResourcesBySOAP(resources, encounter) {
  const grouped = {
    S: {},
    O: {},
    A: {},
    P: {}
  };
  const skipTypes = /* @__PURE__ */ new Set([
    "Composition",
    "Encounter",
    "Patient",
    "Organization",
    "Practitioner",
    "PractitionerRole",
    "Bundle",
    "Invoice",
    "Medication",
    "ChargeItem",
    "Provenance",
    "Location",
    "Account",
    "OperationOutcome"
  ]);
  const uncategorizedResources = [];
  const resourceMap = /* @__PURE__ */ new Map();
  const medicationRequestIds = /* @__PURE__ */ new Set();
  const medicationDispenseIds = /* @__PURE__ */ new Set();
  const medRelations = {};
  const consumedResources = /* @__PURE__ */ new Set();
  const ensureRelation = (id) => {
    if (!medRelations[id]) {
      medRelations[id] = {
        questionnaires: [],
        dispenses: [],
        medications: [],
        administrations: []
      };
    }
    return medRelations[id];
  };
  resources.forEach((resource) => {
    if (resource && resource.resourceType && resource.id) {
      resourceMap.set(`${resource.resourceType}/${resource.id}`, resource);
      if (isEnteredInError(resource)) return;
      if (resource.resourceType === "MedicationRequest") {
        medicationRequestIds.add(resource.id);
      }
      if (resource.resourceType === "MedicationDispense") {
        medicationDispenseIds.add(resource.id);
      }
    }
  });
  resources.forEach((resource) => {
    if (resource?.resourceType !== "DiagnosticReport" || !Array.isArray(resource.result)) {
      return;
    }
    if (isEnteredInError(resource)) return;
    resource.result.forEach((result) => {
      const parsed = parseReference(result);
      if (!parsed) return;
      const referenced = resourceMap.get(parsed.key);
      if (referenced && !isEnteredInError(referenced)) {
        consumedResources.add(referenced);
      }
    });
  });
  resources.forEach((resource) => {
    if (!resource || !resource.resourceType) return;
    if (isEnteredInError(resource)) return;
    if (resource.resourceType === "QuestionnaireResponse" && isMedicationReviewQuestionnaire(resource)) {
      const basedOnRefs = Array.isArray(resource.basedOn) ? resource.basedOn : [];
      let attached = false;
      basedOnRefs.forEach((ref) => {
        const parsed = parseReference(ref);
        if (parsed && parsed.type === "MedicationRequest" && medicationRequestIds.has(parsed.id)) {
          pushUnique(ensureRelation(parsed.id).questionnaires, resource);
          attached = true;
        }
      });
      if (attached) {
        consumedResources.add(resource);
      }
    }
    if (resource.resourceType === "MedicationDispense") {
      const authorizing = Array.isArray(resource.authorizingPrescription) ? resource.authorizingPrescription : [];
      let attached = false;
      authorizing.forEach((ref) => {
        const parsed = parseReference(ref);
        if (parsed && parsed.type === "MedicationRequest" && medicationRequestIds.has(parsed.id)) {
          pushUnique(ensureRelation(parsed.id).dispenses, resource);
          attached = true;
        }
      });
      if (attached) {
        consumedResources.add(resource);
      }
    }
    if (resource.resourceType === "MedicationAdministration") {
      let attached = false;
      if (resource.request?.reference) {
        const parsed = parseReference(resource.request.reference);
        if (parsed && parsed.type === "MedicationRequest" && medicationRequestIds.has(parsed.id)) {
          pushUnique(ensureRelation(parsed.id).administrations, resource);
          attached = true;
        }
      }
      if (attached) {
        consumedResources.add(resource);
      }
    }
  });
  resources.forEach((resource) => {
    if (!resource || resource.resourceType !== "MedicationRequest" || !resource.id) return;
    const supporting = Array.isArray(resource.supportingInformation) ? resource.supportingInformation : [];
    supporting.forEach((ref) => {
      const parsed = parseReference(ref);
      if (!parsed) return;
      const referenced = resourceMap.get(parsed.key);
      if (referenced && !isEnteredInError(referenced) && isMedicationReviewQuestionnaire(referenced)) {
        pushUnique(ensureRelation(resource.id).questionnaires, referenced);
        consumedResources.add(referenced);
      }
    });
  });
  resources.forEach((resource) => {
    if (!resource || !resource.resourceType) return;
    if (isEnteredInError(resource)) return;
    if (resource.resourceType === "MedicationRequest" && resource.id && resource.medicationReference?.reference) {
      const parsed = parseReference(resource.medicationReference.reference);
      if (parsed && parsed.type === "Medication") {
        const medicationResource = resourceMap.get(parsed.key);
        if (medicationResource) {
          pushUnique(ensureRelation(resource.id).medications, medicationResource);
          consumedResources.add(medicationResource);
        }
      }
    }
    if (resource.resourceType === "MedicationDispense" && resource.id && resource.medicationReference?.reference) {
      const parsed = parseReference(resource.medicationReference.reference);
      if (parsed && parsed.type === "Medication") {
        const medicationResource = resourceMap.get(parsed.key);
        if (medicationResource) {
          pushUnique(ensureRelation(resource.id).medications, medicationResource);
          consumedResources.add(medicationResource);
        }
      }
    }
  });
  resources.forEach((resource) => {
    if (!resource || resource.resourceType !== "QuestionnaireResponse") return;
    if (!isMedicationReviewQuestionnaire(resource)) return;
    if (consumedResources.has(resource)) return;
    const findMedicationReferences = (items2) => {
      const refs = [];
      items2.forEach((item) => {
        if (item.answer && Array.isArray(item.answer)) {
          item.answer.forEach((answer) => {
            if (answer.valueReference?.reference) {
              const ref = answer.valueReference.reference;
              if (typeof ref === "string" && (ref.startsWith("MedicationRequest/") || ref.startsWith("MedicationDispense/"))) {
                refs.push(ref);
              }
            }
          });
        }
        if (item.item && Array.isArray(item.item)) {
          refs.push(...findMedicationReferences(item.item));
        }
      });
      return refs;
    };
    const items = Array.isArray(resource.item) ? resource.item : [];
    const medicationRefs = findMedicationReferences(items);
    let attached = false;
    medicationRefs.forEach((ref) => {
      const parsed = parseReference(ref);
      if (!parsed) return;
      if (parsed.type === "MedicationRequest" && medicationRequestIds.has(parsed.id)) {
        pushUnique(ensureRelation(parsed.id).questionnaires, resource);
        attached = true;
      } else if (parsed.type === "MedicationDispense" && medicationDispenseIds.has(parsed.id)) {
        if (!medRelations[parsed.id]) {
          medRelations[parsed.id] = {
            questionnaires: [],
            dispenses: [],
            medications: [],
            administrations: []
          };
        }
        pushUnique(medRelations[parsed.id].questionnaires, resource);
        attached = true;
      }
    });
    if (attached) {
      consumedResources.add(resource);
    }
  });
  const SOAP_SORT_ORDER = "__soapSortOrder";
  const SOAP_BUNDLE_INDEX = "__soapBundleIndex";
  const subsectionRank = (list) => {
    let minO = Number.POSITIVE_INFINITY;
    let minB = Number.POSITIVE_INFINITY;
    for (const item of list) {
      const o = item[SOAP_SORT_ORDER] ?? 0;
      const b = item[SOAP_BUNDLE_INDEX] ?? 0;
      if (o < minO || o === minO && b < minB) {
        minO = o;
        minB = b;
      }
    }
    return {
      minO: Number.isFinite(minO) ? minO : 0,
      minB: Number.isFinite(minB) ? minB : 0
    };
  };
  resources.forEach((resource, bundleIndex) => {
    if (!resource || !resource.resourceType) {
      return;
    }
    if (consumedResources.has(resource)) {
      return;
    }
    if (skipTypes.has(resource.resourceType)) {
      return;
    }
    if (isEnteredInError(resource)) {
      return;
    }
    if (resource.resourceType === "ServiceRequest" && isSuratPerintahRawatInap(resource)) {
      return;
    }
    const categorized = categorizeResource(resource, encounter);
    if (categorized) {
      const { section, subsection, resource: res, order } = categorized;
      const related = res?.id ? medRelations[res.id] : void 0;
      const resForGroup = (res.resourceType === "MedicationRequest" || res.resourceType === "MedicationDispense" || res.resourceType === "MedicationAdministration") && related ? { ...res, __relatedMedicationResources: related } : res;
      resForGroup[SOAP_SORT_ORDER] = order;
      resForGroup[SOAP_BUNDLE_INDEX] = bundleIndex;
      if (!grouped[section][subsection]) {
        grouped[section][subsection] = [];
      }
      grouped[section][subsection].push(resForGroup);
    } else {
      uncategorizedResources.push(resource);
    }
  });
  ["S", "O", "A", "P"].forEach((section) => {
    const rec = grouped[section];
    if (rec["Family History"] && Array.isArray(rec["Family History"])) {
      rec["Family History"] = deduplicateFamilyHistory(rec["Family History"]);
    }
    Object.values(rec).forEach((list) => {
      list.sort((a, b) => {
        const oa = a[SOAP_SORT_ORDER] ?? 0;
        const ob = b[SOAP_SORT_ORDER] ?? 0;
        if (oa !== ob) {
          return oa - ob;
        }
        return (a[SOAP_BUNDLE_INDEX] ?? 0) - (b[SOAP_BUNDLE_INDEX] ?? 0);
      });
    });
    const sortedSubsections = Object.entries(rec).sort(([nameA, listA], [nameB, listB]) => {
      const { minO: oa, minB: ba } = subsectionRank(listA);
      const { minO: ob, minB: bb } = subsectionRank(listB);
      if (oa !== ob) {
        return oa - ob;
      }
      if (ba !== bb) {
        return ba - bb;
      }
      return nameA.localeCompare(nameB);
    });
    const reordered = {};
    sortedSubsections.forEach(([k, v]) => {
      reordered[k] = v;
    });
    grouped[section] = reordered;
    sortedSubsections.forEach(([, list]) => {
      list.forEach((item) => {
        delete item[SOAP_SORT_ORDER];
        delete item[SOAP_BUNDLE_INDEX];
      });
    });
  });
  return {
    grouped,
    otherResources: uncategorizedResources
  };
}

// src/integrated-viewer/utils/composition-type-labels.ts
function getCompositionTypeCoding(resource) {
  return resource?.type?.coding?.[0] ?? {};
}

// src/integrated-viewer/utils/tte-signable-resources.ts
var SIGNABLE_STATUSES = {
  Composition: ["final", "amended"],
  ServiceRequest: ["active", "completed"],
  DocumentReference: ["current"],
  DiagnosticReport: ["final", "amended"]
};
function isSignableTteResource(resource) {
  if (!resource?.resourceType || !resource.status) {
    return false;
  }
  const allowedStatuses = SIGNABLE_STATUSES[resource.resourceType];
  if (!allowedStatuses) {
    return false;
  }
  if (resource.resourceType === "Composition" && resource.status === "entered-in-error") {
    return false;
  }
  return allowedStatuses.includes(resource.status);
}

// src/integrated-viewer/utils/provenance-resolution.ts
function mergeProvenanceSources(bundleProvenance, apiProvenance) {
  const hasBundleMatch = bundleProvenance.length > 0;
  const bundleHasUnsignedOnly = hasBundleMatch && !hasProvenanceSignatureData(bundleProvenance);
  if (hasBundleMatch && !bundleHasUnsignedOnly) {
    return pickBestProvenanceMatches(bundleProvenance);
  }
  const merged = apiProvenance ?? bundleProvenance;
  return pickBestProvenanceMatches(merged);
}

// src/integrated-viewer/emr-detail/hooks/use-provenance.ts
var VERSION_FALLBACK_STALE_TIME_MS = 5 * 60 * 1e3;
var EMPTY_PROVENANCE_STATE = {
  provenanceResources: [],
  hasProvenance: false,
  hasSignatureData: false,
  contentChanged: false,
  signature: null,
  validationResult: null
};
function canEnsureProvenance(resourceType) {
  if (!resourceType) {
    return false;
  }
  return PROVENANCE_ENSURE_RESOURCE_TYPES.includes(
    resourceType
  );
}
function useProvenance(targetResource, entriesOrEnc, encounterId) {
  const client = useIceClient();
  const {
    items: cartItems,
    isItemSelected,
    highlightItem,
    openCart: openSigningCart,
    provenanceResetRevisions
  } = useTte();
  const [signatureVerifyDialogOpen, setSignatureVerifyDialogOpen] = useState9(false);
  const [apiProvenanceResources, setApiProvenanceResources] = useState9(null);
  const [apiCurrentVersionId, setApiCurrentVersionId] = useState9(null);
  const [forceApiProvenance, setForceApiProvenance] = useState9(false);
  const [error, setError] = useState9(null);
  const lastSeenResetRevisionRef = useRef2({
    revision: 0
  });
  const resourceType = targetResource?.resourceType;
  const resourceId = targetResource?.id;
  const subjectReference = typeof targetResource?.subject?.reference === "string" ? targetResource.subject.reference : void 0;
  const targetReference = resourceType && resourceId ? `${resourceType}/${resourceId}` : void 0;
  const ensureSupported = canEnsureProvenance(resourceType) && isSignableTteResource(targetResource);
  const resetRevision = targetReference ? provenanceResetRevisions[targetReference] ?? 0 : 0;
  const bundleProvenanceResources = useMemo(() => {
    if (!targetResource || !entriesOrEnc) {
      return [];
    }
    return findProvenanceForResource(targetResource, entriesOrEnc);
  }, [targetResource, entriesOrEnc]);
  const shouldFetchFromApi = Boolean(
    forceApiProvenance && targetReference && resourceType && resourceId
  );
  useEffect2(() => {
    if (!shouldFetchFromApi || !targetReference || !resourceType || !resourceId) {
      return void 0;
    }
    const abortController = new AbortController();
    setApiProvenanceResources(null);
    setApiCurrentVersionId(null);
    setError(null);
    client.getResourceProvenance(resourceType, resourceId, abortController.signal, subjectReference).then((response) => {
      if (abortController.signal.aborted) {
        return;
      }
      const resources = (response.data?.provenance ?? []).map((item) => item.resource);
      setApiProvenanceResources(resources);
      setApiCurrentVersionId(response.data?.currentVersionId ?? null);
      setForceApiProvenance(false);
    }).catch((err) => {
      if (abortController.signal.aborted || err?.aborted) {
        return;
      }
      setApiProvenanceResources(null);
      setApiCurrentVersionId(null);
      setError(err instanceof Error ? err.message : "Failed to fetch provenance");
      setForceApiProvenance(false);
    });
    return () => {
      abortController.abort();
    };
  }, [
    client,
    shouldFetchFromApi,
    targetReference,
    resourceType,
    resourceId,
    subjectReference,
    forceApiProvenance
  ]);
  useEffect2(() => {
    setForceApiProvenance(false);
    setApiProvenanceResources(null);
    setApiCurrentVersionId(null);
    setError(null);
  }, [targetReference]);
  useEffect2(() => {
    if (!targetReference || resetRevision <= 0) {
      return;
    }
    const lastSeen = lastSeenResetRevisionRef.current;
    if (lastSeen.targetReference === targetReference && lastSeen.revision === resetRevision) {
      return;
    }
    lastSeenResetRevisionRef.current = { targetReference, revision: resetRevision };
    setForceApiProvenance(true);
    setApiProvenanceResources(null);
    setApiCurrentVersionId(null);
    setError(null);
    setSignatureVerifyDialogOpen(false);
  }, [resetRevision, targetReference]);
  const baseProvenanceResources = useMemo(() => {
    const raw = forceApiProvenance && apiProvenanceResources === null ? [] : mergeProvenanceSources(bundleProvenanceResources, apiProvenanceResources);
    return pickBestProvenanceMatches(raw);
  }, [forceApiProvenance, apiProvenanceResources, bundleProvenanceResources]);
  const forceApiLoading = forceApiProvenance && apiProvenanceResources === null && error === null;
  const versionId = extractResourceVersionId(targetResource);
  const baseHasSignatureData = hasProvenanceSignatureData(baseProvenanceResources);
  const versionFallbackEnabled = !forceApiLoading && !baseHasSignatureData && Boolean(client.searchProvenanceByVersionTarget) && Boolean(resourceType && resourceId && versionId);
  const versionFallbackQuery = useQuery({
    queryKey: ["fhir-provenance-by-version", resourceType, resourceId, versionId],
    queryFn: ({ signal }) => client.searchProvenanceByVersionTarget(resourceType, resourceId, versionId, signal),
    enabled: versionFallbackEnabled,
    staleTime: VERSION_FALLBACK_STALE_TIME_MS
  });
  const versionSignedProvenances = useMemo(
    () => versionFallbackQuery.isSuccess ? extractSignedProvenancesFromSearchBundle(versionFallbackQuery.data) : [],
    [versionFallbackQuery.isSuccess, versionFallbackQuery.data]
  );
  const provenanceResources = useMemo(() => {
    if (versionSignedProvenances.length === 0) {
      return baseProvenanceResources;
    }
    return pickBestProvenanceMatches([...baseProvenanceResources, ...versionSignedProvenances]);
  }, [baseProvenanceResources, versionSignedProvenances]);
  const versionFallbackLoading = versionFallbackEnabled && (versionFallbackQuery.isLoading || versionFallbackQuery.isFetching);
  const loading = forceApiLoading || versionFallbackLoading;
  const provenanceData = useMemo(() => {
    if (!targetResource) {
      return EMPTY_PROVENANCE_STATE;
    }
    const signature = extractSignatureFromProvenance(provenanceResources);
    const hasProvenance = provenanceResources.length > 0;
    const hasSignatureData = hasProvenanceSignatureData(provenanceResources);
    const verdict = resolveTteProvenanceVerdict(targetResource, provenanceResources, {
      currentVersionId: apiCurrentVersionId
    });
    const contentChanged2 = verdict.kind === "signed" ? verdict.contentChanged : false;
    const validationResult = provenanceResources.length > 0 ? validateProvenanceSignature(provenanceResources[0], targetResource) : null;
    return {
      provenanceResources,
      hasProvenance,
      hasSignatureData,
      contentChanged: contentChanged2,
      signature,
      validationResult
    };
  }, [provenanceResources, targetResource, apiCurrentVersionId]);
  const cartItem = useMemo(
    () => cartItems.find((item) => item.targetReference === targetReference),
    [cartItems, targetReference]
  );
  const inCart = useMemo(
    () => Boolean(targetReference && isItemSelected(targetReference)),
    [targetReference, isItemSelected]
  );
  const tteStatus = useMemo(() => {
    if (cartItem?.ensuringProvenance) {
      return "creating";
    }
    if (cartItem?.signed) {
      return "signed";
    }
    if (loading) {
      if (cartItem) {
        return "unsigned";
      }
      return "checking";
    }
    if (provenanceData.hasSignatureData) {
      return "signed";
    }
    if (inCart) {
      return "inCart";
    }
    if (!provenanceData.hasProvenance && ensureSupported) {
      return "none";
    }
    if (!provenanceData.hasSignatureData) {
      return "unsigned";
    }
    return "signed";
  }, [
    loading,
    cartItem,
    provenanceData.hasProvenance,
    provenanceData.hasSignatureData,
    inCart,
    ensureSupported
  ]);
  const contentChanged = useMemo(() => {
    if (tteStatus !== "signed") {
      return false;
    }
    return provenanceData.contentChanged || Boolean(cartItem?.contentChanged);
  }, [tteStatus, provenanceData.contentChanged, cartItem?.contentChanged]);
  const openCartForResource = useCallback7(() => {
    if (!targetReference) {
      return;
    }
    highlightItem(targetReference);
    openSigningCart();
  }, [highlightItem, openSigningCart, targetReference]);
  const handleCreateTte = useCallback7(() => {
    openCartForResource();
  }, [openCartForResource]);
  const handleOpenSigningQr = useCallback7(() => {
    openCartForResource();
  }, [openCartForResource]);
  const handleOpenCart = useCallback7(() => {
    openCartForResource();
  }, [openCartForResource]);
  const handleVerifySignature = () => {
    if (provenanceData.provenanceResources.length > 0 && provenanceData.hasSignatureData) {
      setSignatureVerifyDialogOpen(true);
    }
  };
  const closeSignatureDialog = () => {
    setSignatureVerifyDialogOpen(false);
  };
  const refreshProvenanceAfterReset = useCallback7(() => {
    setForceApiProvenance(true);
    setApiProvenanceResources(null);
    setApiCurrentVersionId(null);
    setSignatureVerifyDialogOpen(false);
  }, []);
  return {
    ...provenanceData,
    contentChanged,
    tteStatus,
    loading,
    creating: cartItem?.ensuringProvenance ?? false,
    error,
    ensureSupported,
    signatureVerifyDialogOpen,
    handleCreateTte,
    handleOpenSigningQr,
    handleOpenCart,
    handleVerifySignature,
    closeSignatureDialog,
    refreshProvenanceAfterReset
  };
}

// src/integrated-viewer/emr-detail/components/signature-verification-dialog.tsx
import { useMemo as useMemo2, useState as useState10, useEffect as useEffect3 } from "react";
import Box7 from "@mui/material/Box";
import Stack2 from "@mui/material/Stack";
import Paper2 from "@mui/material/Paper";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import Tooltip3 from "@mui/material/Tooltip";
import Divider2 from "@mui/material/Divider";
import Typography4 from "@mui/material/Typography";
import IconButton2 from "@mui/material/IconButton";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Accordion, { accordionClasses } from "@mui/material/Accordion";

// src/integrated-viewer/utils/sanitize-json.ts
function sanitizeCreatorIdentifiers(val) {
  if (val === null || val === void 0) return val;
  if (Array.isArray(val)) {
    return val.map(sanitizeCreatorIdentifiers);
  }
  if (typeof val === "object") {
    const res = {};
    for (const key of Object.keys(val)) {
      if (key === "identifier" && Array.isArray(val[key])) {
        res[key] = val[key].filter((ident) => {
          if (!ident || typeof ident !== "object") return true;
          const systemStr = String(ident.system || "").toLowerCase();
          return !systemStr.includes("/creator") && !systemStr.endsWith("creator");
        }).map(sanitizeCreatorIdentifiers);
      } else {
        res[key] = sanitizeCreatorIdentifiers(val[key]);
      }
    }
    return res;
  }
  return val;
}

// src/integrated-viewer/emr-detail/components/signature-verification-dialog.tsx
import { jsx as jsx15, jsxs as jsxs7 } from "react/jsx-runtime";
function SignatureVerificationDialog({
  open,
  onClose,
  provenance,
  targetResource,
  onResetSuccess
}) {
  const t = useLabels();
  const { enabled: tteEnabled, adapter: tteAdapter } = useTte();
  const [provenanceJsonOpen, setProvenanceJsonOpen] = useState10(false);
  const [copied, setCopied] = useState10(false);
  const targetResourceType = typeof targetResource?.resourceType === "string" ? targetResource.resourceType : "";
  const targetResourceId = typeof targetResource?.id === "string" ? targetResource.id : "";
  const targetSubject = typeof targetResource?.subject?.reference === "string" ? targetResource.subject.reference : void 0;
  const canReset = tteEnabled && Boolean(tteAdapter?.renderSignatureActions) && Boolean(targetResourceType && targetResourceId && provenance);
  const validationResult = provenance && targetResource ? validateProvenanceSignature(provenance, targetResource) : null;
  const formattedProvenanceJson = useMemo2(
    () => provenance != null ? JSON.stringify(provenance, null, 2) : "",
    [provenance]
  );
  const signingLocation = useMemo2(
    () => extractSigningLocationFromProvenance(provenance),
    [provenance]
  );
  const decodedSignatureJwt = useMemo2(() => {
    const signatureData = provenance?.signature?.[0]?.data;
    return typeof signatureData === "string" ? decodeSignatureDataToJwt(signatureData) : null;
  }, [provenance]);
  const mapEmbedUrl = useMemo2(
    () => signingLocation ? buildMapEmbedUrl(signingLocation.latitude, signingLocation.longitude) : null,
    [signingLocation]
  );
  const targetReferences = useMemo2(() => {
    if (!Array.isArray(provenance?.target)) return [];
    return provenance.target.map(
      (target) => typeof target === "string" ? target : target?.reference
    ).filter(
      (reference) => typeof reference === "string" && reference.length > 0
    );
  }, [provenance]);
  useEffect3(() => {
    if (!open) {
      setProvenanceJsonOpen(false);
      setCopied(false);
    }
  }, [open]);
  const handleCopyProvenance = async (event) => {
    event.stopPropagation();
    if (!formattedProvenanceJson) return;
    try {
      await navigator.clipboard.writeText(formattedProvenanceJson);
      setCopied(true);
      setTimeout(() => setCopied(false), 1e3);
    } catch (error) {
      console.error("Failed to copy to clipboard:", error);
    }
  };
  return /* @__PURE__ */ jsxs7(Dialog, { open, onClose, maxWidth: "md", fullWidth: true, children: [
    /* @__PURE__ */ jsx15(DialogTitle, { children: /* @__PURE__ */ jsxs7(Box7, { sx: { display: "flex", alignItems: "center", gap: 1 }, children: [
      /* @__PURE__ */ jsx15(
        Icon,
        {
          icon: validationResult?.isValid ? "solar:check-circle-bold" : "solar:danger-triangle-bold",
          width: 24,
          sx: {
            color: validationResult?.isValid ? "success.main" : "warning.main"
          }
        }
      ),
      t("emr.dialogs.signatureVerification", "Signature Verification")
    ] }) }),
    /* @__PURE__ */ jsx15(DialogContent, { dividers: true, children: validationResult ? /* @__PURE__ */ jsxs7(Box7, { children: [
      /* @__PURE__ */ jsxs7(Box7, { sx: { mb: 3 }, children: [
        /* @__PURE__ */ jsx15(Typography4, { variant: "body2", color: "text.secondary", sx: { mb: 2 }, children: validationResult.message }),
        decodedSignatureJwt && /* @__PURE__ */ jsx15(Box7, { sx: { minWidth: 0, maxWidth: "100%" }, children: /* @__PURE__ */ jsx15(
          Box7,
          {
            sx: {
              minWidth: 0,
              maxWidth: "100%",
              overflow: "hidden",
              "& > span": { display: "block", minWidth: 0, maxWidth: "100%" }
            },
            children: /* @__PURE__ */ jsx15(
              CopyableChip,
              {
                value: decodedSignatureJwt,
                tooltipText: decodedSignatureJwt,
                sx: {
                  maxWidth: "100%",
                  width: "100%",
                  "& .MuiChip-label": {
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    display: "block"
                  }
                }
              }
            )
          }
        ) })
      ] }),
      /* @__PURE__ */ jsx15(Divider2, { sx: { my: 2 } }),
      /* @__PURE__ */ jsxs7(Stack2, { spacing: 2, children: [
        validationResult.signer && /* @__PURE__ */ jsxs7(Box7, { children: [
          /* @__PURE__ */ jsx15(
            Typography4,
            {
              variant: "caption",
              color: "text.secondary",
              sx: { display: "block", mb: 0.5 },
              children: t("emr.dialogs.signedBy", "Signed By")
            }
          ),
          /* @__PURE__ */ jsxs7(Typography4, { variant: "body2", sx: { fontWeight: 500 }, children: [
            validationResult.signer,
            " ",
            validationResult.kid && /* @__PURE__ */ jsx15("span", { children: /* @__PURE__ */ jsx15(CopyableChip, { value: validationResult.kid }) })
          ] })
        ] }),
        validationResult.signedDate && /* @__PURE__ */ jsxs7(Box7, { children: [
          /* @__PURE__ */ jsx15(
            Typography4,
            {
              variant: "caption",
              color: "text.secondary",
              sx: { display: "block", mb: 0.5 },
              children: t("emr.dialogs.signedDate", "Signed Date")
            }
          ),
          /* @__PURE__ */ jsx15(Typography4, { variant: "body2", sx: { fontWeight: 500 }, children: prettyDate(validationResult.signedDate) })
        ] }),
        validationResult.signatureType && /* @__PURE__ */ jsxs7(Box7, { children: [
          /* @__PURE__ */ jsx15(
            Typography4,
            {
              variant: "caption",
              color: "text.secondary",
              sx: { display: "block", mb: 0.5 },
              children: t("emr.dialogs.signatureType", "Signature Type")
            }
          ),
          /* @__PURE__ */ jsx15(Typography4, { variant: "body2", sx: { fontWeight: 500 }, children: validationResult.signatureType })
        ] }),
        targetReferences.length > 0 && /* @__PURE__ */ jsxs7(Box7, { children: [
          /* @__PURE__ */ jsx15(
            Typography4,
            {
              variant: "caption",
              color: "text.secondary",
              sx: { display: "block", mb: 0.5 },
              children: t("emr.dialogs.targetReference", "Target Reference")
            }
          ),
          /* @__PURE__ */ jsx15(Stack2, { spacing: 0.75, alignItems: "flex-start", children: targetReferences.map((reference) => /* @__PURE__ */ jsx15(CopyableChip, { value: reference, tooltipText: reference }, reference)) })
        ] }),
        signingLocation && mapEmbedUrl && /* @__PURE__ */ jsxs7(Box7, { children: [
          /* @__PURE__ */ jsx15(
            Typography4,
            {
              variant: "caption",
              color: "text.secondary",
              sx: { display: "block", mb: 0.5 },
              children: t("emr.dialogs.signingLocation", "Signing Location")
            }
          ),
          signingLocation.display && /* @__PURE__ */ jsx15(Typography4, { variant: "body2", sx: { fontWeight: 500, mb: 1 }, children: signingLocation.display }),
          /* @__PURE__ */ jsxs7(
            Typography4,
            {
              variant: "caption",
              color: "text.secondary",
              sx: { display: "block", mb: 1 },
              children: [
                signingLocation.latitude.toFixed(6),
                ", ",
                signingLocation.longitude.toFixed(6)
              ]
            }
          ),
          /* @__PURE__ */ jsx15(
            Box7,
            {
              component: "iframe",
              title: signingLocation.display || t("emr.dialogs.signingLocationMap", "Signing location map"),
              src: mapEmbedUrl,
              loading: "lazy",
              referrerPolicy: "no-referrer-when-downgrade",
              sx: {
                width: "100%",
                height: 220,
                border: 0,
                borderRadius: 1,
                bgcolor: neutralBg
              }
            }
          )
        ] }),
        provenance && /* @__PURE__ */ jsxs7(
          Accordion,
          {
            expanded: provenanceJsonOpen,
            onChange: (_, expanded) => setProvenanceJsonOpen(expanded),
            disableGutters: true,
            elevation: 0,
            sx: {
              width: "100%",
              border: (theme) => `1px solid ${theme.palette.divider}`,
              borderRadius: 1,
              "&::before": { display: "none" },
              [`&.${accordionClasses.expanded}`]: {
                margin: 0
              }
            },
            children: [
              /* @__PURE__ */ jsx15(
                AccordionSummary,
                {
                  expandIcon: /* @__PURE__ */ jsx15(Icon, { icon: "eva:arrow-ios-downward-fill", width: 20 }),
                  sx: { minHeight: 48, "& .MuiAccordionSummary-content": { my: 1 } },
                  children: /* @__PURE__ */ jsxs7(
                    Box7,
                    {
                      sx: {
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        width: "100%",
                        pr: 1
                      },
                      children: [
                        /* @__PURE__ */ jsx15(Typography4, { variant: "subtitle2", children: t("emr.dialogs.provenanceJson", "Provenance JSON") }),
                        provenanceJsonOpen && /* @__PURE__ */ jsx15(
                          Tooltip3,
                          {
                            title: copied ? t("common.copied", "Copied!") : t("emr.dialogs.copyToClipboard", "Copy to clipboard"),
                            children: /* @__PURE__ */ jsx15(
                              IconButton2,
                              {
                                size: "small",
                                onClick: (event) => void handleCopyProvenance(event),
                                children: /* @__PURE__ */ jsx15(
                                  Icon,
                                  {
                                    icon: copied ? "eva:checkmark-fill" : "eva:copy-fill",
                                    width: 18,
                                    height: 18
                                  }
                                )
                              }
                            )
                          }
                        )
                      ]
                    }
                  )
                }
              ),
              /* @__PURE__ */ jsx15(AccordionDetails, { sx: { pt: 0, px: 0, pb: 0 }, children: /* @__PURE__ */ jsx15(
                Paper2,
                {
                  square: true,
                  elevation: 0,
                  sx: {
                    p: 2,
                    bgcolor: "background.default",
                    borderTop: (theme) => `1px solid ${theme.palette.divider}`
                  },
                  children: /* @__PURE__ */ jsx15(
                    Box7,
                    {
                      component: "pre",
                      sx: {
                        whiteSpace: "pre-wrap",
                        wordBreak: "break-word",
                        fontSize: "0.8rem",
                        margin: 0
                      },
                      children: formattedProvenanceJson || t("common.noData", "No data")
                    }
                  )
                }
              ) })
            ]
          }
        )
      ] })
    ] }) : /* @__PURE__ */ jsx15(Typography4, { children: t("emr.dialogs.noValidationData", "No validation data available") }) }),
    /* @__PURE__ */ jsxs7(DialogActions, { sx: { px: 3, py: 2 }, children: [
      canReset ? tteAdapter?.renderSignatureActions?.({
        resourceType: targetResourceType,
        resourceId: targetResourceId,
        subject: targetSubject,
        provenance,
        onDone: () => {
          onResetSuccess?.();
          onClose();
        }
      }) : null,
      /* @__PURE__ */ jsx15(Button, { variant: "outlined", color: "inherit", onClick: onClose, children: t("common.close", "Tutup") })
    ] })
  ] });
}

// src/integrated-viewer/emr-detail/hooks/use-version-scoped-provenance.ts
import { useQuery as useQuery2 } from "@tanstack/react-query";
import { useMemo as useMemo3, useState as useState11, useCallback as useCallback8 } from "react";
var STALE_TIME_MS = 5 * 60 * 1e3;
function useVersionScopedProvenance(targetResource, options) {
  const client = useIceClient();
  const resourceType = targetResource?.resourceType;
  const resourceId = targetResource?.id;
  const versionId = extractResourceVersionId(targetResource);
  const enabled = (options?.enabled ?? true) && Boolean(client.searchProvenanceByVersionTarget) && Boolean(resourceType && resourceId && versionId);
  const query = useQuery2({
    queryKey: ["fhir-provenance-by-version", resourceType, resourceId, versionId],
    queryFn: ({ signal }) => client.searchProvenanceByVersionTarget(resourceType, resourceId, versionId, signal),
    enabled,
    staleTime: STALE_TIME_MS
  });
  const provenanceResources = useMemo3(
    () => query.isSuccess ? extractSignedProvenancesFromSearchBundle(query.data) : [],
    [query.isSuccess, query.data]
  );
  const hasSignatureData = provenanceResources.length > 0;
  const hasProvenance = hasSignatureData;
  const tteStatus = useMemo3(() => {
    if (!enabled) {
      return "none";
    }
    if (query.isLoading || query.isFetching) {
      return "checking";
    }
    if (hasSignatureData) {
      return "signed";
    }
    return "unsigned";
  }, [enabled, query.isLoading, query.isFetching, hasSignatureData]);
  const [signatureVerifyDialogOpen, setSignatureVerifyDialogOpen] = useState11(false);
  const handleVerifySignature = useCallback8(() => {
    if (hasSignatureData) {
      setSignatureVerifyDialogOpen(true);
    }
  }, [hasSignatureData]);
  const closeSignatureDialog = useCallback8(() => {
    setSignatureVerifyDialogOpen(false);
  }, []);
  const refreshProvenanceAfterReset = useCallback8(() => {
    setSignatureVerifyDialogOpen(false);
    void query.refetch();
  }, [query]);
  return {
    hasProvenance,
    hasSignatureData,
    tteStatus,
    contentChanged: false,
    provenanceResources,
    ensureSupported: false,
    signatureVerifyDialogOpen,
    handleVerifySignature,
    closeSignatureDialog,
    refreshProvenanceAfterReset
  };
}

// src/integrated-viewer/emr-detail/components/document-tte-section.tsx
import { Fragment as Fragment4, jsx as jsx16, jsxs as jsxs8 } from "react/jsx-runtime";
function DocumentTteSection(props) {
  const isSimulation = useOptionalFhirSimulationMode();
  if (isSimulation) {
    return null;
  }
  return /* @__PURE__ */ jsx16(DocumentTteSectionInner, { ...props });
}
function DocumentTteSectionInner({
  targetResource,
  entriesOrEnc,
  encounterId,
  reviewMode = "live"
}) {
  const t = useLabels();
  const isVersionReview = reviewMode === "version";
  const live = useProvenance(targetResource, entriesOrEnc, encounterId);
  const versionScoped = useVersionScopedProvenance(targetResource, {
    enabled: isVersionReview
  });
  const {
    hasProvenance,
    hasSignatureData,
    tteStatus,
    contentChanged,
    provenanceResources,
    ensureSupported,
    signatureVerifyDialogOpen,
    handleVerifySignature,
    closeSignatureDialog,
    refreshProvenanceAfterReset
  } = isVersionReview ? versionScoped : live;
  const resourceType = targetResource?.resourceType;
  const resourceId = targetResource?.id;
  const targetReference = resourceType && resourceId ? `${resourceType}/${resourceId}` : void 0;
  return /* @__PURE__ */ jsxs8(Fragment4, { children: [
    /* @__PURE__ */ jsxs8(
      Box8,
      {
        sx: { mt: 1 },
        ...targetReference ? { "data-tte-target-reference": targetReference } : {},
        children: [
          /* @__PURE__ */ jsx16(Typography5, { variant: "caption", color: "text.secondary", children: t("emr.docs.tte", "TTE") }),
          /* @__PURE__ */ jsx16(Typography5, { variant: "body2", children: /* @__PURE__ */ jsx16(
            TteStatusLabel,
            {
              status: tteStatus,
              createEnabled: ensureSupported,
              contentChanged,
              onVerify: hasSignatureData ? handleVerifySignature : void 0
            }
          ) })
        ]
      }
    ),
    hasProvenance && hasSignatureData && provenanceResources.length > 0 && /* @__PURE__ */ jsx16(
      SignatureVerificationDialog,
      {
        open: signatureVerifyDialogOpen,
        onClose: closeSignatureDialog,
        provenance: provenanceResources[0],
        targetResource,
        onResetSuccess: refreshProvenanceAfterReset
      }
    )
  ] });
}

// src/integrated-viewer/emr-detail/components/renderers/base-resource-renderer.tsx
import Stack3 from "@mui/material/Stack";
import Box9 from "@mui/material/Box";
import { jsx as jsx17, jsxs as jsxs9 } from "react/jsx-runtime";
function BaseResourceRenderer({
  resource,
  children,
  actions,
  ...boxProps
}) {
  return /* @__PURE__ */ jsx17(Box9, { ...boxProps, sx: { mb: 1 }, children: /* @__PURE__ */ jsxs9(Stack3, { direction: "row", justifyContent: "space-between", alignItems: "center", children: [
    /* @__PURE__ */ jsx17(Box9, { children }),
    actions != null && /* @__PURE__ */ jsx17(Stack3, { direction: "row", spacing: 0, alignItems: "center", children: actions })
  ] }) }, resource.id);
}

// src/integrated-viewer/emr-detail/components/renderers/spri-renderer.tsx
import { jsx as jsx18, jsxs as jsxs10 } from "react/jsx-runtime";
function SPRIRenderer({ resource, everything = [] }) {
  const t = useLabels();
  const encounterId = getEncounterIdFromResources(everything);
  const authoredOn = resource.authoredOn;
  const authoredOnDateValid = authoredOn != null && authoredOn !== "" && !Number.isNaN(new Date(authoredOn).getTime());
  const orderDetailText = resource.orderDetail?.[0]?.text?.trim();
  const reasonCodeText = resource.reasonCode?.[0]?.text?.trim();
  const reasonCodeCodings = resource.reasonCode?.[0]?.coding ?? [];
  const requesterName = getPractitionerName(resource.requester, everything);
  return /* @__PURE__ */ jsxs10(Box10, { children: [
    /* @__PURE__ */ jsx18(
      BaseResourceRenderer,
      {
        sx: { mb: -3 },
        resource,
        actions: /* @__PURE__ */ jsx18(
          ResourceActionsMenu,
          {
            payload: resource,
            historyContext: {
              encounterId: encounterId ?? "",
              encounterResources: entriesFrom(everything)
            }
          }
        )
      }
    ),
    /* @__PURE__ */ jsxs10(
      Box10,
      {
        sx: {
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "2fr 2fr" }
        },
        children: [
          /* @__PURE__ */ jsx18(Box10, { children: /* @__PURE__ */ jsx18(Typography6, { variant: "h4", color: "primary", children: t("emr.renderers.spri.spriTitle", "Surat Perintah Rawat Inap") }) }),
          /* @__PURE__ */ jsxs10(
            Box10,
            {
              sx: {
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "3fr 2fr 1fr 2fr" },
                gap: 0
              },
              children: [
                /* @__PURE__ */ jsxs10(Box10, { sx: { mt: 1 }, children: [
                  /* @__PURE__ */ jsx18(Typography6, { variant: "caption", color: "text.secondary", children: t("emr.renderers.spri.createdBy", "DIBUAT OLEH") }),
                  /* @__PURE__ */ jsx18(Typography6, { variant: "body2", children: requesterName || "-" })
                ] }),
                /* @__PURE__ */ jsxs10(Box10, { sx: { mt: 1 }, children: [
                  /* @__PURE__ */ jsx18(Typography6, { variant: "caption", color: "text.secondary", children: t("emr.renderers.spri.docDate", "TANGGAL DOKUMEN") }),
                  /* @__PURE__ */ jsx18(Typography6, { variant: "body2", children: authoredOnDateValid ? /* @__PURE__ */ jsx18(DateTime, { date: authoredOn, format: "DD MMM YYYY HH:mm" }) : "-" })
                ] }),
                /* @__PURE__ */ jsxs10(Box10, { sx: { mt: 1 }, children: [
                  /* @__PURE__ */ jsx18(Typography6, { variant: "caption", color: "text.secondary", children: t("emr.renderers.spri.status", "STATUS") }),
                  /* @__PURE__ */ jsx18(Typography6, { variant: "body2", children: /* @__PURE__ */ jsx18(Tag, { children: resource.status || "-" }) })
                ] }),
                /* @__PURE__ */ jsx18(
                  DocumentTteSection,
                  {
                    targetResource: resource,
                    entriesOrEnc: everything,
                    encounterId: encounterId ?? ""
                  }
                )
              ]
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsx18(
      Box10,
      {
        sx: {
          pl: 2,
          pr: 4,
          py: 0.5,
          pb: 1
        },
        children: /* @__PURE__ */ jsxs10(
          Box10,
          {
            sx: {
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "1fr 1fr 1fr" },
              gap: 2
            },
            children: [
              /* @__PURE__ */ jsxs10(Box10, { children: [
                /* @__PURE__ */ jsx18(Typography6, { variant: "caption", color: "text.secondary", children: t("emr.renderers.spri.inpatientIndication", "INDIKASI RAWAT INAP") }),
                /* @__PURE__ */ jsx18(Typography6, { variant: "body2", children: reasonCodeText })
              ] }),
              /* @__PURE__ */ jsxs10(Box10, { children: [
                /* @__PURE__ */ jsx18(Typography6, { variant: "caption", color: "text.secondary", children: t("emr.renderers.spri.coding", "CODING") }),
                reasonCodeCodings && reasonCodeCodings.length > 0 ? reasonCodeCodings.map((coding, index) => /* @__PURE__ */ jsxs10(
                  Typography6,
                  {
                    variant: "body2",
                    sx: { display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" },
                    children: [
                      coding.display || "-",
                      coding.code && /* @__PURE__ */ jsx18(Tag, { children: coding.code }),
                      coding.system && /* @__PURE__ */ jsx18(
                        Typography6,
                        {
                          component: "span",
                          variant: "caption",
                          color: "text.secondary",
                          sx: { fontSize: "0.65rem" },
                          children: getFriendlyCodeSystemName(coding.system)
                        }
                      )
                    ]
                  },
                  index
                )) : /* @__PURE__ */ jsx18(Typography6, { variant: "body2", children: "-" })
              ] }),
              /* @__PURE__ */ jsxs10(Box10, { children: [
                /* @__PURE__ */ jsx18(Typography6, { variant: "caption", color: "text.secondary", children: t("emr.renderers.spri.actionPlanNarrative", "NARASI RENCANA TINDAKAN") }),
                /* @__PURE__ */ jsx18(Typography6, { variant: "body2", children: orderDetailText })
              ] })
            ]
          }
        )
      }
    )
  ] });
}

// src/integrated-viewer/emr-detail/components/renderers/allergy-renderer.tsx
import Box11 from "@mui/material/Box";
import Typography7 from "@mui/material/Typography";
import { jsx as jsx19, jsxs as jsxs11 } from "react/jsx-runtime";
var CATEGORY_LABELS = {
  food: "Makanan",
  medication: "Obat",
  environment: "Lingkungan",
  biologic: "Biologis"
};
var CRITICALITY_COLORS = {
  low: "success",
  high: "error",
  "unable-to-assess": "warning"
};
function AllergyRenderer({ everything, resource }) {
  const t = useLabels();
  const clinicalStatus = resource.clinicalStatus?.coding?.[0]?.display || resource.clinicalStatus?.coding?.[0]?.code || resource.clinicalStatus?.text || (typeof resource.clinicalStatus === "string" ? resource.clinicalStatus : void 0);
  const verificationStatus = resource.verificationStatus?.coding?.[0]?.display;
  const categories = Array.isArray(resource.category) ? resource.category.filter((c) => typeof c === "string") : [];
  const recordedDate = resource.recordedDate;
  const criticality = (typeof resource.criticality === "string" ? resource.criticality : void 0) || resource.criticality?.coding?.[0]?.display || resource.criticality?.coding?.[0]?.code || resource.criticality?.text;
  const criticalityCode = typeof resource.criticality === "string" ? resource.criticality : resource.criticality?.coding?.[0]?.code;
  const criticalityColor = criticalityCode && CRITICALITY_COLORS[criticalityCode] || "default";
  const text = resource.code?.text || "-";
  const recorder = resource.recorder;
  const recorderName = getPractitionerName(recorder?.reference, everything);
  return /* @__PURE__ */ jsx19(Box11, { children: /* @__PURE__ */ jsxs11(
    Box11,
    {
      sx: {
        pl: 2,
        pr: 4,
        py: 0.5,
        pb: 1
      },
      children: [
        /* @__PURE__ */ jsxs11(
          Box11,
          {
            sx: {
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "1fr 1fr" },
              gap: 0
            },
            children: [
              /* @__PURE__ */ jsxs11(Box11, { sx: { mt: 1 }, children: [
                /* @__PURE__ */ jsx19(Typography7, { variant: "caption", color: "text.secondary", children: t("emr.renderers.allergy.narrative", "NARRATIVE") }),
                /* @__PURE__ */ jsx19(Box11, { children: /* @__PURE__ */ jsx19(Typography7, { variant: "body2", children: text }) })
              ] }),
              /* @__PURE__ */ jsxs11(Box11, { sx: { mt: 1 }, children: [
                /* @__PURE__ */ jsx19(Typography7, { variant: "caption", color: "text.secondary", children: t("emr.renderers.allergy.coding", "CODING") }),
                resource.code?.coding && resource.code.coding.length > 0 ? resource.code.coding.map((coding, index) => /* @__PURE__ */ jsxs11(
                  Typography7,
                  {
                    variant: "body2",
                    sx: { display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" },
                    children: [
                      coding.display || "-",
                      coding.code && /* @__PURE__ */ jsx19(Tag, { children: coding.code }),
                      coding.system && /* @__PURE__ */ jsx19(
                        Typography7,
                        {
                          component: "span",
                          variant: "caption",
                          color: "text.secondary",
                          sx: { fontSize: "0.65rem" },
                          children: getFriendlyCodeSystemName(coding.system)
                        }
                      )
                    ]
                  },
                  index
                )) : /* @__PURE__ */ jsx19(Typography7, { variant: "body2", children: "-" })
              ] })
            ]
          }
        ),
        /* @__PURE__ */ jsxs11(
          Box11,
          {
            sx: {
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "repeat(3, 1fr)" },
              gap: 0
            },
            children: [
              /* @__PURE__ */ jsxs11(Box11, { sx: { mt: 1 }, children: [
                /* @__PURE__ */ jsx19(Typography7, { variant: "caption", color: "text.secondary", children: t("emr.renderers.allergy.recorder", "RECORDER") }),
                /* @__PURE__ */ jsx19(Typography7, { variant: "body2", children: recorderName ? recorderName : "-" })
              ] }),
              /* @__PURE__ */ jsxs11(Box11, { sx: { mt: 1 }, children: [
                /* @__PURE__ */ jsx19(Typography7, { variant: "caption", color: "text.secondary", children: t("emr.renderers.allergy.recordDate", "TANGGAL RECORD") }),
                /* @__PURE__ */ jsx19(Typography7, { variant: "body2", children: recordedDate ? /* @__PURE__ */ jsx19(DateTime, { date: recordedDate, format: "DD MMM YYYY HH:mm" }) : "-" })
              ] }),
              /* @__PURE__ */ jsxs11(Box11, { sx: { mt: 1 }, children: [
                /* @__PURE__ */ jsx19(Typography7, { variant: "caption", color: "text.secondary", children: t("emr.renderers.allergy.clinicalStatus", "STATUS KLINIS") }),
                /* @__PURE__ */ jsx19(Typography7, { variant: "body2", children: clinicalStatus ? /* @__PURE__ */ jsx19(Tag, { children: clinicalStatus }) : "-" })
              ] }),
              /* @__PURE__ */ jsxs11(Box11, { sx: { mt: 1 }, children: [
                /* @__PURE__ */ jsx19(Typography7, { variant: "caption", color: "text.secondary", children: t("emr.renderers.allergy.verificationStatus", "STATUS VERIFIKASI") }),
                /* @__PURE__ */ jsx19(Typography7, { variant: "body2", children: verificationStatus ? /* @__PURE__ */ jsx19(Tag, { children: verificationStatus }) : "-" })
              ] }),
              /* @__PURE__ */ jsxs11(Box11, { sx: { mt: 1 }, children: [
                /* @__PURE__ */ jsx19(Typography7, { variant: "caption", color: "text.secondary", children: t("emr.renderers.allergy.criticality", "CRITICALITY") }),
                /* @__PURE__ */ jsx19(Typography7, { variant: "body2", children: criticality ? /* @__PURE__ */ jsx19(Tag, { color: criticalityColor, children: criticality }) : "-" })
              ] }),
              /* @__PURE__ */ jsxs11(Box11, { sx: { mt: 1 }, children: [
                /* @__PURE__ */ jsx19(Typography7, { variant: "caption", color: "text.secondary", children: t("emr.renderers.allergy.category", "KATEGORI") }),
                /* @__PURE__ */ jsx19(Typography7, { variant: "body2", sx: { display: "flex", gap: 0.5, flexWrap: "wrap" }, children: categories.length > 0 ? categories.map((c) => /* @__PURE__ */ jsx19(Tag, { children: CATEGORY_LABELS[c] ?? c }, c)) : "-" })
              ] })
            ]
          }
        )
      ]
    }
  ) });
}

// src/integrated-viewer/emr-detail/components/renderers/condition-renderer.tsx
import Box12 from "@mui/material/Box";
import Typography8 from "@mui/material/Typography";
import { jsx as jsx20, jsxs as jsxs12 } from "react/jsx-runtime";
function isChiefComplaint2(resource) {
  const categories = Array.isArray(resource?.category) ? resource.category : [];
  const categoryMatch = categories.some((category) => {
    const text = (category?.text || "").toLowerCase();
    if (text.includes("chief complaint") || text.includes("keluhan utama") || text === "complaint") {
      return true;
    }
    const codings = Array.isArray(category?.coding) ? category.coding : [];
    return codings.some((coding) => {
      const code = (coding?.code || "").toLowerCase();
      const display = (coding?.display || "").toLowerCase();
      return code === "chief-complaint" || code === "complaint" || display.includes("chief complaint") || display.includes("keluhan utama") || display.includes("complaint");
    });
  });
  if (categoryMatch) return true;
  const tags = Array.isArray(resource?.meta?.tag) ? resource.meta.tag : [];
  return tags.some(
    (tag) => (tag?.code || "").toLowerCase() === "chief-complaint" || (tag?.display || "").toLowerCase().includes("complaint")
  );
}
function chiefComplaintNoteText(resource) {
  const notes = Array.isArray(resource?.note) ? resource.note : [];
  return notes.map((note) => typeof note?.text === "string" ? note.text.trim() : "").filter(Boolean).join("\n");
}
function conditionNarrative(resource) {
  const codeText = typeof resource?.code?.text === "string" ? resource.code.text.trim() : "";
  if (codeText) return codeText;
  if (!isChiefComplaint2(resource)) return "-";
  return chiefComplaintNoteText(resource) || "-";
}
function ConditionRenderer({ everything, resource }) {
  const t = useLabels();
  const clinicalStatus = resource.clinicalStatus?.coding?.[0]?.display || resource.clinicalStatus?.coding?.[0]?.code || resource.clinicalStatus?.text || (typeof resource.clinicalStatus === "string" ? resource.clinicalStatus : void 0);
  const verificationStatus = resource.verificationStatus?.coding?.[0]?.display;
  const onset = resource.onsetDateTime || resource.onsetPeriod?.start;
  const severity = resource.severity?.coding?.[0]?.display || resource.severity?.text;
  const stage = getCodeableConceptDisplay(resource.stage?.[0]?.summary) || getCodeableConceptDisplay(resource.stage?.[0]?.type);
  const text = conditionNarrative(resource);
  const asserter = resource.asserter;
  const recorder = resource.recorder;
  const asserterName = getPractitionerName(asserter?.reference, everything);
  const recorderName = getPractitionerName(recorder?.reference, everything);
  return /* @__PURE__ */ jsx20(Box12, { children: /* @__PURE__ */ jsxs12(
    Box12,
    {
      sx: {
        pl: 2,
        pr: 4,
        py: 0.5,
        pb: 1
      },
      children: [
        /* @__PURE__ */ jsxs12(
          Box12,
          {
            sx: {
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "1fr 1fr" },
              gap: 0
            },
            children: [
              /* @__PURE__ */ jsxs12(Box12, { sx: { mt: 1 }, children: [
                /* @__PURE__ */ jsx20(Typography8, { variant: "caption", color: "text.secondary", children: t("emr.renderers.condition.narrative", "NARRATIVE") }),
                /* @__PURE__ */ jsx20(Box12, { children: /* @__PURE__ */ jsx20(Typography8, { variant: "body2", sx: { whiteSpace: "pre-line" }, children: text }) })
              ] }),
              /* @__PURE__ */ jsxs12(Box12, { sx: { mt: 1 }, children: [
                /* @__PURE__ */ jsx20(Typography8, { variant: "caption", color: "text.secondary", children: t("emr.renderers.condition.coding", "CODING") }),
                resource.code?.coding && resource.code.coding.length > 0 ? resource.code.coding.map((coding, index) => /* @__PURE__ */ jsxs12(
                  Typography8,
                  {
                    variant: "body2",
                    sx: { display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" },
                    children: [
                      coding.display || "-",
                      coding.code && /* @__PURE__ */ jsx20(Tag, { children: coding.code }),
                      coding.system && /* @__PURE__ */ jsx20(
                        Typography8,
                        {
                          component: "span",
                          variant: "caption",
                          color: "text.secondary",
                          sx: { fontSize: "0.65rem" },
                          children: getFriendlyCodeSystemName(coding.system)
                        }
                      )
                    ]
                  },
                  index
                )) : /* @__PURE__ */ jsx20(Typography8, { variant: "body2", children: "-" })
              ] })
            ]
          }
        ),
        /* @__PURE__ */ jsxs12(
          Box12,
          {
            sx: {
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "1fr 1fr 1fr 1fr" },
              gap: 0
            },
            children: [
              /* @__PURE__ */ jsxs12(Box12, { sx: { mt: 1 }, children: [
                /* @__PURE__ */ jsx20(Typography8, { variant: "caption", color: "text.secondary", children: t("emr.renderers.condition.asserter", "ASSERTER") }),
                /* @__PURE__ */ jsx20(Typography8, { variant: "body2", children: asserterName ? asserterName : "-" })
              ] }),
              /* @__PURE__ */ jsxs12(Box12, { sx: { mt: 1 }, children: [
                /* @__PURE__ */ jsx20(Typography8, { variant: "caption", color: "text.secondary", children: t("emr.renderers.condition.recorder", "RECORDER") }),
                /* @__PURE__ */ jsx20(Typography8, { variant: "body2", children: recorderName ? recorderName : "-" })
              ] }),
              /* @__PURE__ */ jsxs12(Box12, { sx: { mt: 1 }, children: [
                /* @__PURE__ */ jsx20(Typography8, { variant: "caption", color: "text.secondary", children: t("emr.renderers.condition.onsetDate", "TANGGAL ONSET") }),
                /* @__PURE__ */ jsx20(Typography8, { variant: "body2", children: onset ? /* @__PURE__ */ jsx20(DateTime, { date: onset, format: "DD MMM YYYY HH:mm" }) : "-" })
              ] }),
              /* @__PURE__ */ jsxs12(Box12, { sx: { mt: 1 }, children: [
                /* @__PURE__ */ jsx20(Typography8, { variant: "caption", color: "text.secondary", children: t("emr.renderers.condition.clinicalStatus", "STATUS KLINIS") }),
                /* @__PURE__ */ jsx20(Typography8, { variant: "body2", children: clinicalStatus ? /* @__PURE__ */ jsx20(Tag, { children: clinicalStatus }) : "-" })
              ] }),
              /* @__PURE__ */ jsxs12(Box12, { sx: { mt: 1 }, children: [
                /* @__PURE__ */ jsx20(Typography8, { variant: "caption", color: "text.secondary", children: t("emr.renderers.condition.verificationStatus", "STATUS VERIFIKASI") }),
                /* @__PURE__ */ jsx20(Typography8, { variant: "body2", children: verificationStatus ? /* @__PURE__ */ jsx20(Tag, { children: verificationStatus }) : "-" })
              ] }),
              /* @__PURE__ */ jsxs12(Box12, { sx: { mt: 1 }, children: [
                /* @__PURE__ */ jsx20(Typography8, { variant: "caption", color: "text.secondary", children: t("emr.renderers.condition.severity", "SEVERITY") }),
                /* @__PURE__ */ jsx20(Typography8, { variant: "body2", children: severity ? /* @__PURE__ */ jsx20(Tag, { children: severity }) : "-" })
              ] }),
              /* @__PURE__ */ jsxs12(Box12, { sx: { mt: 1 }, children: [
                /* @__PURE__ */ jsx20(Typography8, { variant: "caption", color: "text.secondary", children: t("emr.renderers.condition.stage", "STAGE") }),
                /* @__PURE__ */ jsx20(Typography8, { variant: "body2", children: stage ? /* @__PURE__ */ jsx20(Tag, { children: stage }) : "-" })
              ] })
            ]
          }
        )
      ]
    }
  ) });
}

// src/integrated-viewer/emr-detail/components/renderers/procedure-renderer.tsx
import Box13 from "@mui/material/Box";
import Typography9 from "@mui/material/Typography";
import { jsx as jsx21, jsxs as jsxs13 } from "react/jsx-runtime";
function ProcedureRenderer({ resource, everything = [] }) {
  const t = useLabels();
  const display = resource.code?.coding?.[0]?.display || resource.code?.text || "Procedure";
  const code = resource.code?.coding?.[0]?.code || "-";
  const system = resource.code?.coding?.[0]?.system || "-";
  const performedStart = resource.performedDateTime || resource.performedPeriod?.start;
  const status = resource.status;
  const performer = resource.performer?.[0]?.actor;
  const performerName = getPractitionerName(performer, everything);
  const notes = resource.note?.map((n) => n.text).filter(Boolean) || [];
  return /* @__PURE__ */ jsx21(Box13, { children: /* @__PURE__ */ jsxs13(
    Box13,
    {
      sx: {
        pl: 2,
        pr: 4,
        py: 0.5,
        pb: 1
      },
      children: [
        /* @__PURE__ */ jsxs13(
          Box13,
          {
            sx: {
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "1fr 1fr 1fr 1fr" },
              gap: 2
            },
            children: [
              /* @__PURE__ */ jsxs13(Box13, { children: [
                /* @__PURE__ */ jsx21(Typography9, { variant: "caption", color: "text.secondary", children: t("emr.renderers.procedure.procedure", "PROSEDUR") }),
                /* @__PURE__ */ jsxs13(Typography9, { variant: "body2", component: "div", children: [
                  display,
                  " ",
                  /* @__PURE__ */ jsx21(CopyableChip, { value: code, system: system !== "-" ? system : void 0 }),
                  " ",
                  /* @__PURE__ */ jsx21(
                    Typography9,
                    {
                      component: "span",
                      variant: "caption",
                      sx: { fontSize: "0.65rem" },
                      color: "text.secondary",
                      children: getFriendlyCodeSystemName(system)
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ jsxs13(Box13, { children: [
                /* @__PURE__ */ jsx21(Typography9, { variant: "caption", color: "text.secondary", children: t("emr.renderers.procedure.performer", "PERFORMER") }),
                /* @__PURE__ */ jsx21(Typography9, { variant: "body2", children: performerName || "-" })
              ] }),
              /* @__PURE__ */ jsxs13(Box13, { children: [
                /* @__PURE__ */ jsx21(Typography9, { variant: "caption", color: "text.secondary", children: t("emr.renderers.procedure.timePerformed", "WAKTU DIKERJAKAN") }),
                /* @__PURE__ */ jsx21(Typography9, { variant: "body2", children: /* @__PURE__ */ jsx21(DateTime, { date: performedStart, format: "DD MMM YYYY HH:mm" }) })
              ] }),
              /* @__PURE__ */ jsxs13(Box13, { children: [
                /* @__PURE__ */ jsx21(Typography9, { variant: "caption", color: "text.secondary", children: t("emr.renderers.procedure.status", "STATUS") }),
                /* @__PURE__ */ jsx21(Typography9, { variant: "body2", children: /* @__PURE__ */ jsx21(Tag, { children: status }) })
              ] })
            ]
          }
        ),
        notes.length > 0 && /* @__PURE__ */ jsxs13(Box13, { sx: { mt: 1.5, p: 1, bgcolor: neutralBg, borderRadius: 0.75 }, children: [
          /* @__PURE__ */ jsx21(
            Typography9,
            {
              variant: "caption",
              color: "text.secondary",
              sx: { fontWeight: 600, display: "block", mb: 0.25 },
              children: t("emr.renderers.procedure.notesOrEducation", "CATATAN / EDUKASI")
            }
          ),
          notes.map((noteText, index) => /* @__PURE__ */ jsx21(
            Typography9,
            {
              variant: "body2",
              sx: { fontSize: "0.8rem", color: "text.primary", whiteSpace: "pre-wrap" },
              children: noteText
            },
            index
          ))
        ] })
      ]
    }
  ) });
}

// src/integrated-viewer/emr-detail/components/renderers/medication-renderer.tsx
import { useState as useState12 } from "react";
import Box15 from "@mui/material/Box";
import Stack4 from "@mui/material/Stack";
import Button3 from "@mui/material/Button";
import Divider4 from "@mui/material/Divider";
import Typography11 from "@mui/material/Typography";

// src/integrated-viewer/emr-detail/components/questionnaire-response-dialog.tsx
import Box14 from "@mui/material/Box";
import Button2 from "@mui/material/Button";
import Dialog2 from "@mui/material/Dialog";
import Divider3 from "@mui/material/Divider";
import Typography10 from "@mui/material/Typography";
import DialogTitle2 from "@mui/material/DialogTitle";
import DialogContent2 from "@mui/material/DialogContent";
import DialogActions2 from "@mui/material/DialogActions";
import { jsx as jsx22, jsxs as jsxs14 } from "react/jsx-runtime";
var renderAnswer = (answer, t) => {
  if (!answer) return null;
  if (answer.valueCoding) {
    return /* @__PURE__ */ jsxs14(Box14, { sx: { display: "flex", gap: 0.5, alignItems: "center" }, children: [
      /* @__PURE__ */ jsx22(Tag, { color: "primary", children: answer.valueCoding.display || answer.valueCoding.code }),
      answer.valueCoding.code && /* @__PURE__ */ jsxs14(Typography10, { variant: "caption", color: "text.secondary", sx: { fontSize: "0.7rem" }, children: [
        "(",
        answer.valueCoding.code,
        ")"
      ] })
    ] });
  }
  if (answer.valueBoolean !== void 0) {
    const val = answer.valueBoolean;
    return /* @__PURE__ */ jsx22(Tag, { color: val ? "success" : "error", variant: "soft", children: val ? t("emr.notes.yes", "Ya") : t("emr.notes.no", "Tidak") });
  }
  if (answer.valueString !== void 0) {
    return /* @__PURE__ */ jsx22(Typography10, { variant: "body2", sx: { fontWeight: 500, color: "text.primary" }, children: answer.valueString });
  }
  if (answer.valueInteger !== void 0 || answer.valueDecimal !== void 0) {
    return /* @__PURE__ */ jsx22(Typography10, { variant: "body2", sx: { fontWeight: 500, color: "text.primary" }, children: answer.valueInteger ?? answer.valueDecimal });
  }
  if (answer.valueDate || answer.valueDateTime) {
    return /* @__PURE__ */ jsx22(Typography10, { variant: "body2", sx: { fontWeight: 500, color: "text.primary" }, children: prettyDate(answer.valueDate || answer.valueDateTime) });
  }
  if (answer.valueReference?.reference) {
    return /* @__PURE__ */ jsx22(Typography10, { variant: "body2", color: "primary", sx: { fontWeight: 500 }, children: answer.valueReference.reference });
  }
  if (answer.valueQuantity) {
    const qty = answer.valueQuantity;
    return /* @__PURE__ */ jsxs14(Typography10, { variant: "body2", sx: { fontWeight: 500, color: "text.primary" }, children: [
      qty.value,
      " ",
      qty.unit || qty.code || ""
    ] });
  }
  if (answer.valueUri) {
    return /* @__PURE__ */ jsx22(
      Typography10,
      {
        component: "a",
        href: answer.valueUri,
        target: "_blank",
        rel: "noopener noreferrer",
        variant: "body2",
        color: "primary",
        sx: { fontWeight: 500, textDecoration: "underline" },
        children: answer.valueUri
      }
    );
  }
  if (answer.valueTime) {
    return /* @__PURE__ */ jsx22(Typography10, { variant: "body2", sx: { fontWeight: 500, color: "text.primary" }, children: answer.valueTime });
  }
  if (answer.valueAttachment) {
    const att = answer.valueAttachment;
    return /* @__PURE__ */ jsxs14(
      Typography10,
      {
        component: "a",
        href: att.url,
        target: "_blank",
        rel: "noopener noreferrer",
        variant: "body2",
        color: "primary",
        sx: { fontWeight: 500, textDecoration: "underline" },
        children: [
          att.title || t("emr.notes.attachment", "Attachment"),
          " (",
          att.contentType || "",
          ")"
        ]
      }
    );
  }
  return null;
};
var QuestionnaireItemRow = ({
  item,
  depth = 0,
  t
}) => {
  if (!item) return null;
  const hasAnswers = Array.isArray(item.answer) && item.answer.length > 0;
  const hasChildren = Array.isArray(item.item) && item.item.length > 0;
  return /* @__PURE__ */ jsxs14(
    Box14,
    {
      sx: {
        pl: depth > 0 ? 2 : 0,
        mt: 1.5,
        borderLeft: depth > 0 ? "1px dashed" : "none",
        borderColor: "divider"
      },
      children: [
        /* @__PURE__ */ jsxs14(
          Box14,
          {
            sx: {
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", sm: "flex-start" },
              gap: 1,
              pb: 0.5
            },
            children: [
              /* @__PURE__ */ jsx22(Box14, { sx: { flex: 1 }, children: /* @__PURE__ */ jsxs14(
                Typography10,
                {
                  variant: "body2",
                  sx: {
                    fontWeight: hasChildren ? 600 : 400,
                    color: hasChildren ? "text.primary" : "text.secondary"
                  },
                  children: [
                    item.linkId && /* @__PURE__ */ jsx22(
                      Box14,
                      {
                        component: "span",
                        sx: {
                          fontWeight: 600,
                          mr: 1,
                          color: "primary.main",
                          fontSize: "0.85rem"
                        },
                        children: item.linkId
                      }
                    ),
                    item.text
                  ]
                }
              ) }),
              hasAnswers && /* @__PURE__ */ jsx22(
                Box14,
                {
                  sx: {
                    mt: { xs: 0.5, sm: 0 },
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-end",
                    gap: 0.5
                  },
                  children: item.answer.map((ans, idx) => /* @__PURE__ */ jsx22(Box14, { children: renderAnswer(ans, t) }, idx))
                }
              )
            ]
          }
        ),
        hasChildren && /* @__PURE__ */ jsx22(Box14, { sx: { mt: 0.5 }, children: item.item.map((subItem, idx) => /* @__PURE__ */ jsx22(
          QuestionnaireItemRow,
          {
            item: subItem,
            depth: depth + 1,
            t
          },
          subItem.linkId || idx
        )) })
      ]
    }
  );
};
function QuestionnaireResponseDialog({
  open,
  onClose,
  qr
}) {
  const t = useLabels();
  if (!qr) return null;
  const items = Array.isArray(qr.item) ? qr.item : [];
  return /* @__PURE__ */ jsxs14(
    Dialog2,
    {
      open,
      onClose,
      fullWidth: true,
      maxWidth: "md",
      PaperProps: {
        sx: {
          borderRadius: 2,
          height: "85vh"
        }
      },
      children: [
        /* @__PURE__ */ jsxs14(DialogTitle2, { sx: { pb: 1 }, children: [
          /* @__PURE__ */ jsx22(Typography10, { variant: "h6", children: t("emr.notes.questionnaireDetailTitle", "Detail Isian Kuesioner / Skrining") }),
          /* @__PURE__ */ jsx22(Typography10, { variant: "caption", color: "text.secondary", children: qr.questionnaire || "Questionnaire Response" })
        ] }),
        /* @__PURE__ */ jsxs14(
          DialogContent2,
          {
            dividers: true,
            sx: { py: 2, display: "flex", flexDirection: "column", overflowY: "auto" },
            children: [
              /* @__PURE__ */ jsxs14(
                Box14,
                {
                  sx: {
                    mb: 2,
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 2,
                    bgcolor: neutralBg,
                    p: 1.5,
                    borderRadius: 1
                  },
                  children: [
                    /* @__PURE__ */ jsxs14(Typography10, { variant: "caption", color: "text.secondary", children: [
                      t("emr.notes.statusUpper", "STATUS"),
                      ":",
                      " ",
                      /* @__PURE__ */ jsx22(Box14, { component: "strong", sx: { color: "text.primary" }, children: qr.status || "-" })
                    ] }),
                    qr.authored && /* @__PURE__ */ jsxs14(Typography10, { variant: "caption", color: "text.secondary", children: [
                      t("emr.notes.timeUpper", "WAKTU"),
                      ":",
                      " ",
                      /* @__PURE__ */ jsx22(Box14, { component: "strong", sx: { color: "text.primary" }, children: prettyDate(qr.authored) })
                    ] }),
                    qr.author?.reference && /* @__PURE__ */ jsxs14(Typography10, { variant: "caption", color: "text.secondary", children: [
                      t("emr.notes.authorUpper", "PENGISI"),
                      ":",
                      " ",
                      /* @__PURE__ */ jsx22(Box14, { component: "strong", sx: { color: "text.primary" }, children: qr.author.reference })
                    ] })
                  ]
                }
              ),
              /* @__PURE__ */ jsx22(Box14, { sx: { flex: 1 }, children: items.length > 0 ? items.map((item, idx) => /* @__PURE__ */ jsxs14(Box14, { sx: { mb: 2 }, children: [
                /* @__PURE__ */ jsx22(QuestionnaireItemRow, { item, depth: 0, t }),
                idx < items.length - 1 && /* @__PURE__ */ jsx22(Divider3, { sx: { mt: 2 } })
              ] }, item.linkId || idx)) : /* @__PURE__ */ jsx22(Typography10, { variant: "body2", color: "text.secondary", sx: { textAlign: "center", mt: 4 }, children: t("emr.notes.noQuestionAnswerData", "Tidak ada data pertanyaan/jawaban.") }) })
            ]
          }
        ),
        /* @__PURE__ */ jsx22(DialogActions2, { sx: { px: 3, py: 2 }, children: /* @__PURE__ */ jsx22(Button2, { onClick: onClose, variant: "contained", color: "inherit", children: t("common.close", "Tutup") }) })
      ]
    }
  );
}

// src/integrated-viewer/emr-detail/components/renderers/medication-renderer.tsx
import { jsx as jsx23, jsxs as jsxs15 } from "react/jsx-runtime";
function formatMedicationCodingLabel(medicationResource) {
  const coding = medicationResource.code?.coding?.[0];
  const display = coding?.display?.trim();
  const code = coding?.code?.trim();
  const text = medicationResource.code?.text?.trim();
  if (display && code) {
    return `${code} ${display}`;
  }
  if (display) {
    return display;
  }
  if (text) {
    return text;
  }
  if (code) {
    return code;
  }
  return null;
}
function resolveMedicationFromContainedReference(resource) {
  const ref = resource.medicationReference?.reference;
  if (typeof ref !== "string" || !ref.startsWith("#")) {
    return null;
  }
  const localId = ref.slice(1);
  if (!localId || !Array.isArray(resource.contained)) {
    return null;
  }
  const containedMed = resource.contained.find(
    (c) => c?.resourceType === "Medication" && c?.id === localId
  );
  if (!containedMed) {
    return null;
  }
  return formatMedicationCodingLabel(containedMed);
}
function MedicationRenderer({ resource, everything = [] }) {
  const t = useLabels();
  const [selectedQr, setSelectedQr] = useState12(null);
  let medication = resolveMedicationFromContainedReference(resource) || resource.medicationCodeableConcept?.coding?.[0]?.display || resource.medicationCodeableConcept?.text || resource.medicationReference?.display;
  if (!medication && resource.medicationReference?.reference) {
    const ref = resource.medicationReference.reference;
    if (typeof ref === "string" && ref.startsWith("Medication/")) {
      const medicationResource = lookupRefResource(ref, everything);
      if (medicationResource && medicationResource.resourceType === "Medication") {
        medication = formatMedicationCodingLabel(medicationResource) || medicationResource.code?.coding?.[0]?.display || medicationResource.code?.text || null;
      }
    }
  }
  if (!medication) {
    medication = "Unknown";
  }
  const status = resource.status;
  const date = resource.authoredOn || resource.effectivePeriod?.start || resource.effectiveDateTime;
  const dosageInstructions = Array.isArray(resource.dosageInstruction) ? resource.dosageInstruction.map((d) => d.text || "").join("; ") : resource.dosage?.text || (resource.dosage?.dose?.value ? `${resource.dosage.dose.value} ${resource.dosage.dose.unit || ""}` : void 0);
  const related = resource.__relatedMedicationResources || {};
  const questionnaires = related.questionnaires || [];
  const dispenses = related.dispenses || [];
  const administrations = related.administrations || [];
  return /* @__PURE__ */ jsxs15(Box15, { children: [
    /* @__PURE__ */ jsx23(Typography11, { variant: "body2", children: /* @__PURE__ */ jsx23("strong", { children: medication }) }),
    /* @__PURE__ */ jsxs15(Typography11, { variant: "caption", color: "text.secondary", children: [
      status,
      " \u2022 ",
      prettyDate(date)
    ] }),
    dosageInstructions && /* @__PURE__ */ jsx23(Typography11, { variant: "body2", children: dosageInstructions }),
    resource.dispenseRequest?.quantity && /* @__PURE__ */ jsxs15(Typography11, { variant: "caption", color: "text.secondary", children: [
      t("emr.renderers.medication.qty", "Qty:"),
      " ",
      resource.dispenseRequest.quantity.value,
      " ",
      resource.dispenseRequest.quantity.unit || ""
    ] }),
    (questionnaires.length > 0 || dispenses.length > 0 || administrations.length > 0) && /* @__PURE__ */ jsxs15(Box15, { sx: { mt: 1 }, children: [
      questionnaires.length > 0 && /* @__PURE__ */ jsxs15(Box15, { sx: { mb: 1, p: 1, borderRadius: 1, bgcolor: "background.default" }, children: [
        /* @__PURE__ */ jsx23(Typography11, { variant: "caption", color: "text.secondary", sx: { fontWeight: 600 }, children: t("emr.renderers.medication.prescriptionReview", "Kajian Resep (Q0007)") }),
        /* @__PURE__ */ jsx23(Stack4, { spacing: 0.5, sx: { mt: 1 }, children: questionnaires.map((qr, idx) => /* @__PURE__ */ jsxs15(
          Box15,
          {
            sx: {
              borderBottom: idx < questionnaires.length - 1 ? "1px solid" : "none",
              borderColor: "divider",
              pb: 0.5,
              mb: idx < questionnaires.length - 1 ? 0.5 : 0,
              position: "relative",
              mr: -1,
              display: "flex",
              flexDirection: "column"
            },
            children: [
              /* @__PURE__ */ jsxs15(Typography11, { variant: "body2", sx: { fontWeight: 500 }, children: [
                t("emr.renderers.medication.status", "Status:"),
                " ",
                qr.status || "-"
              ] }),
              /* @__PURE__ */ jsxs15(Typography11, { variant: "caption", color: "text.secondary", children: [
                t("emr.renderers.medication.authored", "Authored:"),
                " ",
                prettyDate(qr.authored || qr.authoredOn || qr.authoredDate)
              ] }),
              /* @__PURE__ */ jsx23(
                Box15,
                {
                  sx: {
                    position: "absolute",
                    top: 0,
                    right: 0
                  },
                  children: /* @__PURE__ */ jsx23(ResourceActionsMenu, { payload: qr })
                }
              ),
              /* @__PURE__ */ jsx23(
                Button3,
                {
                  size: "small",
                  variant: "text",
                  color: "primary",
                  sx: [
                    softSx("primary"),
                    {
                      mt: 1,
                      alignSelf: "flex-end",
                      borderRadius: 1,
                      fontSize: "0.75rem",
                      px: 1.5,
                      py: 0.5,
                      textTransform: "none"
                    }
                  ],
                  onClick: () => setSelectedQr(qr),
                  children: t("emr.renderers.medication.viewReview", "Lihat Kajian")
                }
              )
            ]
          },
          qr.id || idx
        )) })
      ] }),
      dispenses.length > 0 && /* @__PURE__ */ jsxs15(
        Box15,
        {
          sx: {
            mb: administrations.length > 0 ? 1 : 0,
            p: 1,
            borderRadius: 1,
            bgcolor: "background.default"
          },
          children: [
            /* @__PURE__ */ jsx23(Typography11, { variant: "caption", color: "text.secondary", sx: { fontWeight: 600 }, children: t("emr.renderers.medication.medicationDispense", "Medication Dispense") }),
            /* @__PURE__ */ jsx23(Stack4, { spacing: 0.5, sx: { mt: 1 }, children: dispenses.map((disp, idx) => {
              let dispMed = disp.medicationCodeableConcept?.coding?.[0]?.display || disp.medicationCodeableConcept?.text || disp.medicationReference?.display;
              if (!dispMed && disp.medicationReference?.reference) {
                const ref = disp.medicationReference.reference;
                if (typeof ref === "string" && ref.startsWith("Medication/")) {
                  const medicationResource = lookupRefResource(ref, everything);
                  if (medicationResource && medicationResource.resourceType === "Medication") {
                    dispMed = medicationResource.code?.coding?.[0]?.display || medicationResource.code?.text || null;
                  }
                }
              }
              if (!dispMed) {
                dispMed = medication || "Unknown";
              }
              const quantity = disp.quantity?.value;
              const when = disp.whenHandedOver || disp.whenPrepared;
              const getChronicMedLabel = (d) => {
                const identifiers = Array.isArray(d.identifier) ? d.identifier : [];
                const chronicId = identifiers.find(
                  (id) => id?.system === "http://sys-ids.kemkes.go.id/claim-dispense-type"
                );
                if (!chronicId) return null;
                if (chronicId.value === "7-hari-inacbg") {
                  return t(
                    "emr.renderers.medication.chronic7Days",
                    "Obat Kronis (7 Hari INACBG)"
                  );
                }
                if (chronicId.value === "23-hari-apotek-online") {
                  return t(
                    "emr.renderers.medication.chronic23Days",
                    "Obat Kronis (23 Hari Apotek Online)"
                  );
                }
                return null;
              };
              const chronicLabel = getChronicMedLabel(disp);
              return /* @__PURE__ */ jsxs15(
                Box15,
                {
                  sx: {
                    position: "relative"
                  },
                  children: [
                    /* @__PURE__ */ jsxs15(
                      Typography11,
                      {
                        variant: "body2",
                        sx: {
                          fontWeight: 500,
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          flexWrap: "wrap"
                        },
                        children: [
                          dispMed,
                          chronicLabel && /* @__PURE__ */ jsx23(
                            Tag,
                            {
                              color: "warning",
                              variant: "soft",
                              sx: { fontSize: "0.65rem", height: 16 },
                              children: chronicLabel
                            }
                          )
                        ]
                      }
                    ),
                    /* @__PURE__ */ jsxs15(Typography11, { variant: "caption", color: "text.secondary", children: [
                      t("emr.renderers.medication.status", "Status:"),
                      " ",
                      disp.status || "-",
                      " \u2022",
                      " ",
                      prettyDate(when)
                    ] }),
                    quantity && /* @__PURE__ */ jsxs15(
                      Typography11,
                      {
                        variant: "caption",
                        color: "text.secondary",
                        sx: { display: "block" },
                        children: [
                          t("emr.renderers.medication.qty", "Qty:"),
                          " ",
                          quantity,
                          " ",
                          disp.quantity?.unit || disp.quantity?.code || ""
                        ]
                      }
                    ),
                    /* @__PURE__ */ jsx23(
                      Box15,
                      {
                        sx: {
                          position: "absolute",
                          top: 0,
                          right: 0
                        },
                        children: /* @__PURE__ */ jsx23(ResourceActionsMenu, { payload: disp })
                      }
                    ),
                    idx < dispenses.length - 1 && /* @__PURE__ */ jsx23(Divider4, { sx: { my: 0.5 } })
                  ]
                },
                disp.id || idx
              );
            }) })
          ]
        }
      ),
      administrations.length > 0 && /* @__PURE__ */ jsxs15(Box15, { sx: { p: 1, borderRadius: 1, bgcolor: "background.default" }, children: [
        /* @__PURE__ */ jsx23(Typography11, { variant: "caption", color: "text.secondary", sx: { fontWeight: 600 }, children: t(
          "emr.renderers.medication.medicationAdministration",
          "Medication Administration"
        ) }),
        /* @__PURE__ */ jsx23(Stack4, { spacing: 0.5, sx: { mt: 1 }, children: administrations.map((admin, idx) => {
          const adminStatus = admin.status;
          const time = admin.effectiveDateTime || admin.effectivePeriod?.start || admin.effectivePeriod?.end;
          const dosage = admin.dosage?.text || (admin.dosage?.dose ? `${admin.dosage.dose.value} ${admin.dosage.dose.unit || ""}` : "");
          return /* @__PURE__ */ jsxs15(
            Box15,
            {
              sx: {
                position: "relative"
              },
              children: [
                /* @__PURE__ */ jsxs15(Typography11, { variant: "body2", sx: { fontWeight: 500 }, children: [
                  t("emr.renderers.medication.status", "Status:"),
                  " ",
                  adminStatus || "-"
                ] }),
                time && /* @__PURE__ */ jsxs15(
                  Typography11,
                  {
                    variant: "caption",
                    color: "text.secondary",
                    sx: { display: "block" },
                    children: [
                      t("emr.renderers.medication.time", "Waktu:"),
                      " ",
                      prettyDate(time)
                    ]
                  }
                ),
                dosage && /* @__PURE__ */ jsxs15(
                  Typography11,
                  {
                    variant: "caption",
                    color: "text.secondary",
                    sx: { display: "block" },
                    children: [
                      t("emr.renderers.medication.dose", "Dosis:"),
                      " ",
                      dosage
                    ]
                  }
                ),
                /* @__PURE__ */ jsx23(
                  Box15,
                  {
                    sx: {
                      position: "absolute",
                      top: 0,
                      right: 0
                    },
                    children: /* @__PURE__ */ jsx23(ResourceActionsMenu, { payload: admin })
                  }
                ),
                idx < administrations.length - 1 && /* @__PURE__ */ jsx23(Divider4, { sx: { my: 0.5 } })
              ]
            },
            admin.id || idx
          );
        }) })
      ] })
    ] }),
    /* @__PURE__ */ jsx23(
      QuestionnaireResponseDialog,
      {
        open: Boolean(selectedQr),
        onClose: () => setSelectedQr(null),
        qr: selectedQr
      }
    )
  ] });
}

// src/integrated-viewer/emr-detail/components/renderers/observation-renderer.tsx
import Box16 from "@mui/material/Box";
import Typography12 from "@mui/material/Typography";
import { alpha as alpha2, useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import { jsx as jsx24, jsxs as jsxs16 } from "react/jsx-runtime";
var STRING_ONLY_NILAI_SX = {
  whiteSpace: "pre-wrap",
  overflowWrap: "anywhere"
};
function ObservationRenderer({
  resource,
  asResult = false,
  showCaptions = true
}) {
  const t = useLabels();
  const display = resource.code?.coding?.[0]?.display || resource.code?.text || "-";
  const code = resource.code?.coding?.[0]?.code || "-";
  const system = resource.code?.coding?.[0]?.system || "";
  const interpretationConcept = Array.isArray(resource.interpretation) ? resource.interpretation[0] : void 0;
  const fhirInterpretation = interpretationConcept?.coding?.[0]?.display || interpretationConcept?.text || "";
  const isAbnormal = isAbnormalObservationInterpretation(
    interpretationConcept ?? fhirInterpretation
  );
  const abnormalValueSx = isAbnormal ? { color: "error.main", fontWeight: 700 } : void 0;
  const triageValueCoding = getTriageValueCoding(resource);
  const referenceRange = Array.isArray(resource.referenceRange) ? resource.referenceRange : [];
  const components = Array.isArray(resource.component) ? resource.component : [];
  const hasComponent = observationHasComponent(resource);
  const value = getObservationValue(resource);
  const isStringOnly = !hasComponent && isObservationValueStringOnly(resource);
  const renderMainObservation = true;
  const theme = useTheme();
  const isBelowMd = useMediaQuery(theme.breakpoints.down("md")) || true;
  const showInnerCaptions = isBelowMd;
  const renderReferenceRange = (ranges) => ranges.length > 0 ? ranges.map((rr, i) => {
    const low = rr.low ? `${rr.low.value ?? ""}${rr.low.unit ? ` ${rr.low.unit}` : ""}` : null;
    const high = rr.high ? `${rr.high.value ?? ""}${rr.high.unit ? ` ${rr.high.unit}` : ""}` : null;
    const text = rr.text || (low || high ? `${low ?? ""}${low && high ? " - " : ""}${high ?? ""}` : null);
    return /* @__PURE__ */ jsxs16(
      Typography12,
      {
        variant: "caption",
        color: "text.secondary",
        sx: { display: "block" },
        children: [
          t("emr.renderers.observation.normal", "Normal:"),
          " ",
          text || "\u2014"
        ]
      },
      `rr-${i}`
    );
  }) : "-";
  return /* @__PURE__ */ jsxs16(Box16, { children: [
    renderMainObservation && /* @__PURE__ */ jsx24(
      Box16,
      {
        sx: {
          px: 2,
          py: 0.5
        },
        children: /* @__PURE__ */ jsxs16(
          Box16,
          {
            sx: {
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "1fr",
                md: isStringOnly ? "1fr 3fr" : "1fr 1fr 1fr 1fr"
              }
            },
            children: [
              /* @__PURE__ */ jsxs16(
                Box16,
                {
                  sx: {
                    ml: asResult ? 2 : 0
                  },
                  children: [
                    showInnerCaptions && /* @__PURE__ */ jsx24(Box16, { children: /* @__PURE__ */ jsx24(Typography12, { variant: "caption", color: "text.secondary", children: t("emr.renderers.observation.description", "DESKRIPSI") }) }),
                    /* @__PURE__ */ jsxs16(Typography12, { variant: "body2", component: "div", children: [
                      display,
                      " ",
                      /* @__PURE__ */ jsx24(CopyableChip, { value: code, system: system || void 0 })
                    ] })
                  ]
                }
              ),
              !isStringOnly && /* @__PURE__ */ jsxs16(Box16, { sx: { pl: 1.25 }, children: [
                showInnerCaptions && /* @__PURE__ */ jsx24(Box16, { children: /* @__PURE__ */ jsx24(Typography12, { variant: "caption", color: "text.secondary", children: t("emr.renderers.observation.interpretation", "INTERPRETASI") }) }),
                fhirInterpretation ? /* @__PURE__ */ jsx24(Typography12, { variant: "body2", sx: abnormalValueSx, children: fhirInterpretation }) : triageValueCoding ? /* @__PURE__ */ jsxs16(Typography12, { variant: "body2", component: "div", children: [
                  triageValueCoding.display || "-",
                  " ",
                  /* @__PURE__ */ jsx24(
                    CopyableChip,
                    {
                      value: triageValueCoding.code,
                      system: triageValueCoding.system || void 0
                    }
                  )
                ] }) : /* @__PURE__ */ jsx24(Typography12, { variant: "body2", children: "-" })
              ] }),
              /* @__PURE__ */ jsxs16(Box16, { children: [
                showInnerCaptions && /* @__PURE__ */ jsx24(Box16, { children: /* @__PURE__ */ jsx24(Typography12, { variant: "caption", color: "text.secondary", children: t("emr.renderers.observation.value", "NILAI") }) }),
                /* @__PURE__ */ jsx24(
                  Typography12,
                  {
                    variant: "body2",
                    sx: {
                      ...abnormalValueSx,
                      ...isStringOnly ? STRING_ONLY_NILAI_SX : void 0
                    },
                    children: !hasComponent && value
                  }
                )
              ] }),
              !isStringOnly && /* @__PURE__ */ jsxs16(Box16, { children: [
                showInnerCaptions && /* @__PURE__ */ jsx24(Box16, { children: /* @__PURE__ */ jsx24(Typography12, { variant: "caption", color: "text.secondary", children: t("emr.renderers.observation.reference", "REFERENSI") }) }),
                /* @__PURE__ */ jsx24(Typography12, { variant: "body2", children: renderReferenceRange(referenceRange) })
              ] })
            ]
          }
        )
      }
    ),
    /* @__PURE__ */ jsx24(Box16, { children: components.map((component, idx) => {
      const compDisplay = component.code?.coding?.[0]?.display || component.code?.text || `${t("emr.renderers.observation.component", "Komponen")} ${idx + 1}`;
      const compCode = component.code?.coding?.[0]?.code || "-";
      const compSystem = component.code?.coding?.[0]?.system || "";
      const compInterpretationConcept = Array.isArray(component.interpretation) ? component.interpretation[0] : void 0;
      const compInterpretation = compInterpretationConcept?.coding?.[0]?.display || compInterpretationConcept?.text || "-";
      const isCompAbnormal = isAbnormalObservationInterpretation(
        compInterpretationConcept ?? compInterpretation
      );
      const compAbnormalValueSx = isCompAbnormal ? { color: "error.main", fontWeight: 700 } : void 0;
      const compValue = getObservationValue(component);
      const compReferenceRange = Array.isArray(component.referenceRange) ? component.referenceRange : [];
      const isCompStringOnly = isObservationValueStringOnly(component);
      return /* @__PURE__ */ jsxs16(
        Box16,
        {
          sx: {
            pl: 4,
            pr: 3,
            py: 0.5,
            backgroundColor: (muiTheme) => idx % 2 === 1 ? alpha2(muiTheme.palette.grey[500], 0.1) : "transparent",
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "1fr",
              md: isCompStringOnly ? "1fr 3fr" : "1fr 1fr 1fr 1fr"
            }
          },
          children: [
            /* @__PURE__ */ jsxs16(Box16, { children: [
              showInnerCaptions && /* @__PURE__ */ jsx24(Box16, { children: /* @__PURE__ */ jsx24(Typography12, { variant: "caption", color: "text.secondary", children: t("emr.renderers.observation.description", "DESKRIPSI") }) }),
              /* @__PURE__ */ jsxs16(Typography12, { variant: "body2", component: "div", children: [
                compDisplay,
                " ",
                /* @__PURE__ */ jsx24(CopyableChip, { value: compCode, system: compSystem || void 0 })
              ] })
            ] }),
            !isCompStringOnly && /* @__PURE__ */ jsxs16(Box16, { children: [
              showInnerCaptions && /* @__PURE__ */ jsx24(Box16, { children: /* @__PURE__ */ jsx24(Typography12, { variant: "caption", color: "text.secondary", children: t("emr.renderers.observation.interpretation", "INTERPRETASI") }) }),
              /* @__PURE__ */ jsx24(Typography12, { variant: "body2", sx: compAbnormalValueSx, children: compInterpretation })
            ] }),
            /* @__PURE__ */ jsxs16(Box16, { children: [
              showInnerCaptions && /* @__PURE__ */ jsx24(Box16, { children: /* @__PURE__ */ jsx24(Typography12, { variant: "caption", color: "text.secondary", children: t("emr.renderers.observation.value", "NILAI") }) }),
              /* @__PURE__ */ jsx24(
                Typography12,
                {
                  variant: "body2",
                  sx: {
                    ...compAbnormalValueSx,
                    ...isCompStringOnly ? STRING_ONLY_NILAI_SX : void 0
                  },
                  children: compValue
                }
              )
            ] }),
            !isCompStringOnly && /* @__PURE__ */ jsxs16(Box16, { children: [
              showInnerCaptions && /* @__PURE__ */ jsx24(Box16, { children: /* @__PURE__ */ jsx24(Typography12, { variant: "caption", color: "text.secondary", children: t("emr.renderers.observation.reference", "REFERENSI") }) }),
              /* @__PURE__ */ jsx24(Typography12, { variant: "body2", children: renderReferenceRange(compReferenceRange) })
            ] })
          ]
        },
        `component-${idx}`
      );
    }) })
  ] });
}

// src/integrated-viewer/emr-detail/components/renderers/imaging-study-renderer.tsx
import Box17 from "@mui/material/Box";
import Button4 from "@mui/material/Button";
import Typography13 from "@mui/material/Typography";
import { jsx as jsx25, jsxs as jsxs17 } from "react/jsx-runtime";
function ImagingStudyRenderer({ resource, options }) {
  const t = useLabels();
  const studyUid = options?.extractStudyUid?.(resource.identifier || []);
  const modality = resource.modality?.map((m) => m.code) || [];
  const accession_no = (() => {
    if (!Array.isArray(resource.identifier)) return "";
    const acsnId = resource.identifier.find((it) => {
      const hasAcsnType = it.type?.coding?.some(
        (c) => c.code === "ACSN" || c.code?.toLowerCase() === "acsn"
      );
      const hasAcsnSystem = it.system && it.system.toString().toLowerCase().includes("/acsn/");
      return hasAcsnType || hasAcsnSystem;
    });
    return acsnId?.value || "";
  })();
  return /* @__PURE__ */ jsx25(Box17, { children: /* @__PURE__ */ jsxs17(
    Box17,
    {
      sx: {
        pl: 2,
        pr: 4,
        py: 0.5,
        pb: 1
      },
      children: [
        /* @__PURE__ */ jsxs17(
          Box17,
          {
            sx: {
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "1fr 1fr 1fr 1fr" },
              gap: 2
            },
            children: [
              /* @__PURE__ */ jsxs17(Box17, { children: [
                /* @__PURE__ */ jsx25(Typography13, { variant: "caption", color: "text.secondary", children: t("emr.renderers.imagingStudy.imagingStudy", "IMAGING STUDY") }),
                /* @__PURE__ */ jsx25(Typography13, { variant: "body2", children: resource.description || `ImagingStudy ${studyUid ?? resource.id}` })
              ] }),
              /* @__PURE__ */ jsxs17(Box17, { children: [
                /* @__PURE__ */ jsx25(Typography13, { variant: "caption", color: "text.secondary", children: t("emr.renderers.imagingStudy.accessionNumber", "ACCESSION NUMBER") }),
                /* @__PURE__ */ jsx25(Typography13, { variant: "body2", children: accession_no })
              ] }),
              /* @__PURE__ */ jsxs17(Box17, { children: [
                /* @__PURE__ */ jsx25(Typography13, { variant: "caption", color: "text.secondary", children: t("emr.renderers.imagingStudy.modality", "MODALITY") }),
                /* @__PURE__ */ jsx25(Typography13, { variant: "body2", sx: { display: "flex", gap: 0.5, flexWrap: "wrap" }, children: modality.length > 0 ? modality.map((code, index) => /* @__PURE__ */ jsx25(Tag, { children: code }, index)) : /* @__PURE__ */ jsx25(Tag, { children: "-" }) })
              ] }),
              /* @__PURE__ */ jsxs17(Box17, { children: [
                /* @__PURE__ */ jsx25(Typography13, { variant: "caption", color: "text.secondary", children: t("emr.renderers.imagingStudy.time", "WAKTU") }),
                /* @__PURE__ */ jsx25(Typography13, { variant: "body2", children: resource.started ? /* @__PURE__ */ jsx25(DateTime, { date: resource.started, format: "DD MMM YYYY HH:mm" }) : "-" })
              ] }),
              /* @__PURE__ */ jsxs17(Box17, { children: [
                /* @__PURE__ */ jsx25(Typography13, { variant: "caption", color: "text.secondary", children: t("emr.renderers.imagingStudy.status", "STATUS") }),
                /* @__PURE__ */ jsx25(Typography13, { variant: "body2", children: /* @__PURE__ */ jsx25(Tag, { children: resource.status }) })
              ] }),
              /* @__PURE__ */ jsxs17(Box17, { children: [
                /* @__PURE__ */ jsx25(Typography13, { variant: "caption", color: "text.secondary", children: t("emr.renderers.imagingStudy.seriesInstances", "# SERIES / # INSTANCES") }),
                /* @__PURE__ */ jsxs17(Typography13, { variant: "body2", children: [
                  fNumber(resource.numberOfSeries),
                  " / ",
                  fNumber(resource.numberOfInstances)
                ] })
              ] })
            ]
          }
        ),
        /* @__PURE__ */ jsx25(Box17, { my: 1, children: options?.onOpenDicom ? /* @__PURE__ */ jsx25(
          Button4,
          {
            variant: "text",
            color: "primary",
            size: "small",
            sx: softSx("primary"),
            onClick: () => options.onOpenDicom?.(resource),
            children: modality.some((m) => m?.toUpperCase() === "DOC") ? t("emr.renderers.imagingStudy.viewDocument", "View Document") : t("emr.renderers.imagingStudy.viewImages", "View Images")
          }
        ) : "" })
      ]
    }
  ) });
}

// src/integrated-viewer/emr-detail/components/renderers/family-history-renderer.tsx
import { Box as Box18 } from "@mui/material";
import Typography14 from "@mui/material/Typography";
import { jsx as jsx26, jsxs as jsxs18 } from "react/jsx-runtime";
function FamilyHistoryRenderer({ resource }) {
  const t = useLabels();
  const conditionObj = resource.condition?.[0];
  const condition = conditionObj?.code?.coding?.[0]?.display || conditionObj?.code?.text || "Family History";
  const relationship = resource.relationship?.coding?.[0]?.display || resource.relationship?.text;
  const outcome = conditionObj?.outcome?.coding?.[0]?.display || conditionObj?.outcome?.text;
  const onsetString = conditionObj?.onsetString || conditionObj?.onsetAge?.value || conditionObj?.onsetDate;
  const note = resource.note?.[0]?.text;
  return /* @__PURE__ */ jsxs18(Box18, { sx: { py: 0.5 }, children: [
    /* @__PURE__ */ jsx26(Typography14, { variant: "body2", children: /* @__PURE__ */ jsx26("strong", { children: condition }) }),
    relationship && /* @__PURE__ */ jsxs18(Typography14, { variant: "caption", display: "block", color: "text.secondary", children: [
      t("emr.renderers.familyHistory.relationship", "Hubungan / Relationship:"),
      " ",
      relationship
    ] }),
    onsetString && /* @__PURE__ */ jsxs18(Typography14, { variant: "caption", display: "block", color: "text.secondary", children: [
      t("emr.renderers.familyHistory.onset", "Onset / Catatan:"),
      " ",
      onsetString
    ] }),
    outcome && /* @__PURE__ */ jsxs18(Typography14, { variant: "caption", display: "block", color: "text.secondary", children: [
      t("emr.renderers.familyHistory.outcome", "Hasil / Outcome:"),
      " ",
      outcome
    ] }),
    note && /* @__PURE__ */ jsxs18(Typography14, { variant: "caption", display: "block", color: "text.secondary", children: [
      t("emr.renderers.familyHistory.note", "Catatan:"),
      " ",
      note
    ] })
  ] });
}

// src/integrated-viewer/emr-detail/components/renderers/other-resource-renderer.tsx
import { useState as useState13 } from "react";
import { Box as Box19, Button as Button5 } from "@mui/material";
import Typography15 from "@mui/material/Typography";
import { jsx as jsx27, jsxs as jsxs19 } from "react/jsx-runtime";
function OtherResourceRenderer({ resource, everything = [] }) {
  const t = useLabels();
  const normalizedEverything = Array.isArray(everything) ? everything : entriesFrom(everything);
  const [dialogOpen, setDialogOpen] = useState13(false);
  const resourceType = resource.resourceType;
  if (resourceType === "NutritionOrder") {
    const display = resource.oralDiet?.type?.[0]?.coding?.[0]?.display || resource.oralDiet?.type?.[0]?.text || "Nutrition Order";
    const status = resource.status;
    const dateTime = resource.dateTime;
    return /* @__PURE__ */ jsxs19(Box19, { children: [
      /* @__PURE__ */ jsx27(Typography15, { variant: "body2", children: /* @__PURE__ */ jsx27("strong", { children: display }) }),
      /* @__PURE__ */ jsxs19(Typography15, { variant: "caption", color: "text.secondary", children: [
        status,
        " \u2022 ",
        prettyDate(dateTime)
      ] })
    ] });
  }
  if (resourceType === "Communication") {
    const display = resource.payload?.[0]?.contentString || resource.payload?.[0]?.contentReference?.display || "Communication";
    const status = resource.status;
    const sent = resource.sent;
    return /* @__PURE__ */ jsxs19(Box19, { children: [
      /* @__PURE__ */ jsx27(Typography15, { variant: "body2", children: /* @__PURE__ */ jsx27("strong", { children: display }) }),
      /* @__PURE__ */ jsxs19(Typography15, { variant: "caption", color: "text.secondary", children: [
        status,
        " \u2022 ",
        prettyDate(sent)
      ] })
    ] });
  }
  if (resourceType === "Appointment") {
    const description = resource.description || "Appointment";
    const status = resource.status;
    const start = resource.start;
    return /* @__PURE__ */ jsxs19(Box19, { children: [
      /* @__PURE__ */ jsx27(Typography15, { variant: "body2", children: /* @__PURE__ */ jsx27("strong", { children: description }) }),
      /* @__PURE__ */ jsxs19(Typography15, { variant: "caption", color: "text.secondary", children: [
        status,
        " \u2022 ",
        prettyDate(start)
      ] })
    ] });
  }
  if (resourceType === "CarePlan") {
    const title = resource.title || t("emr.renderers.other.carePlanTitle", "Rencana Rawat / Care Plan");
    const description = typeof resource.description === "object" ? resource.description?.text : resource.description;
    const status = resource.status;
    const created = resource.created;
    const author = resource.author?.display || resource.author?.reference;
    const resolvedGoals = (resource.goal || []).map((gRef) => {
      const refStr = gRef.reference || "";
      const goalId = refStr.split("/").pop();
      return normalizedEverything.find((r) => r.resourceType === "Goal" && r.id === goalId);
    }).filter(Boolean);
    return /* @__PURE__ */ jsxs19(Box19, { children: [
      /* @__PURE__ */ jsx27(Typography15, { variant: "body2", children: /* @__PURE__ */ jsx27("strong", { children: title }) }),
      description && /* @__PURE__ */ jsx27(Typography15, { variant: "body2", sx: { mt: 0.5, color: "text.secondary" }, children: description }),
      /* @__PURE__ */ jsxs19(Typography15, { variant: "caption", color: "text.disabled", sx: { display: "block", mt: 0.5 }, children: [
        t("emr.renderers.other.status", "Status:"),
        " ",
        status,
        " \u2022",
        " ",
        t("emr.renderers.other.created", "Dibuat:"),
        " ",
        prettyDate(created),
        " ",
        author ? `\u2022 ${t("emr.renderers.other.by", "Oleh:")} ${author}` : ""
      ] }),
      resolvedGoals.length > 0 && /* @__PURE__ */ jsxs19(Box19, { sx: { mt: 1, pl: 1.5, borderLeft: "2px dashed", borderColor: "primary.light" }, children: [
        /* @__PURE__ */ jsx27(
          Typography15,
          {
            variant: "caption",
            color: "text.secondary",
            sx: { fontWeight: 600, display: "block", mb: 0.5 },
            children: t("emr.renderers.other.careGoals", "Tujuan Perawatan (Goal)")
          }
        ),
        resolvedGoals.map((goal, idx) => {
          const goalDesc = typeof goal.description === "object" ? goal.description?.text : goal.description;
          const goalStatus = goal.lifecycleStatus || goal.status;
          const achievement = goal.achievementStatus?.coding?.[0]?.display || goal.achievementStatus?.text;
          const target = goal.target?.[0];
          const targetMeasure = target?.measure?.coding?.[0]?.display || target?.measure?.text;
          const targetDetail = target?.detailCodeableConcept?.coding?.[0]?.display || target?.detailCodeableConcept?.text;
          return /* @__PURE__ */ jsxs19(Box19, { sx: { mb: idx < resolvedGoals.length - 1 ? 1 : 0 }, children: [
            /* @__PURE__ */ jsx27(Typography15, { variant: "body2", sx: { fontWeight: 500, fontSize: "0.825rem" }, children: goalDesc || "Goal" }),
            /* @__PURE__ */ jsxs19(Typography15, { variant: "caption", color: "text.secondary", sx: { display: "block" }, children: [
              t("emr.renderers.other.status", "Status:"),
              " ",
              goalStatus,
              " ",
              achievement ? `(${achievement})` : ""
            ] }),
            targetMeasure && /* @__PURE__ */ jsxs19(Typography15, { variant: "caption", color: "text.secondary", sx: { display: "block" }, children: [
              t("emr.renderers.other.target", "Target:"),
              " ",
              targetMeasure,
              " ",
              targetDetail ? `-> ${targetDetail}` : "",
              " ",
              target?.dueDate ? `(${t("emr.renderers.other.dueDate", "Jatuh Tempo:")} ${target.dueDate})` : ""
            ] })
          ] }, goal.id || idx);
        })
      ] })
    ] });
  }
  if (resourceType === "Goal") {
    const goalDesc = typeof resource.description === "object" ? resource.description?.text : resource.description;
    const goalStatus = resource.lifecycleStatus || resource.status;
    const achievement = resource.achievementStatus?.coding?.[0]?.display || resource.achievementStatus?.text;
    const target = resource.target?.[0];
    const targetMeasure = target?.measure?.coding?.[0]?.display || target?.measure?.text;
    const targetDetail = target?.detailCodeableConcept?.coding?.[0]?.display || target?.detailCodeableConcept?.text;
    return /* @__PURE__ */ jsxs19(Box19, { children: [
      /* @__PURE__ */ jsx27(Typography15, { variant: "body2", children: /* @__PURE__ */ jsx27("strong", { children: t("emr.renderers.other.careGoals", "Tujuan Perawatan (Goal)") }) }),
      goalDesc && /* @__PURE__ */ jsx27(Typography15, { variant: "body2", sx: { mt: 0.5, color: "text.secondary" }, children: goalDesc }),
      /* @__PURE__ */ jsxs19(Typography15, { variant: "caption", color: "text.disabled", sx: { display: "block", mt: 0.5 }, children: [
        t("emr.renderers.other.status", "Status:"),
        " ",
        goalStatus,
        " ",
        achievement ? `(${achievement})` : ""
      ] }),
      targetMeasure && /* @__PURE__ */ jsxs19(Typography15, { variant: "caption", color: "text.secondary", sx: { display: "block", mt: 0.5 }, children: [
        t("emr.renderers.other.target", "Target:"),
        " ",
        targetMeasure,
        " ",
        targetDetail ? `-> ${targetDetail}` : "",
        " ",
        target?.dueDate ? `(${t("emr.renderers.other.dueDate", "Jatuh Tempo:")} ${target.dueDate})` : ""
      ] })
    ] });
  }
  if (resourceType === "QuestionnaireResponse") {
    const display = resource.questionnaire || "Questionnaire Response";
    const status = resource.status;
    const authored = resource.authored;
    return /* @__PURE__ */ jsxs19(Box19, { sx: { display: "flex", flexDirection: "column" }, children: [
      /* @__PURE__ */ jsx27(Typography15, { variant: "body2", children: /* @__PURE__ */ jsx27("strong", { children: display }) }),
      /* @__PURE__ */ jsxs19(Typography15, { variant: "caption", color: "text.secondary", children: [
        status,
        " \u2022 ",
        prettyDate(authored)
      ] }),
      /* @__PURE__ */ jsx27(
        Button5,
        {
          size: "small",
          variant: "text",
          color: "primary",
          sx: [
            softSx("primary"),
            {
              mt: 1,
              alignSelf: "flex-end",
              borderRadius: 1,
              fontSize: "0.75rem",
              px: 1.5,
              py: 0.5,
              textTransform: "none"
            }
          ],
          onClick: () => setDialogOpen(true),
          children: t("emr.renderers.other.viewResponses", "Lihat Isian")
        }
      ),
      /* @__PURE__ */ jsx27(
        QuestionnaireResponseDialog,
        {
          open: dialogOpen,
          onClose: () => setDialogOpen(false),
          qr: resource
        }
      )
    ] });
  }
  if (resourceType === "DeviceRequest") {
    const display = resource.codeReference?.display || resource.codeCodeableConcept?.coding?.[0]?.display || "Device Request";
    const status = resource.status;
    const date = resource.authoredOn;
    const requester = resource.requester?.display;
    const reason = resource.reasonCode?.[0]?.text || resource.reasonCode?.[0]?.coding?.[0]?.display;
    return /* @__PURE__ */ jsxs19(Box19, { sx: { p: 0.5 }, children: [
      /* @__PURE__ */ jsx27(Typography15, { variant: "body2", children: /* @__PURE__ */ jsxs19("strong", { children: [
        t("emr.renderers.other.deviceOrder", "Order Alkes:"),
        " ",
        display
      ] }) }),
      requester && /* @__PURE__ */ jsxs19(Typography15, { variant: "caption", sx: { display: "block", color: "text.secondary" }, children: [
        t("emr.renderers.other.requestedBy", "Diminta oleh:"),
        " ",
        requester
      ] }),
      reason && /* @__PURE__ */ jsxs19(Typography15, { variant: "body2", color: "text.secondary", sx: { fontSize: "0.8rem", mt: 0.5 }, children: [
        t("emr.renderers.other.reason", "Alasan:"),
        " ",
        reason
      ] }),
      /* @__PURE__ */ jsxs19(Typography15, { variant: "caption", color: "text.disabled", sx: { display: "block", mt: 0.5 }, children: [
        t("emr.renderers.other.status", "Status:"),
        " ",
        status,
        " \u2022",
        " ",
        t("emr.renderers.other.time", "Waktu:"),
        " ",
        prettyDate(date)
      ] })
    ] });
  }
  if (resourceType === "DeviceUseStatement") {
    const display = resource.device?.display || "Device Use";
    const status = resource.status;
    const start = resource.timingPeriod?.start;
    const end = resource.timingPeriod?.end;
    const dateStr = start && end ? `${prettyDate(start)} - ${prettyDate(end)}` : prettyDate(resource.recordedOn);
    const reason = resource.reasonCode?.[0]?.text || resource.reasonCode?.[0]?.coding?.[0]?.display;
    const note = resource.note?.[0]?.text;
    return /* @__PURE__ */ jsxs19(Box19, { sx: { p: 0.5 }, children: [
      /* @__PURE__ */ jsx27(Typography15, { variant: "body2", children: /* @__PURE__ */ jsxs19("strong", { children: [
        t("emr.renderers.other.deviceUsage", "Penggunaan Alkes:"),
        " ",
        display
      ] }) }),
      note && /* @__PURE__ */ jsxs19(
        Typography15,
        {
          variant: "caption",
          sx: { display: "block", fontStyle: "italic", color: "text.secondary" },
          children: [
            t("emr.renderers.other.note", "Catatan:"),
            " ",
            note
          ]
        }
      ),
      reason && /* @__PURE__ */ jsxs19(Typography15, { variant: "body2", color: "text.secondary", sx: { fontSize: "0.8rem", mt: 0.5 }, children: [
        t("emr.renderers.other.reason", "Alasan:"),
        " ",
        reason
      ] }),
      /* @__PURE__ */ jsxs19(Typography15, { variant: "caption", color: "text.disabled", sx: { display: "block", mt: 0.5 }, children: [
        t("emr.renderers.other.status", "Status:"),
        " ",
        status,
        " \u2022",
        " ",
        t("emr.renderers.other.time", "Waktu:"),
        " ",
        dateStr
      ] })
    ] });
  }
  if (resourceType === "SupplyRequest") {
    const display = resource.itemReference?.display || resource.itemCodeableConcept?.coding?.[0]?.display || "Supply Request";
    const status = resource.status;
    const qty = resource.quantity?.value ? `${resource.quantity.value} ${resource.quantity.unit || "unit"}` : "";
    const requester = resource.requester?.display;
    const reason = resource.reasonCode?.[0]?.text;
    const date = resource.authoredOn;
    return /* @__PURE__ */ jsxs19(Box19, { sx: { p: 0.5 }, children: [
      /* @__PURE__ */ jsx27(Typography15, { variant: "body2", children: /* @__PURE__ */ jsxs19("strong", { children: [
        t("emr.renderers.other.deviceRequest", "Permintaan Alkes:"),
        " ",
        display,
        " ",
        qty && `(${t("emr.renderers.other.quantity", "Jumlah:")} ${qty})`
      ] }) }),
      requester && /* @__PURE__ */ jsxs19(Typography15, { variant: "caption", sx: { display: "block", color: "text.secondary" }, children: [
        t("emr.renderers.other.requestedBy", "Diminta oleh:"),
        " ",
        requester
      ] }),
      reason && /* @__PURE__ */ jsxs19(Typography15, { variant: "body2", color: "text.secondary", sx: { fontSize: "0.8rem", mt: 0.5 }, children: [
        t("emr.renderers.other.reason", "Alasan:"),
        " ",
        reason
      ] }),
      /* @__PURE__ */ jsxs19(Typography15, { variant: "caption", color: "text.disabled", sx: { display: "block", mt: 0.5 }, children: [
        t("emr.renderers.other.status", "Status:"),
        " ",
        status,
        " \u2022",
        " ",
        t("emr.renderers.other.time", "Waktu:"),
        " ",
        prettyDate(date)
      ] })
    ] });
  }
  if (resourceType === "SupplyDelivery") {
    const display = resource.suppliedItem?.itemReference?.display || resource.suppliedItem?.itemCodeableConcept?.coding?.[0]?.display || "Supply Delivery";
    const status = resource.status;
    const qty = resource.suppliedItem?.quantity?.value ? `${resource.suppliedItem.quantity.value} ${resource.suppliedItem.quantity.unit || "unit"}` : "";
    const supplier = resource.supplier?.display;
    const date = resource.occurrenceDateTime;
    const receiver = resource.receiver?.[0]?.display;
    return /* @__PURE__ */ jsxs19(Box19, { sx: { p: 0.5 }, children: [
      /* @__PURE__ */ jsx27(Typography15, { variant: "body2", children: /* @__PURE__ */ jsxs19("strong", { children: [
        t("emr.renderers.other.deviceDelivery", "Penyerahan Alkes:"),
        " ",
        display,
        " ",
        qty && `(${t("emr.renderers.other.quantity", "Jumlah:")} ${qty})`
      ] }) }),
      supplier && /* @__PURE__ */ jsxs19(Typography15, { variant: "caption", sx: { display: "block", color: "text.secondary" }, children: [
        t("emr.renderers.other.supplier", "Supplier:"),
        " ",
        supplier,
        " ",
        receiver && `\u2022 ${t("emr.renderers.other.receiver", "Penerima:")} ${receiver}`
      ] }),
      /* @__PURE__ */ jsxs19(Typography15, { variant: "caption", color: "text.disabled", sx: { display: "block", mt: 0.5 }, children: [
        t("emr.renderers.other.status", "Status:"),
        " ",
        status,
        " \u2022",
        " ",
        t("emr.renderers.other.time", "Waktu:"),
        " ",
        prettyDate(date)
      ] })
    ] });
  }
  if (resourceType === "Device") {
    const display = resource.deviceName?.[0]?.name || resource.type?.coding?.[0]?.display || resource.id || "Device";
    const status = resource.status;
    return /* @__PURE__ */ jsxs19(Box19, { sx: { p: 0.5 }, children: [
      /* @__PURE__ */ jsx27(Typography15, { variant: "body2", children: /* @__PURE__ */ jsxs19("strong", { children: [
        t("emr.renderers.other.device", "Alkes:"),
        " ",
        display
      ] }) }),
      /* @__PURE__ */ jsxs19(Typography15, { variant: "caption", color: "text.disabled", children: [
        t("emr.renderers.other.status", "Status:"),
        " ",
        status
      ] })
    ] });
  }
  return /* @__PURE__ */ jsx27(Box19, { children: /* @__PURE__ */ jsx27(Typography15, { variant: "body2", children: /* @__PURE__ */ jsx27("strong", { children: resourceType }) }) });
}

// src/integrated-viewer/emr-detail/components/renderers/service-request-renderer.tsx
import Box20 from "@mui/material/Box";
import Typography16 from "@mui/material/Typography";
import { jsx as jsx28, jsxs as jsxs20 } from "react/jsx-runtime";
function ServiceRequestRenderer({ resource, everything = [] }) {
  const t = useLabels();
  const encounterId = getEncounterIdFromResources(everything) ?? "";
  const display = resource.code?.coding?.[0]?.display || resource.code?.text || "Procedure";
  const code = resource.code?.coding?.[0]?.code || "-";
  const system = resource.code?.coding?.[0]?.system || "-";
  const performed = resource.occurrenceDateTime;
  const performedDateValid = performed != null && performed !== "" && !Number.isNaN(new Date(performed).getTime());
  const authoredOn = resource.authoredOn;
  const authoredOnDateValid = authoredOn != null && authoredOn !== "" && !Number.isNaN(new Date(authoredOn).getTime());
  const status = resource.status;
  const category = resource.category?.[0]?.coding?.[0]?.display || resource.category?.text || "-";
  const orderDetailText = resource.orderDetail?.[0]?.text?.trim();
  const hasOrderDetail = Boolean(orderDetailText);
  const reasonCodeDisplay = resource.reasonCode?.[0]?.text?.trim() || resource.reasonCode?.[0]?.coding?.[0]?.display?.trim();
  const hasReasonCode = Boolean(reasonCodeDisplay);
  const requesterName = getPractitionerName(resource.requester, everything);
  const hasRequester = Boolean(requesterName);
  const isSuratKontrol = code === "185389009" || resource.code?.text?.toLowerCase().includes("kontrol");
  if (isSuratKontrol) {
    const noSuratKontrol = resource.identifier?.find((id) => id.value)?.value || resource.id || "-";
    const reasonCodeCodings = resource.reasonCode?.flatMap((rc) => rc.coding || []) || [];
    const poliTujuan = resource.locationReference?.[0]?.display || "-";
    const dpjp = resource.performer?.[0]?.display || requesterName || "-";
    const instruksi = resource.patientInstruction || resource.code?.text || "-";
    return /* @__PURE__ */ jsxs20(Box20, { children: [
      /* @__PURE__ */ jsxs20(
        Box20,
        {
          sx: {
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "2fr 2fr" },
            mb: 2
          },
          children: [
            /* @__PURE__ */ jsxs20(Box20, { children: [
              /* @__PURE__ */ jsx28(Typography16, { variant: "h4", color: "primary", children: t("emr.renderers.serviceRequest.controlLetter", "Surat Rencana Kontrol") }),
              /* @__PURE__ */ jsxs20(Typography16, { variant: "caption", color: "text.secondary", component: "div", children: [
                t("emr.renderers.serviceRequest.letterNumber", "No. Surat:"),
                " ",
                /* @__PURE__ */ jsx28(CopyableChip, { value: noSuratKontrol })
              ] })
            ] }),
            /* @__PURE__ */ jsxs20(
              Box20,
              {
                sx: {
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "3fr 2fr 1fr 2fr" },
                  gap: 0
                },
                children: [
                  /* @__PURE__ */ jsxs20(Box20, { sx: { mt: 1 }, children: [
                    /* @__PURE__ */ jsx28(Typography16, { variant: "caption", color: "text.secondary", children: t("emr.renderers.serviceRequest.createdBy", "DIBUAT OLEH") }),
                    /* @__PURE__ */ jsx28(Typography16, { variant: "body2", children: requesterName || "-" })
                  ] }),
                  /* @__PURE__ */ jsxs20(Box20, { sx: { mt: 1 }, children: [
                    /* @__PURE__ */ jsx28(Typography16, { variant: "caption", color: "text.secondary", children: t("emr.renderers.serviceRequest.docDate", "TANGGAL DOKUMEN") }),
                    /* @__PURE__ */ jsx28(Typography16, { variant: "body2", children: authoredOnDateValid ? /* @__PURE__ */ jsx28(DateTime, { date: authoredOn, format: "DD MMM YYYY HH:mm" }) : "-" })
                  ] }),
                  /* @__PURE__ */ jsxs20(Box20, { sx: { mt: 1 }, children: [
                    /* @__PURE__ */ jsx28(Typography16, { variant: "caption", color: "text.secondary", children: t("emr.renderers.serviceRequest.status", "STATUS") }),
                    /* @__PURE__ */ jsx28(Typography16, { variant: "body2", children: /* @__PURE__ */ jsx28(Tag, { children: status || "-" }) })
                  ] }),
                  /* @__PURE__ */ jsx28(
                    DocumentTteSection,
                    {
                      targetResource: resource,
                      entriesOrEnc: everything,
                      encounterId
                    }
                  )
                ]
              }
            )
          ]
        }
      ),
      /* @__PURE__ */ jsxs20(
        Box20,
        {
          sx: {
            pl: 2,
            pr: 4,
            py: 0.5,
            pb: 1
          },
          children: [
            /* @__PURE__ */ jsxs20(
              Box20,
              {
                sx: {
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "1fr 1fr 1fr" },
                  gap: 2
                },
                children: [
                  /* @__PURE__ */ jsxs20(Box20, { children: [
                    /* @__PURE__ */ jsx28(Typography16, { variant: "caption", color: "text.secondary", children: t("emr.renderers.serviceRequest.destinationClinic", "POLI TUJUAN") }),
                    /* @__PURE__ */ jsx28(Typography16, { variant: "body2", children: poliTujuan })
                  ] }),
                  /* @__PURE__ */ jsxs20(Box20, { children: [
                    /* @__PURE__ */ jsx28(Typography16, { variant: "caption", color: "text.secondary", children: t("emr.renderers.serviceRequest.dpjpDoctor", "DOKTER (DPJP)") }),
                    /* @__PURE__ */ jsx28(Typography16, { variant: "body2", children: dpjp })
                  ] }),
                  /* @__PURE__ */ jsxs20(Box20, { children: [
                    /* @__PURE__ */ jsx28(Typography16, { variant: "caption", color: "text.secondary", children: t("emr.renderers.serviceRequest.controlDiagnosis", "DIAGNOSA KONTROL") }),
                    reasonCodeCodings.length > 0 ? reasonCodeCodings.map((coding, index) => /* @__PURE__ */ jsxs20(
                      Typography16,
                      {
                        variant: "body2",
                        sx: { display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" },
                        children: [
                          coding.display || "-",
                          coding.code && /* @__PURE__ */ jsx28(Tag, { children: coding.code }),
                          coding.system && /* @__PURE__ */ jsx28(
                            Typography16,
                            {
                              component: "span",
                              variant: "caption",
                              color: "text.secondary",
                              sx: { fontSize: "0.65rem" },
                              children: getFriendlyCodeSystemName(coding.system)
                            }
                          )
                        ]
                      },
                      index
                    )) : /* @__PURE__ */ jsx28(Typography16, { variant: "body2", children: reasonCodeDisplay || "-" })
                  ] })
                ]
              }
            ),
            /* @__PURE__ */ jsxs20(Box20, { sx: { mt: 2 }, children: [
              /* @__PURE__ */ jsx28(Typography16, { variant: "caption", color: "text.secondary", children: t("emr.renderers.serviceRequest.controlInstruction", "INSTRUKSI KONTROL") }),
              /* @__PURE__ */ jsx28(Typography16, { variant: "body2", sx: { fontWeight: "medium" }, children: instruksi })
            ] })
          ]
        }
      )
    ] });
  }
  return /* @__PURE__ */ jsx28(Box20, { children: /* @__PURE__ */ jsx28(
    Box20,
    {
      sx: {
        pl: 2,
        pr: 4,
        py: 0.5,
        pb: 1
      },
      children: /* @__PURE__ */ jsxs20(
        Box20,
        {
          sx: {
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "1fr 1fr 1fr 1fr" },
            gap: 2
          },
          children: [
            /* @__PURE__ */ jsx28(Box20, { children: /* @__PURE__ */ jsxs20(Typography16, { variant: "body2", component: "div", children: [
              display,
              " ",
              /* @__PURE__ */ jsx28(CopyableChip, { value: code, system: system !== "-" ? system : void 0 }),
              " ",
              /* @__PURE__ */ jsx28(
                Typography16,
                {
                  component: "span",
                  variant: "caption",
                  sx: { fontSize: "0.65rem" },
                  color: "text.secondary",
                  children: getFriendlyCodeSystemName(system)
                }
              )
            ] }) }),
            /* @__PURE__ */ jsxs20(Box20, { children: [
              /* @__PURE__ */ jsx28(Typography16, { variant: "caption", color: "text.secondary", children: t("emr.renderers.serviceRequest.category", "KATEGORI") }),
              /* @__PURE__ */ jsx28(Typography16, { variant: "body2", children: category })
            ] }),
            hasOrderDetail && /* @__PURE__ */ jsxs20(Box20, { children: [
              /* @__PURE__ */ jsx28(Typography16, { variant: "caption", color: "text.secondary", children: t("emr.renderers.serviceRequest.orderDetail", "ORDER DETAIL") }),
              /* @__PURE__ */ jsx28(Typography16, { variant: "body2", children: orderDetailText })
            ] }),
            hasReasonCode && /* @__PURE__ */ jsxs20(Box20, { children: [
              /* @__PURE__ */ jsx28(Typography16, { variant: "caption", color: "text.secondary", children: t("emr.renderers.serviceRequest.reasonCode", "REASON CODE") }),
              /* @__PURE__ */ jsx28(Typography16, { variant: "body2", children: reasonCodeDisplay })
            ] }),
            hasRequester && /* @__PURE__ */ jsxs20(Box20, { children: [
              /* @__PURE__ */ jsx28(Typography16, { variant: "caption", color: "text.secondary", children: t("emr.renderers.serviceRequest.requester", "REQUESTER") }),
              /* @__PURE__ */ jsx28(Typography16, { variant: "body2", children: requesterName })
            ] }),
            authoredOnDateValid && /* @__PURE__ */ jsxs20(Box20, { children: [
              /* @__PURE__ */ jsx28(Typography16, { variant: "caption", color: "text.secondary", children: t("emr.renderers.serviceRequest.createdTime", "WAKTU DIBUAT") }),
              /* @__PURE__ */ jsx28(Typography16, { variant: "body2", children: /* @__PURE__ */ jsx28(DateTime, { date: authoredOn, format: "DD MMM YYYY HH:mm" }) })
            ] }),
            performedDateValid && /* @__PURE__ */ jsxs20(Box20, { children: [
              /* @__PURE__ */ jsx28(Typography16, { variant: "caption", color: "text.secondary", children: t("emr.renderers.serviceRequest.timePerformed", "WAKTU DIKERJAKAN") }),
              /* @__PURE__ */ jsx28(Typography16, { variant: "body2", children: /* @__PURE__ */ jsx28(DateTime, { date: performed, format: "DD MMM YYYY HH:mm" }) })
            ] }),
            /* @__PURE__ */ jsxs20(Box20, { children: [
              /* @__PURE__ */ jsx28(Typography16, { variant: "caption", color: "text.secondary", children: t("emr.renderers.serviceRequest.status", "STATUS") }),
              /* @__PURE__ */ jsx28(Typography16, { variant: "body2", children: /* @__PURE__ */ jsx28(Tag, { children: status }) })
            ] })
          ]
        }
      )
    }
  ) });
}

// src/integrated-viewer/emr-detail/components/renderers/risk-assessment-renderer.tsx
import Box21 from "@mui/material/Box";
import { alpha as alpha3 } from "@mui/material/styles";
import Typography17 from "@mui/material/Typography";
import { jsx as jsx29, jsxs as jsxs21 } from "react/jsx-runtime";
function getProbabilityChipStyle(probabilityDecimal) {
  let main = "#16A34A";
  if (probabilityDecimal >= 0.5) {
    main = "#DC2626";
  } else if (probabilityDecimal >= 0.3) {
    main = "#EA580C";
  } else if (probabilityDecimal >= 0.1) {
    main = "#D97706";
  }
  return {
    color: main,
    bgcolor: alpha3(main, 0.16)
  };
}
function formatProbability(prediction) {
  if (typeof prediction?.probabilityDecimal === "number") {
    return {
      text: `${Math.round(prediction.probabilityDecimal * 100)}%`,
      sx: getProbabilityChipStyle(prediction.probabilityDecimal)
    };
  }
  const qualitative = getCodeableConceptDisplay(prediction?.qualitativeRisk);
  if (qualitative) return { text: qualitative, color: "default" };
  const low = prediction?.probabilityRange?.low?.value;
  const high = prediction?.probabilityRange?.high?.value;
  if (typeof low === "number" || typeof high === "number") {
    const lowPct = typeof low === "number" ? `${Math.round(low * 100)}%` : "?";
    const highPct = typeof high === "number" ? `${Math.round(high * 100)}%` : "?";
    return { text: `${lowPct}\u2013${highPct}`, color: "default" };
  }
  return null;
}
function resolveReferenceLabel(reference, everything) {
  if (!reference?.reference && !reference?.display) return null;
  const resolved = reference.reference ? lookupRefResource(reference.reference, everything) : null;
  if (resolved) {
    const fromCode = getCodeableConceptDisplay(resolved.code);
    if (fromCode) return fromCode;
    if (typeof resolved.text?.div === "string" && resolved.text.div.trim()) {
      return resolved.text.div.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    }
  }
  if (reference.display?.trim()) return reference.display.trim();
  const refId = reference.reference?.split("/").pop();
  return refId || reference.reference || null;
}
function RiskAssessmentRenderer({ resource, everything = [] }) {
  const t = useLabels();
  const display = resource.code?.coding?.[0]?.display || resource.code?.text || "Risk Assessment";
  const code = resource.code?.coding?.[0]?.code || "-";
  const system = resource.code?.coding?.[0]?.system || "-";
  const date = resource.occurrenceDateTime || resource.occurrencePeriod?.start;
  const status = resource.status;
  const performerName = getPractitionerName(resource.performer, everything);
  const predictions = Array.isArray(resource.prediction) ? resource.prediction : [];
  const predictionItems = predictions.map((prediction) => ({
    outcome: getCodeableConceptDisplay(prediction.outcome) || "-",
    probability: formatProbability(prediction),
    rationale: typeof prediction.rationale === "string" ? prediction.rationale.trim() : ""
  }));
  const conditionLabel = resolveReferenceLabel(resource.condition, everything);
  const reasonLabels = [
    ...Array.isArray(resource.reasonCode) ? resource.reasonCode.map((c) => getCodeableConceptDisplay(c)).filter(Boolean) : [],
    ...Array.isArray(resource.reasonReference) ? resource.reasonReference.map((ref) => resolveReferenceLabel(ref, everything)).filter(Boolean) : []
  ];
  const methodDisplay = getCodeableConceptDisplay(resource.method);
  const mitigation = typeof resource.mitigation === "string" ? resource.mitigation.trim() : "";
  const notes = resource.note?.map((n) => n.text).filter(Boolean) || [];
  const hasSecondaryRow = predictionItems.length > 0 || Boolean(conditionLabel) || reasonLabels.length > 0 || Boolean(methodDisplay);
  const hasMitigationOrNotes = Boolean(mitigation) || notes.length > 0;
  const mitigationNotesCaption = mitigation && notes.length > 0 ? t("emr.renderers.risk.mitigationNotes", "MITIGASI / CATATAN") : mitigation ? t("emr.renderers.risk.mitigation", "MITIGASI") : t("emr.renderers.risk.notes", "CATATAN");
  return /* @__PURE__ */ jsx29(Box21, { children: /* @__PURE__ */ jsxs21(
    Box21,
    {
      sx: {
        pl: 2,
        pr: 4,
        py: 0.5,
        pb: 1
      },
      children: [
        /* @__PURE__ */ jsxs21(
          Box21,
          {
            sx: {
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "1fr 1fr 1fr 1fr" },
              gap: 2
            },
            children: [
              /* @__PURE__ */ jsxs21(Box21, { children: [
                /* @__PURE__ */ jsx29(Typography17, { variant: "caption", color: "text.secondary", children: t("emr.renderers.risk.risk", "RISIKO") }),
                /* @__PURE__ */ jsxs21(Typography17, { variant: "body2", component: "div", children: [
                  display,
                  " ",
                  /* @__PURE__ */ jsx29(CopyableChip, { value: code, system: system !== "-" ? system : void 0 }),
                  " ",
                  /* @__PURE__ */ jsx29(
                    Typography17,
                    {
                      component: "span",
                      variant: "caption",
                      sx: { fontSize: "0.65rem" },
                      color: "text.secondary",
                      children: getFriendlyCodeSystemName(system)
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ jsxs21(Box21, { children: [
                /* @__PURE__ */ jsx29(Typography17, { variant: "caption", color: "text.secondary", children: t("emr.renderers.risk.performer", "PERFORMER") }),
                /* @__PURE__ */ jsx29(Typography17, { variant: "body2", children: performerName || "-" })
              ] }),
              /* @__PURE__ */ jsxs21(Box21, { children: [
                /* @__PURE__ */ jsx29(Typography17, { variant: "caption", color: "text.secondary", children: t("emr.renderers.risk.time", "WAKTU") }),
                /* @__PURE__ */ jsx29(Typography17, { variant: "body2", children: date ? fDateTime(date) : "-" })
              ] }),
              /* @__PURE__ */ jsxs21(Box21, { children: [
                /* @__PURE__ */ jsx29(Typography17, { variant: "caption", color: "text.secondary", children: t("emr.renderers.risk.status", "STATUS") }),
                /* @__PURE__ */ jsx29(Typography17, { variant: "body2", children: /* @__PURE__ */ jsx29(Tag, { children: status }) })
              ] })
            ]
          }
        ),
        hasSecondaryRow && /* @__PURE__ */ jsxs21(
          Box21,
          {
            sx: {
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "1fr 1fr 1fr 1fr" },
              gap: 2,
              mt: 1.5
            },
            children: [
              predictionItems.length > 0 && /* @__PURE__ */ jsxs21(Box21, { children: [
                /* @__PURE__ */ jsx29(Typography17, { variant: "caption", color: "text.secondary", children: t("emr.renderers.risk.prediction", "PREDIKSI") }),
                predictionItems.map((item, index) => /* @__PURE__ */ jsxs21(Box21, { sx: { mb: index < predictionItems.length - 1 ? 0.5 : 0 }, children: [
                  /* @__PURE__ */ jsxs21(
                    Typography17,
                    {
                      variant: "body2",
                      sx: { display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" },
                      children: [
                        item.outcome,
                        item.probability && /* @__PURE__ */ jsx29(
                          Tag,
                          {
                            ...item.probability.color ? { color: item.probability.color } : {},
                            variant: "soft",
                            sx: {
                              fontSize: "0.75rem",
                              height: 16,
                              ...item.probability.sx
                            },
                            children: item.probability.text
                          }
                        )
                      ]
                    }
                  ),
                  item.rationale && /* @__PURE__ */ jsx29(
                    Typography17,
                    {
                      variant: "caption",
                      color: "text.secondary",
                      sx: { display: "block" },
                      children: item.rationale
                    }
                  )
                ] }, index))
              ] }),
              conditionLabel && /* @__PURE__ */ jsxs21(Box21, { children: [
                /* @__PURE__ */ jsx29(Typography17, { variant: "caption", color: "text.secondary", children: t("emr.renderers.risk.condition", "KONDISI") }),
                /* @__PURE__ */ jsx29(Typography17, { variant: "body2", children: conditionLabel })
              ] }),
              reasonLabels.length > 0 && /* @__PURE__ */ jsxs21(Box21, { children: [
                /* @__PURE__ */ jsx29(Typography17, { variant: "caption", color: "text.secondary", children: t("emr.renderers.risk.reason", "ALASAN") }),
                /* @__PURE__ */ jsx29(Typography17, { variant: "body2", children: reasonLabels.join(", ") })
              ] }),
              methodDisplay && /* @__PURE__ */ jsxs21(Box21, { children: [
                /* @__PURE__ */ jsx29(Typography17, { variant: "caption", color: "text.secondary", children: t("emr.renderers.risk.method", "METODE") }),
                /* @__PURE__ */ jsx29(Typography17, { variant: "body2", children: methodDisplay })
              ] })
            ]
          }
        ),
        hasMitigationOrNotes && /* @__PURE__ */ jsxs21(Box21, { sx: { mt: 1.5, p: 1, bgcolor: "background.neutral", borderRadius: 0.75 }, children: [
          /* @__PURE__ */ jsx29(
            Typography17,
            {
              variant: "caption",
              color: "text.secondary",
              sx: { fontWeight: 600, display: "block", mb: 0.25 },
              children: mitigationNotesCaption
            }
          ),
          mitigation && /* @__PURE__ */ jsx29(
            Typography17,
            {
              variant: "body2",
              sx: { fontSize: "0.8rem", color: "text.primary", whiteSpace: "pre-wrap" },
              children: mitigation
            }
          ),
          notes.map((noteText, index) => /* @__PURE__ */ jsx29(
            Typography17,
            {
              variant: "body2",
              sx: { fontSize: "0.8rem", color: "text.primary", whiteSpace: "pre-wrap" },
              children: noteText
            },
            index
          ))
        ] })
      ]
    }
  ) });
}

// src/integrated-viewer/emr-detail/components/renderers/diagnostic-report-renderer.tsx
import Box22 from "@mui/material/Box";
import Typography18 from "@mui/material/Typography";
import { jsx as jsx30, jsxs as jsxs22 } from "react/jsx-runtime";
function DiagnosticReportRenderer({ resource, everything }) {
  const t = useLabels();
  const encounterId = getEncounterIdFromResources(everything);
  const display = resource.code?.coding?.[0]?.display || resource.code?.text || "DiagnosticReport";
  const status = resource.status;
  const issued = resource.issued;
  const results = resource.result;
  const resultReferences = Array.isArray(results) ? results.map((result) => result.reference || result).filter(Boolean) : [];
  const resultResources = resultReferences.map((ref) => lookupRefResource(ref, everything)).filter(Boolean);
  return /* @__PURE__ */ jsxs22(Box22, { children: [
    /* @__PURE__ */ jsxs22(
      Box22,
      {
        sx: {
          pl: 2,
          pr: 3
        },
        children: [
          /* @__PURE__ */ jsxs22(
            Box22,
            {
              sx: {
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "1fr 1fr" },
                gap: 2
              },
              children: [
                /* @__PURE__ */ jsxs22(Box22, { sx: { mt: 1 }, children: [
                  /* @__PURE__ */ jsx30(Typography18, { variant: "caption", color: "text.secondary", children: t("emr.renderers.diagnosticReport.diagnosticReport", "LAPORAN DIAGNOSTIK") }),
                  /* @__PURE__ */ jsx30(Typography18, { variant: "body2", children: display })
                ] }),
                /* @__PURE__ */ jsxs22(Box22, { sx: { mt: 1 }, children: [
                  /* @__PURE__ */ jsx30(Typography18, { variant: "caption", color: "text.secondary", children: t("emr.renderers.diagnosticReport.conclusion", "KESIMPULAN") }),
                  /* @__PURE__ */ jsx30(Typography18, { variant: "body2", children: resource.conclusion })
                ] })
              ]
            }
          ),
          /* @__PURE__ */ jsxs22(
            Box22,
            {
              sx: {
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "1fr 1fr 1fr 1fr" },
                gap: 2
              },
              children: [
                /* @__PURE__ */ jsxs22(Box22, { sx: { mt: 1 }, children: [
                  /* @__PURE__ */ jsx30(Typography18, { variant: "caption", color: "text.secondary", children: t("emr.renderers.diagnosticReport.doctor", "DOKTER") }),
                  /* @__PURE__ */ jsx30(Typography18, { variant: "body2" })
                ] }),
                /* @__PURE__ */ jsxs22(Box22, { sx: { mt: 1 }, children: [
                  /* @__PURE__ */ jsx30(Typography18, { variant: "caption", color: "text.secondary", children: t("emr.renderers.diagnosticReport.reportDate", "TANGGAL REPORT") }),
                  /* @__PURE__ */ jsx30(Typography18, { variant: "body2", children: issued ? /* @__PURE__ */ jsx30(DateTime, { date: issued, format: "DD MMM YYYY HH:mm" }) : "-" })
                ] }),
                /* @__PURE__ */ jsxs22(Box22, { sx: { mt: 1 }, children: [
                  /* @__PURE__ */ jsx30(Typography18, { variant: "caption", color: "text.secondary", children: t("emr.renderers.diagnosticReport.status", "STATUS") }),
                  /* @__PURE__ */ jsx30(Typography18, { variant: "body2", children: /* @__PURE__ */ jsx30(Tag, { children: status }) })
                ] }),
                /* @__PURE__ */ jsx30(
                  DocumentTteSection,
                  {
                    targetResource: resource,
                    entriesOrEnc: everything,
                    encounterId: encounterId ?? ""
                  }
                )
              ]
            }
          )
        ]
      }
    ),
    resultResources.length > 0 && /* @__PURE__ */ jsx30(
      Box22,
      {
        sx: {
          mt: 2
        },
        children: resultResources.map((resultResource, idx) => /* @__PURE__ */ jsx30(
          ResourceRenderer,
          {
            resource: resultResource,
            everything,
            isOdd: idx % 2 === 1,
            asResult: true
          },
          resultResource.id || Math.random()
        ))
      }
    )
  ] });
}

// src/integrated-viewer/emr-detail/components/renderers/document-reference-renderer.tsx
import Box23 from "@mui/material/Box";
import Link2 from "@mui/material/Link";
import Stack5 from "@mui/material/Stack";
import Typography19 from "@mui/material/Typography";
import { jsx as jsx31, jsxs as jsxs23 } from "react/jsx-runtime";
function DocumentReferenceRenderer({
  resource,
  everything = []
}) {
  const t = useLabels();
  const encounterId = getEncounterIdFromResources(everything) ?? "";
  const docDate = resource.date;
  const docDateValid = docDate != null && docDate !== "" && !Number.isNaN(new Date(docDate).getTime());
  const status = resource.status || resource.docStatus || "-";
  const authorDisplay = resource.author?.[0]?.display || getPractitionerName(resource.author?.[0], everything) || resource.custodian?.display || "-";
  const masterIdentifier = resource.masterIdentifier?.value;
  const officialIdentifier = resource.identifier?.find(
    (id) => id.use === "official" || id.value
  )?.value;
  const prescriptionNumber = masterIdentifier || officialIdentifier || resource.id;
  const description = resource.description || resource.type?.coding?.[0]?.display || "E-Resep";
  const typeDisplay = resource.type?.coding?.[0]?.display || resource.type?.text || "Prescription for medication";
  const typeCode = resource.type?.coding?.[0]?.code;
  const contentItems = Array.isArray(resource.content) ? resource.content : [];
  return /* @__PURE__ */ jsxs23(Box23, { sx: { py: 1 }, children: [
    /* @__PURE__ */ jsxs23(
      Box23,
      {
        sx: {
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "2fr 2fr" },
          mb: 1.5
        },
        children: [
          /* @__PURE__ */ jsxs23(Box23, { children: [
            /* @__PURE__ */ jsx31(Typography19, { variant: "h6", color: "primary", children: t("emr.renderers.documentReference.ePrescription", "E-Resep") }),
            prescriptionNumber && /* @__PURE__ */ jsxs23(Typography19, { variant: "caption", color: "text.secondary", component: "div", children: [
              t("emr.renderers.documentReference.prescriptionNumber", "No. Resep:"),
              " ",
              /* @__PURE__ */ jsx31(CopyableChip, { value: prescriptionNumber })
            ] }),
            typeCode && /* @__PURE__ */ jsxs23(
              Typography19,
              {
                variant: "caption",
                color: "text.secondary",
                sx: { display: "block", fontSize: "0.75rem", mt: 0.25 },
                children: [
                  typeDisplay,
                  " (",
                  typeCode,
                  ")"
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxs23(
            Box23,
            {
              sx: {
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "3fr 2fr 1fr 2fr" },
                gap: 0
              },
              children: [
                /* @__PURE__ */ jsxs23(Box23, { sx: { mt: 1 }, children: [
                  /* @__PURE__ */ jsx31(Typography19, { variant: "caption", color: "text.secondary", children: t("emr.renderers.documentReference.createdBy", "DIBUAT OLEH") }),
                  /* @__PURE__ */ jsx31(Typography19, { variant: "body2", children: authorDisplay })
                ] }),
                /* @__PURE__ */ jsxs23(Box23, { sx: { mt: 1 }, children: [
                  /* @__PURE__ */ jsx31(Typography19, { variant: "caption", color: "text.secondary", children: t("emr.renderers.documentReference.docDate", "TANGGAL DOKUMEN") }),
                  /* @__PURE__ */ jsx31(Typography19, { variant: "body2", children: docDateValid ? /* @__PURE__ */ jsx31(DateTime, { date: docDate, format: "DD MMM YYYY HH:mm" }) : "-" })
                ] }),
                /* @__PURE__ */ jsxs23(Box23, { sx: { mt: 1 }, children: [
                  /* @__PURE__ */ jsx31(Typography19, { variant: "caption", color: "text.secondary", children: t("emr.renderers.documentReference.status", "STATUS") }),
                  /* @__PURE__ */ jsx31(Typography19, { variant: "body2", children: /* @__PURE__ */ jsx31(Tag, { children: status }) })
                ] }),
                /* @__PURE__ */ jsx31(
                  DocumentTteSection,
                  {
                    targetResource: resource,
                    entriesOrEnc: everything,
                    encounterId
                  }
                )
              ]
            }
          )
        ]
      }
    ),
    description && /* @__PURE__ */ jsxs23(Box23, { sx: { pl: 1, pr: 2, mb: 1 }, children: [
      /* @__PURE__ */ jsx31(Typography19, { variant: "caption", color: "text.secondary", children: t("emr.renderers.documentReference.instructionOrDescription", "INSTRUKSI / DESKRIPSI") }),
      /* @__PURE__ */ jsx31(Typography19, { variant: "body2", sx: { fontWeight: 500 }, children: description })
    ] }),
    contentItems.length > 0 && /* @__PURE__ */ jsxs23(Box23, { sx: { pl: 1, pr: 2, mt: 1 }, children: [
      /* @__PURE__ */ jsx31(Typography19, { variant: "caption", color: "text.secondary", sx: { display: "block", mb: 0.5 }, children: t("emr.renderers.documentReference.attachments", "LAMPIRAN / TAUTAN") }),
      /* @__PURE__ */ jsx31(Stack5, { direction: "row", spacing: 1, flexWrap: "wrap", useFlexGap: true, children: contentItems.map((item, idx) => {
        const att = item.attachment || {};
        const title = att.title || item.format?.display || `${t("emr.renderers.documentReference.attachmentItem", "Lampiran")} ${idx + 1}`;
        const url = att.url;
        if (!url) {
          return /* @__PURE__ */ jsx31(Tag, { variant: "soft", color: "default", children: title }, idx);
        }
        const isWhatsApp = url.includes("wa.me") || url.includes("whatsapp.com");
        return /* @__PURE__ */ jsx31(
          Link2,
          {
            href: url,
            target: "_blank",
            rel: "noopener noreferrer",
            underline: "none",
            children: /* @__PURE__ */ jsx31(
              Tag,
              {
                variant: "soft",
                color: isWhatsApp ? "success" : "info",
                startIcon: /* @__PURE__ */ jsx31(
                  Icon,
                  {
                    icon: isWhatsApp ? "solar:chat-round-dots-bold" : "eva:external-link-fill",
                    width: 14
                  }
                ),
                sx: { cursor: "pointer" },
                children: title
              }
            )
          },
          idx
        );
      }) })
    ] })
  ] });
}

// src/integrated-viewer/emr-detail/components/renderers/clinical-impression-renderer.tsx
import Box24 from "@mui/material/Box";
import Typography20 from "@mui/material/Typography";
import { jsx as jsx32, jsxs as jsxs24 } from "react/jsx-runtime";
function ClinicalImpressionRenderer({
  resource,
  everything = []
}) {
  const t = useLabels();
  const summary = resource.summary || resource.description || "-";
  const status = resource.status;
  const date = resource.date || resource.effectiveDateTime;
  const assessor = resource.assessor;
  const assessorName = getPractitionerName(assessor, everything);
  const prognosisList = (resource.prognosisCodeableConcept || []).map((concept) => concept.coding?.[0]?.display || concept.text).filter(Boolean);
  const formatNarrative = (text) => {
    if (!text) return text;
    const parts = text.split("->");
    return parts.map((part, index) => {
      const pieces = part.split(/(\d{1,2}[/.-]\d{1,2}(?:[/.-]\d{2,4})?|\d{2}\.\d{1,2})/g);
      return /* @__PURE__ */ jsxs24("span", { children: [
        index > 0 && /* @__PURE__ */ jsx32(
          Icon,
          {
            icon: "eva:arrow-forward-fill",
            sx: {
              mx: 0.5,
              width: 14,
              height: 14,
              verticalAlign: "middle",
              color: "text.disabled"
            }
          }
        ),
        /* @__PURE__ */ jsx32("span", { children: pieces.map(
          (piece, i) => i % 2 === 1 ? /* @__PURE__ */ jsx32("strong", { style: { color: "inherit", fontWeight: 700 }, children: piece }, i) : piece
        ) })
      ] }, index);
    });
  };
  return /* @__PURE__ */ jsxs24(Box24, { sx: { p: 1, mb: 1 }, children: [
    /* @__PURE__ */ jsxs24(Box24, { sx: { py: 0.5 }, children: [
      /* @__PURE__ */ jsx32(
        Typography20,
        {
          variant: "body2",
          sx: {
            lineHeight: 1.6,
            fontSize: "0.825rem",
            color: "text.primary",
            whiteSpace: "pre-wrap"
          },
          children: formatNarrative(summary)
        }
      ),
      prognosisList.length > 0 && /* @__PURE__ */ jsxs24(Box24, { sx: { mt: 1, borderTop: "1px dashed", borderColor: "divider", pt: 1 }, children: [
        /* @__PURE__ */ jsx32(
          Typography20,
          {
            variant: "caption",
            color: "text.secondary",
            sx: { fontWeight: 600, display: "block", mb: 0.25 },
            children: t("emr.renderers.clinicalImpression.prognosis", "PROGNOSIS")
          }
        ),
        /* @__PURE__ */ jsx32(Typography20, { variant: "body2", sx: { fontSize: "0.8rem", color: "text.primary" }, children: prognosisList.join(", ") })
      ] })
    ] }),
    /* @__PURE__ */ jsxs24(
      Box24,
      {
        sx: {
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 2,
          mt: 1,
          px: 0.5
        },
        children: [
          /* @__PURE__ */ jsxs24(Box24, { sx: { display: "flex", alignItems: "center", gap: 0.5 }, children: [
            /* @__PURE__ */ jsx32(Typography20, { variant: "overline", color: "text.disabled", sx: { fontSize: "0.6rem" }, children: t("emr.renderers.clinicalImpression.by", "OLEH:") }),
            /* @__PURE__ */ jsx32(
              Typography20,
              {
                variant: "caption",
                sx: { fontWeight: 600, color: "text.secondary", fontSize: "0.7rem" },
                children: assessorName || "-"
              }
            )
          ] }),
          /* @__PURE__ */ jsxs24(Box24, { sx: { display: "flex", alignItems: "center", gap: 0.5 }, children: [
            /* @__PURE__ */ jsx32(Typography20, { variant: "overline", color: "text.disabled", sx: { fontSize: "0.6rem" }, children: t("emr.renderers.clinicalImpression.time", "WAKTU:") }),
            /* @__PURE__ */ jsx32(
              Typography20,
              {
                variant: "caption",
                sx: { fontWeight: 600, color: "text.secondary", fontSize: "0.7rem" },
                children: date ? /* @__PURE__ */ jsx32(DateTime, { date, format: "DD/MM/YY HH:mm" }) : "-"
              }
            )
          ] }),
          /* @__PURE__ */ jsx32(Box24, { sx: { flexGrow: 1 } }),
          /* @__PURE__ */ jsx32(
            Tag,
            {
              color: "default",
              variant: "soft",
              sx: { height: 16, fontSize: "0.55rem", textTransform: "uppercase" },
              children: status
            }
          )
        ]
      }
    )
  ] });
}

// src/integrated-viewer/emr-detail/components/resource-renderer.tsx
import { jsx as jsx33, jsxs as jsxs25 } from "react/jsx-runtime";
var customRenderers = /* @__PURE__ */ new Map();
function registerResourceRenderer(resourceType, component) {
  customRenderers.set(resourceType, component);
  return () => {
    if (customRenderers.get(resourceType) === component) {
      customRenderers.delete(resourceType);
    }
  };
}
function CompositionSectionRenderer({
  resource,
  everything,
  options,
  showCaptions,
  asResult,
  isOdd = false
}) {
  return /* @__PURE__ */ jsxs25(
    Box25,
    {
      sx: {
        backgroundColor: "transparent",
        position: "relative",
        mt: 1,
        pl: 1,
        pr: 5,
        borderLeft: (theme) => `solid 4px ${theme.palette.grey[500]}`
      },
      children: [
        /* @__PURE__ */ jsx33(
          Box25,
          {
            sx: {
              position: "absolute",
              top: 0,
              right: 0,
              zIndex: 1
            },
            children: /* @__PURE__ */ jsx33(ResourceActionsMenu, { payload: resource })
          }
        ),
        /* @__PURE__ */ jsx33(Typography21, { variant: "body2", children: resource.text.div })
      ]
    }
  );
}
function ResourceRenderer({
  resource,
  everything,
  options,
  showCaptions,
  asResult,
  isOdd = false
}) {
  const t = useLabels();
  if (!resource || !resource.resourceType) {
    return null;
  }
  if (isEnteredInError(resource)) {
    return null;
  }
  const resourceType = resource.resourceType;
  let content;
  const hasOwnViewJson = false;
  const Custom = customRenderers.get(resourceType);
  if (Custom) {
    content = /* @__PURE__ */ jsx33(
      Custom,
      {
        resource,
        everything,
        options,
        showCaptions,
        asResult,
        isOdd
      }
    );
  } else {
    switch (resourceType) {
      case "Condition":
        content = /* @__PURE__ */ jsx33(ConditionRenderer, { everything, resource });
        break;
      case "Observation":
        content = /* @__PURE__ */ jsx33(
          ObservationRenderer,
          {
            resource,
            asResult,
            showCaptions
          }
        );
        break;
      case "DiagnosticReport":
        content = /* @__PURE__ */ jsx33(DiagnosticReportRenderer, { resource, everything });
        break;
      case "ImagingStudy":
        content = /* @__PURE__ */ jsx33(ImagingStudyRenderer, { resource, options });
        break;
      case "ServiceRequest":
        content = /* @__PURE__ */ jsx33(ServiceRequestRenderer, { resource, everything });
        break;
      case "MedicationRequest":
      case "MedicationStatement":
      case "MedicationDispense":
      case "MedicationAdministration":
        content = /* @__PURE__ */ jsx33(MedicationRenderer, { resource, everything });
        break;
      case "ClinicalImpression":
        content = /* @__PURE__ */ jsx33(ClinicalImpressionRenderer, { resource, everything });
        break;
      case "AllergyIntolerance":
        content = /* @__PURE__ */ jsx33(AllergyRenderer, { everything, resource });
        break;
      case "FamilyMemberHistory":
        content = /* @__PURE__ */ jsx33(FamilyHistoryRenderer, { resource });
        break;
      case "Procedure":
        content = /* @__PURE__ */ jsx33(ProcedureRenderer, { resource, everything });
        break;
      case "DocumentReference":
        content = /* @__PURE__ */ jsx33(DocumentReferenceRenderer, { resource, everything });
        break;
      case "RiskAssessment":
        content = /* @__PURE__ */ jsx33(RiskAssessmentRenderer, { resource, everything });
        break;
      default:
        content = /* @__PURE__ */ jsx33(OtherResourceRenderer, { resource, everything });
        break;
    }
  }
  const isSensitive = Array.isArray(resource.identifier) && resource.identifier.some(
    (id) => id.system === "http://terminology.kemkes.go.id/CodeSystem/special-disease" && id.value === "sensitive"
  );
  const triageBorderColor = getTriageBorderColor(resource);
  return /* @__PURE__ */ jsxs25(
    Box25,
    {
      sx: {
        backgroundColor: isOdd ? "action.hover" : "transparent",
        "&:hover": {
          backgroundColor: "action.selected"
        },
        position: "relative",
        mt: 1,
        pl: 1,
        borderLeft: (theme) => {
          if (asResult) return "";
          if (triageBorderColor) return `solid 4px ${triageBorderColor}`;
          return `solid 4px ${theme.palette.grey[500]}`;
        }
      },
      children: [
        !hasOwnViewJson && /* @__PURE__ */ jsx33(
          Box25,
          {
            sx: {
              position: "absolute",
              top: 0,
              right: 0,
              zIndex: 1
            },
            children: /* @__PURE__ */ jsx33(ResourceActionsMenu, { payload: resource })
          }
        ),
        isSensitive && /* @__PURE__ */ jsx33(Box25, { sx: { pt: 0.5, pb: 0.5, pr: 6, display: "inline-flex" }, children: /* @__PURE__ */ jsx33(
          Tag,
          {
            variant: "soft",
            color: "error",
            sx: { height: 16, fontSize: "0.55rem", textTransform: "uppercase", fontWeight: "bold" },
            children: t("emr.renderers.sensitive", "Sensitif")
          }
        ) }),
        content
      ]
    }
  );
}

// src/integrated-viewer/emr-detail/components/soap-section.tsx
import { jsx as jsx34, jsxs as jsxs26 } from "react/jsx-runtime";
function SoapSection({ title, subsections, everything = [], options }) {
  const t = useLabels();
  const hasData = Object.keys(subsections).length > 0;
  if (!hasData) {
    return /* @__PURE__ */ jsxs26(Box26, { sx: { mb: 3 }, children: [
      /* @__PURE__ */ jsx34(Typography22, { variant: "h6", sx: { mb: 2, color: "primary.main" }, children: title }),
      /* @__PURE__ */ jsx34(Typography22, { variant: "body2", color: "text.secondary", sx: { fontStyle: "italic" }, children: t("emr.docs.noDataAvailable", "No data available") })
    ] });
  }
  return /* @__PURE__ */ jsxs26(Box26, { sx: { mb: 3 }, children: [
    /* @__PURE__ */ jsx34(Typography22, { variant: "h6", sx: { mb: 2, color: "primary.main" }, children: title }),
    Object.entries(subsections).map(([subsection, resources]) => {
      const isVitalSigns = subsection.toLowerCase().includes("vital sign");
      const isMedication = subsection.toLowerCase().includes("medication") || resources.some(
        (r) => r.resourceType === "MedicationRequest" || r.resourceType === "MedicationStatement"
      );
      const getResourceDate = (r) => r.authoredOn || r.effectiveDateTime || r.effectivePeriod?.start || r.dateAsserted || null;
      const shouldGroupByDate = isVitalSigns || isMedication;
      const displayResources = [...resources];
      if (shouldGroupByDate) {
        displayResources.sort((a, b) => {
          const rawDateA = getResourceDate(a);
          const rawDateB = getResourceDate(b);
          const dateA = rawDateA ? new Date(rawDateA).getTime() : 0;
          const dateB = rawDateB ? new Date(rawDateB).getTime() : 0;
          return dateB - dateA;
        });
      }
      const dates = shouldGroupByDate ? displayResources.map((r) => {
        const d = getResourceDate(r);
        return d ? fDate(d) : null;
      }).filter(Boolean) : [];
      const uniqueDates = Array.from(new Set(dates));
      const spansMoreThanOneDay = shouldGroupByDate && uniqueDates.length > 1;
      const groupedByDate = {};
      if (spansMoreThanOneDay) {
        displayResources.forEach((r) => {
          const d = getResourceDate(r);
          const dateKey = d ? fDate(d) : "Unknown Date";
          if (!groupedByDate[dateKey]) {
            groupedByDate[dateKey] = [];
          }
          groupedByDate[dateKey].push(r);
        });
      }
      return /* @__PURE__ */ jsxs26(Box26, { sx: { mb: 2 }, children: [
        /* @__PURE__ */ jsxs26(Typography22, { variant: "subtitle1", sx: { mb: 1, fontWeight: 600 }, children: [
          subsection,
          " (",
          resources.length,
          ")"
        ] }),
        spansMoreThanOneDay ? Object.entries(groupedByDate).map(([dateKey, groupResources]) => /* @__PURE__ */ jsxs26(Box26, { sx: { mb: 1.5, pl: 1 }, children: [
          /* @__PURE__ */ jsx34(
            Typography22,
            {
              variant: "subtitle2",
              sx: { mt: 1.5, mb: 0.5, fontWeight: 600, color: "text.secondary" },
              children: dateKey
            }
          ),
          groupResources.map((resource, idx) => /* @__PURE__ */ jsx34(
            ResourceRenderer,
            {
              resource,
              options,
              everything,
              showCaptions: idx <= 0
            },
            resource.id || Math.random()
          ))
        ] }, dateKey)) : displayResources.map((resource, idx) => /* @__PURE__ */ jsx34(
          ResourceRenderer,
          {
            resource,
            options,
            everything,
            showCaptions: idx <= 0
          },
          resource.id || Math.random()
        ))
      ] }, subsection);
    })
  ] });
}

// src/integrated-viewer/emr-detail/components/soap-card.tsx
import { Fragment as Fragment5, jsx as jsx35, jsxs as jsxs27 } from "react/jsx-runtime";
function SoapCard({
  soapGrouped,
  otherResources = [],
  everything = [],
  options
}) {
  const t = useLabels();
  const filteredO = { ...soapGrouped.O };
  if (filteredO["Other Resource(s)"]) {
    delete filteredO["Other Resource(s)"];
  }
  const isMedicationReviewQuestionnaire2 = (resource) => {
    if (!resource || resource.resourceType !== "QuestionnaireResponse") return false;
    const qUrl = (resource.questionnaire || "").toString().toLowerCase();
    return qUrl.includes("/questionnaire/q0007") || qUrl.includes("q0007");
  };
  const screeningResources = otherResources.filter(
    (r) => r?.resourceType === "QuestionnaireResponse" && !isMedicationReviewQuestionnaire2(r)
  );
  const remainingOtherResources = otherResources.filter(
    (r) => !(r?.resourceType === "QuestionnaireResponse" && !isMedicationReviewQuestionnaire2(r))
  );
  return /* @__PURE__ */ jsxs27(Fragment5, { children: [
    /* @__PURE__ */ jsx35(
      SoapSection,
      {
        title: t("emr.docs.soapSubjective", "S - Subjective"),
        subsections: soapGrouped.S || {},
        everything,
        options
      }
    ),
    /* @__PURE__ */ jsx35(Divider5, { sx: { my: 2 } }),
    /* @__PURE__ */ jsx35(
      SoapSection,
      {
        title: t("emr.docs.soapObjective", "O - Objective"),
        subsections: filteredO,
        everything,
        options
      }
    ),
    /* @__PURE__ */ jsx35(Divider5, { sx: { my: 2 } }),
    /* @__PURE__ */ jsx35(
      SoapSection,
      {
        title: t("emr.docs.soapAssessment", "A - Assessment"),
        subsections: soapGrouped.A || {},
        everything,
        options
      }
    ),
    /* @__PURE__ */ jsx35(Divider5, { sx: { my: 2 } }),
    /* @__PURE__ */ jsx35(
      SoapSection,
      {
        title: t("emr.docs.soapPlan", "P - Plan"),
        subsections: soapGrouped.P || {},
        everything,
        options
      }
    ),
    screeningResources.length > 0 && /* @__PURE__ */ jsxs27(Fragment5, { children: [
      /* @__PURE__ */ jsx35(Divider5, { sx: { my: 2 } }),
      /* @__PURE__ */ jsxs27(
        Accordion2,
        {
          elevation: 0,
          defaultExpanded: true,
          sx: {
            "&::before": { display: "none" },
            boxShadow: "none",
            [`&.${accordionClasses2.expanded}`]: {
              boxShadow: "none",
              backgroundColor: "transparent"
            }
          },
          children: [
            /* @__PURE__ */ jsx35(AccordionSummary2, { expandIcon: /* @__PURE__ */ jsx35(Icon, { icon: "eva:arrow-ios-downward-fill" }), children: /* @__PURE__ */ jsxs27(Typography23, { variant: "h6", sx: { color: "primary.main" }, children: [
              t("emr.docs.screeningQuestionnaires", "Skrining / Kuesioner Lainnya"),
              " (",
              screeningResources.length,
              ")"
            ] }) }),
            /* @__PURE__ */ jsx35(AccordionDetails2, { children: /* @__PURE__ */ jsx35(Stack6, { spacing: 1, children: screeningResources.map((resource) => /* @__PURE__ */ jsx35(
              ResourceRenderer,
              {
                resource,
                options,
                everything
              },
              resource.id || Math.random()
            )) }) })
          ]
        }
      )
    ] }),
    remainingOtherResources.length > 0 && /* @__PURE__ */ jsxs27(Fragment5, { children: [
      /* @__PURE__ */ jsx35(Divider5, { sx: { my: 2 } }),
      /* @__PURE__ */ jsxs27(
        Accordion2,
        {
          elevation: 0,
          sx: {
            "&::before": { display: "none" },
            boxShadow: "none",
            // Theme default adds z8 shadow + paper bg when expanded
            [`&.${accordionClasses2.expanded}`]: {
              boxShadow: "none",
              backgroundColor: "transparent"
            }
          },
          children: [
            /* @__PURE__ */ jsx35(AccordionSummary2, { expandIcon: /* @__PURE__ */ jsx35(Icon, { icon: "eva:arrow-ios-downward-fill" }), children: /* @__PURE__ */ jsxs27(Typography23, { variant: "h6", sx: { color: "primary.main" }, children: [
              t("emr.docs.otherResources", "Other Resource(s)"),
              " (",
              remainingOtherResources.length,
              ")"
            ] }) }),
            /* @__PURE__ */ jsx35(AccordionDetails2, { children: /* @__PURE__ */ jsx35(Stack6, { spacing: 1, children: remainingOtherResources.map((resource) => /* @__PURE__ */ jsx35(
              ResourceRenderer,
              {
                resource,
                options,
                everything
              },
              resource.id || Math.random()
            )) }) })
          ]
        }
      )
    ] })
  ] });
}

// src/integrated-viewer/emr-detail/components/spri-card.tsx
import Box27 from "@mui/material/Box";
import { Card as Card2, CardContent as CardContent2 } from "@mui/material";
import { jsx as jsx36 } from "react/jsx-runtime";
function SPRICards({ resources, onOpenRaw }) {
  const t = useLabels();
  const spriList = getResourcesByTypeAndCode(
    resources,
    "ServiceRequest",
    KEMKES_SPRI_REQUEST_CODE,
    KEMKES_TERMINOLOGY_SYSTEM
  );
  if (!spriList || spriList.length === 0) {
    return /* @__PURE__ */ jsx36(Card2, { sx: { mb: 2 }, children: /* @__PURE__ */ jsx36(CardContent2, { sx: { display: "flex", justifyContent: "center", alignItems: "center" }, children: /* @__PURE__ */ jsx36(Tag, { color: "error", children: t("emr.docs.spriNotFound", "SPRI tidak ditemukan") }) }) });
  }
  return /* @__PURE__ */ jsx36(Box27, { children: spriList.map((spri, index) => /* @__PURE__ */ jsx36(Card2, { sx: { mb: 2 }, children: /* @__PURE__ */ jsx36(CardContent2, { children: /* @__PURE__ */ jsx36(SPRIRenderer, { resource: spri, everything: resources }) }) }, `encounter-card-${index}`)) });
}

// src/integrated-viewer/emr-detail/components/resume-card.tsx
import { useState as useState19 } from "react";
import Box34 from "@mui/material/Box";
import Typography30 from "@mui/material/Typography";
import { Card as Card8, Divider as Divider11, Collapse as Collapse6, IconButton as IconButton8, CardContent as CardContent8 } from "@mui/material";

// src/integrated-viewer/emr-detail/components/anesthesia-card.tsx
import { useState as useState14 } from "react";
import Box29 from "@mui/material/Box";
import Typography25 from "@mui/material/Typography";
import { Card as Card3, Divider as Divider6, Collapse, IconButton as IconButton3, CardContent as CardContent3 } from "@mui/material";

// src/shared/sanitize-html.ts
import DOMPurify from "dompurify";
var escapeHtml = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function sanitizeHtml(html) {
  if (!html) return "";
  if (!DOMPurify.isSupported) return escapeHtml(html);
  return DOMPurify.sanitize(html, { USE_PROFILES: { html: true } });
}

// src/integrated-viewer/emr-detail/components/composition-doc-type-row.tsx
import Box28 from "@mui/material/Box";
import Typography24 from "@mui/material/Typography";
import { jsx as jsx37, jsxs as jsxs28 } from "react/jsx-runtime";
var rootSx = {
  mb: 1,
  mt: 1,
  px: 0,
  display: "flex",
  flexDirection: { xs: "column", sm: "column", md: "column", lg: "row" },
  alignItems: {
    xs: "flex-start",
    sm: "flex-start",
    md: "flex-start",
    lg: "center"
  },
  gap: 0.5
};
function CompositionDocTypeRow({ display, code, system, sx }) {
  const t = useLabels();
  if (!display && !code) {
    return null;
  }
  return /* @__PURE__ */ jsxs28(Box28, { sx: [rootSx, ...sx ? Array.isArray(sx) ? sx : [sx] : []], children: [
    /* @__PURE__ */ jsx37(Typography24, { variant: "caption", color: "text.secondary", children: t("emr.docs.docTypePrefix", "DOC TYPE:") }),
    /* @__PURE__ */ jsxs28(Typography24, { component: "div", children: [
      display,
      code && /* @__PURE__ */ jsx37(CopyableChip, { value: code, system })
    ] })
  ] });
}

// src/integrated-viewer/emr-detail/components/anesthesia-card.tsx
import { jsx as jsx38, jsxs as jsxs29 } from "react/jsx-runtime";
function AnesthesiaCard({
  composition,
  resources,
  encounterId,
  showActions = true
}) {
  const t = useLabels();
  const [expanded, setExpanded] = useState14(true);
  const toggleExpanded = () => setExpanded((v) => !v);
  const author = composition.author?.[0];
  const {
    code: compositionTypeCode,
    display: compositionTypeDisplay,
    system: compositionTypeSystem
  } = getCompositionTypeCoding(composition);
  const getSection = (titlePattern) => composition.section?.find(
    (s) => s.title?.toLowerCase().includes(titlePattern.toLowerCase())
  );
  const getSectionResources = (section) => {
    if (!section || !Array.isArray(section.entry)) return [];
    return section.entry.map((entry) => lookupRefResource(entry.reference || entry, resources)).filter(Boolean);
  };
  const preAnesthesiaSec = getSection("Pre-Anesthesia");
  const anesthesiaProcSec = getSection("Anesthesia Procedure");
  const medicationsSec = getSection("Medications") || getSection("Obat");
  const postAnesthesiaSec = getSection("Post-Anesthesia") || getSection("Pasca-Anestesi");
  const monitoringSections = composition.section?.filter(
    (s) => s.title?.toLowerCase().includes("monitoring ttv") || s.title?.toLowerCase().includes("pemantauan ttv")
  ) || [];
  const preAnesthesiaResources = getSectionResources(preAnesthesiaSec);
  const anesthesiaProcResources = getSectionResources(anesthesiaProcSec);
  const medicationsResources = getSectionResources(medicationsSec);
  const postAnesthesiaResources = getSectionResources(postAnesthesiaSec);
  return /* @__PURE__ */ jsx38(Card3, { sx: { mb: 2 }, children: /* @__PURE__ */ jsxs29(CardContent3, { sx: { position: "relative" }, children: [
    showActions && /* @__PURE__ */ jsx38(
      Box29,
      {
        sx: {
          position: "absolute",
          top: 0,
          right: 0,
          zIndex: 1,
          pr: 3,
          pt: 2
        },
        children: /* @__PURE__ */ jsx38(
          ResourceActionsMenu,
          {
            payload: composition,
            historyContext: {
              encounterId,
              encounterResources: entriesFrom(resources)
            }
          }
        )
      }
    ),
    /* @__PURE__ */ jsxs29(
      Box29,
      {
        sx: {
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "2fr 2fr" }
        },
        children: [
          /* @__PURE__ */ jsxs29(Box29, { children: [
            /* @__PURE__ */ jsxs29(Box29, { sx: { display: "flex", alignItems: "center", gap: 1, mb: 1 }, children: [
              /* @__PURE__ */ jsx38(Typography25, { variant: "h4", color: "primary", children: t("emr.notes.anesthesiaReportTitle", "Laporan Anestesi") }),
              /* @__PURE__ */ jsx38(IconButton3, { size: "small", onClick: toggleExpanded, children: /* @__PURE__ */ jsx38(
                Icon,
                {
                  icon: expanded ? "eva:arrow-down-fill" : "eva:arrow-right-fill",
                  sx: { color: "primary.main" }
                }
              ) })
            ] }),
            /* @__PURE__ */ jsx38(
              CompositionDocTypeRow,
              {
                display: compositionTypeDisplay ?? "Anesthesiology procedure note",
                code: compositionTypeCode ?? "84062-9",
                system: compositionTypeSystem
              }
            ),
            composition.title && composition.title.toLowerCase() !== "laporan anestesi" && /* @__PURE__ */ jsx38(
              Typography25,
              {
                variant: "caption",
                color: "text.secondary",
                sx: { display: "block", mb: 1, fontWeight: 500 },
                children: composition.title
              }
            )
          ] }),
          /* @__PURE__ */ jsxs29(
            Box29,
            {
              sx: {
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "3fr 2fr 1fr 2fr" },
                gap: 0
              },
              children: [
                /* @__PURE__ */ jsxs29(Box29, { sx: { mt: 1 }, children: [
                  /* @__PURE__ */ jsx38(Typography25, { variant: "caption", color: "text.secondary", children: t("emr.notes.createdBy", "DIBUAT OLEH") }),
                  /* @__PURE__ */ jsx38(Typography25, { variant: "body2", children: getPractitionerName(author, resources) || "-" })
                ] }),
                /* @__PURE__ */ jsxs29(Box29, { sx: { mt: 1 }, children: [
                  /* @__PURE__ */ jsx38(Typography25, { variant: "caption", color: "text.secondary", children: t("emr.notes.docDate", "TANGGAL DOKUMEN") }),
                  /* @__PURE__ */ jsx38(Typography25, { variant: "body2", children: composition.date ? /* @__PURE__ */ jsx38(DateTime, { date: composition.date, format: "DD MMM YYYY HH:mm" }) : "-" })
                ] }),
                /* @__PURE__ */ jsxs29(Box29, { sx: { mt: 1 }, children: [
                  /* @__PURE__ */ jsx38(Typography25, { variant: "caption", color: "text.secondary", children: t("emr.notes.status", "STATUS") }),
                  /* @__PURE__ */ jsx38(Typography25, { variant: "body2", children: /* @__PURE__ */ jsx38(Tag, { children: composition.status }) })
                ] }),
                /* @__PURE__ */ jsx38(
                  DocumentTteSection,
                  {
                    targetResource: composition,
                    entriesOrEnc: resources,
                    encounterId,
                    reviewMode: showActions ? "live" : "version"
                  }
                )
              ]
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsxs29(Collapse, { in: expanded, children: [
      /* @__PURE__ */ jsx38(Divider6, { sx: { my: 1.5, borderStyle: "dashed" } }),
      (preAnesthesiaResources.length > 0 || preAnesthesiaSec) && /* @__PURE__ */ jsxs29(Box29, { sx: { mb: 2 }, children: [
        /* @__PURE__ */ jsx38(
          Typography25,
          {
            variant: "caption",
            color: "primary",
            sx: {
              fontWeight: 700,
              textTransform: "uppercase",
              fontSize: "0.65rem",
              mb: 0.5,
              display: "block"
            },
            children: t(
              "emr.notes.preAnesthesiaEvaluation",
              "Evaluasi Pra-Anestesi (Pre-Anesthesia Evaluation)"
            )
          }
        ),
        preAnesthesiaResources.length > 0 ? /* @__PURE__ */ jsx38(Box29, { sx: { display: "flex", flexDirection: "column", gap: 0.5 }, children: preAnesthesiaResources.map((res, idx) => /* @__PURE__ */ jsx38(ResourceRenderer, { resource: res, everything: resources, asResult: true }, idx)) }) : /* @__PURE__ */ jsx38(Box29, { sx: { p: 1, bgcolor: "action.hover", borderRadius: 0.5 }, children: /* @__PURE__ */ jsx38(Typography25, { variant: "body2", sx: { fontSize: "0.8rem" }, children: preAnesthesiaSec?.text?.div ? /* @__PURE__ */ jsx38(
          "div",
          {
            dangerouslySetInnerHTML: {
              __html: sanitizeHtml(preAnesthesiaSec.text.div)
            }
          }
        ) : "-" }) })
      ] }),
      (anesthesiaProcResources.length > 0 || anesthesiaProcSec) && /* @__PURE__ */ jsxs29(Box29, { sx: { mb: 2 }, children: [
        /* @__PURE__ */ jsx38(
          Typography25,
          {
            variant: "caption",
            color: "primary",
            sx: {
              fontWeight: 700,
              textTransform: "uppercase",
              fontSize: "0.65rem",
              mb: 0.5,
              display: "block"
            },
            children: t("emr.notes.anesthesiaProcedure", "Prosedur Anestesi (Anesthesia Procedure)")
          }
        ),
        anesthesiaProcResources.length > 0 ? /* @__PURE__ */ jsx38(Box29, { sx: { display: "flex", flexDirection: "column", gap: 0.5 }, children: anesthesiaProcResources.map((res, idx) => /* @__PURE__ */ jsx38(ResourceRenderer, { resource: res, everything: resources, asResult: true }, idx)) }) : /* @__PURE__ */ jsx38(Box29, { sx: { p: 1, bgcolor: "action.hover", borderRadius: 0.5 }, children: /* @__PURE__ */ jsx38(Typography25, { variant: "body2", sx: { fontSize: "0.8rem" }, children: anesthesiaProcSec?.text?.div ? /* @__PURE__ */ jsx38(
          "div",
          {
            dangerouslySetInnerHTML: {
              __html: sanitizeHtml(anesthesiaProcSec.text.div)
            }
          }
        ) : "-" }) })
      ] }),
      (medicationsResources.length > 0 || medicationsSec) && /* @__PURE__ */ jsxs29(Box29, { sx: { mb: 2 }, children: [
        /* @__PURE__ */ jsx38(
          Typography25,
          {
            variant: "caption",
            color: "primary",
            sx: {
              fontWeight: 700,
              textTransform: "uppercase",
              fontSize: "0.65rem",
              mb: 0.5,
              display: "block"
            },
            children: t("emr.notes.medications", "Pemberian Obat (Medications)")
          }
        ),
        medicationsResources.length > 0 ? /* @__PURE__ */ jsx38(Box29, { sx: { display: "flex", flexDirection: "column", gap: 0.5 }, children: medicationsResources.map((res, idx) => /* @__PURE__ */ jsx38(ResourceRenderer, { resource: res, everything: resources, asResult: true }, idx)) }) : /* @__PURE__ */ jsx38(Box29, { sx: { p: 1, bgcolor: "action.hover", borderRadius: 0.5 }, children: /* @__PURE__ */ jsx38(Typography25, { variant: "body2", sx: { fontSize: "0.8rem" }, children: medicationsSec?.text?.div ? /* @__PURE__ */ jsx38(
          "div",
          {
            dangerouslySetInnerHTML: { __html: sanitizeHtml(medicationsSec.text.div) }
          }
        ) : "-" }) })
      ] }),
      monitoringSections.length > 0 && /* @__PURE__ */ jsxs29(Box29, { sx: { mb: 2 }, children: [
        /* @__PURE__ */ jsx38(
          Typography25,
          {
            variant: "caption",
            color: "primary",
            sx: {
              fontWeight: 700,
              textTransform: "uppercase",
              fontSize: "0.65rem",
              mb: 0.5,
              display: "block"
            },
            children: t("emr.notes.monitoringVitals", "Pemantauan Selama Anestesi (Monitoring TTV)")
          }
        ),
        /* @__PURE__ */ jsx38(Box29, { sx: { display: "flex", flexDirection: "column", gap: 1 }, children: monitoringSections.map((sec, idx) => {
          const entries = getSectionResources(sec);
          return /* @__PURE__ */ jsxs29(
            Box29,
            {
              sx: {
                p: 1.25,
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 0.5,
                bgcolor: "action.hover"
              },
              children: [
                /* @__PURE__ */ jsx38(
                  Typography25,
                  {
                    variant: "subtitle2",
                    sx: { fontWeight: 600, fontSize: "0.8rem", mb: 1, color: "text.primary" },
                    children: sec.title
                  }
                ),
                entries.length > 0 ? /* @__PURE__ */ jsx38(Box29, { sx: { display: "flex", flexDirection: "column", gap: 0.5 }, children: entries.map((res, entryIdx) => /* @__PURE__ */ jsx38(
                  ResourceRenderer,
                  {
                    resource: res,
                    everything: resources,
                    asResult: true
                  },
                  entryIdx
                )) }) : /* @__PURE__ */ jsx38(
                  Typography25,
                  {
                    variant: "body2",
                    sx: { fontSize: "0.8rem", fontStyle: "italic" },
                    children: t("emr.notes.noMonitoringData", "Tidak ada data pemantauan")
                  }
                )
              ]
            },
            idx
          );
        }) })
      ] }),
      (postAnesthesiaResources.length > 0 || postAnesthesiaSec) && /* @__PURE__ */ jsxs29(Box29, { sx: { mb: 0.5 }, children: [
        /* @__PURE__ */ jsx38(
          Typography25,
          {
            variant: "caption",
            color: "primary",
            sx: {
              fontWeight: 700,
              textTransform: "uppercase",
              fontSize: "0.65rem",
              mb: 0.5,
              display: "block"
            },
            children: t("emr.notes.postAnesthesia", "Pasca-Anestesi (Post-Anesthesia)")
          }
        ),
        postAnesthesiaResources.length > 0 ? /* @__PURE__ */ jsx38(Box29, { sx: { display: "flex", flexDirection: "column", gap: 0.5 }, children: postAnesthesiaResources.map((res, idx) => /* @__PURE__ */ jsx38(ResourceRenderer, { resource: res, everything: resources, asResult: true }, idx)) }) : /* @__PURE__ */ jsx38(Box29, { sx: { p: 1, bgcolor: "action.hover", borderRadius: 0.5 }, children: /* @__PURE__ */ jsx38(Typography25, { variant: "body2", sx: { fontSize: "0.8rem" }, children: postAnesthesiaSec?.text?.div ? /* @__PURE__ */ jsx38(
          "div",
          {
            dangerouslySetInnerHTML: {
              __html: sanitizeHtml(postAnesthesiaSec.text.div)
            }
          }
        ) : "-" }) })
      ] })
    ] })
  ] }) });
}

// src/integrated-viewer/emr-detail/components/surgical-note-card.tsx
import { useState as useState15 } from "react";
import Box30 from "@mui/material/Box";
import Typography26 from "@mui/material/Typography";
import { Card as Card4, Divider as Divider7, Collapse as Collapse2, IconButton as IconButton4, CardContent as CardContent4 } from "@mui/material";
import { Fragment as Fragment6, jsx as jsx39, jsxs as jsxs30 } from "react/jsx-runtime";
var LOINC = {
  ALLERGIES: "48765-2",
  ANESTHESIA: "59774-0",
  COMPLICATIONS: "55109-3",
  PREOP_DIAGNOSIS: "10219-4",
  SURGICAL_PROCEDURE: "10223-6",
  PROCEDURE_DESCRIPTION: "29554-3",
  ESTIMATED_BLOOD_LOSS: "59770-8",
  IMPLANTS: "59771-6",
  POSTOP_DIAGNOSIS: "10218-6",
  PLAN_OF_TREATMENT: "18776-5",
  HISTORY: "312850006",
  SURGERY_CHECKLIST: "78503-0",
  PLANNED_PROCEDURE: "59772-4",
  PROCEDURE_INDICATIONS: "59768-2",
  PROCEDURE_FINDINGS: "59776-5",
  SPECIMENS: "59773-2",
  FLUIDS: "10216-0",
  DRAINS: "11537-8",
  DISPOSITION: "59775-7"
};
var SURGICAL_SAFETY_CHECKLIST_PHASES = [
  {
    key: "signIn",
    label: "Sign In",
    code: "surgical-sign-in",
    system: "http://terminology.kemkes.go.id"
  },
  {
    key: "timeOut",
    label: "Time Out",
    code: "415682000",
    system: "http://snomed.info/sct"
  },
  {
    key: "signOut",
    label: "Sign Out",
    code: "surgical-sign-out",
    system: "http://terminology.kemkes.go.id"
  }
];
var ADDITIONAL_OPERATIVE_SECTIONS = [
  { key: "plannedProcedure", label: "Rencana Prosedur", code: LOINC.PLANNED_PROCEDURE },
  { key: "indications", label: "Indikasi Prosedur", code: LOINC.PROCEDURE_INDICATIONS },
  { key: "findings", label: "Temuan Prosedur", code: LOINC.PROCEDURE_FINDINGS },
  { key: "specimens", label: "Spesimen", code: LOINC.SPECIMENS },
  { key: "fluids", label: "Cairan", code: LOINC.FLUIDS },
  { key: "drains", label: "Drain", code: LOINC.DRAINS },
  { key: "disposition", label: "Disposisi", code: LOINC.DISPOSITION }
];
function SurgicalNoteCard({
  composition,
  resources,
  encounterId,
  showActions = true
}) {
  const t = useLabels();
  const [expanded, setExpanded] = useState15(true);
  const toggleExpanded = () => setExpanded((v) => !v);
  const author = composition.author?.[0];
  const {
    code: compositionTypeCode,
    display: compositionTypeDisplay,
    system: compositionTypeSystem
  } = getCompositionTypeCoding(composition);
  const getSection = (code) => findSectionObject(composition, code, "http://loinc.org");
  const getRefs = (code) => findSectionReferences(composition, code, "http://loinc.org");
  const getResources = (code) => getRefs(code).map((ref) => lookupRefResource(ref, resources)).filter(Boolean);
  const sections = {
    allergies: getSection(LOINC.ALLERGIES),
    anesthesia: getSection(LOINC.ANESTHESIA),
    complications: getSection(LOINC.COMPLICATIONS),
    preopDiag: getSection(LOINC.PREOP_DIAGNOSIS),
    surgicalProcedure: getSection(LOINC.SURGICAL_PROCEDURE) || getSection("47519-4"),
    procedureDesc: getSection(LOINC.PROCEDURE_DESCRIPTION),
    bloodLoss: getSection(LOINC.ESTIMATED_BLOOD_LOSS),
    implants: getSection(LOINC.IMPLANTS),
    postopDiag: getSection(LOINC.POSTOP_DIAGNOSIS) || getSection("59769-0"),
    plan: getSection(LOINC.PLAN_OF_TREATMENT),
    history: getSection(LOINC.HISTORY) || getSection("10164-2") || findSectionObject(composition, LOINC.HISTORY, "http://snomed.info/sct"),
    chiefComplaint: getSection("10154-3"),
    assessment: getSection("51848-0") || getSection("51847-2")
  };
  const resourceMaps = {
    allergies: getResources(LOINC.ALLERGIES),
    preopDiag: getResources(LOINC.PREOP_DIAGNOSIS),
    postopDiag: [...getResources(LOINC.POSTOP_DIAGNOSIS), ...getResources("59769-0")],
    complications: getResources(LOINC.COMPLICATIONS),
    history: [...getResources(LOINC.HISTORY), ...getResources("10164-2")],
    chiefComplaint: getResources("10154-3"),
    assessment: [...getResources("51848-0"), ...getResources("51847-2")]
  };
  const surgeryChecklistSection = getSection(LOINC.SURGERY_CHECKLIST);
  const surgicalSafetyPhases = SURGICAL_SAFETY_CHECKLIST_PHASES.map((phase) => {
    const section = findSectionObject(composition, phase.code, phase.system);
    const observations = findSectionReferences(composition, phase.code, phase.system).map((ref) => lookupRefResource(ref, resources)).filter(Boolean);
    return { ...phase, section, observations };
  });
  const showSurgicalSafetyChecklist = Boolean(surgeryChecklistSection) || surgicalSafetyPhases.some((phase) => phase.section || phase.observations.length > 0);
  const additionalSections = ADDITIONAL_OPERATIVE_SECTIONS.map(({ key, label, code }) => ({
    label: t(`emr.surgical.${key}`, label),
    section: getSection(code),
    entries: getResources(code)
  })).filter((item) => item.section?.text?.div || item.entries.length > 0);
  const operationEvents = Array.isArray(composition.event) ? composition.event : [];
  const visibleEvents = operationEvents.filter(
    (event) => event.code?.[0]?.coding?.[0]?.display || event.period?.start
  );
  return /* @__PURE__ */ jsx39(Card4, { sx: { mb: 2 }, children: /* @__PURE__ */ jsxs30(CardContent4, { sx: { position: "relative" }, children: [
    showActions && /* @__PURE__ */ jsx39(
      Box30,
      {
        sx: {
          position: "absolute",
          top: 0,
          right: 0,
          zIndex: 1,
          pr: 3,
          pt: 2
        },
        children: /* @__PURE__ */ jsx39(
          ResourceActionsMenu,
          {
            payload: composition,
            historyContext: {
              encounterId,
              encounterResources: entriesFrom(resources)
            }
          }
        )
      }
    ),
    /* @__PURE__ */ jsxs30(
      Box30,
      {
        sx: {
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "2fr 2fr" }
        },
        children: [
          /* @__PURE__ */ jsxs30(Box30, { children: [
            /* @__PURE__ */ jsxs30(Box30, { sx: { display: "flex", alignItems: "center", gap: 1, mb: 1 }, children: [
              /* @__PURE__ */ jsx39(Typography26, { variant: "h4", color: "primary", children: t("emr.notes.surgicalNoteTitle", "Laporan Operasi") }),
              /* @__PURE__ */ jsx39(IconButton4, { size: "small", onClick: toggleExpanded, children: /* @__PURE__ */ jsx39(
                Icon,
                {
                  icon: expanded ? "eva:arrow-down-fill" : "eva:arrow-right-fill",
                  sx: { color: "primary.main" }
                }
              ) })
            ] }),
            /* @__PURE__ */ jsx39(
              CompositionDocTypeRow,
              {
                display: compositionTypeDisplay ?? "Surgical note",
                code: compositionTypeCode ?? "11504-8",
                system: compositionTypeSystem
              }
            ),
            composition.title && composition.title.toLowerCase() !== "laporan operasi" && composition.title.toLowerCase() !== "laporan tindakan" && /* @__PURE__ */ jsx39(
              Typography26,
              {
                variant: "caption",
                color: "text.secondary",
                sx: { display: "block", mb: 1, fontWeight: 500 },
                children: composition.title
              }
            )
          ] }),
          /* @__PURE__ */ jsxs30(
            Box30,
            {
              sx: {
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "3fr 2fr 1fr 2fr" },
                gap: 0
              },
              children: [
                /* @__PURE__ */ jsxs30(Box30, { sx: { mt: 1 }, children: [
                  /* @__PURE__ */ jsx39(Typography26, { variant: "caption", color: "text.secondary", children: t("emr.notes.createdBy", "DIBUAT OLEH") }),
                  /* @__PURE__ */ jsx39(Typography26, { variant: "body2", children: getPractitionerName(author, resources) || "-" })
                ] }),
                /* @__PURE__ */ jsxs30(Box30, { sx: { mt: 1 }, children: [
                  /* @__PURE__ */ jsx39(Typography26, { variant: "caption", color: "text.secondary", children: t("emr.notes.operationDate", "TANGGAL OPERASI") }),
                  /* @__PURE__ */ jsx39(Typography26, { variant: "body2", children: composition.date ? /* @__PURE__ */ jsx39(DateTime, { date: composition.date, format: "DD MMM YYYY HH:mm" }) : "-" })
                ] }),
                /* @__PURE__ */ jsxs30(Box30, { sx: { mt: 1 }, children: [
                  /* @__PURE__ */ jsx39(Typography26, { variant: "caption", color: "text.secondary", children: t("emr.notes.status", "STATUS") }),
                  /* @__PURE__ */ jsx39(Typography26, { variant: "body2", children: /* @__PURE__ */ jsx39(Tag, { children: composition.status }) })
                ] }),
                /* @__PURE__ */ jsx39(
                  DocumentTteSection,
                  {
                    targetResource: composition,
                    entriesOrEnc: resources,
                    encounterId,
                    reviewMode: showActions ? "live" : "version"
                  }
                )
              ]
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsxs30(Collapse2, { in: expanded, children: [
      /* @__PURE__ */ jsx39(Divider7, { sx: { my: 1, borderStyle: "dashed" } }),
      visibleEvents.length > 0 && /* @__PURE__ */ jsxs30(Box30, { sx: { mb: 1.5 }, children: [
        /* @__PURE__ */ jsx39(
          Typography26,
          {
            variant: "caption",
            color: "primary",
            sx: {
              fontWeight: 700,
              textTransform: "uppercase",
              fontSize: "0.65rem",
              mb: 0.5,
              display: "block"
            },
            children: t("emr.surgical.operation", "Tindakan Operasi")
          }
        ),
        visibleEvents.map((event, index) => {
          const coding = event.code?.[0]?.coding?.[0];
          return /* @__PURE__ */ jsxs30(
            Typography26,
            {
              variant: "body2",
              sx: { fontSize: "0.8rem", fontWeight: 500 },
              children: [
                coding?.display ?? coding?.code,
                coding?.display && coding?.code ? ` (${coding.code})` : null,
                event.period?.start && /* @__PURE__ */ jsxs30(Fragment6, { children: [
                  " \xB7 ",
                  /* @__PURE__ */ jsx39(DateTime, { date: event.period.start, format: "DD MMM YYYY HH:mm" })
                ] }),
                event.period?.end && /* @__PURE__ */ jsxs30(Fragment6, { children: [
                  " \u2013 ",
                  /* @__PURE__ */ jsx39(DateTime, { date: event.period.end, format: "DD MMM YYYY HH:mm" })
                ] })
              ]
            },
            index
          );
        })
      ] }),
      showSurgicalSafetyChecklist && /* @__PURE__ */ jsxs30(Box30, { sx: { mb: 2 }, children: [
        /* @__PURE__ */ jsx39(
          Typography26,
          {
            variant: "caption",
            color: "primary",
            sx: {
              fontWeight: 700,
              textTransform: "uppercase",
              fontSize: "0.65rem",
              mb: 1,
              display: "block"
            },
            children: surgeryChecklistSection?.title ?? t("emr.surgical.checklist", "Surgical Safety Checklist")
          }
        ),
        /* @__PURE__ */ jsx39(
          Box30,
          {
            sx: {
              display: "grid",
              gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "repeat(3, minmax(0, 1fr))" },
              gap: 1
            },
            children: surgicalSafetyPhases.map((phase) => /* @__PURE__ */ jsxs30(
              Box30,
              {
                sx: {
                  p: 1.25,
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 1,
                  bgcolor: "background.neutral",
                  minWidth: 0,
                  overflowWrap: "anywhere",
                  wordBreak: "break-word"
                },
                children: [
                  /* @__PURE__ */ jsx39(
                    Typography26,
                    {
                      variant: "caption",
                      sx: { fontWeight: 700, textTransform: "uppercase", fontSize: "0.65rem" },
                      children: phase.section?.title ?? t(`emr.surgical.${phase.key}`, phase.label)
                    }
                  ),
                  phase.observations.length > 0 ? /* @__PURE__ */ jsx39(Box30, { sx: { mt: 0.75, display: "flex", flexDirection: "column", gap: 0.75 }, children: phase.observations.map((observation, index) => {
                    const performerRef = Array.isArray(observation.performer) ? observation.performer[0] : void 0;
                    const performerName = getPractitionerName(performerRef, resources) || "-";
                    const performed = observation.valueBoolean === true;
                    return /* @__PURE__ */ jsx39(Box30, { children: performed ? /* @__PURE__ */ jsxs30(Fragment6, { children: [
                      /* @__PURE__ */ jsx39(
                        Typography26,
                        {
                          variant: "caption",
                          color: "text.secondary",
                          sx: { fontSize: "0.6rem", display: "block" },
                          children: t("emr.surgical.performer", "PELAKSANA")
                        }
                      ),
                      /* @__PURE__ */ jsx39(Typography26, { variant: "body2", sx: { fontSize: "0.8rem" }, children: performerName }),
                      observation.effectiveDateTime ? /* @__PURE__ */ jsxs30(Fragment6, { children: [
                        /* @__PURE__ */ jsx39(
                          Typography26,
                          {
                            variant: "caption",
                            color: "text.secondary",
                            sx: { fontSize: "0.6rem", display: "block", mt: 0.5 },
                            children: t("emr.surgical.time", "WAKTU")
                          }
                        ),
                        /* @__PURE__ */ jsx39(Typography26, { variant: "body2", sx: { fontSize: "0.8rem" }, children: /* @__PURE__ */ jsx39(
                          DateTime,
                          {
                            date: observation.effectiveDateTime,
                            format: "DD MMM YYYY HH:mm"
                          }
                        ) })
                      ] }) : null
                    ] }) : /* @__PURE__ */ jsx39(Typography26, { variant: "caption", sx: { fontSize: "0.8rem" }, children: t("emr.surgical.notPerformed", "Tidak dilakukan") }) }, index);
                  }) }) : /* @__PURE__ */ jsx39(
                    Typography26,
                    {
                      variant: "body2",
                      sx: {
                        mt: 0.75,
                        fontSize: "0.8rem",
                        "& *": { maxWidth: "100%" }
                      },
                      children: phase.section?.text?.div ? /* @__PURE__ */ jsx39("div", { dangerouslySetInnerHTML: { __html: phase.section.text.div } }) : "-"
                    }
                  )
                ]
              },
              phase.label
            ))
          }
        )
      ] }),
      (resourceMaps.chiefComplaint.length > 0 || sections.chiefComplaint) && /* @__PURE__ */ jsxs30(Box30, { sx: { mb: 1.5 }, children: [
        /* @__PURE__ */ jsx39(
          Typography26,
          {
            variant: "caption",
            color: "primary",
            sx: {
              fontWeight: 700,
              textTransform: "uppercase",
              fontSize: "0.65rem",
              mb: 0.5,
              display: "block"
            },
            children: t("emr.notes.chiefComplaint", "Keluhan Utama")
          }
        ),
        resourceMaps.chiefComplaint.length > 0 ? resourceMaps.chiefComplaint.map((r, i) => /* @__PURE__ */ jsx39(ResourceRenderer, { resource: r, everything: resources, asResult: true }, i)) : /* @__PURE__ */ jsx39(Box30, { sx: { p: 1, bgcolor: "action.hover", borderRadius: 0.5 }, children: /* @__PURE__ */ jsx39(Typography26, { variant: "body2", sx: { fontSize: "0.8rem" }, children: sections.chiefComplaint?.text?.div ? /* @__PURE__ */ jsx39(
          "div",
          {
            dangerouslySetInnerHTML: {
              __html: sanitizeHtml(sections.chiefComplaint.text.div)
            }
          }
        ) : "-" }) })
      ] }),
      (resourceMaps.history.length > 0 || sections.history) && /* @__PURE__ */ jsxs30(Box30, { sx: { mb: 1.5 }, children: [
        /* @__PURE__ */ jsx39(
          Typography26,
          {
            variant: "caption",
            color: "primary",
            sx: {
              fontWeight: 700,
              textTransform: "uppercase",
              fontSize: "0.65rem",
              mb: 0.5,
              display: "block"
            },
            children: t("emr.notes.clinicalHistory", "Riwayat Perjalanan Penyakit")
          }
        ),
        resourceMaps.history.length > 0 ? resourceMaps.history.map((r, i) => /* @__PURE__ */ jsx39(ResourceRenderer, { resource: r, everything: resources, asResult: true }, i)) : /* @__PURE__ */ jsx39(Box30, { sx: { p: 1, bgcolor: "action.hover", borderRadius: 0.5 }, children: /* @__PURE__ */ jsx39(Typography26, { variant: "body2", sx: { fontSize: "0.8rem" }, children: sections.history?.text?.div ? /* @__PURE__ */ jsx39(
          "div",
          {
            dangerouslySetInnerHTML: {
              __html: sanitizeHtml(sections.history.text.div)
            }
          }
        ) : "-" }) })
      ] }),
      /* @__PURE__ */ jsxs30(Box30, { sx: { display: "flex", flexDirection: "column", gap: 1 }, children: [
        /* @__PURE__ */ jsxs30(
          Box30,
          {
            sx: { display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 1 },
            children: [
              /* @__PURE__ */ jsxs30(Box30, { children: [
                /* @__PURE__ */ jsx39(
                  Typography26,
                  {
                    variant: "caption",
                    color: "primary",
                    sx: { fontWeight: 700, textTransform: "uppercase", fontSize: "0.65rem" },
                    children: t("emr.notes.preopDiagnosis", "Diagnosa Pre-Operatif")
                  }
                ),
                /* @__PURE__ */ jsx39(
                  Box30,
                  {
                    sx: {
                      mt: 0.5,
                      p: 1,
                      borderLeft: "2px solid",
                      borderColor: "divider",
                      bgcolor: "action.hover"
                    },
                    children: resourceMaps.preopDiag.length > 0 ? resourceMaps.preopDiag.map((r, i) => /* @__PURE__ */ jsx39(ResourceRenderer, { resource: r, everything: resources, asResult: true }, i)) : /* @__PURE__ */ jsx39(Typography26, { variant: "body2", sx: { fontSize: "0.8rem" }, children: sections.preopDiag?.text?.div ? /* @__PURE__ */ jsx39(
                      "div",
                      {
                        dangerouslySetInnerHTML: {
                          __html: sanitizeHtml(sections.preopDiag.text.div)
                        }
                      }
                    ) : "-" })
                  }
                )
              ] }),
              /* @__PURE__ */ jsxs30(Box30, { children: [
                /* @__PURE__ */ jsx39(
                  Typography26,
                  {
                    variant: "caption",
                    color: "primary",
                    sx: { fontWeight: 700, textTransform: "uppercase", fontSize: "0.65rem" },
                    children: t("emr.notes.postopDiagnosisSurgical", "Diagnosa Post-Operatif")
                  }
                ),
                /* @__PURE__ */ jsx39(
                  Box30,
                  {
                    sx: {
                      mt: 0.5,
                      p: 1,
                      borderLeft: "2px solid",
                      borderColor: "divider",
                      bgcolor: "action.hover"
                    },
                    children: resourceMaps.postopDiag.length > 0 ? resourceMaps.postopDiag.map((r, i) => /* @__PURE__ */ jsx39(ResourceRenderer, { resource: r, everything: resources, asResult: true }, i)) : /* @__PURE__ */ jsx39(Typography26, { variant: "body2", sx: { fontSize: "0.8rem" }, children: sections.postopDiag?.text?.div ? /* @__PURE__ */ jsx39(
                      "div",
                      {
                        dangerouslySetInnerHTML: {
                          __html: sanitizeHtml(sections.postopDiag.text.div)
                        }
                      }
                    ) : "-" })
                  }
                )
              ] })
            ]
          }
        ),
        /* @__PURE__ */ jsxs30(Box30, { sx: { p: 1, border: "1px solid", borderColor: "divider", borderRadius: 1 }, children: [
          /* @__PURE__ */ jsx39(
            Typography26,
            {
              variant: "caption",
              sx: {
                fontWeight: 700,
                textTransform: "uppercase",
                fontSize: "0.65rem",
                color: "text.secondary"
              },
              children: t("emr.notes.procedureAndTechnical", "Prosedur & Teknis")
            }
          ),
          /* @__PURE__ */ jsx39(Typography26, { variant: "body2", sx: { mt: 0.5, fontWeight: 600, fontSize: "0.85rem" }, children: sections.surgicalProcedure?.text?.div ? /* @__PURE__ */ jsx39(
            "div",
            {
              dangerouslySetInnerHTML: {
                __html: sanitizeHtml(sections.surgicalProcedure.text.div)
              }
            }
          ) : "-" }),
          /* @__PURE__ */ jsxs30(
            Box30,
            {
              sx: {
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 1,
                mt: 1,
                pt: 1,
                borderTop: "1px solid",
                borderColor: "divider"
              },
              children: [
                /* @__PURE__ */ jsxs30(Box30, { children: [
                  /* @__PURE__ */ jsx39(Typography26, { variant: "caption", color: "text.disabled", sx: { fontSize: "0.6rem" }, children: t("emr.notes.anesthesiaUpper", "ANESTESI") }),
                  /* @__PURE__ */ jsx39(Typography26, { variant: "caption", display: "block", sx: { fontWeight: 600 }, children: sections.anesthesia?.text?.div ? /* @__PURE__ */ jsx39(
                    "div",
                    {
                      dangerouslySetInnerHTML: {
                        __html: sanitizeHtml(sections.anesthesia.text.div)
                      }
                    }
                  ) : "-" })
                ] }),
                /* @__PURE__ */ jsxs30(Box30, { children: [
                  /* @__PURE__ */ jsx39(Typography26, { variant: "caption", color: "text.disabled", sx: { fontSize: "0.6rem" }, children: t("emr.notes.eblUpper", "EBL") }),
                  /* @__PURE__ */ jsx39(Typography26, { variant: "caption", display: "block", sx: { fontWeight: 600 }, children: sections.bloodLoss?.text?.div ? /* @__PURE__ */ jsx39(
                    "div",
                    {
                      dangerouslySetInnerHTML: {
                        __html: sanitizeHtml(sections.bloodLoss.text.div)
                      }
                    }
                  ) : "-" })
                ] }),
                /* @__PURE__ */ jsxs30(Box30, { children: [
                  /* @__PURE__ */ jsx39(Typography26, { variant: "caption", color: "text.disabled", sx: { fontSize: "0.6rem" }, children: t("emr.notes.implantUpper", "IMPLAN") }),
                  /* @__PURE__ */ jsx39(Typography26, { variant: "caption", display: "block", sx: { fontWeight: 600 }, children: sections.implants?.text?.div ? /* @__PURE__ */ jsx39(
                    "div",
                    {
                      dangerouslySetInnerHTML: {
                        __html: sanitizeHtml(sections.implants.text.div)
                      }
                    }
                  ) : "-" })
                ] })
              ]
            }
          )
        ] }),
        additionalSections.length > 0 && /* @__PURE__ */ jsx39(
          Box30,
          {
            sx: { display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 1 },
            children: additionalSections.map(({ label, section, entries }) => /* @__PURE__ */ jsxs30(
              Box30,
              {
                sx: {
                  p: 1,
                  bgcolor: "action.hover",
                  borderLeft: "2px solid",
                  borderColor: "divider",
                  borderRadius: 0.5
                },
                children: [
                  /* @__PURE__ */ jsx39(
                    Typography26,
                    {
                      variant: "caption",
                      sx: {
                        fontWeight: 700,
                        textTransform: "uppercase",
                        fontSize: "0.6rem",
                        color: "text.secondary"
                      },
                      children: label
                    }
                  ),
                  section?.text?.div && /* @__PURE__ */ jsx39(
                    Typography26,
                    {
                      variant: "caption",
                      display: "block",
                      sx: { mt: 0.25, fontWeight: 500, color: "text.primary" },
                      children: /* @__PURE__ */ jsx39("div", { dangerouslySetInnerHTML: { __html: section.text.div } })
                    }
                  ),
                  entries.map((r, i) => /* @__PURE__ */ jsx39(ResourceRenderer, { resource: r, everything: resources, asResult: true }, i))
                ]
              },
              label
            ))
          }
        ),
        /* @__PURE__ */ jsxs30(Box30, { children: [
          /* @__PURE__ */ jsx39(
            Typography26,
            {
              variant: "caption",
              sx: {
                fontWeight: 700,
                textTransform: "uppercase",
                fontSize: "0.65rem",
                color: "text.secondary"
              },
              children: t("emr.notes.operationDetailReport", "Laporan Detail Operasi")
            }
          ),
          /* @__PURE__ */ jsx39(
            Box30,
            {
              sx: {
                mt: 0.5,
                p: 1.5,
                bgcolor: neutralBg,
                borderRadius: 1,
                fontSize: "0.85rem",
                lineHeight: 1.6,
                "& ol, & ul": { pl: 2, my: 0.5 },
                "& li": { mb: 0.25 }
              },
              children: sections.procedureDesc?.text?.div ? /* @__PURE__ */ jsx39(
                "div",
                {
                  dangerouslySetInnerHTML: {
                    __html: sanitizeHtml(sections.procedureDesc.text.div)
                  }
                }
              ) : /* @__PURE__ */ jsx39(Typography26, { variant: "caption", color: "text.disabled", sx: { fontStyle: "italic" }, children: t("emr.notes.noDetailedDescription", "Tidak ada deskripsi detail") })
            }
          )
        ] }),
        /* @__PURE__ */ jsxs30(Box30, { sx: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1 }, children: [
          /* @__PURE__ */ jsxs30(
            Box30,
            {
              sx: {
                p: 1,
                bgcolor: "action.hover",
                borderLeft: "2px solid",
                borderColor: "divider",
                borderRadius: 0.5
              },
              children: [
                /* @__PURE__ */ jsx39(
                  Typography26,
                  {
                    variant: "caption",
                    sx: {
                      fontWeight: 700,
                      textTransform: "uppercase",
                      fontSize: "0.6rem",
                      color: "text.secondary"
                    },
                    children: t("emr.notes.complications", "Komplikasi")
                  }
                ),
                /* @__PURE__ */ jsx39(
                  Typography26,
                  {
                    variant: "caption",
                    display: "block",
                    sx: { mt: 0.25, fontWeight: 500, color: "text.primary" },
                    children: sections.complications?.text?.div ? /* @__PURE__ */ jsx39(
                      "div",
                      {
                        dangerouslySetInnerHTML: {
                          __html: sanitizeHtml(sections.complications.text.div)
                        }
                      }
                    ) : t("emr.notes.none", "Nihil")
                  }
                )
              ]
            }
          ),
          /* @__PURE__ */ jsxs30(
            Box30,
            {
              sx: {
                p: 1,
                bgcolor: "action.hover",
                borderLeft: "2px solid",
                borderColor: "divider",
                borderRadius: 0.5
              },
              children: [
                /* @__PURE__ */ jsx39(
                  Typography26,
                  {
                    variant: "caption",
                    sx: {
                      fontWeight: 700,
                      textTransform: "uppercase",
                      fontSize: "0.6rem",
                      color: "text.secondary"
                    },
                    children: t("emr.notes.allergies", "Alergi")
                  }
                ),
                /* @__PURE__ */ jsx39(
                  Typography26,
                  {
                    variant: "caption",
                    display: "block",
                    sx: { mt: 0.25, fontWeight: 500, color: "text.primary" },
                    children: resourceMaps.allergies.length > 0 ? resourceMaps.allergies.map((r) => r.code?.text || r.code?.coding?.[0]?.display).join(", ") : t("common.noData", "Tidak ada data")
                  }
                )
              ]
            }
          )
        ] }),
        (resourceMaps.assessment.length > 0 || sections.assessment) && /* @__PURE__ */ jsxs30(Box30, { sx: { p: 1, borderTop: "1px solid", borderColor: "divider" }, children: [
          /* @__PURE__ */ jsx39(
            Typography26,
            {
              variant: "caption",
              color: "primary",
              sx: { fontWeight: 700, textTransform: "uppercase", fontSize: "0.65rem" },
              children: t("emr.notes.evaluationAssessment", "Evaluasi / Assessment")
            }
          ),
          resourceMaps.assessment.length > 0 ? resourceMaps.assessment.map((r, i) => /* @__PURE__ */ jsx39(ResourceRenderer, { resource: r, everything: resources, asResult: true }, i)) : /* @__PURE__ */ jsx39(Typography26, { variant: "body2", sx: { mt: 0.5, fontSize: "0.8rem", fontWeight: 500 }, children: sections.assessment?.text?.div ? /* @__PURE__ */ jsx39(
            "div",
            {
              dangerouslySetInnerHTML: {
                __html: sanitizeHtml(sections.assessment.text.div)
              }
            }
          ) : "-" })
        ] }),
        /* @__PURE__ */ jsxs30(Box30, { sx: { p: 1, borderTop: "1px solid", borderColor: "divider" }, children: [
          /* @__PURE__ */ jsx39(
            Typography26,
            {
              variant: "caption",
              color: "primary",
              sx: { fontWeight: 700, textTransform: "uppercase", fontSize: "0.65rem" },
              children: t("emr.notes.followUpPlan", "Rencana Tindak Lanjut")
            }
          ),
          /* @__PURE__ */ jsx39(Typography26, { variant: "body2", sx: { mt: 0.5, fontSize: "0.8rem", fontWeight: 500 }, children: sections.plan?.text?.div ? /* @__PURE__ */ jsx39("div", { dangerouslySetInnerHTML: { __html: sanitizeHtml(sections.plan.text.div) } }) : "-" })
        ] })
      ] })
    ] })
  ] }) });
}

// src/integrated-viewer/emr-detail/components/delivery-note-card.tsx
import { useState as useState16 } from "react";
import Box31 from "@mui/material/Box";
import Typography27 from "@mui/material/Typography";
import { Card as Card5, Divider as Divider8, Collapse as Collapse3, IconButton as IconButton5, CardContent as CardContent5 } from "@mui/material";
import { jsx as jsx40, jsxs as jsxs31 } from "react/jsx-runtime";
function DeliveryNoteCard({
  composition,
  resources,
  encounterId,
  showActions = true
}) {
  const t = useLabels();
  const [expanded, setExpanded] = useState16(true);
  const toggleExpanded = () => setExpanded((v) => !v);
  const author = composition.author?.[0];
  const {
    code: compositionTypeCode,
    display: compositionTypeDisplay,
    system: compositionTypeSystem
  } = getCompositionTypeCoding(composition);
  const getSectionByTitle = (title) => composition.section?.find((s) => s.title?.toLowerCase() === title.toLowerCase());
  const getResourcesForSection = (title) => {
    const sec = getSectionByTitle(title);
    if (!sec || !Array.isArray(sec.entry)) return [];
    return sec.entry.map((entry) => lookupRefResource(entry.reference, resources)).filter(Boolean);
  };
  const sections = {
    ringkasan: getSectionByTitle("Ringkasan Persalinan"),
    pelayanan: getSectionByTitle("Pelayanan Persalinan"),
    diagnosis: getSectionByTitle("Diagnosis"),
    tindakan: getSectionByTitle("Tindakan Persalinan")
  };
  const resourceMaps = {
    pelayanan: getResourcesForSection("Pelayanan Persalinan"),
    diagnosis: getResourcesForSection("Diagnosis"),
    tindakan: getResourcesForSection("Tindakan Persalinan")
  };
  const getResourcesForSectionObj = (sec) => {
    if (!sec || !Array.isArray(sec.entry)) return [];
    return sec.entry.map((entry) => lookupRefResource(entry.reference, resources)).filter(Boolean);
  };
  const babySections = composition.section?.filter(
    (s) => s.title?.toLowerCase().startsWith("data bayi baru lahir")
  ) || [];
  return /* @__PURE__ */ jsx40(Card5, { sx: { mb: 2 }, children: /* @__PURE__ */ jsxs31(CardContent5, { sx: { position: "relative" }, children: [
    showActions && /* @__PURE__ */ jsx40(
      Box31,
      {
        sx: {
          position: "absolute",
          top: 0,
          right: 0,
          zIndex: 1,
          pr: 3,
          pt: 2
        },
        children: /* @__PURE__ */ jsx40(
          ResourceActionsMenu,
          {
            payload: composition,
            historyContext: {
              encounterId,
              encounterResources: entriesFrom(resources)
            }
          }
        )
      }
    ),
    /* @__PURE__ */ jsxs31(
      Box31,
      {
        sx: {
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "2fr 2fr" }
        },
        children: [
          /* @__PURE__ */ jsxs31(Box31, { children: [
            /* @__PURE__ */ jsxs31(Box31, { sx: { display: "flex", alignItems: "center", gap: 1, mb: 1 }, children: [
              /* @__PURE__ */ jsx40(Typography27, { variant: "h4", color: "primary", children: t("emr.notes.deliveryReportTitle", "Laporan Persalinan") }),
              /* @__PURE__ */ jsx40(IconButton5, { size: "small", onClick: toggleExpanded, children: /* @__PURE__ */ jsx40(
                Icon,
                {
                  icon: expanded ? "eva:arrow-down-fill" : "eva:arrow-right-fill",
                  sx: { color: "primary.main" }
                }
              ) })
            ] }),
            /* @__PURE__ */ jsx40(
              CompositionDocTypeRow,
              {
                display: compositionTypeDisplay ?? "Labor and delivery summary note",
                code: compositionTypeCode ?? "57057-2",
                system: compositionTypeSystem
              }
            ),
            composition.title && composition.title.toLowerCase() !== "laporan persalinan" && /* @__PURE__ */ jsx40(
              Typography27,
              {
                variant: "caption",
                color: "text.secondary",
                sx: { display: "block", mb: 1, fontWeight: 500 },
                children: composition.title
              }
            )
          ] }),
          /* @__PURE__ */ jsxs31(
            Box31,
            {
              sx: {
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "3fr 2fr 1fr 2fr" },
                gap: 0
              },
              children: [
                /* @__PURE__ */ jsxs31(Box31, { sx: { mt: 1 }, children: [
                  /* @__PURE__ */ jsx40(Typography27, { variant: "caption", color: "text.secondary", children: t("emr.notes.createdBy", "DIBUAT OLEH") }),
                  /* @__PURE__ */ jsx40(Typography27, { variant: "body2", children: getPractitionerName(author, resources) || "-" })
                ] }),
                /* @__PURE__ */ jsxs31(Box31, { sx: { mt: 1 }, children: [
                  /* @__PURE__ */ jsx40(Typography27, { variant: "caption", color: "text.secondary", children: t("emr.notes.docDate", "TANGGAL DOKUMEN") }),
                  /* @__PURE__ */ jsx40(Typography27, { variant: "body2", children: composition.date ? /* @__PURE__ */ jsx40(DateTime, { date: composition.date, format: "DD MMM YYYY HH:mm" }) : "-" })
                ] }),
                /* @__PURE__ */ jsxs31(Box31, { sx: { mt: 1 }, children: [
                  /* @__PURE__ */ jsx40(Typography27, { variant: "caption", color: "text.secondary", children: t("emr.notes.status", "STATUS") }),
                  /* @__PURE__ */ jsx40(Typography27, { variant: "body2", children: /* @__PURE__ */ jsx40(Tag, { children: composition.status }) })
                ] }),
                /* @__PURE__ */ jsx40(
                  DocumentTteSection,
                  {
                    targetResource: composition,
                    entriesOrEnc: resources,
                    encounterId,
                    reviewMode: showActions ? "live" : "version"
                  }
                )
              ]
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsxs31(Collapse3, { in: expanded, children: [
      /* @__PURE__ */ jsx40(Divider8, { sx: { my: 1.5, borderStyle: "dashed" } }),
      sections.ringkasan?.text?.div && /* @__PURE__ */ jsxs31(Box31, { sx: { mb: 2 }, children: [
        /* @__PURE__ */ jsx40(
          Typography27,
          {
            variant: "caption",
            color: "primary",
            sx: {
              fontWeight: 700,
              textTransform: "uppercase",
              fontSize: "0.65rem",
              mb: 0.5,
              display: "block"
            },
            children: t("emr.notes.deliverySummary", "Ringkasan Persalinan")
          }
        ),
        /* @__PURE__ */ jsx40(Box31, { sx: { p: 1.5, bgcolor: "action.hover", borderRadius: 0.5 }, children: /* @__PURE__ */ jsx40(Typography27, { variant: "body2", sx: { fontSize: "0.85rem" }, children: /* @__PURE__ */ jsx40(
          "div",
          {
            dangerouslySetInnerHTML: { __html: sanitizeHtml(sections.ringkasan.text.div) }
          }
        ) }) })
      ] }),
      resourceMaps.pelayanan.length > 0 && /* @__PURE__ */ jsxs31(Box31, { sx: { mb: 2 }, children: [
        /* @__PURE__ */ jsx40(
          Typography27,
          {
            variant: "caption",
            color: "primary",
            sx: {
              fontWeight: 700,
              textTransform: "uppercase",
              fontSize: "0.65rem",
              mb: 0.5,
              display: "block"
            },
            children: t("emr.notes.deliveryCare", "Pelayanan Persalinan")
          }
        ),
        /* @__PURE__ */ jsx40(
          Box31,
          {
            sx: {
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 1,
              overflow: "hidden"
            },
            children: resourceMaps.pelayanan.map((r, i) => /* @__PURE__ */ jsx40(
              ResourceRenderer,
              {
                resource: r,
                everything: resources,
                isOdd: i % 2 === 1,
                asResult: true
              },
              i
            ))
          }
        )
      ] }),
      resourceMaps.diagnosis.length > 0 && /* @__PURE__ */ jsxs31(Box31, { sx: { mb: 2 }, children: [
        /* @__PURE__ */ jsx40(
          Typography27,
          {
            variant: "caption",
            color: "primary",
            sx: {
              fontWeight: 700,
              textTransform: "uppercase",
              fontSize: "0.65rem",
              mb: 0.5,
              display: "block"
            },
            children: t("emr.notes.diagnosisAndComplications", "Diagnosis & Komplikasi")
          }
        ),
        /* @__PURE__ */ jsx40(
          Box31,
          {
            sx: {
              p: 1.5,
              borderLeft: "3px solid",
              borderColor: "primary.main",
              bgcolor: "action.hover",
              borderRadius: 0.5
            },
            children: resourceMaps.diagnosis.map((r, i) => /* @__PURE__ */ jsx40(ResourceRenderer, { resource: r, everything: resources, asResult: true }, i))
          }
        )
      ] }),
      resourceMaps.tindakan.length > 0 && /* @__PURE__ */ jsxs31(Box31, { sx: { mb: 2 }, children: [
        /* @__PURE__ */ jsx40(
          Typography27,
          {
            variant: "caption",
            color: "primary",
            sx: {
              fontWeight: 700,
              textTransform: "uppercase",
              fontSize: "0.65rem",
              mb: 0.5,
              display: "block"
            },
            children: t("emr.notes.deliveryProcedure", "Tindakan Persalinan")
          }
        ),
        /* @__PURE__ */ jsx40(Box31, { sx: { p: 1.5, border: "1px solid", borderColor: "divider", borderRadius: 1 }, children: resourceMaps.tindakan.map((r, i) => /* @__PURE__ */ jsx40(ResourceRenderer, { resource: r, everything: resources, asResult: true }, i)) })
      ] }),
      babySections.map((sec, index) => {
        const babyResources = getResourcesForSectionObj(sec);
        if (babyResources.length === 0) return null;
        return /* @__PURE__ */ jsxs31(Box31, { sx: { mb: 2 }, children: [
          /* @__PURE__ */ jsx40(
            Typography27,
            {
              variant: "caption",
              color: "primary",
              sx: {
                fontWeight: 700,
                textTransform: "uppercase",
                fontSize: "0.65rem",
                mb: 0.5,
                display: "block"
              },
              children: sec.title || t("emr.notes.newbornData", "Data Bayi Baru Lahir")
            }
          ),
          /* @__PURE__ */ jsx40(
            Box31,
            {
              sx: {
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 1,
                overflow: "hidden"
              },
              children: babyResources.map((r, i) => /* @__PURE__ */ jsx40(
                ResourceRenderer,
                {
                  resource: r,
                  everything: resources,
                  isOdd: i % 2 === 1,
                  asResult: true
                },
                i
              ))
            }
          )
        ] }, index);
      })
    ] })
  ] }) });
}

// src/integrated-viewer/emr-detail/components/procedure-note-card.tsx
import { useState as useState17 } from "react";
import Box32 from "@mui/material/Box";
import Typography28 from "@mui/material/Typography";
import { Card as Card6, Divider as Divider9, Collapse as Collapse4, IconButton as IconButton6, CardContent as CardContent6 } from "@mui/material";
import { jsx as jsx41, jsxs as jsxs32 } from "react/jsx-runtime";
var LOINC2 = {
  ALLERGIES: "48765-2",
  ANESTHESIA: "59774-0",
  ASSESSMENT: "51848-0",
  ASSESSMENT_AND_PLAN: "51847-2",
  PROCEDURE_DESCRIPTION: "29554-3",
  POSTPROCEDURE_DIAGNOSIS: "59769-0",
  CHIEF_COMPLAINT: "10154-3",
  COMPLICATIONS: "55109-3",
  FAMILY_HISTORY: "10157-6",
  HISTORY: "10164-2",
  PLAN_OF_TREATMENT: "18776-5",
  PROCEDURES: "47519-4",
  REASON_FOR_VISIT: "29299-5"
};
function ProcedureNoteCard({
  composition,
  resources,
  encounterId,
  showActions = true
}) {
  const t = useLabels();
  const [expanded, setExpanded] = useState17(true);
  const toggleExpanded = () => setExpanded((v) => !v);
  const author = composition.author?.[0];
  const {
    code: compositionTypeCode,
    display: compositionTypeDisplay,
    system: compositionTypeSystem
  } = getCompositionTypeCoding(composition);
  const getSection = (code) => findSectionObject(composition, code, "http://loinc.org");
  const getRefs = (code) => findSectionReferences(composition, code, "http://loinc.org");
  const getResources = (code) => getRefs(code).map((ref) => lookupRefResource(ref, resources)).filter(Boolean);
  const sections = {
    allergies: getSection(LOINC2.ALLERGIES),
    anesthesia: getSection(LOINC2.ANESTHESIA),
    assessment: getSection(LOINC2.ASSESSMENT) || getSection(LOINC2.ASSESSMENT_AND_PLAN),
    procedureDesc: getSection(LOINC2.PROCEDURE_DESCRIPTION),
    postopDiag: getSection(LOINC2.POSTPROCEDURE_DIAGNOSIS),
    chiefComplaint: getSection(LOINC2.CHIEF_COMPLAINT),
    complications: getSection(LOINC2.COMPLICATIONS),
    familyHistory: getSection(LOINC2.FAMILY_HISTORY),
    history: getSection(LOINC2.HISTORY),
    plan: getSection(LOINC2.PLAN_OF_TREATMENT),
    procedures: getSection(LOINC2.PROCEDURES),
    reasonForVisit: getSection(LOINC2.REASON_FOR_VISIT)
  };
  const assessmentRefs = [
    ...findSectionReferences(composition, LOINC2.ASSESSMENT, "http://loinc.org"),
    ...findSectionReferences(composition, LOINC2.ASSESSMENT_AND_PLAN, "http://loinc.org")
  ];
  const resourceMaps = {
    allergies: getResources(LOINC2.ALLERGIES),
    postopDiag: getResources(LOINC2.POSTPROCEDURE_DIAGNOSIS),
    complications: getResources(LOINC2.COMPLICATIONS),
    history: getResources(LOINC2.HISTORY),
    procedures: getResources(LOINC2.PROCEDURES),
    chiefComplaint: getResources(LOINC2.CHIEF_COMPLAINT),
    assessment: assessmentRefs.map((ref) => lookupRefResource(ref, resources)).filter(Boolean)
  };
  return /* @__PURE__ */ jsx41(Card6, { sx: { mb: 2 }, children: /* @__PURE__ */ jsxs32(CardContent6, { sx: { position: "relative" }, children: [
    showActions && /* @__PURE__ */ jsx41(
      Box32,
      {
        sx: {
          position: "absolute",
          top: 0,
          right: 0,
          zIndex: 1,
          pr: 3,
          pt: 2
        },
        children: /* @__PURE__ */ jsx41(
          ResourceActionsMenu,
          {
            payload: composition,
            historyContext: {
              encounterId,
              encounterResources: entriesFrom(resources)
            }
          }
        )
      }
    ),
    /* @__PURE__ */ jsxs32(
      Box32,
      {
        sx: {
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "2fr 2fr" }
        },
        children: [
          /* @__PURE__ */ jsxs32(Box32, { children: [
            /* @__PURE__ */ jsxs32(Box32, { sx: { display: "flex", alignItems: "center", gap: 1, mb: 1 }, children: [
              /* @__PURE__ */ jsx41(Typography28, { variant: "h4", color: "primary", children: t("emr.notes.procedureNoteTitle", "Laporan Tindakan") }),
              /* @__PURE__ */ jsx41(IconButton6, { size: "small", onClick: toggleExpanded, children: /* @__PURE__ */ jsx41(
                Icon,
                {
                  icon: expanded ? "eva:arrow-down-fill" : "eva:arrow-right-fill",
                  sx: { color: "primary.main" }
                }
              ) })
            ] }),
            /* @__PURE__ */ jsx41(
              CompositionDocTypeRow,
              {
                display: compositionTypeDisplay ?? "Procedure note",
                code: compositionTypeCode ?? "28570-0",
                system: compositionTypeSystem
              }
            ),
            composition.title && composition.title.toLowerCase() !== "laporan operasi" && composition.title.toLowerCase() !== "laporan tindakan" && /* @__PURE__ */ jsx41(
              Typography28,
              {
                variant: "caption",
                color: "text.secondary",
                sx: { display: "block", mb: 1, fontWeight: 500 },
                children: composition.title
              }
            )
          ] }),
          /* @__PURE__ */ jsxs32(
            Box32,
            {
              sx: {
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "3fr 2fr 1fr 2fr" },
                gap: 0
              },
              children: [
                /* @__PURE__ */ jsxs32(Box32, { sx: { mt: 1 }, children: [
                  /* @__PURE__ */ jsx41(Typography28, { variant: "caption", color: "text.secondary", children: t("emr.notes.createdBy", "DIBUAT OLEH") }),
                  /* @__PURE__ */ jsx41(Typography28, { variant: "body2", children: getPractitionerName(author, resources) || "-" })
                ] }),
                /* @__PURE__ */ jsxs32(Box32, { sx: { mt: 1 }, children: [
                  /* @__PURE__ */ jsx41(Typography28, { variant: "caption", color: "text.secondary", children: t("emr.notes.procedureDate", "TANGGAL TINDAKAN") }),
                  /* @__PURE__ */ jsx41(Typography28, { variant: "body2", children: composition.date ? /* @__PURE__ */ jsx41(DateTime, { date: composition.date, format: "DD MMM YYYY HH:mm" }) : "-" })
                ] }),
                /* @__PURE__ */ jsxs32(Box32, { sx: { mt: 1 }, children: [
                  /* @__PURE__ */ jsx41(Typography28, { variant: "caption", color: "text.secondary", children: t("emr.notes.status", "STATUS") }),
                  /* @__PURE__ */ jsx41(Typography28, { variant: "body2", children: /* @__PURE__ */ jsx41(Tag, { children: composition.status }) })
                ] }),
                /* @__PURE__ */ jsx41(
                  DocumentTteSection,
                  {
                    targetResource: composition,
                    entriesOrEnc: resources,
                    encounterId,
                    reviewMode: showActions ? "live" : "version"
                  }
                )
              ]
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsxs32(Collapse4, { in: expanded, children: [
      /* @__PURE__ */ jsx41(Divider9, { sx: { my: 1.5, borderStyle: "dashed" } }),
      sections.reasonForVisit && /* @__PURE__ */ jsxs32(Box32, { sx: { mb: 1.5 }, children: [
        /* @__PURE__ */ jsx41(
          Typography28,
          {
            variant: "caption",
            color: "primary",
            sx: {
              fontWeight: 700,
              textTransform: "uppercase",
              fontSize: "0.65rem",
              mb: 0.5,
              display: "block"
            },
            children: t("emr.notes.reasonForVisit", "Alasan Kunjungan")
          }
        ),
        /* @__PURE__ */ jsx41(Box32, { sx: { p: 1, bgcolor: "action.hover", borderRadius: 0.5 }, children: /* @__PURE__ */ jsx41(Typography28, { variant: "body2", sx: { fontSize: "0.8rem" }, children: sections.reasonForVisit.text?.div ? /* @__PURE__ */ jsx41(
          "div",
          {
            dangerouslySetInnerHTML: {
              __html: sanitizeHtml(sections.reasonForVisit.text.div)
            }
          }
        ) : "-" }) })
      ] }),
      (resourceMaps.chiefComplaint.length > 0 || sections.chiefComplaint) && /* @__PURE__ */ jsxs32(Box32, { sx: { mb: 1.5 }, children: [
        /* @__PURE__ */ jsx41(
          Typography28,
          {
            variant: "caption",
            color: "primary",
            sx: {
              fontWeight: 700,
              textTransform: "uppercase",
              fontSize: "0.65rem",
              mb: 0.5,
              display: "block"
            },
            children: t("emr.notes.chiefComplaint", "Keluhan Utama")
          }
        ),
        resourceMaps.chiefComplaint.length > 0 ? resourceMaps.chiefComplaint.map((r, i) => /* @__PURE__ */ jsx41(ResourceRenderer, { resource: r, everything: resources, asResult: true }, i)) : /* @__PURE__ */ jsx41(Box32, { sx: { p: 1, bgcolor: "action.hover", borderRadius: 0.5 }, children: /* @__PURE__ */ jsx41(Typography28, { variant: "body2", sx: { fontSize: "0.8rem" }, children: sections.chiefComplaint?.text?.div ? /* @__PURE__ */ jsx41(
          "div",
          {
            dangerouslySetInnerHTML: {
              __html: sanitizeHtml(sections.chiefComplaint.text.div)
            }
          }
        ) : "-" }) })
      ] }),
      (resourceMaps.history.length > 0 || sections.history) && /* @__PURE__ */ jsxs32(Box32, { sx: { mb: 1.5 }, children: [
        /* @__PURE__ */ jsx41(
          Typography28,
          {
            variant: "caption",
            color: "primary",
            sx: {
              fontWeight: 700,
              textTransform: "uppercase",
              fontSize: "0.65rem",
              mb: 0.5,
              display: "block"
            },
            children: t("emr.notes.historyOfPresentIllness", "Riwayat Penyakit Sekarang")
          }
        ),
        resourceMaps.history.length > 0 ? resourceMaps.history.map((r, i) => /* @__PURE__ */ jsx41(ResourceRenderer, { resource: r, everything: resources, asResult: true }, i)) : /* @__PURE__ */ jsx41(Box32, { sx: { p: 1, bgcolor: "action.hover", borderRadius: 0.5 }, children: /* @__PURE__ */ jsx41(Typography28, { variant: "body2", sx: { fontSize: "0.8rem" }, children: sections.history?.text?.div ? /* @__PURE__ */ jsx41(
          "div",
          {
            dangerouslySetInnerHTML: {
              __html: sanitizeHtml(sections.history.text.div)
            }
          }
        ) : "-" }) })
      ] }),
      (resourceMaps.postopDiag.length > 0 || sections.postopDiag) && /* @__PURE__ */ jsxs32(Box32, { sx: { mb: 1.5 }, children: [
        /* @__PURE__ */ jsx41(
          Typography28,
          {
            variant: "caption",
            color: "primary",
            sx: {
              fontWeight: 700,
              textTransform: "uppercase",
              fontSize: "0.65rem",
              mb: 0.5,
              display: "block"
            },
            children: t("emr.notes.postopDiagnosis", "Diagnosis Pascabedah / Tindakan")
          }
        ),
        /* @__PURE__ */ jsx41(
          Box32,
          {
            sx: {
              p: 1,
              borderLeft: "2px solid",
              borderColor: "divider",
              bgcolor: "action.hover"
            },
            children: resourceMaps.postopDiag.length > 0 ? resourceMaps.postopDiag.map((r, i) => /* @__PURE__ */ jsx41(ResourceRenderer, { resource: r, everything: resources, asResult: true }, i)) : /* @__PURE__ */ jsx41(Typography28, { variant: "body2", sx: { fontSize: "0.8rem" }, children: sections.postopDiag?.text?.div ? /* @__PURE__ */ jsx41(
              "div",
              {
                dangerouslySetInnerHTML: {
                  __html: sanitizeHtml(sections.postopDiag.text.div)
                }
              }
            ) : "-" })
          }
        )
      ] }),
      (resourceMaps.procedures.length > 0 || sections.procedures) && /* @__PURE__ */ jsxs32(
        Box32,
        {
          sx: { mb: 1.5, p: 1, border: "1px solid", borderColor: "divider", borderRadius: 1 },
          children: [
            /* @__PURE__ */ jsx41(
              Typography28,
              {
                variant: "caption",
                sx: {
                  fontWeight: 700,
                  textTransform: "uppercase",
                  fontSize: "0.65rem",
                  color: "text.secondary",
                  display: "block",
                  mb: 0.5
                },
                children: t("emr.notes.performedProcedures", "Tindakan yang Dilakukan")
              }
            ),
            resourceMaps.procedures.length > 0 ? resourceMaps.procedures.map((r, i) => /* @__PURE__ */ jsx41(ResourceRenderer, { resource: r, everything: resources, asResult: true }, i)) : /* @__PURE__ */ jsx41(Typography28, { variant: "body2", sx: { fontWeight: 600, fontSize: "0.85rem" }, children: sections.procedures?.text?.div ? /* @__PURE__ */ jsx41(
              "div",
              {
                dangerouslySetInnerHTML: {
                  __html: sanitizeHtml(sections.procedures.text.div)
                }
              }
            ) : "-" })
          ]
        }
      ),
      sections.procedureDesc && /* @__PURE__ */ jsxs32(Box32, { sx: { mb: 1.5 }, children: [
        /* @__PURE__ */ jsx41(
          Typography28,
          {
            variant: "caption",
            sx: {
              fontWeight: 700,
              textTransform: "uppercase",
              fontSize: "0.65rem",
              color: "text.secondary",
              display: "block",
              mb: 0.5
            },
            children: t("emr.notes.procedureDetailReport", "Laporan Detail Tindakan")
          }
        ),
        /* @__PURE__ */ jsx41(
          Box32,
          {
            sx: {
              p: 1.5,
              bgcolor: neutralBg,
              borderRadius: 1,
              fontSize: "0.85rem",
              lineHeight: 1.6,
              "& ol, & ul": { pl: 2, my: 0.5 },
              "& li": { mb: 0.25 },
              "& p": { my: 0.5 }
            },
            children: sections.procedureDesc.text?.div ? /* @__PURE__ */ jsx41(
              "div",
              {
                dangerouslySetInnerHTML: {
                  __html: sanitizeHtml(sections.procedureDesc.text.div)
                }
              }
            ) : /* @__PURE__ */ jsx41(Typography28, { variant: "caption", color: "text.disabled", sx: { fontStyle: "italic" }, children: t("emr.notes.noDetailedDescription", "Tidak ada deskripsi detail") })
          }
        )
      ] }),
      /* @__PURE__ */ jsxs32(
        Box32,
        {
          sx: {
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr 1fr" },
            gap: 1,
            mb: 1.5
          },
          children: [
            /* @__PURE__ */ jsxs32(
              Box32,
              {
                sx: {
                  p: 1,
                  bgcolor: "action.hover",
                  borderLeft: "2px solid",
                  borderColor: "divider",
                  borderRadius: 0.5
                },
                children: [
                  /* @__PURE__ */ jsx41(
                    Typography28,
                    {
                      variant: "caption",
                      sx: {
                        fontWeight: 700,
                        textTransform: "uppercase",
                        fontSize: "0.6rem",
                        color: "text.secondary"
                      },
                      children: t("emr.notes.anesthesia", "Anestesi")
                    }
                  ),
                  /* @__PURE__ */ jsx41(
                    Typography28,
                    {
                      variant: "caption",
                      display: "block",
                      sx: { mt: 0.25, fontWeight: 500, color: "text.primary" },
                      children: sections.anesthesia?.text?.div ? /* @__PURE__ */ jsx41(
                        "span",
                        {
                          dangerouslySetInnerHTML: {
                            __html: sanitizeHtml(
                              sections.anesthesia.text.div.replace(/<[^>]*>/g, "").trim()
                            )
                          }
                        }
                      ) : "-"
                    }
                  )
                ]
              }
            ),
            /* @__PURE__ */ jsxs32(
              Box32,
              {
                sx: {
                  p: 1,
                  bgcolor: "action.hover",
                  borderLeft: "2px solid",
                  borderColor: "divider",
                  borderRadius: 0.5
                },
                children: [
                  /* @__PURE__ */ jsx41(
                    Typography28,
                    {
                      variant: "caption",
                      sx: {
                        fontWeight: 700,
                        textTransform: "uppercase",
                        fontSize: "0.6rem",
                        color: "text.secondary"
                      },
                      children: t("emr.notes.complications", "Komplikasi")
                    }
                  ),
                  /* @__PURE__ */ jsx41(
                    Typography28,
                    {
                      variant: "caption",
                      display: "block",
                      sx: { mt: 0.25, fontWeight: 500, color: "text.primary" },
                      children: sections.complications?.text?.div ? /* @__PURE__ */ jsx41(
                        "span",
                        {
                          dangerouslySetInnerHTML: {
                            __html: sanitizeHtml(sections.complications.text.div)
                          }
                        }
                      ) : t("emr.notes.none", "Nihil")
                    }
                  )
                ]
              }
            ),
            /* @__PURE__ */ jsxs32(
              Box32,
              {
                sx: {
                  p: 1,
                  bgcolor: "action.hover",
                  borderLeft: "2px solid",
                  borderColor: "divider",
                  borderRadius: 0.5
                },
                children: [
                  /* @__PURE__ */ jsx41(
                    Typography28,
                    {
                      variant: "caption",
                      sx: {
                        fontWeight: 700,
                        textTransform: "uppercase",
                        fontSize: "0.6rem",
                        color: "text.secondary"
                      },
                      children: t("emr.notes.allergies", "Alergi")
                    }
                  ),
                  /* @__PURE__ */ jsx41(
                    Typography28,
                    {
                      variant: "caption",
                      display: "block",
                      sx: { mt: 0.25, fontWeight: 500, color: "text.primary" },
                      children: resourceMaps.allergies.length > 0 ? resourceMaps.allergies.map((r) => r.code?.text || r.code?.coding?.[0]?.display).join(", ") : t("common.noData", "Tidak ada data")
                    }
                  )
                ]
              }
            )
          ]
        }
      ),
      (resourceMaps.assessment.length > 0 || sections.assessment) && /* @__PURE__ */ jsxs32(Box32, { sx: { p: 1, borderTop: "1px solid", borderColor: "divider", mb: 1.5 }, children: [
        /* @__PURE__ */ jsx41(
          Typography28,
          {
            variant: "caption",
            color: "primary",
            sx: {
              fontWeight: 700,
              textTransform: "uppercase",
              fontSize: "0.65rem",
              display: "block",
              mb: 0.5
            },
            children: t("emr.notes.evaluationAssessment", "Evaluasi / Assessment")
          }
        ),
        resourceMaps.assessment.length > 0 ? resourceMaps.assessment.map((r, i) => /* @__PURE__ */ jsx41(ResourceRenderer, { resource: r, everything: resources, asResult: true }, i)) : /* @__PURE__ */ jsx41(Typography28, { variant: "body2", sx: { fontSize: "0.8rem", fontWeight: 500 }, children: sections.assessment?.text?.div ? /* @__PURE__ */ jsx41(
          "div",
          {
            dangerouslySetInnerHTML: {
              __html: sanitizeHtml(sections.assessment.text.div)
            }
          }
        ) : "-" })
      ] }),
      sections.plan && /* @__PURE__ */ jsxs32(Box32, { sx: { p: 1, borderTop: "1px solid", borderColor: "divider" }, children: [
        /* @__PURE__ */ jsx41(
          Typography28,
          {
            variant: "caption",
            color: "primary",
            sx: {
              fontWeight: 700,
              textTransform: "uppercase",
              fontSize: "0.65rem",
              display: "block",
              mb: 0.5
            },
            children: t("emr.notes.followUpPlan", "Rencana Tindak Lanjut")
          }
        ),
        /* @__PURE__ */ jsx41(Typography28, { variant: "body2", sx: { fontSize: "0.8rem", fontWeight: 500 }, children: sections.plan.text?.div ? /* @__PURE__ */ jsx41("div", { dangerouslySetInnerHTML: { __html: sanitizeHtml(sections.plan.text.div) } }) : "-" })
      ] })
    ] })
  ] }) });
}

// src/integrated-viewer/emr-detail/components/death-certificate-card.tsx
import { useState as useState18 } from "react";
import Box33 from "@mui/material/Box";
import Paper3 from "@mui/material/Paper";
import Typography29 from "@mui/material/Typography";
import { Card as Card7, Divider as Divider10, Collapse as Collapse5, IconButton as IconButton7, CardContent as CardContent7 } from "@mui/material";
import { jsx as jsx42, jsxs as jsxs33 } from "react/jsx-runtime";
function DeathCertificateCard({
  composition,
  resources,
  encounterId,
  showActions = true
}) {
  const t = useLabels();
  const [expanded, setExpanded] = useState18(true);
  const toggleExpanded = () => setExpanded((v) => !v);
  const author = composition.author?.[0];
  const {
    code: compositionTypeCode,
    display: compositionTypeDisplay,
    system: compositionTypeSystem
  } = getCompositionTypeCoding(composition);
  const subject = composition.subject;
  const attester = composition.attester?.[0];
  const resolveResource = (refStr) => {
    if (!refStr) return null;
    if (refStr.startsWith("#")) {
      const id = refStr.substring(1);
      return composition.contained?.find((r) => r.id === id);
    }
    return lookupRefResource(refStr, resources);
  };
  const formatLocation = (loc) => {
    if (!loc) return "-";
    const name = loc.name || "";
    const address = loc.address;
    if (!address) return name;
    const lines = Array.isArray(address.line) ? address.line.join(", ") : address.line || "";
    const parts = [lines, address.city, address.postalCode, address.country].filter(Boolean);
    return `${name} (${parts.join(", ")})`;
  };
  return /* @__PURE__ */ jsx42(Card7, { sx: { mb: 2, border: "1px solid", borderColor: "divider" }, children: /* @__PURE__ */ jsxs33(CardContent7, { sx: { position: "relative" }, children: [
    showActions && /* @__PURE__ */ jsx42(
      Box33,
      {
        sx: {
          position: "absolute",
          top: 0,
          right: 0,
          zIndex: 1,
          pr: 3,
          pt: 2
        },
        children: /* @__PURE__ */ jsx42(
          ResourceActionsMenu,
          {
            payload: composition,
            historyContext: {
              encounterId,
              encounterResources: entriesFrom(resources)
            }
          }
        )
      }
    ),
    /* @__PURE__ */ jsxs33(
      Box33,
      {
        sx: {
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "2fr 2fr" },
          mb: 1
        },
        children: [
          /* @__PURE__ */ jsxs33(Box33, { children: [
            /* @__PURE__ */ jsxs33(Box33, { sx: { display: "flex", alignItems: "center", gap: 1, mb: 1 }, children: [
              /* @__PURE__ */ jsx42(Typography29, { variant: "h4", color: "primary", children: t("emr.notes.deathCertificateTitle", "Sertifikat Medis Penyebab Kematian (SMPK)") }),
              /* @__PURE__ */ jsx42(IconButton7, { size: "small", onClick: toggleExpanded, children: /* @__PURE__ */ jsx42(
                Icon,
                {
                  icon: expanded ? "eva:arrow-down-fill" : "eva:arrow-right-fill",
                  sx: { color: "primary.main" }
                }
              ) })
            ] }),
            /* @__PURE__ */ jsx42(
              CompositionDocTypeRow,
              {
                display: compositionTypeDisplay ?? "Death certificate",
                code: compositionTypeCode ?? "64297-5",
                system: compositionTypeSystem
              }
            )
          ] }),
          /* @__PURE__ */ jsxs33(
            Box33,
            {
              sx: {
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "3fr 2fr 1fr 2fr" },
                gap: 0
              },
              children: [
                /* @__PURE__ */ jsxs33(Box33, { sx: { mt: 1 }, children: [
                  /* @__PURE__ */ jsx42(Typography29, { variant: "caption", color: "text.secondary", children: t("emr.notes.doctorAuthor", "DOKTER / AUTHOR") }),
                  /* @__PURE__ */ jsx42(Typography29, { variant: "body2", children: getPractitionerName(author, resources) || "-" })
                ] }),
                /* @__PURE__ */ jsxs33(Box33, { sx: { mt: 1 }, children: [
                  /* @__PURE__ */ jsx42(Typography29, { variant: "caption", color: "text.secondary", children: t("emr.notes.docDate", "TANGGAL DOKUMEN") }),
                  /* @__PURE__ */ jsx42(Typography29, { variant: "body2", children: composition.date ? /* @__PURE__ */ jsx42(DateTime, { date: composition.date, format: "DD MMM YYYY HH:mm" }) : "-" })
                ] }),
                /* @__PURE__ */ jsxs33(Box33, { sx: { mt: 1 }, children: [
                  /* @__PURE__ */ jsx42(Typography29, { variant: "caption", color: "text.secondary", children: t("emr.notes.status", "STATUS") }),
                  /* @__PURE__ */ jsx42(Typography29, { variant: "body2", children: /* @__PURE__ */ jsx42(Tag, { color: composition.status === "final" ? "success" : "default", children: composition.status }) })
                ] }),
                /* @__PURE__ */ jsx42(
                  DocumentTteSection,
                  {
                    targetResource: composition,
                    entriesOrEnc: resources,
                    encounterId,
                    reviewMode: showActions ? "live" : "version"
                  }
                )
              ]
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsxs33(Collapse5, { in: expanded, children: [
      /* @__PURE__ */ jsx42(Divider10, { sx: { my: 1.5, borderStyle: "dashed" } }),
      /* @__PURE__ */ jsxs33(
        Paper3,
        {
          variant: "outlined",
          sx: {
            p: 3,
            borderColor: "divider",
            background: (theme) => `linear-gradient(to bottom, ${theme.palette.background.paper}, ${neutralBg(theme)})`,
            borderRadius: 1.5,
            boxShadow: (theme) => iceShadow(theme, "sm")
          },
          children: [
            /* @__PURE__ */ jsxs33(Box33, { sx: { textAlign: "center", mb: 3 }, children: [
              /* @__PURE__ */ jsx42(
                Typography29,
                {
                  variant: "h5",
                  sx: { fontWeight: 700, color: "primary.dark", letterSpacing: 0.5 },
                  children: t("emr.notes.deathCertificateHeader", "SERTIFIKAT MEDIS PENYEBAB KEMATIAN")
                }
              ),
              attester?.party?.display && /* @__PURE__ */ jsx42(
                Typography29,
                {
                  variant: "subtitle2",
                  color: "text.secondary",
                  sx: { fontWeight: 600, mt: 0.5 },
                  children: attester.party.display.toUpperCase()
                }
              ),
              /* @__PURE__ */ jsx42(
                Divider10,
                {
                  sx: {
                    mt: 1.5,
                    mx: "auto",
                    width: "60%",
                    borderWidth: 1,
                    borderColor: "primary.main"
                  }
                }
              )
            ] }),
            subject && /* @__PURE__ */ jsxs33(
              Box33,
              {
                sx: {
                  mb: 3,
                  p: 2,
                  bgcolor: "background.paper",
                  borderRadius: 1,
                  border: "1px solid",
                  borderColor: "divider"
                },
                children: [
                  /* @__PURE__ */ jsx42(Typography29, { variant: "subtitle2", color: "primary", sx: { fontWeight: 700, mb: 1 }, children: t("emr.notes.deceasedIdentity", "IDENTITAS JENAZAH / PASIEN") }),
                  /* @__PURE__ */ jsxs33(
                    Box33,
                    {
                      sx: {
                        display: "grid",
                        gridTemplateColumns: { xs: "1fr", md: "1fr 2fr" },
                        gap: 1
                      },
                      children: [
                        /* @__PURE__ */ jsxs33(Box33, { children: [
                          /* @__PURE__ */ jsx42(Typography29, { variant: "caption", color: "text.secondary", children: t("emr.notes.patientNameUpper", "NAMA PASIEN") }),
                          /* @__PURE__ */ jsx42(Typography29, { variant: "body2", sx: { fontWeight: 600 }, children: subject.display || "-" })
                        ] }),
                        /* @__PURE__ */ jsxs33(Box33, { children: [
                          /* @__PURE__ */ jsx42(Typography29, { variant: "caption", color: "text.secondary", children: t("emr.notes.medicalRecordNoId", "NO. REKAM MEDIS / ID") }),
                          /* @__PURE__ */ jsx42(Typography29, { variant: "body2", sx: { fontFamily: "monospace" }, children: subject.reference || "-" })
                        ] })
                      ]
                    }
                  )
                ]
              }
            ),
            /* @__PURE__ */ jsx42(Box33, { sx: { display: "flex", flexDirection: "column", gap: 3 }, children: composition.section?.map((sec, idx) => {
              const isLoincCauseOfDeath = sec.code?.coding?.some(
                (c) => c.code === "79378-6"
              );
              const isLoincOtherCauses = sec.code?.coding?.some((c) => c.code === "69441-4");
              return /* @__PURE__ */ jsxs33(Box33, { children: [
                /* @__PURE__ */ jsxs33(
                  Typography29,
                  {
                    variant: "subtitle2",
                    color: "primary",
                    sx: {
                      fontWeight: 700,
                      textTransform: "uppercase",
                      mb: 1,
                      fontSize: "0.75rem",
                      letterSpacing: 0.5,
                      display: "flex",
                      alignItems: "center",
                      gap: 0.5
                    },
                    children: [
                      /* @__PURE__ */ jsx42(
                        Icon,
                        {
                          icon: isLoincCauseOfDeath ? "solar:heart-bold" : isLoincOtherCauses ? "solar:info-circle-bold" : "solar:user-bold",
                          width: 16
                        }
                      ),
                      sec.title || t("emr.notes.data", "Data")
                    ]
                  }
                ),
                /* @__PURE__ */ jsx42(
                  Paper3,
                  {
                    sx: {
                      p: 2,
                      bgcolor: "background.paper",
                      border: "1px solid",
                      borderColor: "divider"
                    },
                    children: /* @__PURE__ */ jsx42(Box33, { sx: { display: "flex", flexDirection: "column", gap: 1.5 }, children: sec.entry?.map((ent, entIdx) => {
                      const resolved = resolveResource(ent.reference);
                      let valueStr = "-";
                      let isLocation = false;
                      if (resolved) {
                        if (resolved.resourceType === "Location") {
                          valueStr = formatLocation(resolved);
                          isLocation = true;
                        } else if (resolved.resourceType === "Observation") {
                          valueStr = getObservationValue(resolved);
                        }
                      } else {
                        valueStr = ent.display || "-";
                      }
                      return /* @__PURE__ */ jsxs33(
                        Box33,
                        {
                          sx: {
                            display: "grid",
                            gridTemplateColumns: { xs: "1fr", md: "1fr 2fr" },
                            borderBottom: entIdx < sec.entry.length - 1 ? "1px solid" : "none",
                            borderColor: "divider",
                            pb: entIdx < sec.entry.length - 1 ? 1.5 : 0
                          },
                          children: [
                            /* @__PURE__ */ jsx42(
                              Typography29,
                              {
                                variant: "body2",
                                color: "text.secondary",
                                sx: { fontWeight: 500 },
                                children: ent.display || resolved?.code?.coding?.[0]?.display || resolved?.resourceType
                              }
                            ),
                            /* @__PURE__ */ jsx42(Box33, { children: /* @__PURE__ */ jsx42(
                              Typography29,
                              {
                                variant: "body2",
                                sx: {
                                  fontWeight: 600,
                                  color: isLocation ? "text.secondary" : "text.primary"
                                },
                                children: valueStr
                              }
                            ) })
                          ]
                        },
                        entIdx
                      );
                    }) })
                  }
                )
              ] }, idx);
            }) })
          ]
        }
      )
    ] })
  ] }) });
}

// src/integrated-viewer/emr-detail/components/resume-card.tsx
import { Fragment as Fragment7, jsx as jsx43, jsxs as jsxs34 } from "react/jsx-runtime";
var RESUME_TITLE_BY_COMPOSITION_TYPE = {
  "97663-9": "Resume Medis IGD",
  "75500-9": "Resume Triage",
  "34105-7": "Resume Medis Rawat Inap",
  "88645-7": "Resume Medis Rawat Jalan",
  "11504-8": "Laporan Operasi",
  "28570-0": "Laporan Tindakan",
  "84062-9": "Laporan Anestesi",
  "57057-2": "Laporan Persalinan",
  "64297-5": "Sertifikat Medis Penyebab Kematian"
  // Add more mappings as needed
};
function renderDatedResources(items, allResources) {
  const getResourceDate = (r) => r.authoredOn || r.effectiveDateTime || r.effectivePeriod?.start || r.dateAsserted || null;
  const sortedItems = [...items].sort((a, b) => {
    const rawDateA = getResourceDate(a);
    const rawDateB = getResourceDate(b);
    const dateA = rawDateA ? new Date(rawDateA).getTime() : 0;
    const dateB = rawDateB ? new Date(rawDateB).getTime() : 0;
    return dateB - dateA;
  });
  const dates = sortedItems.map((r) => {
    const d = getResourceDate(r);
    return d ? fDate(d) : null;
  }).filter(Boolean);
  const uniqueDates = Array.from(new Set(dates));
  const spansMoreThanOneDay = uniqueDates.length > 1;
  if (spansMoreThanOneDay) {
    const grouped = {};
    sortedItems.forEach((r) => {
      const d = getResourceDate(r);
      const dateKey = d ? fDate(d) : "Unknown Date";
      if (!grouped[dateKey]) {
        grouped[dateKey] = [];
      }
      grouped[dateKey].push(r);
    });
    return Object.entries(grouped).map(([dateKey, groupResources]) => /* @__PURE__ */ jsxs34(Box34, { sx: { mb: 1.5, pl: 2 }, children: [
      /* @__PURE__ */ jsx43(
        Typography30,
        {
          variant: "subtitle2",
          sx: { mt: 1.5, mb: 0.5, fontWeight: 600, color: "text.secondary" },
          children: dateKey
        }
      ),
      groupResources.map((ci, idx) => /* @__PURE__ */ jsx43(Box34, { children: /* @__PURE__ */ jsx43(
        ResourceRenderer,
        {
          showCaptions: idx <= 0,
          isOdd: idx % 2 === 1,
          resource: ci,
          everything: allResources
        }
      ) }, ci.id || `${dateKey}-${idx}`))
    ] }, dateKey));
  }
  return sortedItems.map((ci, idx) => /* @__PURE__ */ jsx43(Box34, { children: /* @__PURE__ */ jsx43(
    ResourceRenderer,
    {
      showCaptions: idx <= 0,
      isOdd: idx % 2 === 1,
      resource: ci,
      everything: allResources
    }
  ) }, ci.id || idx));
}
function ResumeCards({
  resources,
  encounterIdx = 0,
  showActions = true,
  defaultExpanded = false
}) {
  const t = useLabels();
  const compositionsToRender = getResourcesByType(resources, "Composition");
  const encounterId = getEncounterIdFromResources(resources) ?? "";
  const [expandedMap, setExpandedMap] = useState19({});
  const bundleEntries = Array.isArray(resources?.entry) ? resources.entry : [];
  const encounterResources = bundleEntries.map(
    (entry) => entry.resource ?? entry
  );
  if (compositionsToRender.length === 0) {
    return /* @__PURE__ */ jsx43(Card8, { sx: { mb: 2 }, children: /* @__PURE__ */ jsx43(CardContent8, { sx: { position: "relative" }, children: /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, py: 2 }, children: /* @__PURE__ */ jsx43(Tag, { startIcon: /* @__PURE__ */ jsx43(Icon, { icon: "solar:danger-triangle-bold", width: 14 }), color: "error", children: t("emr.docs.resumeNotFound", "Resume Medis tidak ditemukan") }) }) }) });
  }
  const sortedCompositions = [...compositionsToRender].sort((a, b) => {
    const codeA = a.type?.coding?.[0]?.code;
    const codeB = b.type?.coding?.[0]?.code;
    const reportOrderMap = {
      "11504-8": 1,
      // Laporan Operasi
      "57057-2": 2,
      // Laporan Persalinan
      "28570-0": 3,
      // Laporan Tindakan
      "84062-9": 4
      // Laporan Anestesi
    };
    const isReportA = codeA ? Object.prototype.hasOwnProperty.call(reportOrderMap, codeA) : false;
    const isReportB = codeB ? Object.prototype.hasOwnProperty.call(reportOrderMap, codeB) : false;
    if (isReportA !== isReportB) {
      return isReportA ? 1 : -1;
    }
    if (isReportA && isReportB && codeA && codeB) {
      const orderA = reportOrderMap[codeA];
      const orderB = reportOrderMap[codeB];
      if (orderA !== orderB) {
        return orderA - orderB;
      }
    }
    const dateA = a.date ? new Date(a.date).getTime() : 0;
    const dateB = b.date ? new Date(b.date).getTime() : 0;
    return dateB - dateA;
  });
  return /* @__PURE__ */ jsx43(Box34, { children: sortedCompositions.map((composition, index) => {
    const compositionId = composition.id || `composition-${index}`;
    const expanded = expandedMap[compositionId] ?? defaultExpanded;
    const toggleExpanded = () => {
      setExpandedMap((prev) => ({
        ...prev,
        [compositionId]: !(prev[compositionId] ?? false)
      }));
    };
    const author = composition.author?.[0];
    const hospitalCourseNarrativeObj = findSectionObject(
      composition,
      "8648-8",
      "http://loinc.org"
    );
    const chiefComplaintRef = [
      ...findSectionReferences(composition, "10154-3", "http://loinc.org")
    ];
    const problemListRef = [
      ...findSectionReferences(composition, "11450-4", "http://loinc.org")
    ];
    const historyOfPresentRef = [
      ...findSectionReferences(composition, "10164-2", "http://loinc.org"),
      ...findSectionReferences(composition, "312850006", "http://snomed.info/sct")
    ];
    const historyOfPastRef = [
      ...findSectionReferences(composition, "11348-0", "http://loinc.org")
    ];
    const allergyRef = [...findSectionReferences(composition, "48765-2", "http://loinc.org")];
    const dischargeDiagnosisNarrativeRef = [
      ...findSectionReferences(composition, "78375-3", "http://loinc.org")
    ];
    const vitalSignRef = findSectionReferences(composition, "8716-3", "http://loinc.org");
    const conciousnessRef = findSectionReferences(composition, "11283-9", "http://loinc.org");
    const assessmentRef = [
      ...findSectionReferences(composition, "51848-0", "http://loinc.org"),
      ...findSectionReferences(composition, "97667-0", "http://loinc.org")
    ];
    const proceduresRef = [
      ...findSectionReferences(composition, "47519-4", "http://loinc.org"),
      ...findSectionReferences(composition, "TK000005", "http://terminology.kemkes.go.id")
    ];
    const resourceProcedures = proceduresRef.map((ref) => lookupRefResource(ref, resources)).filter(Boolean);
    const laboratoryRef = findSectionReferences(composition, "11502-2", "http://loinc.org");
    const familyHistoryRef = findSectionReferences(composition, "10157-6", "http://loinc.org");
    const medicationHistoryRef = findSectionReferences(
      composition,
      "10160-0",
      "http://loinc.org"
    );
    const headToToeRef = findSectionReferences(composition, "10187-3", "http://loinc.org");
    const functionalStatusRef = findSectionReferences(
      composition,
      "47420-5",
      "http://loinc.org"
    );
    const radiologyRef = findSectionReferences(composition, "18782-3", "http://loinc.org");
    const educationRef = findSectionReferences(composition, "34895-3", "http://loinc.org");
    const medsOnAdmissionRef = findSectionReferences(
      composition,
      "42346-7",
      "http://loinc.org"
    );
    const medsDischargeRef = findSectionReferences(composition, "75311-1", "http://loinc.org");
    const planOfCareRef = findSectionReferences(composition, "18776-5", "http://loinc.org");
    const dischargeDietRef = findSectionReferences(composition, "42344-2", "http://loinc.org");
    const leaveHospitalRef = findSectionReferences(composition, "10184-0", "http://loinc.org");
    const dischargeInstructionsRef = findSectionReferences(
      composition,
      "8653-8",
      "http://loinc.org"
    );
    const compositionTypeCode = composition.type?.coding?.[0].code;
    const compositionTypeDisplay = composition.type?.coding?.[0].display;
    const compositionTypeSystem = composition.type?.coding?.[0].system;
    const resumeTitle = compositionTypeCode ? RESUME_TITLE_BY_COMPOSITION_TYPE[compositionTypeCode] || t("emr.docs.medicalResume", "Resume Medis") : t("emr.docs.medicalResume", "Resume Medis");
    const resourceAllergies = allergyRef.map((ref) => lookupRefResource(ref, resources)).filter(Boolean);
    const resourceChiefComplaints = chiefComplaintRef.map((ref) => lookupRefResource(ref, resources)).filter(Boolean);
    const resourceProblemLists = problemListRef.map((ref) => lookupRefResource(ref, resources)).filter(Boolean);
    const resourceDischargeDiag = dischargeDiagnosisNarrativeRef.map((ref) => lookupRefResource(ref, resources)).filter(Boolean);
    const resourceVitalSign = vitalSignRef.map((ref) => lookupRefResource(ref, resources)).filter(Boolean);
    const resourceConciousness = conciousnessRef.map((ref) => lookupRefResource(ref, resources)).filter(Boolean);
    const resourceAssessment = assessmentRef.map((ref) => lookupRefResource(ref, resources)).filter(Boolean);
    const resourceHistoryOfPresent = historyOfPresentRef.map((ref) => lookupRefResource(ref, resources)).filter(Boolean);
    const resourceHistoryOfPastIllness = historyOfPastRef.map((ref) => lookupRefResource(ref, resources)).filter(Boolean);
    const resourceFamilyHistory = familyHistoryRef.map((ref) => lookupRefResource(ref, resources)).filter(Boolean);
    const resourceMedicationHistory = medicationHistoryRef.map((ref) => lookupRefResource(ref, resources)).filter(Boolean);
    const resourceHeadToToe = headToToeRef.map((ref) => lookupRefResource(ref, resources)).filter(Boolean);
    const resourceFunctionalStatus = functionalStatusRef.map((ref) => lookupRefResource(ref, resources)).filter(Boolean);
    const resourceRadiologyRaw = radiologyRef.map((ref) => lookupRefResource(ref, resources)).filter(Boolean);
    const radiologyResultIds = /* @__PURE__ */ new Set();
    resourceRadiologyRaw.forEach((res) => {
      if (res.resourceType === "DiagnosticReport" && Array.isArray(res.result)) {
        res.result.forEach((result) => {
          const ref = result.reference || result;
          if (typeof ref === "string") {
            const parts = ref.split("/");
            radiologyResultIds.add(parts.length >= 2 ? parts[1] : ref);
          }
        });
      }
    });
    const resourceRadiology = resourceRadiologyRaw.filter(
      (res) => res.resourceType === "DiagnosticReport" || !radiologyResultIds.has(res.id || "")
    );
    const resourceEducation = educationRef.map((ref) => lookupRefResource(ref, resources)).filter(Boolean);
    const resourceMedsOnAdmission = medsOnAdmissionRef.map((ref) => lookupRefResource(ref, resources)).filter(Boolean);
    const resourceMedsDischarge = medsDischargeRef.map((ref) => lookupRefResource(ref, resources)).filter(Boolean);
    const resourcePlanOfCare = planOfCareRef.map((ref) => lookupRefResource(ref, resources)).filter(Boolean);
    const resourceDischargeDiet = dischargeDietRef.map((ref) => lookupRefResource(ref, resources)).filter(Boolean);
    const resourceLeaveHospital = leaveHospitalRef.map((ref) => lookupRefResource(ref, resources)).filter(Boolean);
    const resourceDischargeInstructions = dischargeInstructionsRef.map((ref) => lookupRefResource(ref, resources)).filter(Boolean);
    const resourceLaboratoryRaw = laboratoryRef.map((ref) => lookupRefResource(ref, resources)).filter(Boolean);
    const resultReferenceIds = /* @__PURE__ */ new Set();
    resourceLaboratoryRaw.forEach((resource) => {
      if (resource.resourceType === "DiagnosticReport" && Array.isArray(resource.result)) {
        resource.result.forEach((result) => {
          const ref = result.reference || result;
          if (typeof ref === "string") {
            const parts = ref.split("/");
            if (parts.length >= 2) {
              resultReferenceIds.add(parts[1]);
            } else {
              resultReferenceIds.add(ref);
            }
          }
        });
      }
    });
    const resourceLaboratory = resourceLaboratoryRaw.filter((resource) => {
      if (resource.resourceType === "DiagnosticReport") {
        return true;
      }
      return !resultReferenceIds.has(resource.id || "");
    });
    const cardId = `enc-composition-${encounterIdx}-${compositionId}`;
    if (compositionTypeCode === "11504-8") {
      return /* @__PURE__ */ jsx43(Box34, { id: cardId, children: /* @__PURE__ */ jsx43(
        SurgicalNoteCard,
        {
          composition,
          resources,
          encounterId
        }
      ) }, `surgical-card-${index}`);
    }
    if (compositionTypeCode === "28570-0") {
      return /* @__PURE__ */ jsx43(Box34, { id: cardId, children: /* @__PURE__ */ jsx43(
        ProcedureNoteCard,
        {
          composition,
          resources,
          encounterId
        }
      ) }, `procedure-card-${index}`);
    }
    if (compositionTypeCode === "84062-9") {
      return /* @__PURE__ */ jsx43(Box34, { id: cardId, children: /* @__PURE__ */ jsx43(
        AnesthesiaCard,
        {
          composition,
          resources,
          encounterId
        }
      ) }, `anesthesia-card-${index}`);
    }
    if (compositionTypeCode === "57057-2") {
      return /* @__PURE__ */ jsx43(Box34, { id: cardId, children: /* @__PURE__ */ jsx43(
        DeliveryNoteCard,
        {
          composition,
          resources,
          encounterId
        }
      ) }, `delivery-card-${index}`);
    }
    if (compositionTypeCode === "64297-5") {
      return /* @__PURE__ */ jsx43(Box34, { id: cardId, children: /* @__PURE__ */ jsx43(
        DeathCertificateCard,
        {
          composition,
          resources,
          encounterId
        }
      ) }, `death-certificate-card-${index}`);
    }
    return /* @__PURE__ */ jsx43(Card8, { sx: { mb: 2 }, id: cardId, children: /* @__PURE__ */ jsxs34(CardContent8, { sx: { position: "relative" }, children: [
      showActions && /* @__PURE__ */ jsx43(
        Box34,
        {
          sx: {
            position: "absolute",
            top: 0,
            right: 0,
            zIndex: 1,
            pr: 3,
            pt: 2
          },
          children: /* @__PURE__ */ jsx43(
            ResourceActionsMenu,
            {
              payload: composition,
              historyContext: {
                encounterResources,
                encounterId
              }
            }
          )
        }
      ),
      /* @__PURE__ */ jsxs34(
        Box34,
        {
          sx: {
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "2fr 2fr" }
          },
          children: [
            /* @__PURE__ */ jsxs34(Box34, { children: [
              /* @__PURE__ */ jsxs34(Box34, { sx: { display: "flex", alignItems: "center", gap: 1, mb: 1 }, children: [
                /* @__PURE__ */ jsx43(Typography30, { variant: "h4", color: "primary", children: resumeTitle }),
                /* @__PURE__ */ jsx43(IconButton8, { size: "small", onClick: toggleExpanded, children: /* @__PURE__ */ jsx43(
                  Icon,
                  {
                    icon: expanded ? "eva:arrow-down-fill" : "eva:arrow-right-fill",
                    sx: { color: "primary.main" }
                  }
                ) })
              ] }),
              /* @__PURE__ */ jsx43(
                CompositionDocTypeRow,
                {
                  display: compositionTypeDisplay,
                  code: compositionTypeCode,
                  system: compositionTypeSystem
                }
              )
            ] }),
            /* @__PURE__ */ jsxs34(
              Box34,
              {
                sx: {
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "3fr 2fr 1fr 2fr" },
                  gap: 0
                },
                children: [
                  /* @__PURE__ */ jsxs34(Box34, { sx: { mt: 1 }, children: [
                    /* @__PURE__ */ jsx43(Typography30, { variant: "caption", color: "text.secondary", children: t("emr.docs.createdByUpper", "DIBUAT OLEH") }),
                    /* @__PURE__ */ jsx43(Typography30, { variant: "body2", children: getPractitionerName(author, resources) || "-" })
                  ] }),
                  /* @__PURE__ */ jsxs34(Box34, { sx: { mt: 1 }, children: [
                    /* @__PURE__ */ jsx43(Typography30, { variant: "caption", color: "text.secondary", children: t("emr.docs.documentDateUpper", "TANGGAL DOKUMEN") }),
                    /* @__PURE__ */ jsx43(Typography30, { variant: "body2", children: composition.date ? /* @__PURE__ */ jsx43(DateTime, { date: composition.date, format: "DD MMM YYYY HH:mm" }) : "-" })
                  ] }),
                  /* @__PURE__ */ jsxs34(Box34, { sx: { mt: 1 }, children: [
                    /* @__PURE__ */ jsx43(Typography30, { variant: "caption", color: "text.secondary", children: t("emr.docs.statusUpper", "STATUS") }),
                    /* @__PURE__ */ jsx43(Typography30, { variant: "body2", children: /* @__PURE__ */ jsx43(Tag, { children: composition.status }) })
                  ] }),
                  /* @__PURE__ */ jsx43(
                    DocumentTteSection,
                    {
                      targetResource: composition,
                      entriesOrEnc: resources,
                      encounterId,
                      reviewMode: showActions ? "live" : "version"
                    }
                  )
                ]
              }
            )
          ]
        }
      ),
      /* @__PURE__ */ jsxs34(Collapse6, { in: expanded, unmountOnExit: true, children: [
        /* @__PURE__ */ jsx43(Divider11, { sx: { my: 2 } }),
        /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, mt: 2 }, children: /* @__PURE__ */ jsx43(Typography30, { color: "primary", variant: "h6", children: t("emr.docs.hospitalCourse", "Riwayat Perjalanan Perawatan (Hospital Course)") }) }),
        !hospitalCourseNarrativeObj ? /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, py: 2 }, children: /* @__PURE__ */ jsx43(
          Tag,
          {
            startIcon: /* @__PURE__ */ jsx43(Icon, { icon: "solar:danger-triangle-bold", width: 14 }),
            color: "warning",
            children: t("common.noData", "Tidak ada data")
          }
        ) }) : /* @__PURE__ */ jsx43(
          CompositionSectionRenderer,
          {
            resource: hospitalCourseNarrativeObj,
            everything: resources
          }
        ),
        /* @__PURE__ */ jsx43(Divider11, { sx: { my: 2 } }),
        /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, mt: 2 }, children: /* @__PURE__ */ jsx43(Typography30, { color: "primary", variant: "h6", children: t("emr.docs.chiefComplaint", "Keluhan Utama (Chief Complaint)") }) }),
        resourceChiefComplaints.length === 0 ? /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, py: 2 }, children: /* @__PURE__ */ jsx43(
          Tag,
          {
            startIcon: /* @__PURE__ */ jsx43(Icon, { icon: "solar:danger-triangle-bold", width: 14 }),
            color: "warning",
            children: t("common.noData", "Tidak ada data")
          }
        ) }) : resourceChiefComplaints.map((cc, idx) => /* @__PURE__ */ jsx43(
          ResourceRenderer,
          {
            everything: resources,
            resource: cc,
            isOdd: idx % 2 === 1
          },
          cc.id || Math.random()
        )),
        /* @__PURE__ */ jsx43(Divider11, { sx: { my: 2 } }),
        /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, mt: 2 }, children: /* @__PURE__ */ jsx43(Typography30, { color: "primary", variant: "h6", children: t("emr.docs.problemList", "Keluhan Penyerta") }) }),
        resourceProblemLists.length === 0 ? /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, py: 2 }, children: /* @__PURE__ */ jsx43(
          Tag,
          {
            startIcon: /* @__PURE__ */ jsx43(Icon, { icon: "solar:danger-triangle-bold", width: 14 }),
            color: "warning",
            children: t("common.noData", "Tidak ada data")
          }
        ) }) : resourceProblemLists.map((cc, idx) => /* @__PURE__ */ jsx43(
          ResourceRenderer,
          {
            everything: resources,
            resource: cc,
            isOdd: idx % 2 === 1
          },
          cc.id || Math.random()
        )),
        /* @__PURE__ */ jsx43(Divider11, { sx: { my: 2 } }),
        /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, mt: 3 }, children: /* @__PURE__ */ jsx43(Typography30, { color: "primary", variant: "h6", children: t(
          "emr.docs.historyOfPresentIllness",
          "Riwayat Penyakit Sekarang (Present Illness)"
        ) }) }),
        resourceHistoryOfPresent.length === 0 ? /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, py: 2 }, children: /* @__PURE__ */ jsx43(
          Tag,
          {
            startIcon: /* @__PURE__ */ jsx43(Icon, { icon: "solar:danger-triangle-bold", width: 14 }),
            color: "warning",
            children: t("common.noData", "Tidak ada data")
          }
        ) }) : resourceHistoryOfPresent.map((ci, idx) => /* @__PURE__ */ jsx43(
          ResourceRenderer,
          {
            resource: ci,
            isOdd: idx % 2 === 1,
            everything: resources
          },
          ci.id || Math.random()
        )),
        resourceHistoryOfPastIllness.length > 0 && /* @__PURE__ */ jsxs34(Fragment7, { children: [
          /* @__PURE__ */ jsx43(Divider11, { sx: { my: 2 } }),
          /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, mt: 3 }, children: /* @__PURE__ */ jsx43(Typography30, { color: "primary", variant: "h6", children: t(
            "emr.docs.historyOfPastIllness",
            "Riwayat Penyakit Sebelumnya (Past Illness)"
          ) }) }),
          resourceHistoryOfPastIllness.map((ci, idx) => /* @__PURE__ */ jsx43(
            ResourceRenderer,
            {
              resource: ci,
              isOdd: idx % 2 === 1,
              everything: resources
            },
            ci.id || Math.random()
          ))
        ] }),
        resourceFamilyHistory.length > 0 && /* @__PURE__ */ jsxs34(Fragment7, { children: [
          /* @__PURE__ */ jsx43(Divider11, { sx: { my: 2 } }),
          /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, mt: 3 }, children: /* @__PURE__ */ jsx43(Typography30, { color: "primary", variant: "h6", children: t("emr.docs.familyHistory", "Riwayat Penyakit Keluarga") }) }),
          resourceFamilyHistory.map((ci, idx) => /* @__PURE__ */ jsx43(
            ResourceRenderer,
            {
              resource: ci,
              isOdd: idx % 2 === 1,
              everything: resources
            },
            ci.id || Math.random()
          ))
        ] }),
        resourceMedicationHistory.length > 0 && /* @__PURE__ */ jsxs34(Fragment7, { children: [
          /* @__PURE__ */ jsx43(Divider11, { sx: { my: 2 } }),
          /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, mt: 3 }, children: /* @__PURE__ */ jsx43(Typography30, { color: "primary", variant: "h6", children: t("emr.docs.medicationHistory", "Riwayat Pengobatan") }) }),
          renderDatedResources(resourceMedicationHistory, resources)
        ] }),
        /* @__PURE__ */ jsx43(Divider11, { sx: { my: 2 } }),
        /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, mt: 2 }, children: /* @__PURE__ */ jsx43(Typography30, { color: "primary", variant: "h6", children: t("emr.docs.allergies", "Alergi") }) }),
        resourceAllergies.length === 0 ? /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, py: 2 }, children: /* @__PURE__ */ jsx43(
          Tag,
          {
            startIcon: /* @__PURE__ */ jsx43(Icon, { icon: "solar:danger-triangle-bold", width: 14 }),
            color: "warning",
            children: t("common.noData", "Tidak ada data")
          }
        ) }) : resourceAllergies.map((cc, idx) => /* @__PURE__ */ jsx43(
          ResourceRenderer,
          {
            everything: resources,
            resource: cc,
            isOdd: idx % 2 === 1
          },
          cc.id || Math.random()
        )),
        /* @__PURE__ */ jsx43(Divider11, { sx: { my: 2 } }),
        /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, mt: 3 }, children: /* @__PURE__ */ jsx43(Typography30, { color: "primary", variant: "h6", children: t("emr.docs.vitalSignsSection", "Tanda-tanda Vital (Vital Sign)") }) }),
        resourceVitalSign.length === 0 ? /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, py: 2 }, children: /* @__PURE__ */ jsx43(
          Tag,
          {
            startIcon: /* @__PURE__ */ jsx43(Icon, { icon: "solar:danger-triangle-bold", width: 14 }),
            color: "warning",
            children: t("common.noData", "Tidak ada data")
          }
        ) }) : renderDatedResources(resourceVitalSign, resources),
        resourceConciousness.length > 0 && /* @__PURE__ */ jsxs34(Fragment7, { children: [
          /* @__PURE__ */ jsx43(Divider11, { sx: { my: 2 } }),
          /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, mt: 3 }, children: /* @__PURE__ */ jsx43(Typography30, { color: "primary", variant: "h6", children: t(
            "emr.docs.consciousnessPainTriage",
            "Tingkat Kesadaran, Nyeri, Risiko Jatuh, dan Triase"
          ) }) }),
          resourceConciousness.map((ci, idx) => /* @__PURE__ */ jsx43(Box34, { children: /* @__PURE__ */ jsx43(
            ResourceRenderer,
            {
              isOdd: idx % 2 === 1,
              showCaptions: idx <= 0,
              resource: ci,
              everything: resources
            }
          ) }, ci.id))
        ] }),
        resourceHeadToToe.length > 0 && /* @__PURE__ */ jsxs34(Fragment7, { children: [
          /* @__PURE__ */ jsx43(Divider11, { sx: { my: 2 } }),
          /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, mt: 3 }, children: /* @__PURE__ */ jsx43(Typography30, { color: "primary", variant: "h6", children: t("emr.docs.physicalExamHeadToToe", "Pemeriksaan Fisik Head to Toe") }) }),
          resourceHeadToToe.map((ci, idx) => /* @__PURE__ */ jsx43(
            ResourceRenderer,
            {
              resource: ci,
              isOdd: idx % 2 === 1,
              everything: resources
            },
            ci.id || Math.random()
          ))
        ] }),
        resourceFunctionalStatus.length > 0 && /* @__PURE__ */ jsxs34(Fragment7, { children: [
          /* @__PURE__ */ jsx43(Divider11, { sx: { my: 2 } }),
          /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, mt: 3 }, children: /* @__PURE__ */ jsx43(Typography30, { color: "primary", variant: "h6", children: t(
            "emr.docs.functionalStatus",
            "Pemeriksaan Fungsional (Status Psikologis)"
          ) }) }),
          resourceFunctionalStatus.map((ci, idx) => /* @__PURE__ */ jsx43(
            ResourceRenderer,
            {
              resource: ci,
              isOdd: idx % 2 === 1,
              everything: resources
            },
            ci.id || Math.random()
          ))
        ] }),
        /* @__PURE__ */ jsx43(Divider11, { sx: { my: 2 } }),
        /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, mt: 3 }, children: /* @__PURE__ */ jsx43(Typography30, { color: "primary", variant: "h6", children: t("emr.docs.labTests", "Pemeriksaan Laboratorium") }) }),
        resourceLaboratory.length === 0 ? /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, py: 2 }, children: /* @__PURE__ */ jsx43(
          Tag,
          {
            startIcon: /* @__PURE__ */ jsx43(Icon, { icon: "solar:danger-triangle-bold", width: 14 }),
            color: "warning",
            children: t("common.noData", "Tidak ada data")
          }
        ) }) : resourceLaboratory.map((ci, idx) => /* @__PURE__ */ jsx43(Box34, { children: /* @__PURE__ */ jsx43(
          ResourceRenderer,
          {
            isOdd: idx % 2 === 1,
            showCaptions: idx <= 0,
            resource: ci,
            everything: resources
          }
        ) }, ci.id)),
        resourceRadiology.length > 0 && /* @__PURE__ */ jsxs34(Fragment7, { children: [
          /* @__PURE__ */ jsx43(Divider11, { sx: { my: 2 } }),
          /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, mt: 3 }, children: /* @__PURE__ */ jsx43(Typography30, { color: "primary", variant: "h6", children: t("emr.docs.radiologyResults", "Hasil Pemeriksaan Radiologi") }) }),
          resourceRadiology.map((ci, idx) => /* @__PURE__ */ jsx43(
            ResourceRenderer,
            {
              resource: ci,
              isOdd: idx % 2 === 1,
              everything: resources
            },
            ci.id || Math.random()
          ))
        ] }),
        /* @__PURE__ */ jsx43(Divider11, { sx: { my: 2 } }),
        /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, mt: 3 }, children: /* @__PURE__ */ jsx43(Typography30, { color: "primary", variant: "h6", children: t("emr.docs.diagnosis", "Diagnosa") }) }),
        resourceDischargeDiag.length === 0 ? /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, py: 2 }, children: /* @__PURE__ */ jsx43(
          Tag,
          {
            startIcon: /* @__PURE__ */ jsx43(Icon, { icon: "solar:danger-triangle-bold", width: 14 }),
            color: "warning",
            children: t("common.noData", "Tidak ada data")
          }
        ) }) : resourceDischargeDiag.map((ci, idx) => /* @__PURE__ */ jsx43(
          ResourceRenderer,
          {
            resource: ci,
            isOdd: idx % 2 === 1,
            everything: resources
          },
          ci.id || Math.random()
        )),
        /* @__PURE__ */ jsx43(Divider11, { sx: { my: 2 } }),
        /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, mt: 3 }, children: /* @__PURE__ */ jsx43(Typography30, { color: "primary", variant: "h6", children: t("emr.docs.assessment", "Assessment") }) }),
        resourceAssessment.length === 0 ? /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, py: 2 }, children: /* @__PURE__ */ jsx43(
          Tag,
          {
            startIcon: /* @__PURE__ */ jsx43(Icon, { icon: "solar:danger-triangle-bold", width: 14 }),
            color: "warning",
            children: t("common.noData", "Tidak ada data")
          }
        ) }) : resourceAssessment.map((cc, idx) => /* @__PURE__ */ jsx43(
          ResourceRenderer,
          {
            showCaptions: idx <= 0,
            isOdd: idx % 2 === 1,
            everything: resources,
            resource: cc
          },
          cc.id || Math.random()
        )),
        /* @__PURE__ */ jsx43(Divider11, { sx: { my: 2 } }),
        /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, mt: 3 }, children: /* @__PURE__ */ jsx43(Typography30, { color: "primary", variant: "h6", children: t("emr.docs.medicalProcedures", "Tindakan Medis (Procedures)") }) }),
        resourceProcedures.length === 0 ? /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, py: 2 }, children: /* @__PURE__ */ jsx43(
          Tag,
          {
            startIcon: /* @__PURE__ */ jsx43(Icon, { icon: "solar:danger-triangle-bold", width: 14 }),
            color: "warning",
            children: t("common.noData", "Tidak ada data")
          }
        ) }) : resourceProcedures.map((ci, idx) => /* @__PURE__ */ jsx43(
          ResourceRenderer,
          {
            resource: ci,
            isOdd: idx % 2 === 1,
            everything: resources
          },
          ci.id || Math.random()
        )),
        resourceEducation.length > 0 && /* @__PURE__ */ jsxs34(Fragment7, { children: [
          /* @__PURE__ */ jsx43(Divider11, { sx: { my: 2 } }),
          /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, mt: 3 }, children: /* @__PURE__ */ jsx43(Typography30, { color: "primary", variant: "h6", children: t("emr.docs.education", "Edukasi") }) }),
          resourceEducation.map((ci, idx) => /* @__PURE__ */ jsx43(
            ResourceRenderer,
            {
              resource: ci,
              isOdd: idx % 2 === 1,
              everything: resources
            },
            ci.id || Math.random()
          ))
        ] }),
        /* @__PURE__ */ jsx43(Divider11, { sx: { my: 2 } }),
        /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, mt: 2 }, children: /* @__PURE__ */ jsx43(Typography30, { color: "primary", variant: "h6", children: t("emr.docs.medsOnAdmission", "Obat Saat Kunjungan") }) }),
        resourceMedsOnAdmission.length === 0 ? /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, py: 2 }, children: /* @__PURE__ */ jsx43(Tag, { color: "default", children: t("common.noData", "Tidak ada data") }) }) : renderDatedResources(resourceMedsOnAdmission, resources),
        /* @__PURE__ */ jsx43(Divider11, { sx: { my: 2 } }),
        /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, mt: 2 }, children: /* @__PURE__ */ jsx43(Typography30, { color: "primary", variant: "h6", children: t("emr.docs.medsDischarge", "Obat Pulang") }) }),
        resourceMedsDischarge.length === 0 ? /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, py: 2 }, children: /* @__PURE__ */ jsx43(Tag, { color: "default", children: t("common.noData", "Tidak ada data") }) }) : renderDatedResources(resourceMedsDischarge, resources),
        resourcePlanOfCare.length > 0 && /* @__PURE__ */ jsxs34(Fragment7, { children: [
          /* @__PURE__ */ jsx43(Divider11, { sx: { my: 2 } }),
          /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, mt: 3 }, children: /* @__PURE__ */ jsx43(Typography30, { color: "primary", variant: "h6", children: t("emr.docs.planOfCare", "Perencanaan Perawatan (Plan of Care)") }) }),
          resourcePlanOfCare.map((ci, idx) => /* @__PURE__ */ jsx43(
            ResourceRenderer,
            {
              resource: ci,
              isOdd: idx % 2 === 1,
              everything: resources
            },
            ci.id || Math.random()
          ))
        ] }),
        resourceDischargeDiet.length > 0 && /* @__PURE__ */ jsxs34(Fragment7, { children: [
          /* @__PURE__ */ jsx43(Divider11, { sx: { my: 2 } }),
          /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, mt: 3 }, children: /* @__PURE__ */ jsx43(Typography30, { color: "primary", variant: "h6", children: t("emr.docs.dischargeDiet", "Rekomendasi Diet") }) }),
          resourceDischargeDiet.map((ci, idx) => /* @__PURE__ */ jsx43(
            ResourceRenderer,
            {
              resource: ci,
              isOdd: idx % 2 === 1,
              everything: resources
            },
            ci.id || Math.random()
          ))
        ] }),
        resourceLeaveHospital.length > 0 && /* @__PURE__ */ jsxs34(Fragment7, { children: [
          /* @__PURE__ */ jsx43(Divider11, { sx: { my: 2 } }),
          /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, mt: 3 }, children: /* @__PURE__ */ jsx43(Typography30, { color: "primary", variant: "h6", children: t("emr.docs.conditionAtDischarge", "Kondisi Saat Meninggalkan RS") }) }),
          resourceLeaveHospital.map((ci, idx) => /* @__PURE__ */ jsx43(
            ResourceRenderer,
            {
              resource: ci,
              isOdd: idx % 2 === 1,
              everything: resources
            },
            ci.id || Math.random()
          ))
        ] }),
        resourceDischargeInstructions.length > 0 && /* @__PURE__ */ jsxs34(Fragment7, { children: [
          /* @__PURE__ */ jsx43(Divider11, { sx: { my: 2 } }),
          /* @__PURE__ */ jsx43(Box34, { sx: { px: 2, mt: 3 }, children: /* @__PURE__ */ jsx43(Typography30, { color: "primary", variant: "h6", children: t(
            "emr.docs.dischargeInstructions",
            "Rencana Tindak Lanjut (Discharge Instructions)"
          ) }) }),
          resourceDischargeInstructions.map((ci, idx) => /* @__PURE__ */ jsx43(
            ResourceRenderer,
            {
              resource: ci,
              isOdd: idx % 2 === 1,
              everything: resources
            },
            ci.id || Math.random()
          ))
        ] })
      ] })
    ] }) }, `resume-card-${index}`);
  }) });
}

// src/integrated-viewer/emr-detail/components/sep-card.tsx
import { useState as useState20, useEffect as useEffect4 } from "react";
import Box35 from "@mui/material/Box";
import Card9 from "@mui/material/Card";
import Button6 from "@mui/material/Button";
import Divider12 from "@mui/material/Divider";
import Typography31 from "@mui/material/Typography";
import CardContent9 from "@mui/material/CardContent";
import CircularProgress2 from "@mui/material/CircularProgress";
import { Fragment as Fragment8, jsx as jsx44, jsxs as jsxs35 } from "react/jsx-runtime";
function SepSectionCard({ resources, claimDetail }) {
  const t = useLabels();
  const client = useIceClient();
  const [qrDialogOpen, setQrDialogOpen] = useState20(false);
  const targetSep = claimDetail?.sep?.trim();
  const hasTargetSep = Boolean(
    targetSep && targetSep !== "-" && !targetSep.toLowerCase().includes("dummy")
  );
  const [covEligRes, setCovEligRes] = useState20(null);
  const [loadingSep, setLoadingSep] = useState20(hasTargetSep);
  useEffect4(() => {
    let isMounted = true;
    if (!hasTargetSep) {
      const initialCov = extractCoverageEligibilityResponse(resources);
      setCovEligRes(initialCov || null);
      setLoadingSep(false);
      return () => {
        isMounted = false;
      };
    }
    setLoadingSep(true);
    client.searchCoverageEligibilityResponseBySep(targetSep).then((bundle) => {
      if (!isMounted) return;
      const entries = Array.isArray(bundle?.entry) ? bundle.entry : [];
      const found = entries.map((e) => e.resource || e).find((r) => r?.resourceType === "CoverageEligibilityResponse");
      const foundSep = extractSepFromCoverageEligibilityResponse(found);
      if (found && (!foundSep || foundSep === targetSep)) {
        setCovEligRes(found);
      } else {
        setCovEligRes(null);
      }
    }).catch((err) => {
      console.error("Error fetching CoverageEligibilityResponse by SEP:", err);
      if (isMounted) setCovEligRes(null);
    }).finally(() => {
      if (isMounted) setLoadingSep(false);
    });
    return () => {
      isMounted = false;
    };
  }, [client, hasTargetSep, resources, targetSep]);
  if (loadingSep) {
    return /* @__PURE__ */ jsx44(Card9, { sx: { mb: 2 }, id: "enc-sep-section", children: /* @__PURE__ */ jsxs35(
      CardContent9,
      {
        sx: { display: "flex", justifyContent: "center", alignItems: "center", py: 3, gap: 1.5 },
        children: [
          /* @__PURE__ */ jsx44(CircularProgress2, { size: 20 }),
          /* @__PURE__ */ jsx44(Typography31, { variant: "body2", color: "text.secondary", children: t("emr.notes.loadingSep", "Memuat data SEP...") })
        ]
      }
    ) });
  }
  const sepNumber = extractSepFromCoverageEligibilityResponse(covEligRes);
  const isFound = Boolean(covEligRes && (sepNumber ? sepNumber === targetSep : true));
  if (!isFound) {
    return /* @__PURE__ */ jsx44(Card9, { sx: { mb: 2 }, id: "enc-sep-section", children: /* @__PURE__ */ jsx44(CardContent9, { sx: { display: "flex", justifyContent: "center", alignItems: "center" }, children: /* @__PURE__ */ jsx44(Tag, { color: "error", children: t("emr.notes.sepNotFound", "SEP tidak ditemukan") }) }) });
  }
  const noPeserta = extractParticipantNoFromCoverageEligibilityResponse(covEligRes);
  const encounterId = getEncounterIdFromResources(resources) ?? "";
  const orgs = getResourcesByType(resources, "Organization");
  const requesterRef = covEligRes?.requestor?.reference || covEligRes?.requestor?.display;
  const requesterOrgId = requesterRef?.split("/").pop();
  const requesterOrg = orgs.find(
    (res) => res?.resourceType === "Organization" && res?.id === requesterOrgId
  );
  const faskesName = requesterOrg?.name || covEligRes?.requestor?.display || claimDetail?.kode_rs || "-";
  const docDate = covEligRes?.created || covEligRes?.servicedPeriod?.start || claimDetail?.admission_date;
  const docDateValid = docDate != null && docDate !== "" && !Number.isNaN(new Date(docDate).getTime());
  const status = covEligRes?.status || "active";
  const disposition = covEligRes?.disposition;
  const contained = Array.isArray(covEligRes?.contained) ? covEligRes.contained : [];
  const coverage = contained.find((c) => c?.resourceType === "Coverage");
  const coverageClass = Array.isArray(coverage?.class) ? coverage.class : [];
  const classItem = coverageClass.find((cl) => cl?.type?.coding?.[0]?.code === "class");
  const groupItem = coverageClass.find((cl) => cl?.type?.coding?.[0]?.code === "group");
  const kelasHak = classItem?.name || (classItem?.value ? `Kelas ${classItem.value}` : claimDetail?.kelas_rawat ? `Kelas ${claimDetail.kelas_rawat}` : "-");
  const jenisPeserta = groupItem?.name || groupItem?.value || "-";
  const covEligReq = contained.find((c) => c?.resourceType === "CoverageEligibilityRequest");
  const reqContained = Array.isArray(covEligReq?.contained) ? covEligReq.contained : [];
  const qrQuestionnaire = reqContained.find((c) => c?.resourceType === "QuestionnaireResponse") || contained.find((c) => c?.resourceType === "QuestionnaireResponse");
  const findQrAnswer = (items, linkId) => {
    if (!Array.isArray(items)) return void 0;
    for (const it of items) {
      if (it?.linkId === linkId) return it?.answer?.[0];
      if (Array.isArray(it?.item)) {
        const found = findQrAnswer(it.item, linkId);
        if (found !== void 0) return found;
      }
    }
    return void 0;
  };
  const qrItems = Array.isArray(qrQuestionnaire?.item) ? qrQuestionnaire.item : [];
  const patientRef = covEligRes?.patient?.reference || coverage?.beneficiary?.reference || covEligReq?.patient?.reference;
  const patientId = patientRef?.split("/").pop();
  const patients = getResourcesByType(resources, "Patient");
  const patientObj = patients.find(
    (p) => p?.id === patientId || patientRef && patientRef.endsWith(p?.id)
  );
  const qrSubjectName = qrQuestionnaire?.subject?.display;
  const patientName = qrSubjectName || patientObj?.name?.[0]?.text || (Array.isArray(patientObj?.name?.[0]?.given) ? `${patientObj?.name?.[0]?.given?.join(" ")} ${patientObj?.name?.[0]?.family || ""}`.trim() : void 0) || covEligRes?.patient?.display || coverage?.beneficiary?.display || claimDetail?.nama_pasien || "-";
  const patientBirthDate = patientObj?.birthDate || claimDetail?.birth_date;
  const patientGenderRaw = patientObj?.gender || (claimDetail?.sex === "1" ? "male" : claimDetail?.sex === "2" ? "female" : claimDetail?.sex);
  const patientGender = patientGenderRaw === "male" ? "Laki-laki" : patientGenderRaw === "female" ? "Perempuan" : patientGenderRaw || "-";
  const patientTelecom = patientObj?.telecom?.find((item) => item?.system === "phone")?.value;
  const patientMrId = patientObj?.identifier?.find(
    (id) => id?.type?.coding?.some((c) => c?.code === "MR") || id?.system?.includes("medical-record")
  );
  const mrNo = patientMrId?.value || claimDetail?.mrn;
  const finalNoPeserta = noPeserta || claimDetail?.nokartu;
  const encounters = getResourcesByType(resources, "Encounter");
  const primaryEncounter = encounters[0];
  const qrJenisPelayananAnswer = findQrAnswer(qrItems, "1");
  const qrJenisPelayananDisplay = qrJenisPelayananAnswer?.valueCoding?.display || (qrJenisPelayananAnswer?.valueCoding?.code === "IMP" ? "Rawat Inap" : qrJenisPelayananAnswer?.valueCoding?.code === "AMB" ? "Rawat Jalan" : qrJenisPelayananAnswer?.valueCoding?.code);
  const jnsRawat = qrJenisPelayananDisplay || primaryEncounter?.class?.display || primaryEncounter?.class?.code || (covEligReq?.facility ? "Rawat Inap" : claimDetail?.kelas_rawat ? `Kelas ${claimDetail.kelas_rawat}` : "-");
  const qrAsalRujukan = findQrAnswer(qrItems, "2.1")?.valueCoding?.display || findQrAnswer(qrItems, "2.1")?.valueCoding?.code;
  const qrNoRujukan = findQrAnswer(qrItems, "2.3")?.valueString;
  const qrPpkRujukan = findQrAnswer(qrItems, "2.4")?.valueReference?.display || findQrAnswer(qrItems, "2.4")?.valueReference?.reference;
  let faskesPerujuk = "-";
  if (qrPpkRujukan || qrAsalRujukan || qrNoRujukan) {
    const parts = [
      qrPpkRujukan,
      qrAsalRujukan ? `(${qrAsalRujukan})` : "",
      qrNoRujukan ? `No: ${qrNoRujukan}` : ""
    ].filter(Boolean);
    faskesPerujuk = parts.join(" ");
  }
  const qrPoliTujuanAnswer = findQrAnswer(qrItems, "4.1");
  const qrPoliDisplay = qrPoliTujuanAnswer?.valueCoding?.display || qrPoliTujuanAnswer?.valueCoding?.code;
  const subSpesialis = qrPoliDisplay || primaryEncounter?.serviceType?.text || primaryEncounter?.serviceType?.coding?.[0]?.display || primaryEncounter?.location?.[0]?.location?.display || covEligReq?.facility?.display || "-";
  const qrDpjpRef = findQrAnswer(qrItems, "13.2")?.valueReference;
  const qrDpjpDisplay = qrDpjpRef?.display || qrDpjpRef?.reference;
  const dpjpPractitioner = primaryEncounter?.participant?.find(
    (p) => p?.individual?.reference?.includes("Practitioner/") || p?.type?.some(
      (typeItem) => typeItem?.coding?.some((c) => c?.code === "ATND" || c?.code === "PPRF")
    )
  );
  const dokterName = qrDpjpDisplay || covEligReq?.enterer?.display || covEligReq?.enterer?.reference || dpjpPractitioner?.individual?.display || claimDetail?.dpjp || "-";
  const qrNoSuratKontrol = findQrAnswer(qrItems, "13.1")?.valueString;
  const reqDiagnosis = covEligReq?.item?.[0]?.diagnosis?.[0]?.diagnosisCodeableConcept;
  const reqDiagCode = reqDiagnosis?.coding?.[0]?.code;
  const reqDiagDisplay = reqDiagnosis?.coding?.[0]?.display || reqDiagnosis?.text;
  const conditions = getResourcesByType(resources, "Condition");
  const primaryCondition = conditions.find(
    (c) => c?.category?.some(
      (cat) => cat?.coding?.some((code) => code?.code === "encounter-diagnosis")
    )
  ) || conditions[0];
  const condDiagCode = primaryCondition?.code?.coding?.[0]?.code;
  const condDiagDisplay = primaryCondition?.code?.coding?.[0]?.display || primaryCondition?.code?.text;
  const claimDiag = claimDetail?.diaglist_expanded?.[0]?.display ? `${claimDetail.diaglist_expanded[0].code} (${claimDetail.diaglist_expanded[0].display})` : claimDetail?.diaglist || void 0;
  const finalDiagCode = reqDiagCode || condDiagCode;
  const finalDiagText = reqDiagDisplay || condDiagDisplay;
  const diagnosaAwal = finalDiagCode ? `${finalDiagCode}${finalDiagText ? ` (${finalDiagText})` : ""}` : finalDiagText || claimDiag || "-";
  const penjaminName = covEligRes?.insurer?.display || coverage?.payor?.[0]?.display || "BPJS Kesehatan";
  return /* @__PURE__ */ jsx44(Card9, { sx: { mb: 2 }, id: "enc-sep-section", children: /* @__PURE__ */ jsxs35(CardContent9, { children: [
    covEligRes && /* @__PURE__ */ jsx44(
      BaseResourceRenderer,
      {
        sx: { mb: -3 },
        resource: covEligRes,
        actions: /* @__PURE__ */ jsxs35(Box35, { sx: { display: "flex", alignItems: "center", gap: 1 }, children: [
          qrQuestionnaire && /* @__PURE__ */ jsx44(
            Button6,
            {
              size: "small",
              variant: "text",
              color: "primary",
              sx: [
                softSx("primary"),
                {
                  borderRadius: 1,
                  fontSize: "0.75rem",
                  px: 1.5,
                  py: 0.25,
                  textTransform: "none"
                }
              ],
              onClick: () => setQrDialogOpen(true),
              children: t("emr.notes.questionnaireDetail", "Detail Kuesioner (Q0006)")
            }
          ),
          /* @__PURE__ */ jsx44(
            ResourceActionsMenu,
            {
              payload: covEligRes,
              historyContext: {
                encounterId,
                encounterResources: entriesFrom(resources)
              }
            }
          )
        ] })
      }
    ),
    qrQuestionnaire && /* @__PURE__ */ jsx44(
      QuestionnaireResponseDialog,
      {
        open: qrDialogOpen,
        onClose: () => setQrDialogOpen(false),
        qr: qrQuestionnaire
      }
    ),
    /* @__PURE__ */ jsxs35(
      Box35,
      {
        sx: {
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "2fr 2fr" }
        },
        children: [
          /* @__PURE__ */ jsxs35(Box35, { children: [
            /* @__PURE__ */ jsx44(Typography31, { variant: "h4", color: "primary", children: t("emr.notes.sepTitle", "Surat Eligibilitas Peserta (SEP)") }),
            /* @__PURE__ */ jsxs35(
              Box35,
              {
                sx: {
                  display: "grid",
                  gridTemplateColumns: "auto 1fr",
                  gap: 0.5,
                  mt: 1,
                  alignItems: "center"
                },
                children: [
                  sepNumber && /* @__PURE__ */ jsxs35(Fragment8, { children: [
                    /* @__PURE__ */ jsx44(Typography31, { variant: "caption", color: "text.secondary", sx: { textAlign: "left" }, children: t("emr.notes.sepNumber", "No SEP") }),
                    /* @__PURE__ */ jsxs35(Box35, { sx: { display: "flex", alignItems: "center" }, children: [
                      ": ",
                      /* @__PURE__ */ jsx44(CopyableChip, { value: sepNumber, color: "default", sx: softSx("default") })
                    ] })
                  ] }),
                  finalNoPeserta && /* @__PURE__ */ jsxs35(Fragment8, { children: [
                    /* @__PURE__ */ jsx44(Typography31, { variant: "caption", color: "text.secondary", sx: { textAlign: "left" }, children: t("emr.notes.participantNumber", "No Peserta") }),
                    /* @__PURE__ */ jsxs35(Box35, { sx: { display: "flex", alignItems: "center", gap: 0.5 }, children: [
                      ": ",
                      /* @__PURE__ */ jsx44(CopyableChip, { value: finalNoPeserta, color: "default", sx: softSx("default") }),
                      mrNo && /* @__PURE__ */ jsxs35(Typography31, { variant: "caption", color: "text.secondary", children: [
                        "(MR: ",
                        mrNo,
                        ")"
                      ] })
                    ] })
                  ] })
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxs35(
            Box35,
            {
              sx: {
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "3fr 2fr 1fr" },
                gap: 1
              },
              children: [
                /* @__PURE__ */ jsxs35(Box35, { sx: { mt: 1 }, children: [
                  /* @__PURE__ */ jsx44(Typography31, { variant: "caption", color: "text.secondary", children: t("emr.notes.healthFacility", "FASILITAS KESEHATAN") }),
                  /* @__PURE__ */ jsx44(Typography31, { variant: "body2", children: faskesName })
                ] }),
                /* @__PURE__ */ jsxs35(Box35, { sx: { mt: 1 }, children: [
                  /* @__PURE__ */ jsx44(Typography31, { variant: "caption", color: "text.secondary", children: t("emr.notes.docDate", "TANGGAL DOKUMEN") }),
                  /* @__PURE__ */ jsx44(Typography31, { variant: "body2", children: docDateValid ? /* @__PURE__ */ jsx44(DateTime, { date: docDate, format: "DD MMM YYYY HH:mm" }) : "-" })
                ] }),
                /* @__PURE__ */ jsxs35(Box35, { sx: { mt: 1 }, children: [
                  /* @__PURE__ */ jsx44(Typography31, { variant: "caption", color: "text.secondary", children: t("emr.notes.status", "STATUS") }),
                  /* @__PURE__ */ jsx44(Typography31, { variant: "body2", children: /* @__PURE__ */ jsx44(Tag, { color: status === "active" ? "success" : "default", children: status }) })
                ] })
              ]
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsx44(Divider12, { sx: { my: 2 } }),
    /* @__PURE__ */ jsx44(
      Box35,
      {
        sx: {
          pl: 2,
          pr: 4,
          py: 0.5,
          pb: 1
        },
        children: /* @__PURE__ */ jsxs35(
          Box35,
          {
            sx: {
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr" },
              gap: 2
            },
            children: [
              /* @__PURE__ */ jsxs35(Box35, { children: [
                /* @__PURE__ */ jsx44(Typography31, { variant: "caption", color: "text.secondary", children: t("emr.notes.participantName", "NAMA PESERTA") }),
                /* @__PURE__ */ jsx44(Typography31, { variant: "body2", children: patientName })
              ] }),
              /* @__PURE__ */ jsxs35(Box35, { children: [
                /* @__PURE__ */ jsx44(Typography31, { variant: "caption", color: "text.secondary", children: t("emr.notes.birthDateGender", "TGL. LAHIR / KELAMIN") }),
                /* @__PURE__ */ jsx44(Typography31, { variant: "body2", children: patientBirthDate ? /* @__PURE__ */ jsxs35(Fragment8, { children: [
                  /* @__PURE__ */ jsx44(DateTime, { date: patientBirthDate, format: "DD-MM-YYYY" }),
                  " (",
                  patientGender,
                  ")"
                ] }) : patientGender })
              ] }),
              /* @__PURE__ */ jsxs35(Box35, { children: [
                /* @__PURE__ */ jsx44(Typography31, { variant: "caption", color: "text.secondary", children: t("emr.notes.careType", "JENIS RAWAT") }),
                /* @__PURE__ */ jsx44(Typography31, { variant: "body2", children: jnsRawat })
              ] }),
              /* @__PURE__ */ jsxs35(Box35, { children: [
                /* @__PURE__ */ jsx44(Typography31, { variant: "caption", color: "text.secondary", children: t("emr.notes.classRight", "HAK KELAS") }),
                /* @__PURE__ */ jsx44(Typography31, { variant: "body2", children: kelasHak })
              ] }),
              /* @__PURE__ */ jsxs35(Box35, { children: [
                /* @__PURE__ */ jsx44(Typography31, { variant: "caption", color: "text.secondary", children: t("emr.notes.participantType", "JENIS PESERTA") }),
                /* @__PURE__ */ jsx44(Typography31, { variant: "body2", children: jenisPeserta })
              ] }),
              /* @__PURE__ */ jsxs35(Box35, { children: [
                /* @__PURE__ */ jsx44(Typography31, { variant: "caption", color: "text.secondary", children: t("emr.notes.guarantor", "PENJAMIN") }),
                /* @__PURE__ */ jsx44(Typography31, { variant: "body2", children: penjaminName })
              ] }),
              /* @__PURE__ */ jsxs35(Box35, { children: [
                /* @__PURE__ */ jsx44(Typography31, { variant: "caption", color: "text.secondary", children: t("emr.notes.subSpecialistClinic", "SUB / SPESIALIS / POLI") }),
                /* @__PURE__ */ jsx44(Typography31, { variant: "body2", children: subSpesialis })
              ] }),
              /* @__PURE__ */ jsxs35(Box35, { children: [
                /* @__PURE__ */ jsx44(Typography31, { variant: "caption", color: "text.secondary", children: t("emr.notes.doctorDpjp", "DOKTER (DPJP)") }),
                /* @__PURE__ */ jsx44(Typography31, { variant: "body2", children: dokterName })
              ] }),
              /* @__PURE__ */ jsxs35(Box35, { children: [
                /* @__PURE__ */ jsx44(Typography31, { variant: "caption", color: "text.secondary", children: t("emr.notes.referringFacility", "FASKES PERUJUK") }),
                /* @__PURE__ */ jsx44(Typography31, { variant: "body2", children: faskesPerujuk })
              ] }),
              /* @__PURE__ */ jsxs35(Box35, { children: [
                /* @__PURE__ */ jsx44(Typography31, { variant: "caption", color: "text.secondary", children: t("emr.notes.initialDiagnosis", "DIAGNOSA AWAL") }),
                /* @__PURE__ */ jsx44(Typography31, { variant: "body2", children: diagnosaAwal })
              ] }),
              patientTelecom && /* @__PURE__ */ jsxs35(Box35, { children: [
                /* @__PURE__ */ jsx44(Typography31, { variant: "caption", color: "text.secondary", children: t("emr.notes.phoneNumber", "NO. TELEPON") }),
                /* @__PURE__ */ jsx44(Typography31, { variant: "body2", children: patientTelecom })
              ] }),
              qrNoSuratKontrol && /* @__PURE__ */ jsxs35(Box35, { children: [
                /* @__PURE__ */ jsx44(Typography31, { variant: "caption", color: "text.secondary", children: t("emr.notes.controlLetter", "SURAT KONTROL") }),
                /* @__PURE__ */ jsx44(Typography31, { variant: "body2", children: qrNoSuratKontrol })
              ] }),
              disposition && /* @__PURE__ */ jsxs35(Box35, { children: [
                /* @__PURE__ */ jsx44(Typography31, { variant: "caption", color: "text.secondary", children: t("emr.notes.notes", "CATATAN") }),
                /* @__PURE__ */ jsx44(Typography31, { variant: "body2", children: disposition })
              ] })
            ]
          }
        )
      }
    )
  ] }) });
}

// src/integrated-viewer/emr-detail/components/encounter-card.tsx
import Box36 from "@mui/material/Box";
import Tooltip4 from "@mui/material/Tooltip";
import { alpha as alpha4 } from "@mui/material/styles";
import Typography32 from "@mui/material/Typography";
import { Card as Card10, Paper as Paper4, Divider as Divider13, CardContent as CardContent10 } from "@mui/material";
import { Fragment as Fragment9, jsx as jsx45, jsxs as jsxs36 } from "react/jsx-runtime";
function EncounterCards({ resources }) {
  const t = useLabels();
  const encounters = getResourcesByType(resources, "Encounter");
  if (!encounters || encounters.length === 0) {
    return /* @__PURE__ */ jsx45(Card10, { sx: { mb: 2 }, children: /* @__PURE__ */ jsx45(CardContent10, { sx: { display: "flex", justifyContent: "center", alignItems: "center" }, children: /* @__PURE__ */ jsx45(Tag, { color: "error", children: t("emr.notes.encounterNotFound", "Encounter tidak ditemukan") }) }) });
  }
  return /* @__PURE__ */ jsx45(Box36, { children: encounters.map((encounter, index) => {
    const encounterId = encounter.id || `encounter-${index}`;
    const statusHistoryPeriods = (encounter.statusHistory || []).map((history) => history.period).filter(Boolean);
    const periodCandidates = [encounter.period, ...statusHistoryPeriods].filter(
      (period) => period?.start || period?.end
    );
    const periodStart = periodCandidates.reduce((earliest, period) => {
      const start = period?.start;
      if (!start) return earliest;
      if (!earliest) return start;
      return new Date(start) < new Date(earliest) ? start : earliest;
    }, void 0);
    const periodEnd = periodCandidates.reduce((latest, period) => {
      const end = period?.end;
      if (!end) return latest;
      if (!latest) return end;
      return new Date(end) > new Date(latest) ? end : latest;
    }, void 0);
    const duration = calculateDuration(periodStart, periodEnd);
    const identifiers = encounter.identifier || [];
    const faskesIdentifierSystem = identifiers.find(
      (id) => id.system?.includes("sys-ids.kemkes.go.id/encounter/")
    );
    const regId = faskesIdentifierSystem?.value;
    const orgId = encounter.serviceProvider?.reference?.split("/").pop();
    const dpjp = getDpjpFromEncounter(encounter);
    const orgs = getResourcesByType(resources, "Organization");
    const orgName = (orgs || []).find((res) => res?.resourceType === "Organization" && res?.id === orgId)?.name || encounter.serviceProvider?.display || orgId;
    const encounterLocations = extractEncounterLocations(encounter);
    const sortedLocations = [...encounterLocations].sort((a, b) => {
      const aStart = a.period?.start;
      const bStart = b.period?.start;
      if (!aStart && !bStart) return 0;
      if (!aStart) return 1;
      if (!bStart) return -1;
      return new Date(aStart).getTime() - new Date(bStart).getTime();
    });
    const isEmergency = isEmergencyEncounter(encounter);
    const observations = getResourcesByType(resources, "Observation") || [];
    const encounterObservations = observations.filter((obs) => {
      const encRef = obs.encounter?.reference;
      if (!encRef) return false;
      const encId = encRef.split("/").pop();
      return encId === encounter.id;
    });
    const transportasiObs = encounterObservations.find(
      (obs) => obs.code?.coding?.some((c) => c.code === "74286-6")
    );
    const transportasiVal = transportasiObs?.valueCodeableConcept?.coding?.[0]?.display || transportasiObs?.valueCodeableConcept?.text || "\u2014";
    const rujukanObs = encounterObservations.find(
      (obs) => obs.code?.coding?.some((c) => c.code === "OC000034")
    );
    let rujukanVal = "\u2014";
    let rujukanServiceRequest = "";
    if (rujukanObs) {
      if (rujukanObs.valueBoolean !== void 0) {
        rujukanVal = rujukanObs.valueBoolean ? "Ya" : "Tidak";
      }
      if (rujukanObs.basedOn && rujukanObs.basedOn.length > 0) {
        const ref = rujukanObs.basedOn[0]?.reference || "";
        if (ref.includes("ServiceRequest/")) {
          rujukanServiceRequest = ref.split("/").pop() || "";
        }
      }
    }
    const kondisiObs = encounterObservations.find(
      (obs) => obs.code?.coding?.some((c) => c.code === "75910-0")
    );
    const kondisiVal = kondisiObs?.valueCodeableConcept?.coding?.[0]?.display || kondisiObs?.valueCodeableConcept?.text || kondisiObs?.valueCodeableConcept?.coding?.[0]?.code || "\u2014";
    return /* @__PURE__ */ jsx45(Card10, { sx: { mb: 2 }, children: /* @__PURE__ */ jsxs36(CardContent10, { children: [
      /* @__PURE__ */ jsx45(
        BaseResourceRenderer,
        {
          sx: { mb: -3 },
          resource: encounter,
          actions: /* @__PURE__ */ jsx45(
            ResourceActionsMenu,
            {
              payload: encounter,
              historyContext: {
                encounterId,
                encounterResources: entriesFrom(resources)
              }
            }
          )
        },
        encounterId
      ),
      /* @__PURE__ */ jsx45(
        Box36,
        {
          sx: {
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            px: 2
          },
          children: /* @__PURE__ */ jsxs36(
            Box36,
            {
              sx: {
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "3fr 4fr" },
                gap: 2
              },
              children: [
                /* @__PURE__ */ jsx45(Box36, { children: /* @__PURE__ */ jsxs36(Box36, { sx: { display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }, children: [
                  /* @__PURE__ */ jsx45(Typography32, { variant: "h4", color: "primary", children: t("emr.notes.encounterTitle", "Encounter") }),
                  identifiers.some(
                    (id) => id.system === "http://terminology.kemkes.go.id/CodeSystem/special-disease" && id.value === "sensitive"
                  ) && /* @__PURE__ */ jsx45(
                    Tooltip4,
                    {
                      title: t(
                        "emr.notes.sensitiveCaseTooltip",
                        "Kasus Penyakit Khusus: Berkas ini mengandung data medis sensitif yang dilindungi kerahasiaannya."
                      ),
                      children: /* @__PURE__ */ jsx45(
                        Tag,
                        {
                          variant: "soft",
                          color: "error",
                          startIcon: /* @__PURE__ */ jsx45(Icon, { icon: "solar:danger-bold" }),
                          sx: { textTransform: "uppercase", fontWeight: "bold" },
                          children: t("emr.notes.sensitiveCase", "Kasus Sensitif")
                        }
                      )
                    }
                  )
                ] }) }),
                /* @__PURE__ */ jsxs36(
                  Box36,
                  {
                    sx: {
                      display: "grid",
                      gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "3fr 2fr 1fr" },
                      gap: 2
                    },
                    children: [
                      /* @__PURE__ */ jsxs36(Box36, { sx: { mt: 1 }, children: [
                        /* @__PURE__ */ jsx45(Typography32, { variant: "caption", color: "text.secondary", children: t("emr.notes.healthFacility", "FASILITAS KESEHATAN") }),
                        /* @__PURE__ */ jsx45(Typography32, { variant: "body2", children: orgName })
                      ] }),
                      /* @__PURE__ */ jsxs36(Box36, { sx: { mt: 1 }, children: [
                        /* @__PURE__ */ jsx45(Typography32, { variant: "caption", color: "text.secondary", children: t("emr.notes.facilityRegNo", "NO. REGISTER FASKES") }),
                        /* @__PURE__ */ jsx45(Typography32, { variant: "body2", children: regId })
                      ] }),
                      /* @__PURE__ */ jsxs36(Box36, { sx: { mt: 1 }, children: [
                        /* @__PURE__ */ jsx45(Typography32, { variant: "caption", color: "text.secondary", children: t("emr.notes.status", "STATUS") }),
                        /* @__PURE__ */ jsx45(Typography32, { variant: "body2", children: /* @__PURE__ */ jsx45(Tag, { children: encounter.status }) })
                      ] })
                    ]
                  }
                )
              ]
            }
          )
        }
      ),
      /* @__PURE__ */ jsx45(Divider13, { sx: { my: 2 } }),
      /* @__PURE__ */ jsx45(Box36, { sx: { px: 2 }, children: /* @__PURE__ */ jsx45(Typography32, { color: "primary", variant: "h6", children: t("emr.notes.visitInfo", "Informasi Kunjungan") }) }),
      /* @__PURE__ */ jsxs36(
        Box36,
        {
          sx: {
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr 1fr" },
            gap: 2
          },
          children: [
            /* @__PURE__ */ jsx45(Paper4, { sx: { px: 2 }, children: /* @__PURE__ */ jsxs36(Box36, { sx: { mt: 1 }, children: [
              /* @__PURE__ */ jsx45(Typography32, { variant: "caption", color: "text.secondary", children: t("emr.notes.careType", "JENIS RAWAT") }),
              /* @__PURE__ */ jsx45(Box36, { children: /* @__PURE__ */ jsx45(Tag, { children: getCodeableConceptDisplay(encounter.class, "\u2014") }) })
            ] }) }),
            /* @__PURE__ */ jsx45(Paper4, { sx: { px: 2 }, children: /* @__PURE__ */ jsxs36(Box36, { children: [
              /* @__PURE__ */ jsx45(Typography32, { variant: "caption", color: "text.secondary", children: t("emr.notes.startTime", "WAKTU MULAI") }),
              /* @__PURE__ */ jsx45(Typography32, { variant: "body2", children: /* @__PURE__ */ jsx45(DateTime, { date: periodStart }) })
            ] }) }),
            /* @__PURE__ */ jsx45(Paper4, { sx: { px: 2 }, children: /* @__PURE__ */ jsxs36(Box36, { children: [
              /* @__PURE__ */ jsx45(Typography32, { variant: "caption", color: "text.secondary", children: t("emr.notes.endTime", "WAKTU SELESAI") }),
              /* @__PURE__ */ jsx45(Typography32, { variant: "body2", children: /* @__PURE__ */ jsx45(DateTime, { date: periodEnd }) })
            ] }) }),
            /* @__PURE__ */ jsx45(Paper4, { sx: { px: 2 }, children: /* @__PURE__ */ jsxs36(Box36, { children: [
              /* @__PURE__ */ jsx45(Typography32, { variant: "caption", color: "text.secondary", children: t("emr.notes.totalDuration", "TOTAL DURASI") }),
              /* @__PURE__ */ jsx45(Typography32, { variant: "body2", children: duration })
            ] }) }),
            /* @__PURE__ */ jsx45(Paper4, { sx: { px: 2 }, children: /* @__PURE__ */ jsxs36(Box36, { children: [
              /* @__PURE__ */ jsx45(Typography32, { variant: "caption", color: "text.secondary", children: t("emr.notes.dpjp", "DOKTER PENANGGUNG JAWAB PERAWATAN") }),
              /* @__PURE__ */ jsx45(Typography32, { variant: "body2", children: dpjp?.display })
            ] }) })
          ]
        }
      ),
      /* @__PURE__ */ jsx45(Divider13, { sx: { my: 2 } }),
      /* @__PURE__ */ jsx45(Box36, { sx: { px: 2 }, children: /* @__PURE__ */ jsx45(Typography32, { color: "primary", variant: "h6", children: t("emr.notes.locationHistory", "Histori Lokasi") }) }),
      sortedLocations.length > 0 ? /* @__PURE__ */ jsx45(Box36, { sx: { display: "flex", flexDirection: "column", gap: 0, mt: 1 }, children: sortedLocations.map((loc, idx) => (
        // <Paper key={`location-${locIndex}`} sx={{ px: 2, mt: 1 }}>
        /* @__PURE__ */ jsx45(
          Box36,
          {
            sx: {
              borderLeft: (theme) => `solid 4px ${theme.palette.grey[500]}`,
              px: 2,
              py: 1,
              mb: 1,
              backgroundColor: (theme) => idx % 2 === 1 ? alpha4(theme.palette.grey[500], 0.1) : alpha4(theme.palette.grey[500], 0)
            },
            children: /* @__PURE__ */ jsxs36(
              Box36,
              {
                sx: {
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "3fr 3fr 1fr 1fr" },
                  gap: 2
                },
                children: [
                  /* @__PURE__ */ jsxs36(Box36, { sx: { mt: 0 }, children: [
                    /* @__PURE__ */ jsx45(Typography32, { variant: "caption", color: "text.secondary", children: t("emr.notes.location", "LOKASI") }),
                    /* @__PURE__ */ jsx45(Typography32, { variant: "body2", children: loc.location?.display || loc.location?.reference || "-" })
                  ] }),
                  /* @__PURE__ */ jsxs36(Box36, { sx: { mt: 0 }, children: [
                    /* @__PURE__ */ jsx45(Typography32, { variant: "caption", color: "text.secondary", children: t("emr.notes.time", "WAKTU") }),
                    /* @__PURE__ */ jsxs36(Typography32, { variant: "body2", children: [
                      /* @__PURE__ */ jsx45(DateTime, { date: loc.period?.start }),
                      " - ",
                      /* @__PURE__ */ jsx45(DateTime, { date: loc.period?.end })
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxs36(Box36, { sx: { mt: 0 }, children: [
                    /* @__PURE__ */ jsx45(Typography32, { variant: "caption", color: "text.secondary", children: t("emr.notes.serviceClass", "KELAS LAYANAN") }),
                    /* @__PURE__ */ jsxs36(Box36, { children: [
                      loc.serviceClass && loc.serviceClass.code ? /* @__PURE__ */ jsx45(Tag, { children: loc.serviceClass.display || loc.serviceClass.code }) : "-",
                      (() => {
                        const upgradeCode = loc.upgradeClassIndicator?.code;
                        const upgradeIndicators = {
                          "naik-kelas": {
                            icon: "eva:arrow-circle-up-outline",
                            label: t("emr.notes.upgradeClass", "Naik kelas")
                          },
                          "turun-kelas": {
                            icon: "eva:arrow-downward-fill",
                            label: t("emr.notes.downgradeClass", "Turun kelas")
                          },
                          "titip-kelas": {
                            icon: "eva:arrow-back-fill",
                            label: t("emr.notes.entrustedClass", "Titip kelas")
                          }
                        };
                        const indicator = upgradeCode ? upgradeIndicators[upgradeCode] : void 0;
                        if (!indicator) return null;
                        return /* @__PURE__ */ jsx45(
                          Box36,
                          {
                            component: "span",
                            sx: {
                              display: "inline-flex",
                              alignItems: "center",
                              ml: 0.75,
                              transform: "translateY(5px)"
                            },
                            children: /* @__PURE__ */ jsx45(Tooltip4, { title: indicator.label, children: /* @__PURE__ */ jsx45(
                              Icon,
                              {
                                icon: indicator.icon,
                                width: 22,
                                height: 22,
                                sx: { color: "primary.main" }
                              }
                            ) })
                          }
                        );
                      })()
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxs36(Box36, { sx: { mt: 0 }, children: [
                    /* @__PURE__ */ jsx45(Typography32, { variant: "caption", color: "text.secondary", children: t("emr.notes.duration", "DURASI") }),
                    /* @__PURE__ */ jsx45(Typography32, { variant: "body2", children: calculateDuration(loc.period?.start, loc.period?.end) || "-" })
                  ] })
                ]
              }
            )
          },
          `location-${idx}`
        )
      )) }) : /* @__PURE__ */ jsx45(Box36, { sx: { px: 2, mt: 2 }, children: /* @__PURE__ */ jsx45(Typography32, { variant: "body2", color: "text.secondary", children: t("emr.notes.noLocationData", "Tidak ada data lokasi") }) }),
      /* @__PURE__ */ jsx45(Divider13, { sx: { my: 2 } }),
      /* @__PURE__ */ jsx45(Box36, { sx: { px: 2 }, children: /* @__PURE__ */ jsx45(Typography32, { color: "primary", variant: "h6", children: t("emr.notes.careTypeHistory", "Histori Jenis Rawat") }) }),
      encounter.classHistory && encounter.classHistory.length > 0 ? /* @__PURE__ */ jsx45(
        Box36,
        {
          sx: {
            display: "flex",
            flexDirection: "column",
            gap: 0,
            mt: 1
          },
          children: encounter.classHistory.map((cls, idx) => /* @__PURE__ */ jsx45(
            Box36,
            {
              sx: {
                borderLeft: (theme) => `solid 4px ${theme.palette.grey[500]}`,
                px: 2,
                py: 1,
                mb: 1,
                backgroundColor: (theme) => idx % 2 === 1 ? alpha4(theme.palette.grey[500], 0.1) : alpha4(theme.palette.grey[500], 0)
              },
              children: /* @__PURE__ */ jsxs36(
                Box36,
                {
                  sx: {
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "1fr", md: "3fr 3fr 1fr 1fr" },
                    gap: 2
                  },
                  children: [
                    /* @__PURE__ */ jsxs36(Box36, { sx: { mt: 0 }, children: [
                      /* @__PURE__ */ jsx45(Typography32, { variant: "caption", color: "text.secondary", children: t("emr.notes.careType", "JENIS RAWAT") }),
                      /* @__PURE__ */ jsx45(Typography32, { variant: "body2", children: /* @__PURE__ */ jsx45(Tag, { children: getCodeableConceptDisplay(cls.class, "-") }) })
                    ] }),
                    /* @__PURE__ */ jsxs36(Box36, { sx: { mt: 0 }, children: [
                      /* @__PURE__ */ jsx45(Typography32, { variant: "caption", color: "text.secondary", children: t("emr.notes.time", "WAKTU") }),
                      /* @__PURE__ */ jsxs36(Typography32, { variant: "body2", children: [
                        /* @__PURE__ */ jsx45(DateTime, { date: cls.period?.start }),
                        " - ",
                        /* @__PURE__ */ jsx45(DateTime, { date: cls.period?.end })
                      ] })
                    ] }),
                    /* @__PURE__ */ jsxs36(Box36, { sx: { mt: 0 }, children: [
                      /* @__PURE__ */ jsx45(Typography32, { variant: "caption", color: "text.secondary", children: t("emr.notes.duration", "DURASI") }),
                      /* @__PURE__ */ jsx45(Typography32, { variant: "body2", children: calculateDuration(cls.period?.start, cls.period?.end) || "-" })
                    ] })
                  ]
                }
              )
            },
            `location-${idx}`
          ))
        }
      ) : /* @__PURE__ */ jsx45(Box36, { sx: { px: 2, mt: 2 }, children: /* @__PURE__ */ jsx45(Typography32, { variant: "body2", color: "text.secondary", children: t("emr.notes.noCareTypeHistory", "Tidak ada data histori jenis rawat") }) }),
      isEmergency && /* @__PURE__ */ jsxs36(Fragment9, { children: [
        /* @__PURE__ */ jsx45(Divider13, { sx: { my: 2 } }),
        /* @__PURE__ */ jsx45(Box36, { sx: { px: 2, mb: 2 }, children: /* @__PURE__ */ jsxs36(
          Typography32,
          {
            color: "primary",
            variant: "h6",
            sx: { display: "flex", alignItems: "center", gap: 1 },
            children: [
              /* @__PURE__ */ jsx45(Icon, { icon: "mdi:ambulance", width: 22, height: 22 }),
              t("emr.notes.emergencyData", "Data Triase dan Gawat Darurat")
            ]
          }
        ) }),
        /* @__PURE__ */ jsxs36(
          Box36,
          {
            sx: {
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr 1fr" },
              gap: 2,
              px: 2
            },
            children: [
              /* @__PURE__ */ jsxs36(Box36, { sx: { display: "flex", flexDirection: "column" }, children: [
                /* @__PURE__ */ jsx45(
                  Typography32,
                  {
                    variant: "caption",
                    color: "text.secondary",
                    sx: { fontWeight: "bold", display: "block", mb: 0.5 },
                    children: t("emr.notes.arrivalTransport", "SARANA TRANSPORTASI KEDATANGAN")
                  }
                ),
                /* @__PURE__ */ jsxs36(Box36, { sx: { display: "flex", alignItems: "center", gap: 1 }, children: [
                  /* @__PURE__ */ jsx45(
                    Icon,
                    {
                      icon: "solar:bus-bold",
                      width: 16,
                      height: 16,
                      sx: { color: "text.secondary" }
                    }
                  ),
                  /* @__PURE__ */ jsx45(Typography32, { variant: "body2", sx: { fontWeight: 600 }, children: transportasiVal }),
                  transportasiObs && /* @__PURE__ */ jsx45(ResourceActionsMenu, { payload: transportasiObs })
                ] })
              ] }),
              /* @__PURE__ */ jsxs36(Box36, { sx: { display: "flex", flexDirection: "column" }, children: [
                /* @__PURE__ */ jsx45(
                  Typography32,
                  {
                    variant: "caption",
                    color: "text.secondary",
                    sx: { fontWeight: "bold", display: "block", mb: 0.5 },
                    children: t("emr.notes.referralLetter", "SURAT PENGANTAR RUJUKAN")
                  }
                ),
                /* @__PURE__ */ jsxs36(Box36, { sx: { display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }, children: [
                  /* @__PURE__ */ jsx45(
                    Tag,
                    {
                      variant: "soft",
                      color: rujukanVal === "Ya" ? "success" : rujukanVal === "Tidak" ? "error" : "default",
                      sx: { fontSize: "0.75rem", px: 1 },
                      children: rujukanVal
                    }
                  ),
                  rujukanObs && /* @__PURE__ */ jsx45(ResourceActionsMenu, { payload: rujukanObs })
                ] })
              ] }),
              /* @__PURE__ */ jsxs36(Box36, { sx: { display: "flex", flexDirection: "column" }, children: [
                /* @__PURE__ */ jsx45(
                  Typography32,
                  {
                    variant: "caption",
                    color: "text.secondary",
                    sx: { fontWeight: "bold", display: "block", mb: 0.5 },
                    children: t("emr.notes.patientConditionOnArrival", "KONDISI PASIEN TIBA (CTAS)")
                  }
                ),
                /* @__PURE__ */ jsxs36(Box36, { sx: { display: "flex", alignItems: "center", gap: 1 }, children: [
                  /* @__PURE__ */ jsx45(Tag, { variant: "soft", color: "info", sx: { fontSize: "0.75rem", px: 1 }, children: `${t("emr.notes.scalePrefix", "Skala")} ${kondisiVal}` }),
                  kondisiObs && /* @__PURE__ */ jsx45(ResourceActionsMenu, { payload: kondisiObs })
                ] })
              ] })
            ]
          }
        )
      ] })
    ] }) }, `encounter-card-${index}`);
  }) });
}

// src/integrated-viewer/emr-detail/components/icu-cardex-chart.tsx
import { useMemo as useMemo4, useState as useState21 } from "react";
import Box37 from "@mui/material/Box";
import Card11 from "@mui/material/Card";
import Grid2 from "@mui/material/Grid";
import Button7 from "@mui/material/Button";
import Dialog3 from "@mui/material/Dialog";
import { useTheme as useTheme2 } from "@mui/material/styles";
import IconButton9 from "@mui/material/IconButton";
import Typography33 from "@mui/material/Typography";
import CardContent11 from "@mui/material/CardContent";
import DialogTitle3 from "@mui/material/DialogTitle";
import DialogActions3 from "@mui/material/DialogActions";
import DialogContent3 from "@mui/material/DialogContent";
import { jsx as jsx46, jsxs as jsxs37 } from "react/jsx-runtime";
function isObservationVitalSign(observation) {
  if (!observation) return false;
  const category = observation.category?.[0];
  const catCode = category?.coding?.[0]?.code || "";
  const catSystem = (category?.coding?.[0]?.system || "").toLowerCase();
  const codeDisplay = (observation.code?.coding?.[0]?.display || observation.code?.text || "").toLowerCase();
  const codeCode = (observation.code?.coding?.[0]?.code || "").toLowerCase();
  const vitalSignTerms = [
    "blood pressure",
    "systolic",
    "diastolic",
    "heart rate",
    "pulse",
    "temperature",
    "respiratory rate",
    "oxygen saturation",
    "sp02",
    "tanda vital",
    "tekanan darah",
    "nadi",
    "suhu",
    "pernapasan",
    "apgar",
    "weight",
    "height",
    "bmi"
  ];
  return catCode === "vital-signs" || catSystem.includes("observation-category") && catCode === "vital-signs" || vitalSignTerms.some((term) => codeDisplay.includes(term)) || codeCode.startsWith("85354") || codeCode.startsWith("8867") || codeCode.startsWith("9279") || codeCode.startsWith("8310") || codeCode.startsWith("59408");
}
function IcuCardexChart({ resources }) {
  const theme = useTheme2();
  const t = useLabels();
  const [open, setOpen] = useState21(false);
  const entries = useMemo4(() => {
    if (!resources) return [];
    const bundleEntries = Array.isArray(resources.entry) ? resources.entry : [];
    return bundleEntries.map((e) => e.resource || e).filter(Boolean);
  }, [resources]);
  const vitalSignsData = useMemo4(() => {
    const rawVitals = entries.filter(
      (r) => r.resourceType === "Observation" && !isEnteredInError(r) && isObservationVitalSign(r)
    );
    const hrPoints = [];
    const tempPoints = [];
    const rrPoints = [];
    const spo2Points = [];
    const systolicPoints = [];
    const diastolicPoints = [];
    rawVitals.forEach((obs) => {
      const dateStr = obs.effectiveDateTime || obs.effectivePeriod?.start;
      if (!dateStr) return;
      const timestamp = new Date(dateStr).getTime();
      const mainCode = obs.code?.coding?.[0]?.code || "";
      const mainDisplay = (obs.code?.coding?.[0]?.display || obs.code?.text || "").toLowerCase();
      const addValue = (type, val) => {
        const pt = { x: timestamp, y: val, dateStr };
        if (type === "hr") hrPoints.push(pt);
        if (type === "temp") tempPoints.push(pt);
        if (type === "rr") rrPoints.push(pt);
        if (type === "spo2") spo2Points.push(pt);
        if (type === "sbp") systolicPoints.push(pt);
        if (type === "dbp") diastolicPoints.push(pt);
      };
      const valNum = obs.valueQuantity?.value;
      const hasValue = valNum !== void 0 && valNum !== null;
      if (mainCode === "8867-4" || mainDisplay.includes("heart rate") || mainDisplay.includes("nadi") || mainDisplay.includes("pulse")) {
        if (hasValue) addValue("hr", valNum);
      } else if (mainCode === "8310-5" || mainDisplay.includes("temperature") || mainDisplay.includes("suhu") || mainDisplay.includes("temp")) {
        if (hasValue) addValue("temp", valNum);
      } else if (mainCode === "9279-1" || mainDisplay.includes("respiratory") || mainDisplay.includes("pernapasan") || mainDisplay.includes("breath")) {
        if (hasValue) addValue("rr", valNum);
      } else if (mainCode === "59408-5" || mainDisplay.includes("oxygen saturation") || mainDisplay.includes("spo2") || mainDisplay.includes("saturasi")) {
        if (hasValue) addValue("spo2", valNum);
      } else if (mainCode === "8480-6" || mainDisplay.includes("systolic")) {
        if (hasValue) addValue("sbp", valNum);
      } else if (mainCode === "8462-4" || mainDisplay.includes("diastolic")) {
        if (hasValue) addValue("dbp", valNum);
      }
      if (Array.isArray(obs.component)) {
        obs.component.forEach((comp) => {
          const compCode = comp.code?.coding?.[0]?.code || "";
          const compDisplay = (comp.code?.coding?.[0]?.display || comp.code?.text || "").toLowerCase();
          const compVal = comp.valueQuantity?.value;
          if (compVal === void 0 || compVal === null) return;
          if (compCode === "8480-6" || compDisplay.includes("systolic")) {
            addValue("sbp", compVal);
          } else if (compCode === "8462-4" || compDisplay.includes("diastolic")) {
            addValue("dbp", compVal);
          } else if (compCode === "8867-4" || compDisplay.includes("heart rate")) {
            addValue("hr", compVal);
          } else if (compCode === "8310-5" || compDisplay.includes("temperature")) {
            addValue("temp", compVal);
          } else if (compCode === "9279-1" || compDisplay.includes("respiratory")) {
            addValue("rr", compVal);
          } else if (compCode === "59408-5" || compDisplay.includes("oxygen saturation") || compDisplay.includes("spo2")) {
            addValue("spo2", compVal);
          }
        });
      }
    });
    const sortByTime = (a, b) => a.x - b.x;
    hrPoints.sort(sortByTime);
    tempPoints.sort(sortByTime);
    rrPoints.sort(sortByTime);
    spo2Points.sort(sortByTime);
    systolicPoints.sort(sortByTime);
    diastolicPoints.sort(sortByTime);
    return {
      hrPoints,
      tempPoints,
      rrPoints,
      spo2Points,
      systolicPoints,
      diastolicPoints
    };
  }, [entries]);
  const hasData = vitalSignsData.hrPoints.length > 0 || vitalSignsData.tempPoints.length > 0 || vitalSignsData.rrPoints.length > 0 || vitalSignsData.spo2Points.length > 0 || vitalSignsData.systolicPoints.length > 0 || vitalSignsData.diastolicPoints.length > 0;
  if (!hasData) {
    return null;
  }
  const getChartOptions = (color) => ({
    chart: {
      type: "line",
      zoom: { enabled: false },
      toolbar: { show: false },
      sparkline: { enabled: false }
    },
    xaxis: {
      type: "datetime",
      labels: {
        datetimeUTC: false,
        style: {
          colors: theme.palette.text.secondary
        }
      }
    },
    yaxis: {
      labels: {
        style: {
          colors: theme.palette.text.secondary
        }
      }
    },
    stroke: {
      width: 3,
      curve: "smooth"
    },
    markers: {
      size: 4,
      strokeWidth: 1
    },
    colors: [color],
    tooltip: {
      x: {
        format: "dd/MM/yyyy HH:mm"
      }
    }
  });
  return /* @__PURE__ */ jsxs37(Box37, { sx: { px: 2, py: 1 }, children: [
    /* @__PURE__ */ jsx46(
      Button7,
      {
        variant: "text",
        color: "primary",
        sx: softSx("primary"),
        startIcon: /* @__PURE__ */ jsx46(Icon, { icon: "solar:chart-2-linear" }),
        onClick: () => setOpen(true),
        children: t("emr.dialogs.viewCardex", "Lihat Cardex")
      }
    ),
    /* @__PURE__ */ jsxs37(Dialog3, { open, onClose: () => setOpen(false), maxWidth: "lg", fullWidth: true, scroll: "paper", children: [
      /* @__PURE__ */ jsxs37(
        DialogTitle3,
        {
          sx: {
            m: 0,
            p: 2,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
          },
          children: [
            /* @__PURE__ */ jsxs37(Box37, { sx: { display: "flex", alignItems: "center", gap: 1 }, children: [
              /* @__PURE__ */ jsx46(
                Icon,
                {
                  icon: "solar:pulse-bold",
                  width: 24,
                  sx: { color: theme.palette.primary.main }
                }
              ),
              /* @__PURE__ */ jsx46(Typography33, { variant: "h6", children: t("emr.dialogs.vitalSignsTrendCardex", "Grafik Tren Tanda Vital (Cardex ICU)") })
            ] }),
            /* @__PURE__ */ jsx46(IconButton9, { onClick: () => setOpen(false), children: /* @__PURE__ */ jsx46(Icon, { icon: "solar:close-circle-bold" }) })
          ]
        }
      ),
      /* @__PURE__ */ jsx46(DialogContent3, { dividers: true, children: /* @__PURE__ */ jsxs37(Grid2, { container: true, spacing: 3, children: [
        vitalSignsData.hrPoints.length > 0 && /* @__PURE__ */ jsx46(Grid2, { size: { xs: 12, md: 6 }, children: /* @__PURE__ */ jsx46(Card11, { variant: "outlined", children: /* @__PURE__ */ jsxs37(CardContent11, { sx: { p: 2, "&:last-child": { pb: 2 } }, children: [
          /* @__PURE__ */ jsxs37(
            Typography33,
            {
              variant: "subtitle1",
              color: "error.main",
              sx: { mb: 1, display: "flex", alignItems: "center", gap: 0.5 },
              children: [
                /* @__PURE__ */ jsx46(Icon, { icon: "solar:heart-bold" }),
                " ",
                t("emr.dialogs.heartRateTitle", "Detak Jantung (HR / Nadi) - bpm")
              ]
            }
          ),
          /* @__PURE__ */ jsx46(Box37, { sx: { height: 260 }, children: /* @__PURE__ */ jsx46(
            Chart,
            {
              type: "line",
              series: [
                {
                  name: t("emr.dialogs.heartRateSeries", "Detak Jantung"),
                  data: vitalSignsData.hrPoints.map((p) => [p.x, p.y])
                }
              ],
              options: getChartOptions("#FF4842"),
              sx: { height: 260 }
            }
          ) })
        ] }) }) }),
        (vitalSignsData.systolicPoints.length > 0 || vitalSignsData.diastolicPoints.length > 0) && /* @__PURE__ */ jsx46(Grid2, { size: { xs: 12, md: 6 }, children: /* @__PURE__ */ jsx46(Card11, { variant: "outlined", children: /* @__PURE__ */ jsxs37(CardContent11, { sx: { p: 2, "&:last-child": { pb: 2 } }, children: [
          /* @__PURE__ */ jsxs37(
            Typography33,
            {
              variant: "subtitle1",
              color: "primary.main",
              sx: { mb: 1, display: "flex", alignItems: "center", gap: 0.5 },
              children: [
                /* @__PURE__ */ jsx46(Icon, { icon: "solar:pulse-bold" }),
                " ",
                t(
                  "emr.dialogs.bloodPressureTitle",
                  "Tekanan Darah (Sistol / Diastol) - mmHg"
                )
              ]
            }
          ),
          /* @__PURE__ */ jsx46(Box37, { sx: { height: 260 }, children: /* @__PURE__ */ jsx46(
            Chart,
            {
              type: "line",
              series: [
                ...vitalSignsData.systolicPoints.length > 0 ? [
                  {
                    name: t("emr.dialogs.systolicSeries", "Sistolik"),
                    data: vitalSignsData.systolicPoints.map((p) => [p.x, p.y])
                  }
                ] : [],
                ...vitalSignsData.diastolicPoints.length > 0 ? [
                  {
                    name: t("emr.dialogs.diastolicSeries", "Diastolik"),
                    data: vitalSignsData.diastolicPoints.map((p) => [p.x, p.y])
                  }
                ] : []
              ],
              options: {
                ...getChartOptions("#1890FF"),
                colors: ["#1890FF", "#7A0C2E"]
              },
              sx: { height: 260 }
            }
          ) })
        ] }) }) }),
        vitalSignsData.tempPoints.length > 0 && /* @__PURE__ */ jsx46(Grid2, { size: { xs: 12, md: 6 }, children: /* @__PURE__ */ jsx46(Card11, { variant: "outlined", children: /* @__PURE__ */ jsxs37(CardContent11, { sx: { p: 2, "&:last-child": { pb: 2 } }, children: [
          /* @__PURE__ */ jsxs37(
            Typography33,
            {
              variant: "subtitle1",
              color: "warning.main",
              sx: { mb: 1, display: "flex", alignItems: "center", gap: 0.5 },
              children: [
                /* @__PURE__ */ jsx46(Icon, { icon: "solar:thermometer-bold" }),
                " ",
                t("emr.dialogs.bodyTemperatureTitle", "Suhu Tubuh - \xB0C")
              ]
            }
          ),
          /* @__PURE__ */ jsx46(Box37, { sx: { height: 260 }, children: /* @__PURE__ */ jsx46(
            Chart,
            {
              type: "line",
              series: [
                {
                  name: t("emr.dialogs.bodyTemperatureSeries", "Suhu Tubuh"),
                  data: vitalSignsData.tempPoints.map((p) => [p.x, p.y])
                }
              ],
              options: getChartOptions("#FFC107"),
              sx: { height: 260 }
            }
          ) })
        ] }) }) }),
        vitalSignsData.rrPoints.length > 0 && /* @__PURE__ */ jsx46(Grid2, { size: { xs: 12, md: 6 }, children: /* @__PURE__ */ jsx46(Card11, { variant: "outlined", children: /* @__PURE__ */ jsxs37(CardContent11, { sx: { p: 2, "&:last-child": { pb: 2 } }, children: [
          /* @__PURE__ */ jsxs37(
            Typography33,
            {
              variant: "subtitle1",
              color: "info.main",
              sx: { mb: 1, display: "flex", alignItems: "center", gap: 0.5 },
              children: [
                /* @__PURE__ */ jsx46(Icon, { icon: "solar:wind-bold" }),
                " ",
                t("emr.dialogs.respiratoryRateTitle", "Laju Pernapasan (RR) - tpm")
              ]
            }
          ),
          /* @__PURE__ */ jsx46(Box37, { sx: { height: 260 }, children: /* @__PURE__ */ jsx46(
            Chart,
            {
              type: "line",
              series: [
                {
                  name: t("emr.dialogs.respiratoryRateSeries", "Pernapasan"),
                  data: vitalSignsData.rrPoints.map((p) => [p.x, p.y])
                }
              ],
              options: getChartOptions("#1890FF"),
              sx: { height: 260 }
            }
          ) })
        ] }) }) }),
        vitalSignsData.spo2Points.length > 0 && /* @__PURE__ */ jsx46(Grid2, { size: { xs: 12, md: 6 }, children: /* @__PURE__ */ jsx46(Card11, { variant: "outlined", children: /* @__PURE__ */ jsxs37(CardContent11, { sx: { p: 2, "&:last-child": { pb: 2 } }, children: [
          /* @__PURE__ */ jsxs37(
            Typography33,
            {
              variant: "subtitle1",
              color: "success.main",
              sx: { mb: 1, display: "flex", alignItems: "center", gap: 0.5 },
              children: [
                /* @__PURE__ */ jsx46(Icon, { icon: "solar:waterdrops-bold" }),
                " ",
                t("emr.dialogs.oxygenSaturationTitle", "Saturasi Oksigen (SpO2) - %")
              ]
            }
          ),
          /* @__PURE__ */ jsx46(Box37, { sx: { height: 260 }, children: /* @__PURE__ */ jsx46(
            Chart,
            {
              type: "line",
              series: [
                {
                  name: t("emr.dialogs.oxygenSaturationSeries", "Saturasi Oksigen"),
                  data: vitalSignsData.spo2Points.map((p) => [p.x, p.y])
                }
              ],
              options: getChartOptions("#54D62C"),
              sx: { height: 260 }
            }
          ) })
        ] }) }) })
      ] }) }),
      /* @__PURE__ */ jsx46(DialogActions3, { sx: { p: 2 }, children: /* @__PURE__ */ jsx46(Button7, { onClick: () => setOpen(false), variant: "outlined", children: t("common.close", "Tutup") }) })
    ] })
  ] });
}

// src/integrated-viewer/emr-detail/components/other-documents-card.tsx
import Box38 from "@mui/material/Box";
import Card12 from "@mui/material/Card";
import Typography34 from "@mui/material/Typography";
import CardContent12 from "@mui/material/CardContent";
import { jsx as jsx47, jsxs as jsxs38 } from "react/jsx-runtime";
function isDocImagingStudyWithoutServiceRequest(resource) {
  if (!resource || resource.resourceType !== "ImagingStudy") return false;
  const hasDocModality = Array.isArray(resource.modality) && resource.modality.some((m) => m?.code === "DOC");
  if (!hasDocModality) return false;
  const hasBasedOnServiceRequest = Array.isArray(resource.basedOn) && resource.basedOn.some((ref) => {
    const referenceStr = typeof ref === "string" ? ref : ref?.reference || "";
    return referenceStr.includes("ServiceRequest");
  });
  return !hasBasedOnServiceRequest;
}
function OtherDocumentsCard({
  imagingStudies,
  options,
  everything = []
}) {
  const t = useLabels();
  if (!imagingStudies || imagingStudies.length === 0) return null;
  return /* @__PURE__ */ jsx47(Card12, { sx: { mb: 2, borderRadius: 2 }, children: /* @__PURE__ */ jsxs38(CardContent12, { children: [
    /* @__PURE__ */ jsx47(Box38, { sx: { mb: 2 }, children: /* @__PURE__ */ jsx47(Typography34, { variant: "h4", color: "primary", children: t("emr.docs.otherDocumentsTitle", "Dokumen Lainnya") }) }),
    /* @__PURE__ */ jsx47(Box38, { sx: { display: "flex", flexDirection: "column", gap: 1.5 }, children: imagingStudies.map((study, idx) => /* @__PURE__ */ jsx47(
      ResourceRenderer,
      {
        resource: study,
        options,
        everything
      },
      study.id || `other-doc-${idx}`
    )) })
  ] }) });
}

// src/integrated-viewer/emr-detail/emr-detail.tsx
import { jsx as jsx48, jsxs as jsxs39 } from "react/jsx-runtime";
var DicomViewer = lazy2(
  () => import("./dicom-viewer-7PEM5ZJL.js").then((m) => ({ default: m.DicomViewer }))
);
function EmrDetailComponent({
  encounters,
  claimDetail,
  onOpenRaw: handleOpenRaw,
  imagingStudyCache: externalImagingStudyCache = {},
  studyObservationsCache: externalStudyObservationsCache = {},
  studyReportsCache: externalStudyReportsCache = {},
  onOpenDicom: externalOnOpenDicom
}) {
  const t = useLabels();
  const { resourceHistoryPanel } = useEncounterEverythingContext();
  const [dicomModalOpen, setDicomModalOpen] = useState22(false);
  const [dicomStudy, setDicomStudy] = useState22(null);
  const [dicomSeriesIndex, setDicomSeriesIndex] = useState22(0);
  const [dicomInstanceIndex, setDicomInstanceIndex] = useState22(0);
  const [dicomSeriesThumbnails, setDicomSeriesThumbnails] = useState22({});
  const imagingStudyCache = externalImagingStudyCache;
  const studyObservationsCache = externalStudyObservationsCache;
  const studyReportsCache = externalStudyReportsCache;
  const openDicomModal = useCallback9(
    (imagingStudyRes) => {
      if (externalOnOpenDicom) {
        externalOnOpenDicom(imagingStudyRes);
        return;
      }
      const res = imagingStudyRes || null;
      setDicomSeriesThumbnails({});
      setDicomStudy(res);
      setDicomSeriesIndex(0);
      setDicomInstanceIndex(0);
      setDicomModalOpen(true);
    },
    [externalOnOpenDicom]
  );
  const closeDicomModal = useCallback9(() => {
    setDicomModalOpen(false);
    setDicomSeriesThumbnails({});
    setTimeout(() => {
      setDicomStudy(null);
      setDicomSeriesIndex(0);
      setDicomInstanceIndex(0);
    }, 200);
  }, []);
  const handleSeriesChange = useCallback9((index) => {
    setDicomSeriesIndex(index);
    setDicomInstanceIndex(0);
  }, []);
  const handleInstanceChange = useCallback9((index) => {
    setDicomInstanceIndex(index);
  }, []);
  if (!encounters || encounters.length === 0) {
    return /* @__PURE__ */ jsx48(Box39, { sx: { p: 3 }, children: /* @__PURE__ */ jsx48(Typography35, { variant: "body2", color: "text.secondary", children: t("viewer.noEncountersFound", "No encounters found") }) });
  }
  return /* @__PURE__ */ jsx48(
    ViewJsonProvider,
    {
      value: {
        onOpenRaw: handleOpenRaw,
        onOpenHistory: resourceHistoryPanel.openHistory
      },
      children: /* @__PURE__ */ jsxs39(Box39, { children: [
        /* @__PURE__ */ jsx48(SepSectionCard, { resources: encounters, claimDetail }),
        encounters.map((encEverything, idx) => {
          const bundleEntries = Array.isArray(encEverything.entry) ? encEverything.entry : [];
          const entries = bundleEntries.map((e) => e.resource || e);
          const encounterResource = entries.find((r) => r && r.resourceType === "Encounter") || encEverything;
          const encounterKey = encounterResource?.id || `enc-${idx}`;
          const cachedStudies = imagingStudyCache[encounterKey] || [];
          const allResources = [...entries];
          cachedStudies.forEach((study) => {
            if (!allResources.find((r) => r.id === study.id)) {
              allResources.push(study);
            }
          });
          const docOtherStudies = allResources.filter(
            (r) => isDocImagingStudyWithoutServiceRequest(r) && !isEnteredInError(r)
          );
          const filteredResources = allResources.filter(
            (r) => !isDocImagingStudyWithoutServiceRequest(r)
          );
          const { grouped: finalSoapGrouped, otherResources } = groupResourcesBySOAP(
            filteredResources,
            encounterResource
          );
          return /* @__PURE__ */ jsxs39(Box39, { id: `encounter-section-${idx}`, sx: { mb: 3 }, children: [
            /* @__PURE__ */ jsx48(Box39, { id: `enc-detail-${idx}`, children: /* @__PURE__ */ jsx48(EncounterCards, { resources: encEverything }) }),
            (isInpatientEncounter(encounterResource) || isEmergencyEncounter(encounterResource)) && /* @__PURE__ */ jsx48(Box39, { id: `enc-spri-${idx}`, children: /* @__PURE__ */ jsx48(SPRICards, { resources: encEverything, onOpenRaw: handleOpenRaw }) }),
            /* @__PURE__ */ jsx48(Box39, { id: `enc-resume-${idx}`, children: /* @__PURE__ */ jsx48(ResumeCards, { resources: encEverything, encounterIdx: idx }) }),
            /* @__PURE__ */ jsx48(Box39, { id: `enc-cardex-${idx}`, children: /* @__PURE__ */ jsx48(IcuCardexChart, { resources: encEverything }) }),
            /* @__PURE__ */ jsx48(Box39, { id: `enc-soap-${idx}`, children: /* @__PURE__ */ jsx48(Card13, { sx: { mb: 2, borderRadius: 2 }, children: /* @__PURE__ */ jsxs39(CardContent13, { children: [
              /* @__PURE__ */ jsxs39(
                Box39,
                {
                  sx: {
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 2
                  },
                  children: [
                    /* @__PURE__ */ jsx48(Box39, { children: /* @__PURE__ */ jsx48(Typography35, { variant: "h4", color: "primary", children: t("viewer.soapClinicalDocumentation", "SOAP Clinical Documentation") }) }),
                    /* @__PURE__ */ jsx48(ResourceActionsMenu, { payload: encEverything })
                  ]
                }
              ),
              /* @__PURE__ */ jsx48(
                SoapCard,
                {
                  soapGrouped: finalSoapGrouped,
                  otherResources,
                  everything: allResources,
                  options: {
                    onOpenDicom: openDicomModal,
                    studyObservationsCache,
                    studyReportsCache,
                    extractStudyUid: extractStudyUidFromIdentifier
                  }
                }
              )
            ] }) }) }),
            docOtherStudies.length > 0 && /* @__PURE__ */ jsx48(Box39, { id: `enc-other-docs-${idx}`, children: /* @__PURE__ */ jsx48(
              OtherDocumentsCard,
              {
                imagingStudies: docOtherStudies,
                everything: allResources,
                options: {
                  onOpenDicom: openDicomModal,
                  studyObservationsCache,
                  studyReportsCache,
                  extractStudyUid: extractStudyUidFromIdentifier
                }
              }
            ) })
          ] }, encounterKey);
        }),
        !externalOnOpenDicom && /* @__PURE__ */ jsx48(Suspense2, { fallback: null, children: /* @__PURE__ */ jsx48(
          DicomViewer,
          {
            open: dicomModalOpen,
            study: dicomStudy,
            seriesIndex: dicomSeriesIndex,
            instanceIndex: dicomInstanceIndex,
            seriesThumbnails: dicomSeriesThumbnails,
            onClose: closeDicomModal,
            onSeriesChange: handleSeriesChange,
            onInstanceChange: handleInstanceChange
          }
        ) })
      ] })
    }
  );
}
var EmrDetail = memo(EmrDetailComponent);

// src/integrated-viewer/emr-detail/components/evidence-drawer.tsx
import { useRef as useRef3, useMemo as useMemo5, useState as useState23, useEffect as useEffect5 } from "react";
import Box40 from "@mui/material/Box";
import Paper5 from "@mui/material/Paper";
import Drawer from "@mui/material/Drawer";
import Tooltip5 from "@mui/material/Tooltip";
import IconButton10 from "@mui/material/IconButton";
import Typography36 from "@mui/material/Typography";
import { jsx as jsx49, jsxs as jsxs40 } from "react/jsx-runtime";
var EvidenceDrawer = ({ open, onClose, payload, offsetLeft = 0 }) => {
  const t = useLabels();
  const paperRef = useRef3(null);
  const scrollRef = useRef3(null);
  const [copied, setCopied] = useState23(false);
  const [anchor, setAnchor] = useState23("right");
  useEffect5(() => {
    if (!open) return void 0;
    const handlePointerDown = (event) => {
      const target = event.target;
      if (!target || paperRef.current?.contains(target)) return;
      onClose();
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open, onClose]);
  useEffect5(() => {
    if (!open) return void 0;
    const drawerEl = paperRef.current;
    if (!drawerEl) return void 0;
    const handleWheel = (event) => {
      const scrollEl = scrollRef.current;
      const target = event.target;
      if (scrollEl && target && scrollEl.contains(target)) {
        const { scrollTop, scrollHeight, clientHeight } = scrollEl;
        const canScrollUp = scrollTop > 0;
        const canScrollDown = scrollTop + clientHeight < scrollHeight - 1;
        if (event.deltaY < 0 && canScrollUp || event.deltaY > 0 && canScrollDown) {
          return;
        }
      }
      event.preventDefault();
    };
    drawerEl.addEventListener("wheel", handleWheel, { passive: false });
    return () => drawerEl.removeEventListener("wheel", handleWheel);
  }, [open, anchor]);
  const sanitizedPayload = useMemo5(() => sanitizeCreatorIdentifiers(payload), [payload]);
  const formattedJson = useMemo5(
    () => sanitizedPayload != null ? JSON.stringify(sanitizedPayload, null, 2) : "",
    [sanitizedPayload]
  );
  const handleCopy = async () => {
    if (!sanitizedPayload) return;
    try {
      const jsonString = formattedJson || JSON.stringify(sanitizedPayload, null, 2);
      await navigator.clipboard.writeText(jsonString);
      setCopied(true);
      setTimeout(() => setCopied(false), 1e3);
    } catch (error) {
      console.error("Failed to copy to clipboard:", error);
      const textArea = document.createElement("textarea");
      textArea.value = formattedJson || JSON.stringify(sanitizedPayload, null, 2);
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";
      document.body.appendChild(textArea);
      textArea.select();
      try {
        if (navigator?.clipboard?.writeText) {
          await navigator.clipboard.writeText(textArea.value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1e3);
        } else {
          console.warn("Clipboard API not available; copy fallback skipped.");
        }
      } catch (err) {
        console.error("Fallback copy failed:", err);
      }
      document.body.removeChild(textArea);
    }
  };
  const handleToggleSide = () => {
    setAnchor((prev) => prev === "right" ? "left" : "right");
  };
  return /* @__PURE__ */ jsx49(
    Drawer,
    {
      anchor,
      open,
      onClose,
      disableScrollLock: true,
      slotProps: {
        backdrop: {
          sx: { pointerEvents: "none" }
        },
        paper: {
          ref: paperRef,
          sx: {
            width: { xs: "100%", sm: "90%", md: "75%", lg: "50%" },
            pointerEvents: "auto",
            ...anchor === "right" ? { ml: "auto" } : {
              // Keep clear of the dashboard nav (desktop vertical/mini only)
              left: { xs: 0, lg: offsetLeft },
              mr: "auto"
            }
          }
        }
      },
      children: /* @__PURE__ */ jsxs40(
        Box40,
        {
          sx: {
            width: "100%",
            p: 2,
            bgcolor: "background.paper",
            height: "100vh",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden"
          },
          children: [
            /* @__PURE__ */ jsxs40(
              Box40,
              {
                sx: {
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 2
                },
                children: [
                  /* @__PURE__ */ jsx49(Typography36, { variant: "h6", children: t("emr.dialogs.rawJsonData", "Raw JSON Data") }),
                  /* @__PURE__ */ jsxs40(Box40, { sx: { display: "flex", gap: 1 }, children: [
                    /* @__PURE__ */ jsx49(
                      Tooltip5,
                      {
                        title: copied ? t("common.copied", "Copied!") : t("emr.dialogs.copyToClipboard", "Copy to clipboard"),
                        children: /* @__PURE__ */ jsx49(IconButton10, { onClick: handleCopy, size: "small", children: /* @__PURE__ */ jsx49(
                          Icon,
                          {
                            icon: copied ? "eva:checkmark-fill" : "eva:copy-fill",
                            width: 20,
                            height: 20
                          }
                        ) })
                      }
                    ),
                    /* @__PURE__ */ jsx49(Tooltip5, { title: t("emr.dialogs.swapSide", "Swap side"), children: /* @__PURE__ */ jsx49(
                      IconButton10,
                      {
                        onClick: handleToggleSide,
                        size: "small",
                        "aria-label": t("emr.dialogs.swapSide", "Swap side"),
                        children: /* @__PURE__ */ jsx49(
                          Icon,
                          {
                            icon: "solar:transfer-horizontal-bold-duotone",
                            width: 20,
                            height: 20
                          }
                        )
                      }
                    ) }),
                    /* @__PURE__ */ jsx49(IconButton10, { onClick: onClose, size: "small", "aria-label": t("common.close", "Tutup"), children: /* @__PURE__ */ jsx49(Icon, { icon: "eva:close-fill", width: 20, height: 20 }) })
                  ] })
                ]
              }
            ),
            /* @__PURE__ */ jsx49(
              Paper5,
              {
                ref: scrollRef,
                sx: {
                  p: 2,
                  flex: 1,
                  overflow: "auto",
                  bgcolor: "background.default",
                  overscrollBehavior: "contain"
                },
                children: /* @__PURE__ */ jsx49(
                  Box40,
                  {
                    component: "pre",
                    sx: {
                      whiteSpace: "pre-wrap",
                      wordBreak: "break-word",
                      fontSize: "0.8rem",
                      minHeight: "100%"
                    },
                    children: formattedJson || t("common.noData", "No data")
                  }
                )
              }
            )
          ]
        }
      )
    }
  );
};
var evidence_drawer_default = EvidenceDrawer;

// src/integrated-viewer/utils/encounter-group-label.ts
function mapEncounterClass(encClass) {
  const normalized = encClass.trim().toUpperCase();
  if (normalized.includes("EMER") || normalized.includes("GAWAT DARURAT")) {
    return "Gawat Darurat";
  }
  if (normalized.includes("IMP") || normalized.includes("INPATIENT") || normalized.includes("RAWAT INAP")) {
    return "Rawat Inap";
  }
  if (normalized.includes("AMB") || normalized.includes("AMBULATORY") || normalized.includes("RAWAT JALAN")) {
    return "Rawat Jalan";
  }
  if (normalized.includes("OBSENC") || normalized.includes("OBSERVATION") || normalized.includes("OBSERVASI")) {
    return "Observasi";
  }
  return encClass;
}
function getEncounterResourceFromBundle(bundle) {
  if (!bundle || typeof bundle !== "object") {
    return null;
  }
  const bundleObj = bundle;
  const bundleEntries = Array.isArray(bundleObj.entry) ? bundleObj.entry : [];
  const entries = bundleEntries.map((entry) => {
    const e = entry;
    return e.resource ?? entry;
  });
  const encounterResource = entries.find(
    (resource) => resource && resource.resourceType === "Encounter"
  );
  if (encounterResource) {
    return encounterResource;
  }
  const encounters = getResourcesByType(bundle, "Encounter");
  return encounters[0] ?? null;
}
function getEncounterPeriodStart(bundle) {
  const encounter = getEncounterResourceFromBundle(bundle);
  const period = encounter?.period;
  return period?.start;
}
function buildEncounterGroupLabel(bundle) {
  const encounter = getEncounterResourceFromBundle(bundle);
  if (!encounter) {
    return "Kunjungan";
  }
  const rawEncClass = getCodeableConceptDisplay(encounter.class, "Encounter");
  const encClass = mapEncounterClass(rawEncClass);
  const period = encounter.period;
  const encDate = period?.start ? new Date(period.start).toLocaleDateString(getActiveLocale(), {
    day: "numeric",
    month: "short"
  }) : "";
  return `${encClass}${encDate ? ` (${encDate})` : ""}`;
}
function sortEncounterBundles(bundles) {
  return [...bundles].sort((a, b) => {
    const dateA = getEncounterPeriodStart(a);
    const dateB = getEncounterPeriodStart(b);
    const timeA = dateA ? new Date(dateA).getTime() : 0;
    const timeB = dateB ? new Date(dateB).getTime() : 0;
    return timeB - timeA;
  });
}

// src/integrated-viewer/hooks/use-sync-tte-signing-cart.ts
import { useEffect as useEffect6 } from "react";
function useSyncTteSigningCart(encounterEverythings) {
  const { enabled, adapter } = useTte();
  const replaceSyncedEncounters = adapter?.syncEncounters;
  useEffect6(() => {
    if (!replaceSyncedEncounters) {
      return;
    }
    if (!enabled || !encounterEverythings.length) {
      replaceSyncedEncounters([]);
      return;
    }
    const sorted = sortEncounterBundles(encounterEverythings);
    const encounters = sorted.map((bundle, sortKey) => {
      const encounterId = getEncounterIdFromResources(bundle);
      if (!encounterId) {
        return null;
      }
      return {
        encounterId,
        bundle,
        groupMeta: {
          label: buildEncounterGroupLabel(bundle),
          sortKey
        }
      };
    }).filter((entry) => entry !== null);
    replaceSyncedEncounters(encounters);
  }, [enabled, encounterEverythings, replaceSyncedEncounters]);
}

// src/integrated-viewer/emr-detail/components/resource-history-panel.tsx
import { useMemo as useMemo8, useState as useState24, useCallback as useCallback10 } from "react";
import Box42 from "@mui/material/Box";
import Alert2 from "@mui/material/Alert";
import Radio from "@mui/material/Radio";
import Paper6 from "@mui/material/Paper";
import Button9 from "@mui/material/Button";
import Divider15 from "@mui/material/Divider";
import IconButton11 from "@mui/material/IconButton";
import Typography38 from "@mui/material/Typography";
import ListItemButton2 from "@mui/material/ListItemButton";
import CircularProgress3 from "@mui/material/CircularProgress";

// src/integrated-viewer/emr-detail/hooks/use-history-version-tte.ts
import { useMemo as useMemo6 } from "react";
import { useQueries } from "@tanstack/react-query";
var STALE_TIME_MS2 = 5 * 60 * 1e3;
function useHistoryVersionTte(resourceType, resourceId, options) {
  const client = useIceClient();
  const versionIds = options.versionIds;
  const enabled = (options.enabled ?? true) && Boolean(client.searchProvenanceByVersionTarget) && Boolean(resourceType && resourceId) && versionIds.length > 0;
  const queries = useQueries({
    queries: versionIds.map((versionId) => ({
      queryKey: ["fhir-provenance-by-version", resourceType, resourceId, versionId],
      queryFn: ({ signal }) => client.searchProvenanceByVersionTarget(resourceType, resourceId, versionId, signal),
      enabled,
      staleTime: STALE_TIME_MS2
    }))
  });
  const queryFingerprint = queries.map((result) => {
    if (result.isError) {
      return "error";
    }
    if (!result.isSuccess) {
      return "pending";
    }
    return provenanceSearchBundleHasSignature(result.data) ? "signed" : "unsigned";
  }).join("|");
  const signedByVersionId = useMemo6(() => {
    const map = /* @__PURE__ */ new Map();
    const statuses = queryFingerprint.split("|");
    versionIds.forEach((versionId, index) => {
      map.set(versionId, statuses[index] === "signed");
    });
    return map;
  }, [versionIds.join(","), queryFingerprint]);
  return { signedByVersionId };
}

// src/integrated-viewer/emr-detail/components/resource-history-diff-modal.tsx
import Box41 from "@mui/material/Box";
import Alert from "@mui/material/Alert";
import Button8 from "@mui/material/Button";
import Dialog4 from "@mui/material/Dialog";
import Divider14 from "@mui/material/Divider";
import Typography37 from "@mui/material/Typography";
import DialogTitle4 from "@mui/material/DialogTitle";
import DialogActions4 from "@mui/material/DialogActions";
import DialogContent4 from "@mui/material/DialogContent";

// src/integrated-viewer/emr-detail/utils/json-diff.ts
function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function valuesEqual(a, b) {
  if (Object.is(a, b)) {
    return true;
  }
  if (typeof a !== typeof b) {
    return false;
  }
  if (a === null || b === null) {
    return a === b;
  }
  if (typeof a !== "object") {
    return a === b;
  }
  try {
    return JSON.stringify(a) === JSON.stringify(b);
  } catch {
    return false;
  }
}
function joinPath(parent, key) {
  if (parent === "") {
    return String(key);
  }
  return `${parent}.${key}`;
}
function walk(a, b, path, out) {
  if (valuesEqual(a, b)) {
    return;
  }
  const aIsArr = Array.isArray(a);
  const bIsArr = Array.isArray(b);
  const aIsObj = isPlainObject(a);
  const bIsObj = isPlainObject(b);
  if (aIsArr && bIsArr) {
    const max = Math.max(a.length, b.length);
    for (let i = 0; i < max; i += 1) {
      const childPath = joinPath(path, i);
      if (i >= a.length) {
        out.push({ kind: "added", path: childPath, after: b[i] });
      } else if (i >= b.length) {
        out.push({ kind: "removed", path: childPath, before: a[i] });
      } else {
        walk(a[i], b[i], childPath, out);
      }
    }
    return;
  }
  if (aIsObj && bIsObj) {
    const keys = /* @__PURE__ */ new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const key of [...keys].sort()) {
      const childPath = joinPath(path, key);
      const hasA = Object.prototype.hasOwnProperty.call(a, key);
      const hasB = Object.prototype.hasOwnProperty.call(b, key);
      if (!hasA) {
        out.push({ kind: "added", path: childPath, after: b[key] });
      } else if (!hasB) {
        out.push({ kind: "removed", path: childPath, before: a[key] });
      } else {
        walk(a[key], b[key], childPath, out);
      }
    }
    return;
  }
  if (a === void 0 && b !== void 0) {
    out.push({ kind: "added", path: path || "(root)", after: b });
    return;
  }
  if (b === void 0 && a !== void 0) {
    out.push({ kind: "removed", path: path || "(root)", before: a });
    return;
  }
  out.push({
    kind: "changed",
    path: path || "(root)",
    before: a,
    after: b
  });
}
function diffJson(a, b) {
  const out = [];
  walk(a, b, "", out);
  return out;
}
function formatDiffValue(value) {
  if (value === void 0) {
    return "\u2014";
  }
  if (typeof value === "string") {
    return value;
  }
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

// src/integrated-viewer/emr-detail/components/resource-history-diff-modal.tsx
import { jsx as jsx50, jsxs as jsxs41 } from "react/jsx-runtime";
var HISTORY_DATE_FORMAT = "DD MMM YYYY HH:mm";
function truncateId(value, maxLength = 16) {
  if (value.length <= maxLength) {
    return value;
  }
  return `${value.slice(0, maxLength)}\u2026`;
}
function DiffKindLabel({ kind }) {
  const t = useLabels();
  const color = kind === "added" ? "success" : kind === "removed" ? "error" : "warning";
  const text = kind === "added" ? t("emr.dialogs.added", "Added") : kind === "removed" ? t("emr.dialogs.removed", "Removed") : t("emr.dialogs.changed", "Changed");
  return /* @__PURE__ */ jsx50(Tag, { color, variant: "soft", sx: { flexShrink: 0 }, children: text });
}
function VersionHeader({ label, meta }) {
  return /* @__PURE__ */ jsxs41(Box41, { sx: { minWidth: 0 }, children: [
    /* @__PURE__ */ jsx50(Typography37, { variant: "caption", color: "text.secondary", children: label }),
    /* @__PURE__ */ jsx50(Typography37, { variant: "body2", sx: { fontFamily: "monospace" }, noWrap: true, children: truncateId(meta.versionId, 28) }),
    meta.lastUpdated && /* @__PURE__ */ jsx50(Typography37, { variant: "caption", color: "text.secondary", children: fDateTime(meta.lastUpdated, HISTORY_DATE_FORMAT) })
  ] });
}
function ResourceHistoryDiffModal({
  open,
  versionA,
  versionB,
  onClose,
  onOpenRaw
}) {
  const t = useLabels();
  const changes = versionA && versionB ? diffJson(versionA.resource, versionB.resource) : [];
  return /* @__PURE__ */ jsxs41(
    Dialog4,
    {
      open,
      onClose,
      fullWidth: true,
      maxWidth: "md",
      PaperProps: { sx: { height: "80vh" } },
      children: [
        /* @__PURE__ */ jsx50(DialogTitle4, { children: /* @__PURE__ */ jsxs41(Box41, { sx: { display: "flex", flexDirection: "column", gap: 1 }, children: [
          /* @__PURE__ */ jsx50(Typography37, { variant: "h6", children: t("emr.dialogs.compareVersions", "Bandingkan Versi") }),
          versionA && versionB && /* @__PURE__ */ jsxs41(
            Box41,
            {
              sx: {
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr auto 1fr" },
                gap: 1.5,
                alignItems: "center"
              },
              children: [
                /* @__PURE__ */ jsx50(VersionHeader, { label: t("emr.dialogs.versionA", "Versi A"), meta: versionA }),
                /* @__PURE__ */ jsx50(Typography37, { variant: "caption", color: "text.secondary", sx: { textAlign: "center" }, children: "\u2192" }),
                /* @__PURE__ */ jsx50(VersionHeader, { label: t("emr.dialogs.versionB", "Versi B"), meta: versionB })
              ]
            }
          )
        ] }) }),
        /* @__PURE__ */ jsx50(DialogContent4, { dividers: true, sx: { p: 0 }, children: changes.length === 0 ? /* @__PURE__ */ jsx50(Box41, { sx: { p: 3 }, children: /* @__PURE__ */ jsx50(Alert, { severity: "info", children: t("emr.dialogs.noDifferences", "Tidak ada perbedaan") }) }) : /* @__PURE__ */ jsxs41(Box41, { sx: { display: "flex", flexDirection: "column" }, children: [
          /* @__PURE__ */ jsx50(Box41, { sx: { px: 2, py: 1 }, children: /* @__PURE__ */ jsxs41(Typography37, { variant: "caption", color: "text.secondary", children: [
            changes.length,
            " ",
            t("emr.dialogs.differencesCount", "perbedaan")
          ] }) }),
          /* @__PURE__ */ jsx50(Divider14, {}),
          changes.map((change) => /* @__PURE__ */ jsxs41(
            Box41,
            {
              sx: {
                px: 2,
                py: 1.5,
                borderBottom: "1px solid",
                borderColor: "divider",
                display: "flex",
                flexDirection: "column",
                gap: 1
              },
              children: [
                /* @__PURE__ */ jsxs41(Box41, { sx: { display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }, children: [
                  /* @__PURE__ */ jsx50(DiffKindLabel, { kind: change.kind }),
                  /* @__PURE__ */ jsx50(
                    Typography37,
                    {
                      variant: "caption",
                      sx: { fontFamily: "monospace", wordBreak: "break-all" },
                      children: change.path
                    }
                  )
                ] }),
                change.kind !== "added" && /* @__PURE__ */ jsxs41(Box41, { children: [
                  /* @__PURE__ */ jsx50(Typography37, { variant: "caption", color: "text.secondary", children: t("emr.dialogs.before", "Before") }),
                  /* @__PURE__ */ jsx50(
                    Typography37,
                    {
                      component: "pre",
                      variant: "caption",
                      sx: {
                        m: 0,
                        mt: 0.5,
                        p: 1,
                        borderRadius: 1,
                        bgcolor: (theme) => tone(theme, "error", "lighter"),
                        fontFamily: "monospace",
                        whiteSpace: "pre-wrap",
                        wordBreak: "break-word",
                        maxHeight: 160,
                        overflow: "auto"
                      },
                      children: formatDiffValue(change.before)
                    }
                  )
                ] }),
                change.kind !== "removed" && /* @__PURE__ */ jsxs41(Box41, { children: [
                  /* @__PURE__ */ jsx50(Typography37, { variant: "caption", color: "text.secondary", children: t("emr.dialogs.after", "After") }),
                  /* @__PURE__ */ jsx50(
                    Typography37,
                    {
                      component: "pre",
                      variant: "caption",
                      sx: {
                        m: 0,
                        mt: 0.5,
                        p: 1,
                        borderRadius: 1,
                        bgcolor: (theme) => tone(theme, "success", "lighter"),
                        fontFamily: "monospace",
                        whiteSpace: "pre-wrap",
                        wordBreak: "break-word",
                        maxHeight: 160,
                        overflow: "auto"
                      },
                      children: formatDiffValue(change.after)
                    }
                  )
                ] })
              ]
            },
            `${change.kind}:${change.path}`
          ))
        ] }) }),
        /* @__PURE__ */ jsxs41(DialogActions4, { sx: { px: 2, py: 1.5, gap: 1, flexWrap: "wrap" }, children: [
          /* @__PURE__ */ jsx50(
            Button8,
            {
              size: "small",
              variant: "outlined",
              startIcon: /* @__PURE__ */ jsx50(Icon, { icon: "solar:file-text-bold", width: 16 }),
              disabled: !versionA,
              onClick: () => versionA && onOpenRaw(versionA.resource),
              children: t("emr.dialogs.viewJsonA", "View JSON A")
            }
          ),
          /* @__PURE__ */ jsx50(
            Button8,
            {
              size: "small",
              variant: "outlined",
              startIcon: /* @__PURE__ */ jsx50(Icon, { icon: "solar:file-text-bold", width: 16 }),
              disabled: !versionB,
              onClick: () => versionB && onOpenRaw(versionB.resource),
              children: t("emr.dialogs.viewJsonB", "View JSON B")
            }
          ),
          /* @__PURE__ */ jsx50(Box41, { sx: { flex: 1 } }),
          /* @__PURE__ */ jsx50(Button8, { onClick: onClose, children: t("common.close", "Tutup") })
        ] })
      ]
    }
  );
}

// src/integrated-viewer/emr-detail/hooks/use-fhir-resource-history.ts
import { useMemo as useMemo7 } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
var STALE_TIME_MS3 = 5 * 60 * 1e3;
function parseFhirHistoryBundle(bundle, options) {
  const entries = bundle.entry ?? [];
  const seen = /* @__PURE__ */ new Set();
  const parsed = [];
  for (const entry of entries) {
    const resource = entry.resource;
    const versionId = resource?.meta?.versionId;
    const lastUpdated = resource?.meta?.lastUpdated;
    if (!resource || !versionId || !lastUpdated) {
      continue;
    }
    if (seen.has(versionId)) {
      continue;
    }
    seen.add(versionId);
    parsed.push({
      versionId,
      lastUpdated,
      resource,
      isCurrent: options?.currentVersionId === versionId
    });
  }
  parsed.sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime());
  return parsed;
}
function mergeFhirHistoryEntries(pages, options) {
  const byVersion = /* @__PURE__ */ new Map();
  for (const page of pages) {
    for (const entry of page) {
      byVersion.set(entry.versionId, entry);
    }
  }
  const merged = [...byVersion.values()];
  merged.sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime());
  return merged.map((entry) => ({
    ...entry,
    isCurrent: options?.currentVersionId === entry.versionId
  }));
}
function getHistoryBundleNextUrl(bundle) {
  const next = bundle.link?.find((link) => link.relation === "next");
  if (!next?.url) {
    return void 0;
  }
  if (!rewriteFhirHistoryNextUrl(next.url)) {
    console.warn(
      '[useFhirResourceHistory] Bundle link "next" could not be rewritten for console proxy:',
      next.url
    );
    return void 0;
  }
  return next.url;
}
function useFhirResourceHistory(resourceType, resourceId, options) {
  const client = useIceClient();
  const enabled = (options?.enabled ?? true) && Boolean(resourceType && resourceId);
  const query = useInfiniteQuery({
    queryKey: ["fhir-resource-history", resourceType, resourceId],
    queryFn: async ({ pageParam, signal }) => {
      if (pageParam) {
        return client.fetchFhirHistoryPage(pageParam, signal);
      }
      return client.getFhirResourceHistory(resourceType, resourceId, signal);
    },
    initialPageParam: void 0,
    getNextPageParam: (lastPage) => getHistoryBundleNextUrl(lastPage),
    enabled,
    staleTime: STALE_TIME_MS3
  });
  const entries = useMemo7(() => {
    if (!query.data?.pages?.length) {
      return [];
    }
    const pages = query.data.pages.map(
      (page) => parseFhirHistoryBundle(page, {
        currentVersionId: options?.currentVersionId
      })
    );
    return mergeFhirHistoryEntries(pages, {
      currentVersionId: options?.currentVersionId
    });
  }, [query.data, options?.currentVersionId]);
  const total = query.data?.pages?.[0]?.total;
  return {
    entries,
    total,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isFetchingNextPage: query.isFetchingNextPage,
    hasNextPage: Boolean(query.hasNextPage),
    fetchNextPage: query.fetchNextPage,
    error: query.error,
    refetch: query.refetch
  };
}

// src/integrated-viewer/emr-detail/components/resource-history-panel.tsx
import { Fragment as Fragment10, jsx as jsx51, jsxs as jsxs42 } from "react/jsx-runtime";
var HISTORY_DATE_FORMAT2 = "DD MMM YYYY HH:mm";
function truncateId2(value, maxLength = 12) {
  if (value.length <= maxLength) {
    return value;
  }
  return `${value.slice(0, maxLength)}\u2026`;
}
async function resolveEntryResource(client, entry, resourceType, resourceId) {
  if (entry.resource != null) {
    return entry.resource;
  }
  return client.getFhirResourceVersion(resourceType, resourceId, entry.versionId);
}
function ResourceHistoryPanel({
  resourceType,
  resourceId,
  sourcePayload,
  context: _context,
  selectedVersionId,
  onSelectVersion,
  onClose,
  onOpenRaw
}) {
  const client = useIceClient();
  const t = useLabels();
  const currentVersionId = extractResourceVersionId(sourcePayload);
  const {
    entries,
    total,
    isLoading,
    error,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage
  } = useFhirResourceHistory(resourceType, resourceId, {
    enabled: Boolean(resourceType && resourceId),
    currentVersionId
  });
  const versionIds = useMemo8(() => entries.map((entry) => entry.versionId), [entries]);
  const { signedByVersionId } = useHistoryVersionTte(resourceType, resourceId, {
    enabled: Boolean(resourceType && resourceId) && !isLoading && entries.length > 0,
    versionIds
  });
  const [compareMode, setCompareMode] = useState24(false);
  const [compareA, setCompareA] = useState24(null);
  const [compareB, setCompareB] = useState24(null);
  const [diffOpen, setDiffOpen] = useState24(false);
  const [diffA, setDiffA] = useState24(null);
  const [diffB, setDiffB] = useState24(null);
  const [diffLoading, setDiffLoading] = useState24(false);
  const [diffError, setDiffError] = useState24(null);
  const errorMessage = error instanceof Error ? error.message : error ? String(error) : null;
  const canCompare = entries.length >= 2;
  const enterCompareMode = useCallback10(() => {
    if (entries.length < 2) {
      return;
    }
    setCompareMode(true);
    setCompareA(entries[0].versionId);
    setCompareB(entries[1].versionId);
    setDiffError(null);
  }, [entries]);
  const exitCompareMode = useCallback10(() => {
    setCompareMode(false);
    setCompareA(null);
    setCompareB(null);
    setDiffError(null);
  }, []);
  const openDiff = useCallback10(async () => {
    if (!resourceType || !resourceId || !compareA || !compareB || compareA === compareB) {
      return;
    }
    const entryA = entries.find((e) => e.versionId === compareA);
    const entryB = entries.find((e) => e.versionId === compareB);
    if (!entryA || !entryB) {
      return;
    }
    setDiffLoading(true);
    setDiffError(null);
    try {
      const [resourceA, resourceB] = await Promise.all([
        resolveEntryResource(client, entryA, resourceType, resourceId),
        resolveEntryResource(client, entryB, resourceType, resourceId)
      ]);
      setDiffA({
        versionId: entryA.versionId,
        lastUpdated: entryA.lastUpdated,
        resource: resourceA
      });
      setDiffB({
        versionId: entryB.versionId,
        lastUpdated: entryB.lastUpdated,
        resource: resourceB
      });
      setDiffOpen(true);
    } catch (err) {
      setDiffError(err instanceof Error ? err.message : String(err));
    } finally {
      setDiffLoading(false);
    }
  }, [compareA, compareB, entries, resourceId, resourceType]);
  return /* @__PURE__ */ jsxs42(Fragment10, { children: [
    /* @__PURE__ */ jsxs42(
      Paper6,
      {
        sx: {
          width: 320,
          flexShrink: 0,
          position: "sticky",
          top: 100,
          marginLeft: 1,
          maxHeight: "calc(100vh - 140px)",
          overflowY: "auto",
          p: 1.5,
          borderRadius: 1,
          border: "1px solid",
          borderColor: "divider",
          display: "flex",
          flexDirection: "column",
          gap: 1
        },
        children: [
          /* @__PURE__ */ jsxs42(
            Box42,
            {
              sx: {
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: 1
              },
              children: [
                /* @__PURE__ */ jsxs42(Box42, { sx: { minWidth: 0 }, children: [
                  /* @__PURE__ */ jsx51(Typography38, { variant: "subtitle2", noWrap: true, children: resourceType ? `${resourceType} ${t("emr.dialogs.historySuffix", "History")}` : t("emr.dialogs.resourceHistory", "Resource History") }),
                  resourceId && /* @__PURE__ */ jsx51(Typography38, { variant: "caption", color: "text.secondary", noWrap: true, component: "div", children: truncateId2(resourceId, 20) })
                ] }),
                /* @__PURE__ */ jsx51(
                  IconButton11,
                  {
                    size: "small",
                    "aria-label": t("emr.dialogs.closeHistoryPanel", "close history panel"),
                    onClick: onClose,
                    children: /* @__PURE__ */ jsx51(Icon, { icon: "mingcute:close-line", width: 18 })
                  }
                )
              ]
            }
          ),
          /* @__PURE__ */ jsx51(Divider15, {}),
          !isLoading && !errorMessage && entries.length > 0 && /* @__PURE__ */ jsx51(Box42, { sx: { display: "flex", gap: 1, flexWrap: "wrap" }, children: !compareMode ? /* @__PURE__ */ jsx51(
            Button9,
            {
              size: "small",
              variant: "outlined",
              startIcon: /* @__PURE__ */ jsx51(Icon, { icon: "solar:transfer-horizontal-bold-duotone", width: 16 }),
              disabled: !canCompare,
              onClick: enterCompareMode,
              children: t("emr.dialogs.compare", "Bandingkan")
            }
          ) : /* @__PURE__ */ jsxs42(Fragment10, { children: [
            /* @__PURE__ */ jsx51(
              Button9,
              {
                size: "small",
                variant: "contained",
                disabled: !compareA || !compareB || compareA === compareB || diffLoading,
                onClick: () => void openDiff(),
                startIcon: diffLoading ? /* @__PURE__ */ jsx51(CircularProgress3, { size: 14, color: "inherit" }) : /* @__PURE__ */ jsx51(Icon, { icon: "solar:transfer-horizontal-bold-duotone", width: 16 }),
                children: t("emr.dialogs.viewDiff", "Lihat Diff")
              }
            ),
            /* @__PURE__ */ jsx51(Button9, { size: "small", variant: "text", onClick: exitCompareMode, children: t("emr.dialogs.cancel", "Batal") })
          ] }) }),
          diffError && /* @__PURE__ */ jsx51(Alert2, { severity: "error", onClose: () => setDiffError(null), children: diffError }),
          compareMode && /* @__PURE__ */ jsx51(Typography38, { variant: "caption", color: "text.secondary", children: t("emr.dialogs.selectVersionsToCompare", "Pilih versi A dan B untuk dibandingkan.") }),
          isLoading && /* @__PURE__ */ jsxs42(
            Box42,
            {
              sx: {
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                py: 3,
                justifyContent: "center"
              },
              children: [
                /* @__PURE__ */ jsx51(CircularProgress3, { size: 20 }),
                /* @__PURE__ */ jsx51(Typography38, { variant: "body2", color: "text.secondary", children: t("emr.dialogs.loadingHistory", "Memuat riwayat...") })
              ]
            }
          ),
          !isLoading && errorMessage && /* @__PURE__ */ jsx51(
            Alert2,
            {
              severity: "error",
              action: /* @__PURE__ */ jsx51(
                IconButton11,
                {
                  size: "small",
                  "aria-label": t("emr.dialogs.retryHistoryFetch", "retry history fetch"),
                  onClick: () => void refetch(),
                  children: /* @__PURE__ */ jsx51(Icon, { icon: "solar:restart-bold", width: 18 })
                }
              ),
              children: errorMessage
            }
          ),
          !isLoading && !errorMessage && entries.length === 0 && /* @__PURE__ */ jsx51(Typography38, { variant: "body2", color: "text.secondary", sx: { py: 2, textAlign: "center" }, children: t("emr.dialogs.noVersionHistory", "Tidak ada riwayat versi") }),
          !isLoading && !errorMessage && entries.length > 0 && /* @__PURE__ */ jsx51(Box42, { sx: { display: "flex", flexDirection: "column", gap: 0.5 }, children: entries.map((entry) => {
            const isSelected = selectedVersionId === entry.versionId;
            const isSigned = signedByVersionId.get(entry.versionId) === true;
            return /* @__PURE__ */ jsxs42(
              ListItemButton2,
              {
                selected: !compareMode && isSelected,
                onClick: () => {
                  if (compareMode) {
                    return;
                  }
                  onSelectVersion(entry.versionId, entry.resource);
                },
                sx: {
                  borderRadius: 1,
                  flexDirection: "column",
                  alignItems: "flex-start",
                  gap: 0.5,
                  py: 1
                },
                children: [
                  compareMode && /* @__PURE__ */ jsxs42(Box42, { sx: { display: "flex", alignItems: "center", gap: 1, width: "100%" }, children: [
                    /* @__PURE__ */ jsxs42(Box42, { sx: { display: "flex", alignItems: "center", gap: 0.25 }, children: [
                      /* @__PURE__ */ jsx51(Typography38, { variant: "caption", color: "text.secondary", children: "A" }),
                      /* @__PURE__ */ jsx51(
                        Radio,
                        {
                          size: "small",
                          checked: compareA === entry.versionId,
                          onChange: () => {
                            setCompareA(entry.versionId);
                            if (compareB === entry.versionId) {
                              setCompareB(null);
                            }
                          },
                          inputProps: {
                            "aria-label": `${t("emr.dialogs.selectVersionA", "Select version A")} ${entry.versionId}`
                          }
                        }
                      )
                    ] }),
                    /* @__PURE__ */ jsxs42(Box42, { sx: { display: "flex", alignItems: "center", gap: 0.25 }, children: [
                      /* @__PURE__ */ jsx51(Typography38, { variant: "caption", color: "text.secondary", children: "B" }),
                      /* @__PURE__ */ jsx51(
                        Radio,
                        {
                          size: "small",
                          checked: compareB === entry.versionId,
                          onChange: () => {
                            setCompareB(entry.versionId);
                            if (compareA === entry.versionId) {
                              setCompareA(null);
                            }
                          },
                          inputProps: {
                            "aria-label": `${t("emr.dialogs.selectVersionB", "Select version B")} ${entry.versionId}`
                          }
                        }
                      )
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxs42(
                    Box42,
                    {
                      sx: {
                        display: "flex",
                        alignItems: "center",
                        gap: 0.75,
                        width: "100%",
                        flexWrap: "wrap"
                      },
                      children: [
                        /* @__PURE__ */ jsx51(
                          Typography38,
                          {
                            variant: "caption",
                            component: "div",
                            sx: { fontFamily: "monospace", flex: 1, minWidth: 0 },
                            noWrap: true,
                            children: truncateId2(entry.versionId, 24)
                          }
                        ),
                        entry.isCurrent && /* @__PURE__ */ jsx51(Tag, { color: "default", variant: "soft", sx: { flexShrink: 0 }, children: t("emr.dialogs.currentVersion", "Current") }),
                        isSigned && /* @__PURE__ */ jsx51(Box42, { sx: { flexShrink: 0 }, children: /* @__PURE__ */ jsx51(TteStatusLabel, { status: "signed" }) })
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsx51(Typography38, { variant: "caption", color: "text.secondary", children: fDateTime(entry.lastUpdated, HISTORY_DATE_FORMAT2) })
                ]
              },
              entry.versionId
            );
          }) }),
          !isLoading && !errorMessage && entries.length > 0 && /* @__PURE__ */ jsxs42(Fragment10, { children: [
            /* @__PURE__ */ jsx51(Divider15, {}),
            /* @__PURE__ */ jsxs42(Box42, { sx: { display: "flex", flexDirection: "column", gap: 1, px: 0.5 }, children: [
              /* @__PURE__ */ jsxs42(Typography38, { variant: "caption", color: "text.secondary", children: [
                total ?? entries.length,
                " ",
                t("emr.dialogs.versionsCount", "versi"),
                total != null && entries.length < total ? ` (${t("emr.dialogs.loadedCount", "dimuat")} ${entries.length})` : ""
              ] }),
              hasNextPage && /* @__PURE__ */ jsx51(
                Button9,
                {
                  size: "small",
                  variant: "outlined",
                  disabled: isFetchingNextPage,
                  onClick: () => void fetchNextPage(),
                  startIcon: isFetchingNextPage ? /* @__PURE__ */ jsx51(CircularProgress3, { size: 14 }) : /* @__PURE__ */ jsx51(Icon, { icon: "eva:arrow-downward-fill", width: 16 }),
                  children: t("emr.dialogs.loadMore", "Muat lebih banyak")
                }
              )
            ] })
          ] })
        ]
      }
    ),
    /* @__PURE__ */ jsx51(
      ResourceHistoryDiffModal,
      {
        open: diffOpen,
        versionA: diffA,
        versionB: diffB,
        onClose: () => setDiffOpen(false),
        onOpenRaw
      }
    )
  ] });
}

// src/claim-viewer/claim-confidence-dock/use-claim-confidence.ts
import { useMemo as useMemo9 } from "react";
function formatIcd10Code(code) {
  if (!code) return "";
  const trimmed = code.trim();
  if (trimmed.includes(".")) return trimmed.toUpperCase();
  if (/^[A-Z][0-9]{2}[0-9A-Z]+$/i.test(trimmed)) {
    return `${trimmed.substring(0, 3)}.${trimmed.substring(3)}`.toUpperCase();
  }
  return trimmed.toUpperCase();
}
function formatIcd9Code(code) {
  if (!code) return "";
  const trimmed = code.trim();
  if (trimmed.includes(".")) return trimmed;
  if (/^[0-9]{3,4}$/.test(trimmed)) {
    return `${trimmed.substring(0, 2)}.${trimmed.substring(2)}`;
  }
  return trimmed;
}
function normalizeCode(code) {
  if (!code) return "";
  return code.toString().replace(/[\s.-]/g, "").toUpperCase();
}
function parseNum(val) {
  if (val == null) return 0;
  const cleaned = typeof val === "string" ? val.replace(/[^0-9.-]/g, "") : val;
  const num = Number(cleaned);
  return Number.isNaN(num) ? 0 : num;
}
function evaluateDimension1({ claimDetail, encounters }, dimensions) {
  const isOutpatient = claimDetail.ptd === "2" || claimDetail.kelas_rawat === "0" || encounters.length > 0 && encounters.every((enc2) => !isInpatientEncounter(enc2));
  let matched = 0;
  const details = [];
  const claimAdm = claimDetail.admission_date ? claimDetail.admission_date.substring(0, 10) : "";
  const claimDis = claimDetail.discharge_date ? claimDetail.discharge_date.substring(0, 10) : "";
  let admMatched = false;
  let disMatched = false;
  encounters.forEach((enc2) => {
    const start = enc2.period?.start ? enc2.period.start.substring(0, 10) : "";
    const end = enc2.period?.end ? enc2.period.end.substring(0, 10) : "";
    if (claimAdm && start && claimAdm === start) admMatched = true;
    if (claimDis && end && claimDis === end) disMatched = true;
  });
  if (isOutpatient) {
    const totalChecks = 1;
    if (claimAdm || claimDis) {
      if (claimAdm && admMatched || claimDis && disMatched) {
        matched += 1;
        details.push(`Tanggal pelayanan (${claimAdm || claimDis}) sesuai dengan tanggal Encounter`);
      } else {
        details.push(
          `Tanggal pelayanan (${claimAdm || claimDis}) tidak cocok dengan Encounter period`
        );
      }
    } else {
      matched += 1;
      details.push("Tanggal pelayanan terkonfirmasi");
    }
    const pct = Math.round(matched / totalChecks * 100);
    dimensions.push({
      id: "encounter_period_class",
      label: "Tanggal Perawatan (Rawat Jalan)",
      category: "Administrasi",
      numerator: matched,
      denominator: totalChecks,
      percentage: pct,
      status: pct >= 80 ? "ok" : pct >= 50 ? "warn" : "fail",
      summary: matched === 1 ? "Kesesuaian tanggal kunjungan rawat jalan terpenuhi" : "Tanggal kunjungan rawat jalan belum sesuai",
      details
    });
  } else {
    const totalChecks = 3;
    if (claimAdm && claimDis) {
      if (admMatched && disMatched) {
        matched += 1;
        details.push(`Tanggal masuk (${claimAdm}) & keluar (${claimDis}) sesuai`);
      } else if (admMatched || disMatched) {
        matched += 0.5;
        details.push(
          `Sebagian tanggal cocok: Masuk (${admMatched ? "\u2713" : "\u2717"}), Keluar (${disMatched ? "\u2713" : "\u2717"})`
        );
      } else {
        details.push(`Tanggal (${claimAdm} s/d ${claimDis}) tidak cocok dengan Encounter period`);
      }
    } else {
      matched += 1;
    }
    const claimLos = parseNum(claimDetail.los);
    if (claimLos > 0) {
      let maxDays = 0;
      encounters.forEach((enc2) => {
        if (enc2.period?.start && enc2.period?.end) {
          const s = new Date(enc2.period.start).getTime();
          const e = new Date(enc2.period.end).getTime();
          if (!Number.isNaN(s) && !Number.isNaN(e)) {
            const diffDays = Math.max(1, Math.round((e - s) / (1e3 * 60 * 60 * 24)));
            if (diffDays > maxDays) maxDays = diffDays;
          }
        }
      });
      if (Math.abs(maxDays - claimLos) <= 1 || maxDays === claimLos) {
        matched += 1;
        details.push(`LOS sesuai: Klaim ${claimLos} hari, Encounter ~${maxDays} hari`);
      } else {
        details.push(`LOS selisih: Klaim ${claimLos} hari, Encounter ~${maxDays} hari`);
      }
    } else {
      matched += 1;
    }
    const claimKelas = (claimDetail.kelas_rawat || "").toLowerCase();
    let classMatched = false;
    if (claimKelas) {
      const hasInpatientEnc = encounters.some((enc2) => {
        const classCode = enc2.class?.code?.toLowerCase() || "";
        const classDisplay = enc2.class?.display?.toLowerCase() || "";
        return classCode.includes("imp") || classDisplay.includes("inpatient") || classDisplay.includes("inap");
      });
      const hasOutpatientEnc = encounters.some((enc2) => {
        const classCode = enc2.class?.code?.toLowerCase() || "";
        const classDisplay = enc2.class?.display?.toLowerCase() || "";
        return classCode.includes("amb") || classDisplay.includes("outpatient") || classDisplay.includes("jalan");
      });
      if (claimKelas === "1" || claimKelas === "2" || claimKelas === "3") {
        if (hasInpatientEnc) classMatched = true;
      } else if (hasOutpatientEnc || encounters.length > 0) {
        classMatched = true;
      }
      if (classMatched) {
        matched += 1;
        details.push(`Kesesuaian kelas perawatan terverifikasi (Kelas ${claimDetail.kelas_rawat})`);
      } else {
        details.push(
          `Kelas perawatan ${claimDetail.kelas_rawat} tidak teridentifikasi di Encounter class`
        );
      }
    } else {
      matched += 1;
    }
    const roundedMatched = Math.min(totalChecks, Math.round(matched));
    const pct = Math.round(matched / totalChecks * 100);
    dimensions.push({
      id: "encounter_period_class",
      label: "Kelas Hak, LOS & Tanggal Perawatan",
      category: "Administrasi",
      numerator: roundedMatched,
      denominator: totalChecks,
      percentage: pct,
      status: pct >= 80 ? "ok" : pct >= 50 ? "warn" : "fail",
      summary: `${roundedMatched}/${totalChecks} kesesuaian periode & kelas rawat terpenuhi`,
      details
    });
  }
}
function evaluateDimension2({ claimDetail, encounters, conditions }, dimensions) {
  const claimDiagEntries = [];
  if (Array.isArray(claimDetail.diaglist_expanded) && claimDetail.diaglist_expanded.length > 0) {
    claimDetail.diaglist_expanded.forEach((d) => {
      if (d.code) {
        claimDiagEntries.push({
          formatted: formatIcd10Code(d.code),
          normalized: normalizeCode(d.code),
          display: d.display
        });
      }
    });
  } else if (claimDetail.diaglist) {
    claimDetail.diaglist.split(";").map((s) => s.trim()).filter(Boolean).forEach((c) => {
      claimDiagEntries.push({
        formatted: formatIcd10Code(c),
        normalized: normalizeCode(c)
      });
    });
  }
  const fhirConditionCodes = /* @__PURE__ */ new Set();
  conditions.forEach((c) => {
    if (Array.isArray(c.code?.coding)) {
      c.code.coding.forEach((coding) => {
        if (coding.code) {
          fhirConditionCodes.add(normalizeCode(coding.code));
        }
      });
    }
  });
  encounters.forEach((enc2) => {
    if (Array.isArray(enc2.diagnosis)) {
      enc2.diagnosis.forEach((d) => {
        if (d.condition?.display) {
          const match = d.condition.display.match(/([A-Z][0-9]{2}(\.[0-9]+)?)/i);
          if (match) fhirConditionCodes.add(normalizeCode(match[1]));
        }
      });
    }
  });
  const totalExpected = Math.max(1, claimDiagEntries.length);
  let matchedCount = 0;
  const matchedList = [];
  const missingList = [];
  claimDiagEntries.forEach((entry) => {
    const exact = fhirConditionCodes.has(entry.normalized);
    const prefixMatch = Array.from(fhirConditionCodes).some(
      (fc) => fc.startsWith(entry.normalized.substring(0, 3)) || entry.normalized.startsWith(fc.substring(0, 3))
    );
    if (exact || prefixMatch) {
      matchedCount++;
      matchedList.push(entry.formatted);
    } else {
      missingList.push(entry.formatted);
    }
  });
  const pct = claimDiagEntries.length > 0 ? Math.round(matchedCount / claimDiagEntries.length * 100) : 100;
  const details = [];
  if (matchedList.length > 0) details.push(`Cocok: ${matchedList.join(", ")}`);
  if (missingList.length > 0)
    details.push(`Belum tertera di Condition FHIR: ${missingList.join(", ")}`);
  dimensions.push({
    id: "diagnosis_matching",
    label: "Kode Diagnosis Klaim vs Condition FHIR",
    category: "Medis",
    numerator: matchedCount,
    denominator: totalExpected,
    percentage: pct,
    status: pct === 100 ? "ok" : pct >= 50 ? "warn" : "fail",
    summary: `${matchedCount}/${totalExpected} kode diagnosis klaim terkonfirmasi di rekam medis`,
    details
  });
}
function evaluateDimension3({ claimDetail, procedures, serviceRequests }, dimensions) {
  const claimProcEntries = [];
  if (Array.isArray(claimDetail.proclist_expanded) && claimDetail.proclist_expanded.length > 0) {
    claimDetail.proclist_expanded.forEach((p) => {
      if (p.code) {
        claimProcEntries.push({
          formatted: formatIcd9Code(p.code),
          normalized: normalizeCode(p.code),
          display: p.display
        });
      }
    });
  } else if (claimDetail.proclist) {
    claimDetail.proclist.split(";").map((s) => s.trim()).filter(Boolean).forEach((c) => {
      claimProcEntries.push({
        formatted: formatIcd9Code(c),
        normalized: normalizeCode(c)
      });
    });
  }
  const fhirProcCodes = /* @__PURE__ */ new Set();
  procedures.forEach((p) => {
    if (Array.isArray(p.code?.coding)) {
      p.code.coding.forEach((coding) => {
        if (coding.code) fhirProcCodes.add(normalizeCode(coding.code));
      });
    }
  });
  serviceRequests.forEach((sr) => {
    if (Array.isArray(sr.code?.coding)) {
      sr.code.coding.forEach((coding) => {
        if (coding.code) fhirProcCodes.add(normalizeCode(coding.code));
      });
    }
  });
  const totalProcs = claimProcEntries.length;
  let matchedProcs = 0;
  const matchedList = [];
  const missingList = [];
  if (totalProcs === 0) {
    dimensions.push({
      id: "procedure_matching",
      label: "Kode Prosedur Klaim vs Tindakan FHIR",
      category: "Medis",
      numerator: 1,
      denominator: 1,
      percentage: 100,
      status: "ok",
      summary: "Klaim tidak memiliki kode prosedur (perawatan non-operatif / umum)",
      details: ["Tidak ada kode ICD-9-CM yang ditagihkan"]
    });
  } else {
    claimProcEntries.forEach((entry) => {
      const exact = fhirProcCodes.has(entry.normalized);
      const prefixMatch = Array.from(fhirProcCodes).some(
        (fc) => fc.startsWith(entry.normalized.substring(0, 2)) || entry.normalized.startsWith(fc.substring(0, 2))
      );
      if (exact || prefixMatch) {
        matchedProcs++;
        matchedList.push(entry.formatted);
      } else {
        missingList.push(entry.formatted);
      }
    });
    const pct = Math.round(matchedProcs / totalProcs * 100);
    const details = [];
    if (matchedList.length > 0) details.push(`Cocok: ${matchedList.join(", ")}`);
    if (missingList.length > 0)
      details.push(`Belum tercatat di Procedure FHIR: ${missingList.join(", ")}`);
    dimensions.push({
      id: "procedure_matching",
      label: "Kode Prosedur Klaim vs Tindakan FHIR",
      category: "Medis",
      numerator: matchedProcs,
      denominator: totalProcs,
      percentage: pct,
      status: pct >= 80 ? "ok" : pct >= 50 ? "warn" : "fail",
      summary: `${matchedProcs}/${totalProcs} prosedur ICD-9-CM klaim tercatat di FHIR`,
      details
    });
  }
}
function evaluateDimension4({ claimDetail, chargeItems }, dimensions) {
  const billing = claimDetail.c2?.billing_group || {};
  const sumBilling = parseNum(billing.procedure_amt) + parseNum(billing.surgical_amt) + parseNum(billing.consul_amt) + parseNum(billing.expert_amt) + parseNum(billing.nursing_amt) + parseNum(billing.ancillary_amt) + parseNum(billing.blood_amt) + parseNum(billing.laboratory_amt) + parseNum(billing.radiology_amt) + parseNum(billing.rehab_amt) + parseNum(billing.room_amt) + parseNum(billing.intensive_amt) + parseNum(billing.drug_amt) + parseNum(billing.device_amt) + parseNum(billing.consumable_amt) + parseNum(billing.device_rent_amt) + parseNum(billing.drug_chronic_amt) + parseNum(billing.drug_chemo_amt);
  const tarifRs = parseNum(claimDetail.tarif_rs) || sumBilling;
  const ciCount = chargeItems.length;
  let passed = false;
  const details = [];
  if (tarifRs === 0) {
    passed = true;
    details.push("Tidak ada tarif RS yang ditagihkan");
  } else if (ciCount > 0) {
    passed = true;
    details.push(`Ditemukan ${ciCount} resource ChargeItem di Encounter FHIR`);
    details.push(`Total billing RS pada klaim: Rp ${tarifRs.toLocaleString(getActiveLocale())}`);
  } else {
    passed = false;
    details.push(
      `Klaim menagihkan Rp ${tarifRs.toLocaleString(getActiveLocale())}, namun tidak ada ChargeItem di FHIR`
    );
  }
  dimensions.push({
    id: "billing_total_chargeitem",
    label: "Billing Group Klaim vs ChargeItem FHIR",
    category: "Keuangan",
    numerator: passed ? 1 : 0,
    denominator: 1,
    percentage: passed ? 100 : 0,
    status: passed ? "ok" : "fail",
    summary: passed ? `Tersedia ${ciCount} ChargeItem untuk total tagihan Rp ${tarifRs.toLocaleString(getActiveLocale())}` : "ChargeItem tidak ditemukan di rekam medis FHIR",
    details
  });
}
function evaluateDimension5({
  claimDetail,
  serviceRequests,
  specimens,
  observations,
  diagnosticReports
}, dimensions) {
  const billing = claimDetail.c2?.billing_group || {};
  const labAmt = parseNum(billing.laboratory_amt);
  if (labAmt <= 0) {
    dimensions.push({
      id: "billing_lab_completeness",
      label: "Billing Lab vs Kelengkapan Lab (4 Elemen)",
      category: "Penunjang",
      numerator: 0,
      denominator: 0,
      percentage: 100,
      status: "na",
      summary: "Klaim tidak menagihkan biaya laboratorium (N/A)",
      details: ["Tidak ada tarif lab pada 18 billing group klaim"]
    });
  } else {
    const hasSr = serviceRequests.some((sr) => {
      const cat = JSON.stringify(sr.category || sr.code || "").toLowerCase();
      return cat.includes("lab") || cat.includes("kptl") || cat.includes("108-");
    }) || serviceRequests.length > 0;
    const hasSpecimen = specimens.length > 0;
    const hasObs = observations.some((obs) => {
      const cat = JSON.stringify(obs.category || "").toLowerCase();
      return cat.includes("laboratory") || cat.includes("exam") || cat.includes("lab");
    }) || observations.length > 0;
    const hasReport = diagnosticReports.some((dr) => {
      const cat = JSON.stringify(dr.category || "").toLowerCase();
      return cat.includes("lab") || cat.includes("mb") || cat.includes("ch");
    }) || diagnosticReports.length > 0;
    const checks = [
      { name: "ServiceRequest Lab", ok: hasSr },
      { name: "Specimen", ok: hasSpecimen },
      { name: "Observation Lab", ok: hasObs },
      { name: "DiagnosticReport Lab", ok: hasReport }
    ];
    const num = checks.filter((c) => c.ok).length;
    const pct = Math.round(num / 4 * 100);
    const details = checks.map((c) => `${c.ok ? "\u2713" : "\u2717"} ${c.name}`);
    dimensions.push({
      id: "billing_lab_completeness",
      label: "Billing Lab vs Kelengkapan Lab (4 Elemen)",
      category: "Penunjang",
      numerator: num,
      denominator: 4,
      percentage: pct,
      status: pct >= 75 ? "ok" : pct >= 50 ? "warn" : "fail",
      summary: `${num}/4 elemen kelengkapan laboratorium terpenuhi (Tagihan: Rp ${labAmt.toLocaleString(getActiveLocale())})`,
      details
    });
  }
}
function evaluateDimension6({
  claimDetail,
  serviceRequests,
  observations,
  diagnosticReports,
  imagingStudies
}, dimensions) {
  const billing = claimDetail.c2?.billing_group || {};
  const radAmt = parseNum(billing.radiology_amt);
  if (radAmt <= 0) {
    dimensions.push({
      id: "billing_rad_completeness",
      label: "Billing Radiologi vs Kelengkapan Radiologi (4 Elemen)",
      category: "Penunjang",
      numerator: 0,
      denominator: 0,
      percentage: 100,
      status: "na",
      summary: "Klaim tidak menagihkan biaya radiologi (N/A)",
      details: ["Tidak ada tarif radiologi pada 18 billing group klaim"]
    });
  } else {
    const hasSr = serviceRequests.some((sr) => {
      const text = JSON.stringify(sr).toLowerCase();
      return text.includes("rad") || text.includes("x-ray") || text.includes("imaging") || text.includes("363679005");
    });
    const hasStudy = imagingStudies.length > 0;
    const hasObs = observations.some((obs) => {
      const cat = JSON.stringify(obs.category || "").toLowerCase();
      return cat.includes("imaging") || cat.includes("rad");
    });
    const hasReport = diagnosticReports.some((dr) => {
      const cat = JSON.stringify(dr.category || "").toLowerCase();
      return cat.includes("rad") || cat.includes("imaging");
    });
    const checks = [
      { name: "ServiceRequest Radiologi", ok: hasSr },
      { name: "ImagingStudy", ok: hasStudy },
      { name: "Observation Radiologi", ok: hasObs },
      { name: "DiagnosticReport Radiologi", ok: hasReport }
    ];
    const num = checks.filter((c) => c.ok).length;
    const pct = Math.round(num / 4 * 100);
    const details = checks.map((c) => `${c.ok ? "\u2713" : "\u2717"} ${c.name}`);
    dimensions.push({
      id: "billing_rad_completeness",
      label: "Billing Radiologi vs Kelengkapan Radiologi (4 Elemen)",
      category: "Penunjang",
      numerator: num,
      denominator: 4,
      percentage: pct,
      status: pct >= 75 ? "ok" : pct >= 50 ? "warn" : "fail",
      summary: `${num}/4 elemen radiologi terpenuhi (Tagihan: Rp ${radAmt.toLocaleString(getActiveLocale())})`,
      details
    });
  }
}
function evaluateDimension7({ claimDetail, medicationRequests, medicationDispenses }, dimensions) {
  const billing = claimDetail.c2?.billing_group || {};
  const drugAmt = parseNum(billing.drug_amt) + parseNum(billing.drug_chronic_amt) + parseNum(billing.drug_chemo_amt);
  if (drugAmt <= 0) {
    dimensions.push({
      id: "billing_drug_completeness",
      label: "Billing Obat vs Medication Resource",
      category: "Farmasi",
      numerator: 0,
      denominator: 0,
      percentage: 100,
      status: "na",
      summary: "Klaim tidak menagihkan biaya farmasi/obat (N/A)",
      details: ["Tidak ada tarif obat pada billing group klaim"]
    });
  } else {
    const hasReq = medicationRequests.length > 0;
    const hasDisp = medicationDispenses.length > 0;
    const passed = hasReq || hasDisp;
    const count = medicationRequests.length + medicationDispenses.length;
    const details = [
      `${hasReq ? "\u2713" : "\u2717"} MedicationRequest (${medicationRequests.length})`,
      `${hasDisp ? "\u2713" : "\u2717"} MedicationDispense (${medicationDispenses.length})`
    ];
    dimensions.push({
      id: "billing_drug_completeness",
      label: "Billing Obat vs Medication Resource",
      category: "Farmasi",
      numerator: passed ? 1 : 0,
      denominator: 1,
      percentage: passed ? 100 : 0,
      status: passed ? "ok" : "fail",
      summary: passed ? `Tersedia ${count} resep/dispense obat (Tagihan: Rp ${drugAmt.toLocaleString(getActiveLocale())})` : `Menagihkan Rp ${drugAmt.toLocaleString(getActiveLocale())} tapi tidak ada MedicationRequest/Dispense`,
      details
    });
  }
}
function evaluateDimension8({ claimDetail, compositions }, dimensions) {
  const billing = claimDetail.c2?.billing_group || {};
  const surgicalAmt = parseNum(billing.surgical_amt);
  if (surgicalAmt <= 0) {
    dimensions.push({
      id: "billing_surgical_completeness",
      label: "Billing Prosedur Bedah vs Laporan OK",
      category: "Bedah & Kamar Operasi",
      numerator: 0,
      denominator: 0,
      percentage: 100,
      status: "na",
      summary: "Klaim tidak menagihkan prosedur bedah (N/A)",
      details: ["surgical_amt = 0 pada billing group klaim"]
    });
  } else {
    const hasSurgicalReport = compositions.some((comp) => {
      const code = comp.type?.coding?.[0]?.code || "";
      const title = (comp.title || comp.type?.coding?.[0]?.display || "").toLowerCase();
      return code === "11504-8" || title.includes("operasi") || title.includes("bedah") || title.includes("surgical");
    });
    const details = [
      hasSurgicalReport ? "\u2713 Laporan Operasi (LOINC 11504-8) terlampir pada Composition EMR" : "\u2717 Laporan Operasi (LOINC 11504-8) tidak ditemukan di rekam medis"
    ];
    dimensions.push({
      id: "billing_surgical_completeness",
      label: "Billing Prosedur Bedah vs Laporan OK",
      category: "Bedah & Kamar Operasi",
      numerator: hasSurgicalReport ? 1 : 0,
      denominator: 1,
      percentage: hasSurgicalReport ? 100 : 0,
      status: hasSurgicalReport ? "ok" : "fail",
      summary: hasSurgicalReport ? `Laporan operasi terverifikasi untuk tagihan bedah Rp ${surgicalAmt.toLocaleString(getActiveLocale())}` : `Tagihan bedah Rp ${surgicalAmt.toLocaleString(getActiveLocale())} tanpa Laporan Operasi di FHIR`,
      details
    });
  }
}
function evaluateDimension9({ claimDetail, deviceRequests, devices }, dimensions) {
  const billing = claimDetail.c2?.billing_group || {};
  const deviceAmt = parseNum(billing.device_amt) + parseNum(billing.device_rent_amt);
  if (deviceAmt <= 0) {
    dimensions.push({
      id: "billing_device_completeness",
      label: "Billing Alkes vs Device Resource",
      category: "Alat Kesehatan",
      numerator: 0,
      denominator: 0,
      percentage: 100,
      status: "na",
      summary: "Klaim tidak menagihkan alkes / sewa alat (N/A)",
      details: ["Tidak ada tarif alkes pada billing group klaim"]
    });
  } else {
    const hasReq = deviceRequests.length > 0;
    const hasDev = devices.length > 0;
    const passed = hasReq || hasDev;
    const count = deviceRequests.length + devices.length;
    const details = [
      `${hasReq ? "\u2713" : "\u2717"} DeviceRequest (${deviceRequests.length})`,
      `${hasDev ? "\u2713" : "\u2717"} Device (${devices.length})`
    ];
    dimensions.push({
      id: "billing_device_completeness",
      label: "Billing Alkes vs Device Resource",
      category: "Alat Kesehatan",
      numerator: passed ? 1 : 0,
      denominator: 1,
      percentage: passed ? 100 : 0,
      status: passed ? "ok" : "fail",
      summary: passed ? `Tersedia ${count} resource Device untuk tagihan Rp ${deviceAmt.toLocaleString(getActiveLocale())}` : `Menagihkan alkes Rp ${deviceAmt.toLocaleString(getActiveLocale())} tapi tidak ada DeviceRequest/Device`,
      details
    });
  }
}
function evaluateDimension10({ encounterEverythings, encounters, compositions }, dimensions) {
  const totalEncounterCount = Math.max(1, encounterEverythings.length || encounters.length || 1);
  let encountersWithResume = 0;
  const details = [];
  const RESUME_LOINC_CODES = ["97663-9", "34105-7", "88645-7", "75500-9"];
  const isResumeComposition = (comp) => {
    if (!comp) return false;
    const codings = comp.type?.coding || [];
    const hasCode = codings.some((c) => RESUME_LOINC_CODES.includes(c.code));
    if (hasCode) return true;
    const title = (comp.title || comp.type?.text || comp.type?.coding?.[0]?.display || "").toLowerCase();
    return title.includes("resume") || title.includes("ringkasan") || title.includes("discharge summary");
  };
  if (encounterEverythings.length > 0) {
    encounterEverythings.forEach((bundle, idx) => {
      const entries = entriesFrom(bundle);
      const encRes = entries.find((r) => r && r.resourceType === "Encounter");
      const encCompositions = entries.filter((r) => r && r.resourceType === "Composition");
      const resumeComp = encCompositions.find(isResumeComposition);
      const encDate = encRes?.period?.start ? encRes.period.start.substring(0, 10) : "";
      const encClassDisplay = encRes?.class?.display || encRes?.class?.code || "Pelayanan";
      const encLabel = `Encounter #${idx + 1} (${encClassDisplay}${encDate ? ` - ${encDate}` : ""})`;
      if (resumeComp) {
        encountersWithResume++;
        const title = resumeComp.title || "Resume Medis";
        details.push(`${encLabel}: Dokumen "${title}" \u2713`);
      } else {
        details.push(`${encLabel}: Belum ada Resume Medis \u2717`);
      }
    });
  } else {
    const resumeComps = compositions.filter(isResumeComposition);
    encountersWithResume = Math.min(totalEncounterCount, resumeComps.length);
    if (resumeComps.length > 0) {
      resumeComps.forEach((c) => {
        details.push(`Dokumen "${c.title || "Resume Medis"}" terverifikasi \u2713`);
      });
    } else {
      details.push("Tidak ditemukan dokumen Resume Medis pada data encounter FHIR \u2717");
    }
  }
  const pct = Math.round(encountersWithResume / totalEncounterCount * 100);
  dimensions.push({
    id: "resume_medis_completeness",
    label: "Kelengkapan Resume Medis Tiap Encounter",
    category: "Dokumentasi Medis",
    numerator: encountersWithResume,
    denominator: totalEncounterCount,
    percentage: pct,
    status: pct >= 80 ? "ok" : pct >= 50 ? "warn" : "fail",
    summary: `${encountersWithResume}/${totalEncounterCount} encounter pelayanan memiliki Resume Medis`,
    details
  });
}
function evaluateDimension11({ claimDetail, encounters, serviceRequests }, dimensions) {
  const isAmbulatoryOrEmergency = claimDetail.ptd === "2" || claimDetail.kelas_rawat === "0" || encounters.length > 0 && encounters.every((enc2) => !isInpatientEncounter(enc2) || isEmergencyEncounter(enc2));
  const isInpatient = !isAmbulatoryOrEmergency && (claimDetail.kelas_rawat === "1" || claimDetail.kelas_rawat === "2" || claimDetail.kelas_rawat === "3" || claimDetail.ptd === "1" || encounters.some(isInpatientEncounter));
  if (!isInpatient) {
    dimensions.push({
      id: "spri_inpatient_completeness",
      label: "SPRI (Surat Perintah Rawat Inap)",
      category: "Administrasi Rawat Inap",
      numerator: 0,
      denominator: 0,
      percentage: 100,
      status: "na",
      summary: "Pelayanan Rawat Jalan / IGD (SPRI tidak diwajibkan / N/A)",
      details: ["SPRI hanya diwajibkan untuk pelayanan Rawat Inap (bukan Ambulatory/IGD)"]
    });
  } else {
    const spriSr = serviceRequests.find((sr) => {
      const codings = sr.code?.coding || [];
      const hasSpriCoding = codings.some(
        (c) => c.system === KEMKES_TERMINOLOGY_SYSTEM && c.code === KEMKES_SPRI_REQUEST_CODE || (c.code || "").toLowerCase() === "spri"
      );
      if (hasSpriCoding) return true;
      const text = (sr.code?.text || "").toLowerCase();
      return text.includes("spri") || text.includes("surat perintah rawat inap");
    });
    const passed = Boolean(spriSr);
    dimensions.push({
      id: "spri_inpatient_completeness",
      label: "SPRI (Surat Perintah Rawat Inap)",
      category: "Administrasi Rawat Inap",
      numerator: passed ? 1 : 0,
      denominator: 1,
      percentage: passed ? 100 : 0,
      status: passed ? "ok" : "fail",
      summary: passed ? "Surat Perintah Rawat Inap (SPRI) terkonfirmasi di ServiceRequest" : "Pelayanan Rawat Inap belum dilengkapi dokumen SPRI (ServiceRequest)",
      details: passed ? ["Dokumen SPRI telah terbit dan terhubung dengan kunjungan rawat inap"] : ["SPRI wajib diterbitkan oleh DPJP sebagai dasar penerimaan Rawat Inap"]
    });
  }
}
function isTteMandatoryForHospital(hospitalCode, mandatoryCodes = []) {
  if (!hospitalCode) return false;
  return mandatoryCodes.includes(hospitalCode.toString().trim());
}
function evaluateDimension12({ claimDetail, allResources, serviceRequests, compositions }, dimensions, options) {
  const isMandatory = isTteMandatoryForHospital(
    claimDetail.kode_rs || claimDetail.kode_kemkes || "",
    options.tteMandatoryFacilityCodes
  );
  const provenances = getResourcesByType(allResources, "Provenance");
  const signableCompositions = [...compositions];
  const spriRequests = serviceRequests.filter((sr) => {
    const codings = sr.code?.coding || [];
    return codings.some(
      (c) => c.system === KEMKES_TERMINOLOGY_SYSTEM && c.code === KEMKES_SPRI_REQUEST_CODE || (c.code || "").toLowerCase() === "spri"
    );
  });
  const allSignable = [...signableCompositions, ...spriRequests];
  const totalSignable = Math.max(1, allSignable.length);
  let signedCount = 0;
  const details = [];
  allSignable.forEach((res) => {
    const resRef = `${res.resourceType}/${res.id}`;
    const hasSignature = provenances.some((prov) => {
      const targets = Array.isArray(prov.target) ? prov.target : [];
      const matchTarget = targets.some((t) => {
        const ref = typeof t === "string" ? t : t?.reference;
        return ref && (ref === resRef || ref.startsWith(`${resRef}/`));
      });
      const hasSigData = Boolean(prov.signature?.[0]?.data);
      return matchTarget && hasSigData;
    });
    const title = res.title || res.code?.text || res.resourceType;
    if (hasSignature) {
      signedCount++;
      details.push(`${title}: Sudah bertanda tangan elektronik (TTE) \u2713`);
    } else {
      details.push(`${title}: Belum bertanda tangan elektronik (TTE)`);
    }
  });
  details.push(
    isMandatory ? "Keterangan: Penerapan TTE bersifat wajib untuk faskes ini" : "Keterangan: Penerapan TTE saat ini masih bersifat opsional"
  );
  const hasAnySignatures = signedCount > 0;
  const pct = isMandatory || hasAnySignatures ? Math.round(signedCount / totalSignable * 100) : 100;
  let status = "ok";
  if (isMandatory) status = pct === 100 ? "ok" : pct >= 50 ? "warn" : "fail";
  let summary;
  if (isMandatory) {
    summary = signedCount === totalSignable ? `Seluruh ${totalSignable} dokumen telah memiliki TTE (Wajib)` : `${signedCount}/${totalSignable} dokumen bertanda tangan elektronik (TTE Wajib)`;
  } else {
    summary = hasAnySignatures ? `${signedCount}/${totalSignable} dokumen telah memiliki TTE (Masih Opsional)` : "Belum ada dokumen bertanda tangan elektronik (Masih Opsional)";
  }
  dimensions.push({
    id: "tte_completeness",
    label: isMandatory ? "Tanda Tangan Elektronik (TTE)" : "Tanda Tangan Elektronik (TTE) (Opsional)",
    category: "Otentikasi & Legalitas",
    numerator: signedCount,
    denominator: totalSignable,
    percentage: pct,
    status,
    summary,
    details,
    isOptional: !isMandatory
  });
}
function evaluateClaimConfidence(claimDetail, encounterEverythings = [], options = {}) {
  if (!claimDetail) {
    return {
      overallPercentage: 0,
      overallPassed: 0,
      overallTotal: 12,
      overallStatus: "error",
      diagnosisFull: false,
      dimensions: []
    };
  }
  const allResources = [];
  encounterEverythings.forEach((bundle) => {
    const entries = entriesFrom(bundle);
    allResources.push(...entries);
  });
  const encounters = getResourcesByType(allResources, "Encounter");
  const conditions = getResourcesByType(allResources, "Condition");
  const procedures = getResourcesByType(allResources, "Procedure");
  const chargeItems = getResourcesByType(allResources, "ChargeItem");
  const serviceRequests = getResourcesByType(allResources, "ServiceRequest");
  const specimens = getResourcesByType(allResources, "Specimen");
  const observations = getResourcesByType(allResources, "Observation");
  const diagnosticReports = getResourcesByType(allResources, "DiagnosticReport");
  const imagingStudies = getResourcesByType(allResources, "ImagingStudy");
  const medicationRequests = getResourcesByType(allResources, "MedicationRequest");
  const medicationDispenses = getResourcesByType(allResources, "MedicationDispense");
  const deviceRequests = getResourcesByType(allResources, "DeviceRequest");
  const devices = getResourcesByType(allResources, "Device");
  const compositions = getResourcesByType(allResources, "Composition");
  const dimensions = [];
  const ctx = {
    claimDetail,
    allResources,
    encounterEverythings,
    encounters,
    conditions,
    procedures,
    chargeItems,
    serviceRequests,
    specimens,
    observations,
    diagnosticReports,
    imagingStudies,
    medicationRequests,
    medicationDispenses,
    deviceRequests,
    devices,
    compositions
  };
  evaluateDimension1(ctx, dimensions);
  evaluateDimension2(ctx, dimensions);
  evaluateDimension3(ctx, dimensions);
  evaluateDimension4(ctx, dimensions);
  evaluateDimension5(ctx, dimensions);
  evaluateDimension6(ctx, dimensions);
  evaluateDimension7(ctx, dimensions);
  evaluateDimension8(ctx, dimensions);
  evaluateDimension9(ctx, dimensions);
  evaluateDimension10(ctx, dimensions);
  evaluateDimension11(ctx, dimensions);
  evaluateDimension12(ctx, dimensions, options);
  const activeDimensions = dimensions.filter((d) => d.status !== "na");
  const passedDimensions = activeDimensions.filter((d) => d.status === "ok");
  let totalPctSum = 0;
  activeDimensions.forEach((d) => {
    totalPctSum += d.percentage;
  });
  const overallPercentage = activeDimensions.length > 0 ? Math.round(totalPctSum / activeDimensions.length) : 100;
  const diagDim = dimensions.find((d) => d.id === "diagnosis_matching");
  const diagnosisFull = !diagDim || diagDim.percentage === 100 && diagDim.numerator >= diagDim.denominator;
  let overallStatus = overallPercentage >= 80 ? "success" : overallPercentage >= 60 ? "warning" : "error";
  if (!diagnosisFull) {
    overallStatus = "error";
  }
  return {
    overallPercentage,
    overallPassed: passedDimensions.length,
    overallTotal: activeDimensions.length,
    overallStatus,
    diagnosisFull,
    dimensions
  };
}
var NO_BUNDLES = [];
function useClaimConfidence(claimDetail, encounterEverythings = NO_BUNDLES) {
  const tteMandatoryFacilityCodes = useOptionalIceKit()?.tteMandatoryFacilityCodes;
  return useMemo9(
    () => evaluateClaimConfidence(claimDetail, encounterEverythings, { tteMandatoryFacilityCodes }),
    [claimDetail, encounterEverythings, tteMandatoryFacilityCodes]
  );
}

// src/claim-viewer/claim-confidence-dock/claim-confidence-dock.tsx
import { useRef as useRef4, useState as useState25, useLayoutEffect } from "react";
import Box43 from "@mui/material/Box";
import Chip2 from "@mui/material/Chip";
import Paper7 from "@mui/material/Paper";
import Stack7 from "@mui/material/Stack";
import Divider16 from "@mui/material/Divider";
import Tooltip6 from "@mui/material/Tooltip";
import Collapse7 from "@mui/material/Collapse";
import IconButton12 from "@mui/material/IconButton";
import Typography39 from "@mui/material/Typography";
import LinearProgress from "@mui/material/LinearProgress";
import { jsx as jsx52, jsxs as jsxs43 } from "react/jsx-runtime";
var CONFIDENCE_DOCK_GAP_PX = 12;
function ClaimConfidenceDock({ result, loading = false }) {
  const t = useLabels();
  const [expanded, setExpanded] = useState25(false);
  const [minimized, setMinimized] = useState25(false);
  const dockRef = useRef4(null);
  useLayoutEffect(() => {
    const dock = dockRef.current;
    if (!dock || loading) {
      document.documentElement.style.removeProperty("--confidence-dock-clearance");
      return void 0;
    }
    const publishClearance = () => {
      const { top } = dock.getBoundingClientRect();
      const clearance = Math.ceil(window.innerHeight - top + CONFIDENCE_DOCK_GAP_PX);
      const maxClearance = Math.max(24, window.innerHeight - 80);
      document.documentElement.style.setProperty(
        "--confidence-dock-clearance",
        `${Math.min(clearance, maxClearance)}px`
      );
    };
    publishClearance();
    const observer = new ResizeObserver(publishClearance);
    observer.observe(dock);
    window.addEventListener("resize", publishClearance);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", publishClearance);
      document.documentElement.style.removeProperty("--confidence-dock-clearance");
    };
  }, [loading, minimized, expanded]);
  const {
    overallPercentage,
    overallPassed,
    overallTotal,
    overallStatus,
    diagnosisFull,
    dimensions
  } = result;
  const statusColor = !diagnosisFull || overallStatus === "error" ? "error" : overallStatus === "warning" ? "warning" : "success";
  const statusLabel = !diagnosisFull ? t("claim.dock.statusFollowUpDiag", "Saran: Perlu Tindak Lanjut (Diagnosis < 100%)") : overallStatus === "success" ? t("claim.dock.statusAppropriate", "Saran: Sesuai") : overallStatus === "warning" ? t("claim.dock.statusReview", "Saran: Perlu Ditinjau") : t("claim.dock.statusFollowUpRepair", "Saran: Perlu Tindak Lanjut / Perlu Perbaikan");
  if (loading) {
    return null;
  }
  if (minimized) {
    return /* @__PURE__ */ jsx52(
      Box43,
      {
        ref: dockRef,
        sx: {
          position: "fixed",
          bottom: { xs: 16, sm: 24 },
          right: { xs: 16, sm: 24 },
          zIndex: 1100
        },
        children: /* @__PURE__ */ jsx52(
          Tooltip6,
          {
            title: `${t("claim.dock.confidenceLevelTooltip", "Tingkat Keyakinan Klaim")}: ${overallPercentage}% (${overallPassed}/${overallTotal} ${t("claim.dock.fulfilled", "Terpenuhi")})`,
            arrow: true,
            children: /* @__PURE__ */ jsx52(
              IconButton12,
              {
                onClick: () => setMinimized(false),
                sx: {
                  bgcolor: "background.paper",
                  border: 1,
                  borderColor: `${statusColor}.main`,
                  boxShadow: (theme) => iceShadow(theme, "md"),
                  p: 1.25,
                  "&:hover": { bgcolor: "background.paper" }
                },
                children: /* @__PURE__ */ jsx52(
                  Icon,
                  {
                    icon: overallStatus === "success" ? "solar:verified-check-bold" : overallStatus === "warning" ? "solar:danger-triangle-bold" : "solar:close-circle-bold",
                    width: 26,
                    sx: { color: `${statusColor}.main` }
                  }
                )
              }
            )
          }
        )
      }
    );
  }
  return /* @__PURE__ */ jsxs43(
    Paper7,
    {
      ref: dockRef,
      elevation: 8,
      sx: {
        position: "fixed",
        bottom: { xs: 16, sm: 24 },
        right: { xs: 16, sm: 24 },
        zIndex: 1100,
        width: { xs: "calc(100% - 32px)", sm: expanded ? 420 : 340 },
        maxWidth: 440,
        borderRadius: 2,
        overflow: "hidden",
        border: 1,
        borderColor: `${statusColor}.light`,
        boxShadow: (theme) => iceShadow(theme, "lg"),
        transition: (theme) => theme.transitions.create(["width", "max-height"], {
          duration: theme.transitions.duration.shorter
        })
      },
      children: [
        /* @__PURE__ */ jsxs43(
          Stack7,
          {
            direction: "row",
            alignItems: "center",
            spacing: 1.5,
            sx: {
              px: 1.75,
              py: 1.25,
              cursor: "pointer",
              bgcolor: neutralBg,
              userSelect: "none"
            },
            onClick: () => setExpanded((v) => !v),
            children: [
              /* @__PURE__ */ jsx52(
                Icon,
                {
                  icon: overallStatus === "success" ? "solar:verified-check-bold" : overallStatus === "warning" ? "solar:danger-triangle-bold" : "solar:close-circle-bold",
                  width: 24,
                  sx: { color: `${statusColor}.main`, flexShrink: 0 }
                }
              ),
              /* @__PURE__ */ jsxs43(Box43, { sx: { flex: 1, minWidth: 0 }, children: [
                /* @__PURE__ */ jsxs43(Stack7, { direction: "row", alignItems: "center", justifyContent: "space-between", spacing: 1, children: [
                  /* @__PURE__ */ jsxs43(Typography39, { variant: "subtitle2", sx: { fontWeight: 700, fontSize: "0.85rem" }, children: [
                    t("claim.dock.confidenceLevel", "Confidence Level"),
                    ": ",
                    overallPercentage,
                    "%"
                  ] }),
                  /* @__PURE__ */ jsx52(
                    Chip2,
                    {
                      size: "small",
                      color: statusColor,
                      variant: "filled",
                      label: statusLabel,
                      sx: [softSx(statusColor), { height: 22, fontSize: "0.72rem", fontWeight: 600 }]
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs43(Stack7, { direction: "row", alignItems: "center", spacing: 1, sx: { mt: 0.5 }, children: [
                  /* @__PURE__ */ jsx52(
                    LinearProgress,
                    {
                      variant: "determinate",
                      value: overallPercentage,
                      color: statusColor,
                      sx: { flex: 1, height: 6, borderRadius: 1 }
                    }
                  ),
                  /* @__PURE__ */ jsxs43(Typography39, { variant: "caption", sx: { color: "text.secondary", fontWeight: 600 }, children: [
                    overallPassed,
                    "/",
                    overallTotal
                  ] })
                ] })
              ] }),
              /* @__PURE__ */ jsx52(
                IconButton12,
                {
                  size: "small",
                  "aria-label": expanded ? t("claim.dock.collapse", "Ciutkan panel") : t("claim.dock.expand", "Perluas detail evaluasi"),
                  onClick: (e) => {
                    e.stopPropagation();
                    setExpanded((v) => !v);
                  },
                  sx: { color: "text.secondary" },
                  children: /* @__PURE__ */ jsx52(Icon, { icon: expanded ? "eva:arrow-downward-fill" : "eva:arrow-upward-fill", width: 18 })
                }
              ),
              /* @__PURE__ */ jsx52(
                IconButton12,
                {
                  size: "small",
                  "aria-label": t("claim.dock.hide", "Sembunyikan panel"),
                  onClick: (e) => {
                    e.stopPropagation();
                    setMinimized(true);
                  },
                  sx: { color: "text.secondary" },
                  children: /* @__PURE__ */ jsx52(Icon, { icon: "eva:close-fill", width: 18 })
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ jsxs43(Collapse7, { in: expanded, timeout: "auto", unmountOnExit: true, children: [
          /* @__PURE__ */ jsx52(Divider16, {}),
          /* @__PURE__ */ jsxs43(
            Box43,
            {
              sx: {
                maxHeight: 380,
                overflowY: "auto",
                p: 1.5,
                bgcolor: "background.paper"
              },
              children: [
                /* @__PURE__ */ jsx52(Typography39, { variant: "caption", sx: { color: "text.secondary", display: "block", mb: 1 }, children: t(
                  "claim.dock.selfMatchingIntro",
                  "Hasil self matching data klaim terhadap bukti rekam medis FHIR:"
                ) }),
                !diagnosisFull && /* @__PURE__ */ jsxs43(
                  Box43,
                  {
                    sx: {
                      mb: 1.5,
                      p: 1.25,
                      borderRadius: 1,
                      bgcolor: "rgba(255, 86, 48, 0.08)",
                      border: 1,
                      borderColor: "error.main",
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 1
                    },
                    children: [
                      /* @__PURE__ */ jsx52(
                        Icon,
                        {
                          icon: "solar:danger-triangle-bold",
                          width: 18,
                          sx: { color: "error.main", flexShrink: 0, mt: 0.2 }
                        }
                      ),
                      /* @__PURE__ */ jsx52(
                        Typography39,
                        {
                          variant: "caption",
                          sx: { color: "error.dark", fontWeight: 600, lineHeight: 1.4 },
                          children: t(
                            "claim.dock.diagnosisWarning",
                            "Diagnosis klaim belum 100% terkonfirmasi di Condition FHIR. Seluruh kode diagnosis klaim disarankan sesuai bukti rekam medis."
                          )
                        }
                      )
                    ]
                  }
                ),
                /* @__PURE__ */ jsx52(Stack7, { spacing: 1.25, children: dimensions.filter((dim) => dim.status !== "na").map((dim) => {
                  const dimColor = dim.status === "ok" ? "success" : dim.status === "warn" ? "warning" : dim.status === "fail" ? "error" : "default";
                  return /* @__PURE__ */ jsxs43(
                    Box43,
                    {
                      sx: {
                        p: 1.25,
                        borderRadius: 1.25,
                        bgcolor: (theme) => dim.status === "ok" ? "rgba(34, 197, 94, 0.05)" : dim.status === "warn" ? "rgba(255, 171, 0, 0.06)" : dim.status === "fail" ? "rgba(255, 86, 48, 0.06)" : neutralBg(theme),
                        border: 1,
                        borderColor: (theme) => dim.status === "ok" ? "rgba(34, 197, 94, 0.2)" : dim.status === "warn" ? "rgba(255, 171, 0, 0.25)" : dim.status === "fail" ? "rgba(255, 86, 48, 0.25)" : "divider"
                      },
                      children: [
                        /* @__PURE__ */ jsxs43(
                          Stack7,
                          {
                            direction: "row",
                            alignItems: "center",
                            justifyContent: "space-between",
                            spacing: 1,
                            children: [
                              /* @__PURE__ */ jsxs43(
                                Stack7,
                                {
                                  direction: "row",
                                  alignItems: "center",
                                  spacing: 0.75,
                                  sx: { minWidth: 0 },
                                  children: [
                                    /* @__PURE__ */ jsx52(
                                      Icon,
                                      {
                                        icon: dim.status === "ok" ? "solar:check-circle-bold" : dim.status === "warn" ? "solar:danger-triangle-bold" : dim.status === "fail" ? "solar:close-circle-bold" : "solar:info-circle-bold",
                                        width: 16,
                                        sx: { color: `${dimColor}.main`, flexShrink: 0 }
                                      }
                                    ),
                                    /* @__PURE__ */ jsx52(
                                      Typography39,
                                      {
                                        variant: "body2",
                                        sx: { fontWeight: 600, fontSize: "0.8rem", lineHeight: 1.2 },
                                        children: dim.label
                                      }
                                    )
                                  ]
                                }
                              ),
                              /* @__PURE__ */ jsx52(
                                Chip2,
                                {
                                  size: "small",
                                  label: dim.status === "na" ? "N/A" : `${dim.numerator}/${dim.denominator} (${dim.percentage}%)${dim.isOptional ? " \u2022 Opsional" : ""}`,
                                  color: dimColor,
                                  variant: "filled",
                                  sx: [
                                    softSx(dimColor),
                                    { height: 20, fontSize: "0.68rem", fontWeight: 700, flexShrink: 0 }
                                  ]
                                }
                              )
                            ]
                          }
                        ),
                        /* @__PURE__ */ jsx52(
                          Typography39,
                          {
                            variant: "caption",
                            sx: {
                              color: "text.secondary",
                              display: "block",
                              mt: 0.5,
                              fontSize: "0.74rem"
                            },
                            children: dim.summary
                          }
                        ),
                        dim.details && dim.details.length > 0 && /* @__PURE__ */ jsx52(Stack7, { spacing: 0.25, sx: { mt: 0.75, pl: 0.5 }, children: dim.details.map((detail, idx) => /* @__PURE__ */ jsxs43(
                          Typography39,
                          {
                            variant: "caption",
                            sx: {
                              color: "text.primary",
                              fontSize: "0.7rem",
                              display: "flex",
                              alignItems: "center"
                            },
                            children: [
                              "\u2022 ",
                              detail
                            ]
                          },
                          idx
                        )) })
                      ]
                    },
                    dim.id
                  );
                }) })
              ]
            }
          )
        ] })
      ]
    }
  );
}

// src/integrated-viewer/cost-detail/cost-detail-utils.ts
var COST_DATA_UNAVAILABLE_LABEL = "Data biaya belum tersedia";
function getEncounterCostPanelId(encounterIdx) {
  return `enc-charge-items-${encounterIdx}`;
}
function isCostDomainActiveId(id) {
  if (!id) return false;
  return id === "cost-section" || id === "cost-summary" || id.startsWith("enc-charge-items-");
}
function getInvoiceDedupKey(invoice, fallbackIdx = 0) {
  if (invoice?.id) return `id:${invoice.id}`;
  const identifier = invoice?.identifier?.[0]?.value || invoice?.identifier?.value || void 0;
  if (identifier) return `identifier:${identifier}`;
  return `fallback:${fallbackIdx}`;
}
function collectVisitInvoices(encounterCosts) {
  const seen = /* @__PURE__ */ new Set();
  const invoices = [];
  (encounterCosts || []).forEach((encounterCost) => {
    (encounterCost.invoices || []).forEach((invoice, idx) => {
      const key = getInvoiceDedupKey(invoice, idx);
      if (seen.has(key)) return;
      seen.add(key);
      invoices.push(invoice);
    });
  });
  return invoices;
}
function unwrapBundleEntries(bundle) {
  const bundleObj = bundle;
  const bundleEntries = Array.isArray(bundleObj?.entry) ? bundleObj.entry : [];
  return bundleEntries.map((entry) => {
    const e = entry;
    return e.resource ?? entry;
  });
}
function extractChargeItems(entries) {
  return entries.filter(
    (resource) => !isEnteredInError(resource) && (resource?.resourceType === "ChargeItem" || resource?.resourceType === void 0 && resource?.code?.coding)
  );
}
function extractInvoices(entries) {
  return entries.filter(
    (resource) => resource?.resourceType === "Invoice" && !isEnteredInError(resource)
  );
}
function getReferenceResourceId(ref, resourceType) {
  const reference = typeof ref === "string" ? ref : ref?.reference;
  if (!reference || typeof reference !== "string" || !resourceType) return void 0;
  const sanitized = reference.replace(/^https?:\/\//i, "");
  const parts = sanitized.split("/").filter(Boolean);
  const typeIdx = parts.findIndex((part) => part === resourceType);
  if (typeIdx < 0 || typeIdx + 1 >= parts.length) return void 0;
  const idPart = parts[typeIdx + 1];
  if (!idPart || idPart === "_history") return void 0;
  return idPart.split("?")[0] || void 0;
}
function getChargeItemContextEncounterId(chargeItem) {
  return getReferenceResourceId(chargeItem?.context?.reference ?? chargeItem?.context, "Encounter");
}
function buildInvoiceLineDisplayItem(lineItem, targetChargeItem) {
  const quantity = targetChargeItem?.quantity?.value ?? targetChargeItem?.quantity ?? targetChargeItem?.qty ?? targetChargeItem?.jumlah ?? targetChargeItem?.volume ?? 1;
  const priceComp = lineItem.priceComponent?.[0];
  const coding = priceComp?.code?.coding?.[0];
  const code = coding?.code;
  const display = coding?.display;
  return {
    id: targetChargeItem?.id || lineItem.chargeItemReference?.reference || `line-${lineItem.sequence}`,
    ...targetChargeItem,
    quantity,
    code: {
      coding: [
        {
          code: code || targetChargeItem?.code?.coding?.[0]?.code,
          display: display || targetChargeItem?.code?.coding?.[0]?.display,
          system: coding?.system || targetChargeItem?.code?.coding?.[0]?.system
        }
      ],
      text: display || targetChargeItem?.code?.text
    },
    _invoiceLineItem: lineItem
  };
}
function computeDisplayItemsSubtotal(displayItems) {
  let subtotal = 0;
  let hasPricedItems = false;
  (displayItems || []).forEach((item) => {
    const total = getChargeItemTotalPrice(item);
    if (typeof total === "number") {
      hasPricedItems = true;
      subtotal += total;
    }
  });
  return {
    hasPricedItems,
    subtotal: hasPricedItems ? subtotal : void 0
  };
}
function summarizeEncounterComponents(opts) {
  const displayItems = opts.displayItems || [];
  const uninvoicedItems = opts.uninvoicedItems || [];
  const invoiceFromItems = computeDisplayItemsSubtotal(displayItems);
  const pendingFromItems = computeDisplayItemsSubtotal(uninvoicedItems);
  const invoiceHasPriced = typeof opts.invoiceHasPricedItems === "boolean" ? opts.invoiceHasPricedItems : invoiceFromItems.hasPricedItems;
  const invoiceAmount = invoiceHasPriced && typeof opts.invoiceSubtotal === "number" ? opts.invoiceSubtotal : invoiceFromItems.subtotal;
  const pendingAmount = pendingFromItems.subtotal;
  const hasAnyPricedItems = invoiceHasPriced && invoiceAmount !== void 0 || pendingFromItems.hasPricedItems;
  let combinedAmount;
  if (hasAnyPricedItems) {
    combinedAmount = (invoiceAmount ?? 0) + (pendingAmount ?? 0);
  }
  let invoicedValuePercent;
  if (hasAnyPricedItems && combinedAmount !== void 0 && combinedAmount > 0 && (invoiceAmount !== void 0 || pendingAmount !== void 0)) {
    const invoicePart = invoiceAmount ?? 0;
    invoicedValuePercent = Math.round(invoicePart / combinedAmount * 100);
  }
  return {
    invoiceCount: displayItems.length,
    pendingCount: uninvoicedItems.length,
    totalCount: displayItems.length + uninvoicedItems.length,
    invoiceAmount: invoiceHasPriced ? invoiceAmount : void 0,
    pendingAmount,
    combinedAmount,
    hasAnyPricedItems,
    invoicedValuePercent
  };
}
function assignChargeItemsByContext(pooled, encounterIdToIdx) {
  const assigned = /* @__PURE__ */ new Map();
  encounterIdToIdx.forEach((idx) => {
    if (!assigned.has(idx)) assigned.set(idx, []);
  });
  pooled.forEach(({ sourceIdx }) => {
    if (!assigned.has(sourceIdx)) assigned.set(sourceIdx, []);
  });
  pooled.forEach(({ item, sourceIdx }) => {
    const contextEncId = getChargeItemContextEncounterId(item);
    const targetIdx = contextEncId && encounterIdToIdx.has(contextEncId) ? encounterIdToIdx.get(contextEncId) : sourceIdx;
    const list = assigned.get(targetIdx) || [];
    list.push(item);
    assigned.set(targetIdx, list);
  });
  return assigned;
}
function collectReferencedChargeItemIds(visitInvoices) {
  const referenced = /* @__PURE__ */ new Set();
  (visitInvoices || []).forEach((invoice) => {
    (invoice?.lineItem || []).forEach((lineItem) => {
      const chargeItemId = getReferenceResourceId(
        lineItem.chargeItemReference?.reference,
        "ChargeItem"
      );
      if (chargeItemId) referenced.add(chargeItemId);
    });
  });
  return referenced;
}
function resolveEncounterBillingStatus(opts) {
  const { assignedChargeItemCount, uninvoicedChargeItemCount, displayItemCount } = opts;
  const hasAssigned = assignedChargeItemCount > 0;
  const hasLines = displayItemCount > 0;
  if (!hasAssigned && !hasLines) return "none";
  if (hasAssigned && !hasLines) return "awaiting-invoice";
  if (hasLines && uninvoicedChargeItemCount > 0) return "partial";
  return "invoiced";
}
function filterUninvoicedChargeItems(assignedItems, referencedChargeItemIds) {
  return (assignedItems || []).filter((item) => {
    if (!item?.id) return true;
    return !referencedChargeItemIds.has(item.id);
  });
}
function buildDisplayItemsByEncounterAssignment(opts) {
  const {
    encounterCount,
    assignedChargeItems,
    visitInvoices,
    invoiceSourceIdx,
    allPooledChargeItems
  } = opts;
  const result = /* @__PURE__ */ new Map();
  for (let i = 0; i < encounterCount; i += 1) {
    result.set(i, []);
  }
  if (!visitInvoices.length) {
    return result;
  }
  const chargeItemIdToEncounterIdx = /* @__PURE__ */ new Map();
  assignedChargeItems.forEach((items, idx) => {
    items.forEach((item) => {
      if (item?.id && !chargeItemIdToEncounterIdx.has(item.id)) {
        chargeItemIdToEncounterIdx.set(item.id, idx);
      }
    });
  });
  visitInvoices.forEach((invoice, invoiceIdx) => {
    const lineItems = [...invoice.lineItem || []].sort((a, b) => {
      const seqA = a.sequence ?? 0;
      const seqB = b.sequence ?? 0;
      return seqA - seqB;
    });
    const invoiceKey = getInvoiceDedupKey(invoice, invoiceIdx);
    const unresolvedFallbackIdx = invoiceSourceIdx.get(invoiceKey) ?? 0;
    lineItems.forEach((lineItem) => {
      const chargeItemId = getReferenceResourceId(
        lineItem.chargeItemReference?.reference,
        "ChargeItem"
      );
      const targetChargeItem = chargeItemId ? allPooledChargeItems.find((ci) => ci.id === chargeItemId) : null;
      const displayRow = buildInvoiceLineDisplayItem(lineItem, targetChargeItem ?? null);
      let targetIdx = unresolvedFallbackIdx;
      if (chargeItemId && chargeItemIdToEncounterIdx.has(chargeItemId)) {
        targetIdx = chargeItemIdToEncounterIdx.get(chargeItemId);
      }
      const rows = result.get(targetIdx) || [];
      rows.push(displayRow);
      result.set(targetIdx, rows);
    });
  });
  return result;
}
function buildVisitCostSummary(encounters) {
  const bundles = encounters || [];
  const perBundle = bundles.map((bundle, encounterIdx) => {
    const entries = unwrapBundleEntries(bundle);
    const encounterResource = getEncounterResourceFromBundle(bundle);
    const encounterId = typeof encounterResource?.id === "string" ? encounterResource.id : void 0;
    return {
      encounterIdx,
      bundle,
      encounterId,
      label: buildEncounterGroupLabel(bundle),
      invoices: extractInvoices(entries),
      sourceChargeItems: extractChargeItems(entries)
    };
  });
  const encounterIdToIdx = /* @__PURE__ */ new Map();
  perBundle.forEach(({ encounterId, encounterIdx }) => {
    if (encounterId && !encounterIdToIdx.has(encounterId)) {
      encounterIdToIdx.set(encounterId, encounterIdx);
    }
  });
  const pooledById = /* @__PURE__ */ new Map();
  const pooledWithoutId = [];
  perBundle.forEach(({ sourceChargeItems, encounterIdx }) => {
    sourceChargeItems.forEach((item) => {
      if (item?.id) {
        if (!pooledById.has(item.id)) {
          pooledById.set(item.id, { item, sourceIdx: encounterIdx });
        }
        return;
      }
      pooledWithoutId.push({ item, sourceIdx: encounterIdx });
    });
  });
  const pooled = [...pooledById.values(), ...pooledWithoutId];
  const assignedChargeItems = assignChargeItemsByContext(pooled, encounterIdToIdx);
  perBundle.forEach(({ encounterIdx }) => {
    if (!assignedChargeItems.has(encounterIdx)) {
      assignedChargeItems.set(encounterIdx, []);
    }
  });
  const invoiceSourceIdx = /* @__PURE__ */ new Map();
  const stubModels = perBundle.map((b) => {
    b.invoices.forEach((invoice, idx) => {
      const key = getInvoiceDedupKey(invoice, idx);
      if (!invoiceSourceIdx.has(key)) {
        invoiceSourceIdx.set(key, b.encounterIdx);
      }
    });
    return {
      encounterIdx: b.encounterIdx,
      label: b.label,
      invoices: b.invoices,
      displayItems: [],
      hasChargeItems: false,
      hasPricedItems: false,
      subtotal: void 0,
      billingStatus: "none",
      assignedChargeItemCount: 0,
      uninvoicedChargeItemCount: 0,
      uninvoicedItems: []
    };
  });
  const visitInvoices = collectVisitInvoices(stubModels);
  const displayItemsByEncounter = buildDisplayItemsByEncounterAssignment({
    encounterCount: perBundle.length,
    assignedChargeItems,
    visitInvoices,
    invoiceSourceIdx,
    allPooledChargeItems: pooled.map((p) => p.item)
  });
  const referencedChargeItemIds = collectReferencedChargeItemIds(visitInvoices);
  const encounterCosts = perBundle.map((b) => {
    const displayItems = displayItemsByEncounter.get(b.encounterIdx) || [];
    const { hasPricedItems, subtotal } = computeDisplayItemsSubtotal(displayItems);
    const assignedItems = assignedChargeItems.get(b.encounterIdx) || [];
    const assignedChargeItemCount = assignedItems.length;
    const uninvoicedItems = filterUninvoicedChargeItems(assignedItems, referencedChargeItemIds);
    const uninvoicedChargeItemCount = uninvoicedItems.length;
    const billingStatus = resolveEncounterBillingStatus({
      assignedChargeItemCount,
      uninvoicedChargeItemCount,
      displayItemCount: displayItems.length
    });
    return {
      encounterIdx: b.encounterIdx,
      label: b.label,
      invoices: b.invoices,
      displayItems,
      hasChargeItems: displayItems.length > 0 || b.invoices.length > 0,
      hasPricedItems,
      subtotal,
      billingStatus,
      assignedChargeItemCount,
      uninvoicedChargeItemCount,
      uninvoicedItems
    };
  });
  let grandTotal = 0;
  let hasAnyPricedItems = false;
  encounterCosts.forEach((encounterCost) => {
    if (encounterCost.hasPricedItems && encounterCost.subtotal !== void 0) {
      hasAnyPricedItems = true;
      grandTotal += encounterCost.subtotal;
    }
  });
  return {
    encounterCosts,
    invoices: collectVisitInvoices(encounterCosts),
    hasAnyPricedItems,
    grandTotal: hasAnyPricedItems ? grandTotal : void 0
  };
}
function formatCostAmount(amount, hasPricedItems, options) {
  if (!hasPricedItems || amount === void 0) {
    return COST_DATA_UNAVAILABLE_LABEL;
  }
  return formatCurrency(amount, options);
}
function formatAwaitingInvoiceBody(assignedChargeItemCount) {
  return `Biaya sudah tercatat (${assignedChargeItemCount} item), invoice belum dikirim`;
}
function getEncounterBillingStatusLabel(status) {
  switch (status) {
    case "invoiced":
      return "Sudah masuk invoice";
    case "partial":
      return "Sebagian masuk invoice";
    case "awaiting-invoice":
      return "Belum dikirim ke invoice";
    default:
      return void 0;
  }
}
function getEncounterBillingStatusChipColor(status) {
  switch (status) {
    case "invoiced":
      return "success";
    case "partial":
      return "info";
    case "awaiting-invoice":
      return "warning";
    default:
      return void 0;
  }
}
function formatBucketAmount(amount, itemCount, options) {
  if (itemCount === 0) {
    return formatCurrency(0, options);
  }
  if (amount === void 0) {
    return COST_DATA_UNAVAILABLE_LABEL;
  }
  return formatCurrency(amount, options);
}
function summarizeVisitComponents(encounterCosts) {
  let invoiceCount = 0;
  let pendingCount = 0;
  let invoiceAmountSum = 0;
  let pendingAmountSum = 0;
  let hasInvoicePriced = false;
  let hasPendingPriced = false;
  (encounterCosts || []).forEach((encounterCost) => {
    const summary = summarizeEncounterComponents({
      displayItems: encounterCost.displayItems,
      uninvoicedItems: encounterCost.uninvoicedItems,
      invoiceSubtotal: encounterCost.subtotal,
      invoiceHasPricedItems: encounterCost.hasPricedItems
    });
    invoiceCount += summary.invoiceCount;
    pendingCount += summary.pendingCount;
    if (summary.invoiceAmount !== void 0) {
      hasInvoicePriced = true;
      invoiceAmountSum += summary.invoiceAmount;
    }
    if (summary.pendingAmount !== void 0) {
      hasPendingPriced = true;
      pendingAmountSum += summary.pendingAmount;
    }
  });
  const hasAnyPricedItems = hasInvoicePriced || hasPendingPriced;
  const invoiceAmount = hasInvoicePriced ? invoiceAmountSum : void 0;
  const pendingAmount = hasPendingPriced ? pendingAmountSum : void 0;
  let combinedAmount;
  if (hasAnyPricedItems) {
    combinedAmount = (invoiceAmount ?? 0) + (pendingAmount ?? 0);
  }
  let invoicedValuePercent;
  if (hasAnyPricedItems && combinedAmount !== void 0 && combinedAmount > 0) {
    invoicedValuePercent = Math.round((invoiceAmount ?? 0) / combinedAmount * 100);
  }
  return {
    invoiceCount,
    pendingCount,
    totalCount: invoiceCount + pendingCount,
    invoiceAmount,
    pendingAmount,
    combinedAmount,
    hasAnyPricedItems,
    invoicedValuePercent,
    invoicedComponentTotal: invoiceAmount
  };
}
function getInvoiceDocumentAmount(invoice) {
  const raw = invoice?.totalNet?.value ?? invoice?.totalGross?.value ?? invoice?.totalPriceComponent?.[0]?.amount?.value ?? invoice?.total?.value;
  if (raw === null || raw === void 0 || raw === "") return void 0;
  const num = typeof raw === "number" ? raw : Number(raw);
  return Number.isNaN(num) ? void 0 : num;
}
function sumInvoiceDocumentAmounts(invoices) {
  let sum = 0;
  let hasAny = false;
  (invoices || []).forEach((invoice) => {
    const amount = getInvoiceDocumentAmount(invoice);
    if (amount !== void 0) {
      hasAny = true;
      sum += amount;
    }
  });
  return hasAny ? sum : void 0;
}
var INVOICE_STATUS_LABELS = {
  issued: "Diterbitkan",
  draft: "Draf",
  balanced: "Lunas",
  cancelled: "Dibatalkan",
  canceled: "Dibatalkan"
};
function getInvoiceStatusLabel(status) {
  if (typeof status !== "string" || !status) return "-";
  const mapped = INVOICE_STATUS_LABELS[status.toLowerCase()];
  return mapped || status;
}
function getInvoiceCoveredServiceLabels(invoice, encounterCosts) {
  const costs = encounterCosts || [];
  if (!invoice || costs.length === 0) return [];
  const referencedIds = /* @__PURE__ */ new Set();
  (invoice.lineItem || []).forEach((lineItem) => {
    const chargeItemId = getReferenceResourceId(
      lineItem.chargeItemReference?.reference,
      "ChargeItem"
    );
    if (chargeItemId) referencedIds.add(chargeItemId);
  });
  const labels = [];
  const seen = /* @__PURE__ */ new Set();
  if (referencedIds.size > 0) {
    costs.forEach((encounterCost) => {
      const hit = (encounterCost.displayItems || []).some((item) => {
        if (item?.id && referencedIds.has(item.id)) return true;
        const lineRef = getReferenceResourceId(
          item?._invoiceLineItem?.chargeItemReference?.reference,
          "ChargeItem"
        );
        return Boolean(lineRef && referencedIds.has(lineRef));
      });
      if (hit && encounterCost.label && !seen.has(encounterCost.label)) {
        seen.add(encounterCost.label);
        labels.push(encounterCost.label);
      }
    });
  }
  if (labels.length > 0) return labels;
  const invoiceKey = getInvoiceDedupKey(invoice);
  for (const encounterCost of costs) {
    const contained = (encounterCost.invoices || []).some(
      (inv, idx) => getInvoiceDedupKey(inv, idx) === invoiceKey
    );
    if (contained && encounterCost.label) {
      return [encounterCost.label];
    }
  }
  return [];
}

// src/integrated-viewer/emr-detail/components/historical-resource-card-view.tsx
import Box44 from "@mui/material/Box";
import Alert3 from "@mui/material/Alert";
import Paper8 from "@mui/material/Paper";
import Button10 from "@mui/material/Button";
import Typography40 from "@mui/material/Typography";
import { jsx as jsx53, jsxs as jsxs44 } from "react/jsx-runtime";
var HISTORY_DATE_FORMAT3 = "DD MMM YYYY HH:mm";
var RESUME_TITLE_BY_COMPOSITION_TYPE2 = {
  "97663-9": "Resume Medis IGD",
  "75500-9": "Resume Triage",
  "34105-7": "Resume Medis Rawat Inap",
  "88645-7": "Resume Medis Rawat Jalan",
  "11504-8": "Laporan Operasi",
  "28570-0": "Laporan Tindakan",
  "84062-9": "Laporan Anestesi",
  "57057-2": "Laporan Persalinan",
  "64297-5": "Sertifikat Medis Penyebab Kematian"
};
function getResourceTitle(resource) {
  if (resource.resourceType === "Composition") {
    const typeCode = resource.type?.coding?.[0]?.code;
    if (typeCode) {
      return RESUME_TITLE_BY_COMPOSITION_TYPE2[typeCode] ?? resource.type?.coding?.[0]?.display ?? "Composition";
    }
    return resource.title || "Composition";
  }
  return resource.resourceType ?? "Resource";
}
function buildResourcesBundle(historyContext) {
  const resources = historyContext?.encounterResources ?? [];
  return {
    entry: resources.map((resource) => ({ resource }))
  };
}
function buildHistoricalResumeResources(composition, historyContext) {
  const supporting = entriesFrom(historyContext?.encounterResources ?? []).filter((resource) => {
    const r = resource;
    return r.resourceType !== "Composition";
  });
  return {
    entry: [{ resource: composition }, ...supporting.map((resource) => ({ resource }))]
  };
}
function HistoricalCompositionBody({
  composition,
  historyContext
}) {
  const { code: typeCode } = getCompositionTypeCoding(composition);
  const resources = buildResourcesBundle(historyContext);
  const encounterId = historyContext?.encounterId ?? "";
  switch (typeCode) {
    case "11504-8":
      return /* @__PURE__ */ jsx53(
        SurgicalNoteCard,
        {
          composition,
          resources,
          encounterId,
          showActions: false
        }
      );
    case "28570-0":
      return /* @__PURE__ */ jsx53(
        ProcedureNoteCard,
        {
          composition,
          resources,
          encounterId,
          showActions: false
        }
      );
    case "84062-9":
      return /* @__PURE__ */ jsx53(
        AnesthesiaCard,
        {
          composition,
          resources,
          encounterId,
          showActions: false
        }
      );
    case "57057-2":
      return /* @__PURE__ */ jsx53(
        DeliveryNoteCard,
        {
          composition,
          resources,
          encounterId,
          showActions: false
        }
      );
    case "64297-5":
      return /* @__PURE__ */ jsx53(
        DeathCertificateCard,
        {
          composition,
          resources,
          encounterId,
          showActions: false
        }
      );
    default:
      return /* @__PURE__ */ jsx53(
        ResumeCards,
        {
          resources: buildHistoricalResumeResources(composition, historyContext),
          showActions: false,
          defaultExpanded: true
        }
      );
  }
}
function GenericResourceMetadata({ resource }) {
  const t = useLabels();
  const typeDisplay = resource.type?.coding?.[0]?.display;
  const typeCode = resource.type?.coding?.[0]?.code;
  return /* @__PURE__ */ jsxs44(Box44, { sx: { display: "grid", gap: 1.5 }, children: [
    /* @__PURE__ */ jsxs44(Box44, { children: [
      /* @__PURE__ */ jsx53(Typography40, { variant: "caption", color: "text.secondary", children: t("emr.dialogs.resourceType", "Resource Type") }),
      /* @__PURE__ */ jsx53(Typography40, { variant: "body2", children: resource.resourceType ?? "\u2014" })
    ] }),
    /* @__PURE__ */ jsxs44(Box44, { children: [
      /* @__PURE__ */ jsx53(Typography40, { variant: "caption", color: "text.secondary", children: t("emr.dialogs.resourceId", "ID") }),
      /* @__PURE__ */ jsx53(Typography40, { variant: "body2", component: "div", children: resource.id ? /* @__PURE__ */ jsx53(CopyableChip, { value: resource.id }) : "\u2014" })
    ] }),
    resource.status && /* @__PURE__ */ jsxs44(Box44, { children: [
      /* @__PURE__ */ jsx53(Typography40, { variant: "caption", color: "text.secondary", children: t("emr.dialogs.status", "Status") }),
      /* @__PURE__ */ jsx53(Typography40, { variant: "body2", children: resource.status })
    ] }),
    resource.date && /* @__PURE__ */ jsxs44(Box44, { children: [
      /* @__PURE__ */ jsx53(Typography40, { variant: "caption", color: "text.secondary", children: t("emr.dialogs.documentDate", "Document Date") }),
      /* @__PURE__ */ jsx53(Typography40, { variant: "body2", component: "div", children: /* @__PURE__ */ jsx53(DateTime, { date: resource.date, format: "DD MMM YYYY HH:mm" }) })
    ] }),
    (typeCode || typeDisplay) && /* @__PURE__ */ jsxs44(Box44, { children: [
      /* @__PURE__ */ jsx53(Typography40, { variant: "caption", color: "text.secondary", children: t("emr.dialogs.type", "Type") }),
      /* @__PURE__ */ jsx53(Typography40, { variant: "body2", children: [typeCode, typeDisplay].filter(Boolean).join(" \u2014 ") })
    ] }),
    resource.meta?.lastUpdated && /* @__PURE__ */ jsxs44(Box44, { children: [
      /* @__PURE__ */ jsx53(Typography40, { variant: "caption", color: "text.secondary", children: t("emr.dialogs.lastUpdated", "Last Updated") }),
      /* @__PURE__ */ jsx53(Typography40, { variant: "body2", children: fDateTime(resource.meta.lastUpdated, HISTORY_DATE_FORMAT3) })
    ] })
  ] });
}
function flattenEncounterResources(historyContext) {
  return entriesFrom(historyContext?.encounterResources ?? []);
}
function HistoricalEncounterBody({
  encounter,
  historyContext
}) {
  const supporting = flattenEncounterResources(historyContext).filter((resource) => {
    const r = resource;
    if (r.resourceType === "Encounter") {
      return false;
    }
    return true;
  });
  const synthetic = {
    entry: [{ resource: encounter }, ...supporting.map((resource) => ({ resource }))]
  };
  return /* @__PURE__ */ jsx53(EncounterCards, { resources: synthetic });
}
function HistoricalTypedResourceBody({
  resource,
  historyContext
}) {
  const everything = flattenEncounterResources(historyContext);
  switch (resource.resourceType) {
    case "Encounter":
      return /* @__PURE__ */ jsx53(HistoricalEncounterBody, { encounter: resource, historyContext });
    case "ServiceRequest":
      return /* @__PURE__ */ jsx53(ServiceRequestRenderer, { resource, everything });
    case "Observation":
      return /* @__PURE__ */ jsx53(ObservationRenderer, { resource });
    default:
      return /* @__PURE__ */ jsx53(GenericResourceMetadata, { resource });
  }
}
function HistoricalResourceCardView({
  resource,
  sourcePayload,
  historyContext,
  onClearSelection,
  onOpenRaw
}) {
  const t = useLabels();
  const snapshot = resource;
  const title = getResourceTitle(snapshot);
  const versionId = snapshot.meta?.versionId;
  const lastUpdated = snapshot.meta?.lastUpdated;
  const currentVersionId = extractResourceVersionId(sourcePayload);
  const isCurrentVersion = Boolean(versionId && currentVersionId && versionId === currentVersionId);
  const isComposition = snapshot.resourceType === "Composition";
  return /* @__PURE__ */ jsxs44(Box44, { sx: { display: "flex", flexDirection: "column", gap: 2 }, children: [
    /* @__PURE__ */ jsxs44(
      Paper8,
      {
        sx: {
          p: 2,
          borderRadius: 2,
          border: "1px solid",
          borderColor: "divider"
        },
        children: [
          /* @__PURE__ */ jsxs44(
            Box44,
            {
              sx: {
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: 2,
                mb: 2
              },
              children: [
                /* @__PURE__ */ jsxs44(Box44, { sx: { minWidth: 0 }, children: [
                  /* @__PURE__ */ jsx53(Typography40, { variant: "h5", color: "primary", gutterBottom: true, children: title }),
                  /* @__PURE__ */ jsxs44(Box44, { sx: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1 }, children: [
                    versionId && /* @__PURE__ */ jsx53(CopyableChip, { value: versionId, color: "info", sx: { fontFamily: "monospace" } }),
                    lastUpdated && /* @__PURE__ */ jsx53(Typography40, { variant: "caption", color: "text.secondary", children: fDateTime(lastUpdated, HISTORY_DATE_FORMAT3) })
                  ] })
                ] }),
                /* @__PURE__ */ jsxs44(Box44, { sx: { display: "flex", gap: 1, flexShrink: 0 }, children: [
                  /* @__PURE__ */ jsx53(
                    Button10,
                    {
                      size: "small",
                      variant: "outlined",
                      startIcon: /* @__PURE__ */ jsx53(Icon, { icon: "solar:file-text-bold", width: 16 }),
                      onClick: () => onOpenRaw(resource),
                      children: t("emr.dialogs.viewJson", "View JSON")
                    }
                  ),
                  /* @__PURE__ */ jsx53(
                    Button10,
                    {
                      size: "small",
                      variant: "text",
                      startIcon: /* @__PURE__ */ jsx53(Icon, { icon: "eva:arrow-back-fill", width: 16 }),
                      onClick: onClearSelection,
                      children: t("common.back", "Kembali")
                    }
                  )
                ] })
              ]
            }
          ),
          !isCurrentVersion && /* @__PURE__ */ jsx53(Alert3, { severity: "info", sx: { mb: 0 }, children: t(
            "emr.dialogs.historicalVersionNotice",
            "Menampilkan versi historis. Referensi terkait mungkin tidak lengkap."
          ) })
        ]
      }
    ),
    isComposition ? /* @__PURE__ */ jsx53(HistoricalCompositionBody, { composition: snapshot, historyContext }) : /* @__PURE__ */ jsx53(
      Paper8,
      {
        sx: {
          p: 2,
          borderRadius: 2,
          border: "1px solid",
          borderColor: "divider"
        },
        children: /* @__PURE__ */ jsx53(HistoricalTypedResourceBody, { resource: snapshot, historyContext })
      }
    )
  ] });
}

// src/integrated-viewer/cost-detail/encounter-cost-detail.tsx
import {
  useMemo as useMemo12,
  useState as useState28,
  useEffect as useEffect8,
  forwardRef,
  useCallback as useCallback11,
  useImperativeHandle
} from "react";
import Box48 from "@mui/material/Box";
import Card14 from "@mui/material/Card";
import Chip5 from "@mui/material/Chip";
import Stack11 from "@mui/material/Stack";
import Table2 from "@mui/material/Table";
import { alpha as alpha7 } from "@mui/material/styles";
import TableRow2 from "@mui/material/TableRow";
import TableBody2 from "@mui/material/TableBody";
import TableCell2 from "@mui/material/TableCell";
import TableHead2 from "@mui/material/TableHead";
import Typography43 from "@mui/material/Typography";
import CardContent14 from "@mui/material/CardContent";
import AccordionDetails3 from "@mui/material/AccordionDetails";
import AccordionSummary3 from "@mui/material/AccordionSummary";
import Accordion3, { accordionClasses as accordionClasses3 } from "@mui/material/Accordion";

// src/integrated-viewer/cost-detail/components/invoice-cards.tsx
import Box45 from "@mui/material/Box";
import Chip3 from "@mui/material/Chip";
import Stack8 from "@mui/material/Stack";
import Paper9 from "@mui/material/Paper";
import Button11 from "@mui/material/Button";
import Divider17 from "@mui/material/Divider";
import { alpha as alpha5 } from "@mui/material/styles";
import Typography41 from "@mui/material/Typography";
import { Fragment as Fragment11, jsx as jsx54, jsxs as jsxs45 } from "react/jsx-runtime";
function invoiceStatusColor(status) {
  const key = status.toLowerCase();
  if (key === "issued" || key === "balanced") return "success";
  if (key === "draft") return "warning";
  if (key === "cancelled" || key === "canceled") return "error";
  return "default";
}
function InvoiceCards({
  invoices = [],
  encounterCosts = [],
  invoicedComponentTotal
}) {
  const t = useLabels();
  const ctx = useViewJsonContext();
  const invoiceList = Array.isArray(invoices) ? invoices : [];
  const handleOpenInvoice = ctx?.onOpenRaw;
  if (invoiceList.length === 0) {
    return null;
  }
  const documentTotal = sumInvoiceDocumentAmounts(invoiceList);
  const showDiscrepancy = documentTotal !== void 0 && invoicedComponentTotal !== void 0 && documentTotal !== invoicedComponentTotal;
  return /* @__PURE__ */ jsxs45(Box45, { children: [
    /* @__PURE__ */ jsxs45(
      Box45,
      {
        sx: {
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          gap: 2,
          flexWrap: "wrap",
          mb: 1.5
        },
        children: [
          /* @__PURE__ */ jsxs45(Typography41, { variant: "h6", children: [
            "Dokumen invoice (",
            invoiceList.length,
            ")"
          ] }),
          /* @__PURE__ */ jsxs45(Typography41, { variant: "body2", color: "text.secondary", sx: { fontWeight: 600 }, children: [
            "Total dokumen",
            " ",
            documentTotal !== void 0 ? formatCurrency(documentTotal, { withCurrencySymbol: true }) : "\u2014"
          ] })
        ]
      }
    ),
    /* @__PURE__ */ jsx54(
      Stack8,
      {
        direction: "row",
        spacing: 2,
        sx: {
          overflowX: "auto",
          pb: 1,
          "&::-webkit-scrollbar": { height: 6 },
          "&::-webkit-scrollbar-thumb": { borderRadius: 3, bgcolor: "grey.300" }
        },
        children: invoiceList.map((invoice, idx) => {
          const amount = getInvoiceDocumentAmount(invoice);
          const identifier = invoice.identifier?.[0]?.value || invoice.identifier?.value || invoice.id || `invoice-${idx}`;
          const period = invoice.date || invoice.creation || invoice.issued;
          const status = typeof invoice.status === "string" ? invoice.status : "";
          const statusLabel = getInvoiceStatusLabel(status || void 0);
          const coveredLabels = getInvoiceCoveredServiceLabels(invoice, encounterCosts);
          return /* @__PURE__ */ jsxs45(
            Paper9,
            {
              variant: "outlined",
              sx: {
                p: 2,
                minWidth: 280,
                maxWidth: 360,
                flexShrink: 0,
                borderRadius: 1.5,
                display: "flex",
                flexDirection: "column",
                gap: 1
              },
              children: [
                /* @__PURE__ */ jsxs45(Stack8, { direction: "row", justifyContent: "space-between", alignItems: "center", children: [
                  /* @__PURE__ */ jsx54(Typography41, { variant: "h6", sx: { fontWeight: 700 }, children: amount !== void 0 ? formatCurrency(amount, { withCurrencySymbol: true }) : t("cost.invoiceTitle", "Invoice") }),
                  /* @__PURE__ */ jsx54(
                    Chip3,
                    {
                      label: statusLabel,
                      size: "small",
                      color: invoiceStatusColor(status),
                      variant: "filled",
                      sx: [softSx(invoiceStatusColor(status)), { fontWeight: 600 }]
                    }
                  )
                ] }),
                /* @__PURE__ */ jsx54(Divider17, {}),
                /* @__PURE__ */ jsxs45(
                  Box45,
                  {
                    sx: {
                      display: "grid",
                      gridTemplateColumns: "auto 1fr",
                      gap: 0.5,
                      columnGap: 1.5
                    },
                    children: [
                      /* @__PURE__ */ jsx54(Typography41, { variant: "caption", color: "text.secondary", children: t("cost.invoice.date", "Tanggal") }),
                      /* @__PURE__ */ jsx54(Typography41, { variant: "caption", children: prettyDate(period) }),
                      /* @__PURE__ */ jsx54(Typography41, { variant: "caption", color: "text.secondary", children: t("cost.invoice.number", "No. Invoice") }),
                      /* @__PURE__ */ jsx54(Typography41, { variant: "caption", sx: { wordBreak: "break-all" }, children: identifier }),
                      coveredLabels.length > 0 && /* @__PURE__ */ jsxs45(Fragment11, { children: [
                        /* @__PURE__ */ jsx54(Typography41, { variant: "caption", color: "text.secondary", children: t("cost.covers", "Mencakup") }),
                        /* @__PURE__ */ jsx54(Typography41, { variant: "caption", sx: { color: "primary.secondary" }, children: coveredLabels.join(", ") })
                      ] })
                    ]
                  }
                ),
                /* @__PURE__ */ jsx54(
                  Button11,
                  {
                    size: "small",
                    variant: "outlined",
                    sx: { mt: 0.5, alignSelf: "flex-start", textTransform: "none" },
                    onClick: () => handleOpenInvoice?.(invoice),
                    children: t("cost.invoice.viewAction", "Lihat Invoice")
                  }
                )
              ]
            },
            invoice.id || identifier
          );
        })
      }
    ),
    showDiscrepancy && /* @__PURE__ */ jsx54(
      Paper9,
      {
        variant: "outlined",
        sx: {
          mt: 1.5,
          p: 1.5,
          borderRadius: 1.5,
          borderColor: (theme) => alpha5(theme.palette.info.main, 0.4),
          bgcolor: (theme) => alpha5(theme.palette.info.main, 0.08)
        },
        children: /* @__PURE__ */ jsxs45(Typography41, { variant: "body2", color: "text.secondary", children: [
          "Total dokumen",
          " ",
          /* @__PURE__ */ jsx54(Box45, { component: "span", sx: { fontWeight: 700, color: "text.primary" }, children: formatCurrency(documentTotal, { withCurrencySymbol: true }) }),
          " \xB7 ",
          "total komponen sudah masuk invoice",
          " ",
          /* @__PURE__ */ jsx54(Box45, { component: "span", sx: { fontWeight: 700, color: "text.primary" }, children: formatCostAmount(invoicedComponentTotal, true, { withCurrencySymbol: true }) }),
          ". Invoice dapat mencakup biaya di luar komponen di bawah."
        ] })
      }
    )
  ] });
}

// src/integrated-viewer/cost-detail/components/charge-items-section.tsx
import { useMemo as useMemo11, useState as useState27, useEffect as useEffect7 } from "react";
import Box47 from "@mui/material/Box";
import Chip4 from "@mui/material/Chip";
import Stack10 from "@mui/material/Stack";
import Paper10 from "@mui/material/Paper";
import { alpha as alpha6 } from "@mui/material/styles";
import Collapse8 from "@mui/material/Collapse";
import TextField from "@mui/material/TextField";
import Typography42 from "@mui/material/Typography";
import InputAdornment from "@mui/material/InputAdornment";

// src/integrated-viewer/cost-detail/components/charge-item-table.tsx
import { useMemo as useMemo10, useState as useState26 } from "react";
import Box46 from "@mui/material/Box";
import Stack9 from "@mui/material/Stack";
import Table from "@mui/material/Table";
import Tooltip7 from "@mui/material/Tooltip";
import TableRow from "@mui/material/TableRow";
import TableHead from "@mui/material/TableHead";
import TableCell from "@mui/material/TableCell";
import TableBody from "@mui/material/TableBody";
import TableSortLabel from "@mui/material/TableSortLabel";
import { jsx as jsx55, jsxs as jsxs46 } from "react/jsx-runtime";
function parseNumber(value) {
  if (value === null || value === void 0 || value === "") return void 0;
  if (typeof value === "number") return value;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? void 0 : parsed;
}
function getChargeItemCode(item) {
  return item?.code?.coding?.[0]?.code || item?.code?.text || item?.kode_tarif || item?.kode || item?.itemCode || item?.id || "-";
}
function getCodeSystem(item) {
  const system = item?.code?.coding?.[0]?.system;
  return typeof system === "string" && system ? system : void 0;
}
function getChargeItemDescription(item) {
  return item?.code?.text || item?.code?.coding?.[0]?.display || item?.nama_tindakan || item?.deskripsi || item?.description || "-";
}
function getQuantity(item) {
  return item?.quantity?.value ?? item?.quantity ?? item?.qty ?? item?.jumlah ?? item?.volume ?? "-";
}
var DATE_FORMAT = "DD MMM YYYY HH:mm";
function toTrimmedString(value) {
  if (typeof value !== "string") return void 0;
  const trimmed = value.trim();
  return trimmed || void 0;
}
function getOccurrence(item) {
  const start = toTrimmedString(item?.occurrencePeriod?.start);
  const end = toTrimmedString(item?.occurrencePeriod?.end);
  return { start, end, endDiffers: !!end && end !== start };
}
function getUnitPrice(item) {
  return getChargeItemUnitPrice(item);
}
function getTotal(item) {
  return getChargeItemTotalPrice(item);
}
function getSortValue(item, key) {
  switch (key) {
    case "date": {
      const start = getOccurrence(item).start;
      if (!start) return void 0;
      const time = Date.parse(start);
      return Number.isNaN(time) ? void 0 : time;
    }
    case "code":
    case "description": {
      const text = String(
        key === "code" ? getChargeItemCode(item) : getChargeItemDescription(item)
      ).trim();
      return text && text !== "-" ? text : void 0;
    }
    case "quantity":
      return parseNumber(getQuantity(item));
    case "unitPrice":
      return getUnitPrice(item);
    case "total":
      return getTotal(item);
    default:
      return void 0;
  }
}
function sortChargeItems(items, orderBy, order) {
  const direction = order === "asc" ? 1 : -1;
  return items.map((item, index) => ({ item, index, value: getSortValue(item, orderBy) })).sort((a, b) => {
    if (a.value === void 0 && b.value === void 0) return a.index - b.index;
    if (a.value === void 0) return 1;
    if (b.value === void 0) return -1;
    let result = 0;
    if (typeof a.value === "number" && typeof b.value === "number") {
      result = a.value - b.value;
    } else {
      result = String(a.value).localeCompare(String(b.value), "id", { numeric: true });
    }
    return result === 0 ? a.index - b.index : result * direction;
  }).map(({ item }) => item);
}
var priceColumnSx = { minWidth: 128, whiteSpace: "nowrap" };
var chargeItemAmountDigits = { maximumFractionDigits: 2 };
var footerToneColor = {
  default: "text.primary",
  success: "success.dark",
  warning: "warning.dark"
};
var visuallyHiddenSx = {
  border: 0,
  padding: 0,
  width: "1px",
  height: "1px",
  margin: "-1px",
  overflow: "hidden",
  position: "absolute",
  whiteSpace: "nowrap",
  clip: "rect(0 0 0 0)"
};
function SortableHeadCell({
  sortKey,
  orderBy,
  order,
  onSort,
  label,
  align = "left",
  sx
}) {
  const active = orderBy === sortKey;
  return /* @__PURE__ */ jsx55(TableCell, { align, sortDirection: active ? order : false, sx, children: /* @__PURE__ */ jsxs46(
    TableSortLabel,
    {
      hideSortIcon: true,
      active,
      direction: active ? order : "asc",
      onClick: () => onSort(sortKey),
      children: [
        label,
        active ? /* @__PURE__ */ jsx55(Box46, { component: "span", sx: visuallyHiddenSx, children: order === "desc" ? "sorted descending" : "sorted ascending" }) : null
      ]
    }
  ) });
}
var ChargeItemTable = ({
  items = [],
  subtotal,
  hasPricedItems,
  showFooter = true,
  footerLabel,
  footerTone = "default"
}) => {
  const t = useLabels();
  const [orderBy, setOrderBy] = useState26("date");
  const [order, setOrder] = useState26("asc");
  const sortedItems = useMemo10(
    () => sortChargeItems(items, orderBy, order),
    [items, orderBy, order]
  );
  const handleSort = (key) => {
    if (key === orderBy) {
      setOrder((prev) => prev === "asc" ? "desc" : "asc");
      return;
    }
    setOrderBy(key);
    setOrder("asc");
  };
  return /* @__PURE__ */ jsx55(ScrollArea, { children: /* @__PURE__ */ jsxs46(Table, { size: "small", sx: { minWidth: 980 }, children: [
    /* @__PURE__ */ jsx55(TableHead, { children: /* @__PURE__ */ jsxs46(TableRow, { children: [
      /* @__PURE__ */ jsx55(
        SortableHeadCell,
        {
          sortKey: "date",
          label: t("cost.table.date", "Tanggal"),
          orderBy,
          order,
          onSort: handleSort,
          sx: { whiteSpace: "nowrap" }
        }
      ),
      /* @__PURE__ */ jsx55(
        SortableHeadCell,
        {
          sortKey: "code",
          label: t("cost.table.code", "Kode"),
          orderBy,
          order,
          onSort: handleSort
        }
      ),
      /* @__PURE__ */ jsx55(
        SortableHeadCell,
        {
          sortKey: "description",
          label: t("cost.table.description", "Deskripsi"),
          orderBy,
          order,
          onSort: handleSort
        }
      ),
      /* @__PURE__ */ jsx55(
        SortableHeadCell,
        {
          sortKey: "quantity",
          label: t("cost.table.qty", "Qty"),
          orderBy,
          order,
          onSort: handleSort
        }
      ),
      /* @__PURE__ */ jsx55(
        SortableHeadCell,
        {
          sortKey: "unitPrice",
          label: t("cost.table.unitPrice", "Harga Satuan (Rp)"),
          align: "right",
          orderBy,
          order,
          onSort: handleSort,
          sx: priceColumnSx
        }
      ),
      /* @__PURE__ */ jsx55(
        SortableHeadCell,
        {
          sortKey: "total",
          label: t("cost.table.totalPrice", "Total (Rp)"),
          align: "right",
          orderBy,
          order,
          onSort: handleSort,
          sx: priceColumnSx
        }
      ),
      /* @__PURE__ */ jsx55(TableCell, { align: "right", children: t("cost.table.action", "Aksi") })
    ] }) }),
    /* @__PURE__ */ jsx55(TableBody, { children: (() => {
      let computedTotal = 0;
      let computedHasPriced = false;
      const rows = sortedItems.map((it) => {
        const id = it.id || getChargeItemCode(it) || JSON.stringify(it).slice(0, 8);
        const quantity = parseNumber(getQuantity(it));
        const unitPrice = getUnitPrice(it);
        const total = getTotal(it);
        if (typeof total === "number") {
          computedHasPriced = true;
          computedTotal += total;
        }
        const occurrence = getOccurrence(it);
        return /* @__PURE__ */ jsxs46(TableRow, { hover: true, children: [
          /* @__PURE__ */ jsx55(TableCell, { sx: { whiteSpace: "nowrap" }, children: occurrence.start && fDateTime(occurrence.start) !== "Invalid date" ? /* @__PURE__ */ jsxs46(Stack9, { direction: "row", alignItems: "center", spacing: 0.5, children: [
            /* @__PURE__ */ jsx55(DateTime, { date: occurrence.start, format: DATE_FORMAT }),
            occurrence.endDiffers && /* @__PURE__ */ jsx55(
              Tooltip7,
              {
                arrow: true,
                title: `${fDateTime(occurrence.start, DATE_FORMAT)} \u2013 ${fDateTime(occurrence.end, DATE_FORMAT)}`,
                children: /* @__PURE__ */ jsx55(
                  Icon,
                  {
                    width: 16,
                    icon: "eva:info-outline",
                    sx: { color: "warning.main", cursor: "help" }
                  }
                )
              }
            )
          ] }) : "-" }),
          /* @__PURE__ */ jsx55(TableCell, { children: /* @__PURE__ */ jsx55(CopyableChip, { value: getChargeItemCode(it), system: getCodeSystem(it) }) }),
          /* @__PURE__ */ jsx55(TableCell, { children: getChargeItemDescription(it) }),
          /* @__PURE__ */ jsx55(TableCell, { children: quantity === void 0 ? "-" : quantity.toLocaleString("id-ID", chargeItemAmountDigits) }),
          /* @__PURE__ */ jsx55(TableCell, { align: "right", sx: priceColumnSx, children: formatCurrency(unitPrice, {
            withCurrencySymbol: false,
            ...chargeItemAmountDigits
          }) }),
          /* @__PURE__ */ jsx55(TableCell, { align: "right", sx: priceColumnSx, children: formatCurrency(total, {
            withCurrencySymbol: false,
            ...chargeItemAmountDigits
          }) }),
          /* @__PURE__ */ jsx55(TableCell, { align: "right", children: /* @__PURE__ */ jsx55(ResourceActionsMenu, { payload: it }) })
        ] }, id);
      });
      if (showFooter && items.length > 0) {
        const effectiveHasPriced = typeof hasPricedItems === "boolean" ? hasPricedItems : computedHasPriced;
        const effectiveSubtotal = typeof subtotal === "number" ? subtotal : computedHasPriced ? computedTotal : void 0;
        const toneColor = footerToneColor[footerTone];
        rows.push(
          /* @__PURE__ */ jsxs46(
            TableRow,
            {
              sx: {
                "& td": {
                  fontWeight: "bold",
                  borderTop: "2px solid rgba(224, 224, 224, 1)",
                  color: toneColor
                }
              },
              children: [
                /* @__PURE__ */ jsx55(TableCell, { colSpan: 3, children: footerLabel }),
                /* @__PURE__ */ jsx55(TableCell, {}),
                /* @__PURE__ */ jsx55(TableCell, { align: "right" }),
                /* @__PURE__ */ jsx55(TableCell, { align: "right", sx: priceColumnSx, children: effectiveHasPriced && effectiveSubtotal !== void 0 ? formatCurrency(effectiveSubtotal, { withCurrencySymbol: true }) : COST_DATA_UNAVAILABLE_LABEL }),
                /* @__PURE__ */ jsx55(TableCell, {})
              ]
            },
            "grand-total"
          )
        );
      }
      return rows;
    })() })
  ] }) });
};
var charge_item_table_default = ChargeItemTable;

// src/integrated-viewer/cost-detail/components/charge-items-section.tsx
import { jsx as jsx56, jsxs as jsxs47 } from "react/jsx-runtime";
function matchesSearch(item, query) {
  if (!query) return true;
  const q = query.toLowerCase();
  const code = String(getChargeItemCode(item)).toLowerCase();
  const description = String(getChargeItemDescription(item)).toLowerCase();
  return code.includes(q) || description.includes(q);
}
function filterHint(t, count, selected) {
  return selected ? t("cost.filter.hintSelected", "{count} komponen \xB7 sedang ditampilkan").replace(
    "{count}",
    String(count)
  ) : t("cost.filter.hintIdle", "{count} komponen \xB7 klik untuk menampilkan").replace(
    "{count}",
    String(count)
  );
}
function FilterCard({
  label,
  amountLabel,
  hint,
  selected,
  tone: tone2,
  warningIcon,
  onClick
}) {
  const paletteKey = tone2 === "neutral" ? "grey" : tone2;
  return /* @__PURE__ */ jsxs47(
    Paper10,
    {
      component: "button",
      type: "button",
      variant: "outlined",
      onClick,
      sx: {
        flex: 1,
        minWidth: 160,
        p: 1.5,
        textAlign: "left",
        cursor: "pointer",
        borderRadius: 1.5,
        borderWidth: selected ? 2 : 1,
        borderColor: selected ? tone2 === "neutral" ? "text.primary" : `${tone2}.main` : "divider",
        bgcolor: (theme) => {
          if (tone2 === "neutral") {
            return selected ? alpha6(theme.palette.grey[500], 0.08) : theme.palette.background.paper;
          }
          return alpha6(theme.palette[tone2].main, selected ? 0.16 : 0.08);
        },
        boxShadow: "none",
        transition: (theme) => theme.transitions.create(["border-color", "background-color"], {
          duration: theme.transitions.duration.shorter
        }),
        "&:hover": {
          bgcolor: (theme) => {
            if (tone2 === "neutral") {
              return alpha6(theme.palette.grey[500], 0.12);
            }
            return alpha6(theme.palette[tone2].main, 0.16);
          }
        }
      },
      children: [
        /* @__PURE__ */ jsxs47(Stack10, { direction: "row", spacing: 0.5, alignItems: "center", sx: { mb: 0.5 }, children: [
          warningIcon && /* @__PURE__ */ jsx56(
            Icon,
            {
              icon: "solar:danger-triangle-bold",
              width: 16,
              sx: { color: "warning.main", flexShrink: 0 }
            }
          ),
          /* @__PURE__ */ jsx56(
            Typography42,
            {
              variant: "caption",
              sx: {
                fontWeight: 600,
                color: tone2 === "neutral" ? "text.secondary" : `${paletteKey}.dark`
              },
              children: label
            }
          )
        ] }),
        /* @__PURE__ */ jsx56(Typography42, { variant: "subtitle1", sx: { fontWeight: 700, lineHeight: 1.3 }, children: amountLabel }),
        /* @__PURE__ */ jsx56(Typography42, { variant: "caption", color: "text.secondary", sx: { mt: 0.5, display: "block" }, children: hint })
      ]
    }
  );
}
function ComponentGroup({
  tone: tone2,
  title,
  count,
  subtotalLabel,
  expanded,
  onToggle,
  children
}) {
  return /* @__PURE__ */ jsxs47(
    Box47,
    {
      sx: {
        borderRadius: 1.5,
        border: (theme) => `1px solid ${alpha6(theme.palette[tone2].main, 0.32)}`,
        bgcolor: (theme) => alpha6(theme.palette[tone2].main, 0.08),
        overflow: "hidden"
      },
      children: [
        /* @__PURE__ */ jsxs47(
          Box47,
          {
            component: "button",
            type: "button",
            onClick: onToggle,
            sx: {
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1.5,
              px: 1.5,
              py: 1.25,
              border: 0,
              bgcolor: "transparent",
              cursor: "pointer",
              textAlign: "left",
              color: "inherit",
              "&:hover": {
                bgcolor: (theme) => alpha6(theme.palette[tone2].main, 0.12)
              }
            },
            children: [
              /* @__PURE__ */ jsxs47(Stack10, { direction: "row", spacing: 1, alignItems: "center", sx: { minWidth: 0 }, children: [
                /* @__PURE__ */ jsx56(
                  Icon,
                  {
                    icon: expanded ? "eva:arrow-ios-downward-fill" : "eva:arrow-ios-forward-fill",
                    width: 18,
                    sx: { color: `${tone2}.dark`, flexShrink: 0 }
                  }
                ),
                /* @__PURE__ */ jsx56(Typography42, { variant: "subtitle2", sx: { fontWeight: 700, color: `${tone2}.dark` }, children: title }),
                /* @__PURE__ */ jsx56(
                  Chip4,
                  {
                    label: count,
                    size: "small",
                    sx: {
                      height: 22,
                      fontWeight: 700,
                      bgcolor: (theme) => alpha6(theme.palette[tone2].main, 0.2),
                      color: `${tone2}.dark`
                    }
                  }
                )
              ] }),
              /* @__PURE__ */ jsx56(
                Typography42,
                {
                  variant: "body2",
                  sx: { fontWeight: 600, color: `${tone2}.dark`, whiteSpace: "nowrap" },
                  children: subtotalLabel
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ jsx56(Collapse8, { in: expanded, timeout: "auto", unmountOnExit: true, children: /* @__PURE__ */ jsx56(
          Box47,
          {
            sx: {
              px: 0,
              bgcolor: "background.paper",
              borderTop: (theme) => `1px solid ${alpha6(theme.palette[tone2].main, 0.24)}`,
              // Empty-state copy keeps inset padding; tables flush to the group edges.
              "& > .MuiTypography-root": { px: 1.5, py: 1.5 }
            },
            children
          }
        ) })
      ]
    }
  );
}
function ChargeItemsSection({
  displayItems = [],
  subtotal,
  hasPricedItems,
  billingStatus = "none",
  assignedChargeItemCount = 0,
  uninvoicedItems = []
}) {
  const t = useLabels();
  const hasInvoiceItems = displayItems.length > 0;
  const hasPendingItems = uninvoicedItems.length > 0;
  const summary = useMemo11(
    () => summarizeEncounterComponents({
      displayItems,
      uninvoicedItems,
      invoiceSubtotal: subtotal,
      invoiceHasPricedItems: hasPricedItems
    }),
    [displayItems, uninvoicedItems, subtotal, hasPricedItems]
  );
  const [filter, setFilter] = useState27(() => {
    if (displayItems.length > 0) return "invoice";
    if (uninvoicedItems.length > 0) return "pending";
    return "all";
  });
  const [search, setSearch] = useState27("");
  const [invoiceExpanded, setInvoiceExpanded] = useState27(() => displayItems.length > 0);
  const [pendingExpanded, setPendingExpanded] = useState27(
    () => displayItems.length === 0 && uninvoicedItems.length > 0
  );
  useEffect7(() => {
    if (filter === "all") {
      setInvoiceExpanded(hasInvoiceItems);
      setPendingExpanded(!hasInvoiceItems && hasPendingItems);
    } else if (filter === "invoice") {
      setInvoiceExpanded(true);
    } else {
      setPendingExpanded(true);
    }
  }, [filter, hasInvoiceItems, hasPendingItems]);
  const filteredInvoiceItems = useMemo11(
    () => displayItems.filter((item) => matchesSearch(item, search)),
    [displayItems, search]
  );
  const filteredPendingItems = useMemo11(
    () => uninvoicedItems.filter((item) => matchesSearch(item, search)),
    [uninvoicedItems, search]
  );
  const showInvoiceGroup = filter !== "pending" && (hasInvoiceItems || filter === "invoice");
  const showPendingGroup = filter !== "invoice" && (hasPendingItems || filter === "pending");
  const visibleCount = (showInvoiceGroup ? filteredInvoiceItems.length : 0) + (showPendingGroup ? filteredPendingItems.length : 0);
  const filterTotal = filter === "invoice" ? summary.invoiceCount : filter === "pending" ? summary.pendingCount : summary.totalCount;
  if (billingStatus === "none" && !hasInvoiceItems && !hasPendingItems) {
    return /* @__PURE__ */ jsx56(Box47, { children: /* @__PURE__ */ jsx56(Typography42, { variant: "body2", color: "text.secondary", sx: { fontStyle: "italic" }, children: COST_DATA_UNAVAILABLE_LABEL }) });
  }
  const invoiceAmountLabel = formatCostAmount(
    summary.invoiceAmount,
    summary.invoiceAmount !== void 0,
    {
      withCurrencySymbol: true
    }
  );
  const pendingAmountLabel = formatCostAmount(
    summary.pendingAmount,
    summary.pendingAmount !== void 0,
    {
      withCurrencySymbol: true
    }
  );
  const combinedAmountLabel = formatCostAmount(summary.combinedAmount, summary.hasAnyPricedItems, {
    withCurrencySymbol: true
  });
  const invoiceSubtotalLabel = summary.invoiceAmount !== void 0 ? `${t("cost.subtotal", "Subtotal")} ${formatCostAmount(summary.invoiceAmount, true, { withCurrencySymbol: true })}` : `${t("cost.subtotal", "Subtotal")} ${COST_DATA_UNAVAILABLE_LABEL}`;
  const pendingSubtotalLabel = summary.pendingAmount !== void 0 ? `${t("cost.subtotal", "Subtotal")} ${formatCostAmount(summary.pendingAmount, true, { withCurrencySymbol: true })}` : `${t("cost.subtotal", "Subtotal")} ${COST_DATA_UNAVAILABLE_LABEL}`;
  const searchActive = search.trim().length > 0;
  const countLabel = searchActive ? t("cost.showingOf", "Menampilkan {visible} dari {total} komponen").replace("{visible}", String(visibleCount)).replace("{total}", String(filterTotal)) : t("cost.showing", "Menampilkan {visible} komponen").replace(
    "{visible}",
    String(visibleCount)
  );
  return /* @__PURE__ */ jsxs47(Stack10, { spacing: 2, children: [
    /* @__PURE__ */ jsxs47(Stack10, { direction: { xs: "column", sm: "row" }, spacing: 1.5, children: [
      /* @__PURE__ */ jsx56(
        FilterCard,
        {
          label: t("cost.invoiced", "Sudah masuk invoice"),
          amountLabel: hasInvoiceItems || summary.invoiceAmount !== void 0 ? invoiceAmountLabel : COST_DATA_UNAVAILABLE_LABEL,
          hint: filterHint(t, summary.invoiceCount, filter === "invoice"),
          selected: filter === "invoice",
          tone: "success",
          onClick: () => setFilter("invoice")
        }
      ),
      /* @__PURE__ */ jsx56(
        FilterCard,
        {
          label: t("cost.pending", "Belum masuk invoice"),
          amountLabel: hasPendingItems || summary.pendingAmount !== void 0 ? pendingAmountLabel : COST_DATA_UNAVAILABLE_LABEL,
          hint: filterHint(t, summary.pendingCount, filter === "pending"),
          selected: filter === "pending",
          tone: "warning",
          warningIcon: true,
          onClick: () => setFilter("pending")
        }
      ),
      /* @__PURE__ */ jsx56(
        FilterCard,
        {
          label: t("cost.allComponents", "Semua komponen"),
          amountLabel: summary.totalCount > 0 || summary.hasAnyPricedItems ? combinedAmountLabel : COST_DATA_UNAVAILABLE_LABEL,
          hint: filterHint(t, summary.totalCount, filter === "all"),
          selected: filter === "all",
          tone: "neutral",
          onClick: () => setFilter("all")
        }
      )
    ] }),
    /* @__PURE__ */ jsxs47(
      Stack10,
      {
        direction: { xs: "column", sm: "row" },
        spacing: 1.5,
        alignItems: { xs: "stretch", sm: "center" },
        justifyContent: "space-between",
        children: [
          /* @__PURE__ */ jsx56(
            TextField,
            {
              size: "small",
              value: search,
              onChange: (event) => setSearch(event.target.value),
              placeholder: t("cost.searchPlaceholder", "Cari kode atau deskripsi"),
              sx: { flex: 1, minWidth: 0 },
              slotProps: {
                input: {
                  startAdornment: /* @__PURE__ */ jsx56(InputAdornment, { position: "start", children: /* @__PURE__ */ jsx56(Icon, { icon: "eva:search-fill", width: 18, sx: { color: "text.disabled" } }) })
                }
              }
            }
          ),
          /* @__PURE__ */ jsx56(Typography42, { variant: "caption", color: "text.secondary", sx: { whiteSpace: "nowrap" }, children: countLabel })
        ]
      }
    ),
    /* @__PURE__ */ jsxs47(Stack10, { spacing: 1.5, children: [
      showInvoiceGroup && /* @__PURE__ */ jsx56(
        ComponentGroup,
        {
          tone: "success",
          title: t("cost.invoiced", "Sudah masuk invoice"),
          count: filteredInvoiceItems.length,
          subtotalLabel: invoiceSubtotalLabel,
          expanded: invoiceExpanded,
          onToggle: () => setInvoiceExpanded((prev) => !prev),
          children: hasInvoiceItems ? filteredInvoiceItems.length > 0 ? /* @__PURE__ */ jsx56(
            charge_item_table_default,
            {
              items: filteredInvoiceItems,
              subtotal: search ? void 0 : subtotal,
              hasPricedItems: search ? void 0 : hasPricedItems,
              showFooter: true,
              footerLabel: "Total sudah masuk invoice",
              footerTone: "success"
            }
          ) : /* @__PURE__ */ jsx56(Typography42, { variant: "body2", color: "text.secondary", children: t("cost.noSearchMatch", "Tidak ada komponen yang cocok dengan pencarian") }) : billingStatus === "awaiting-invoice" ? /* @__PURE__ */ jsx56(Typography42, { variant: "body2", color: "text.secondary", sx: { fontStyle: "italic" }, children: formatAwaitingInvoiceBody(assignedChargeItemCount) }) : /* @__PURE__ */ jsx56(Typography42, { variant: "body2", color: "text.secondary", sx: { fontStyle: "italic" }, children: COST_DATA_UNAVAILABLE_LABEL })
        }
      ),
      showPendingGroup && /* @__PURE__ */ jsx56(
        ComponentGroup,
        {
          tone: "warning",
          title: t("cost.pending", "Belum masuk invoice"),
          count: filteredPendingItems.length,
          subtotalLabel: pendingSubtotalLabel,
          expanded: pendingExpanded,
          onToggle: () => setPendingExpanded((prev) => !prev),
          children: hasPendingItems ? filteredPendingItems.length > 0 ? /* @__PURE__ */ jsx56(
            charge_item_table_default,
            {
              items: filteredPendingItems,
              subtotal: search ? void 0 : summary.pendingAmount,
              hasPricedItems: search ? void 0 : summary.pendingAmount !== void 0,
              showFooter: true,
              footerLabel: "Total belum masuk invoice",
              footerTone: "warning"
            }
          ) : /* @__PURE__ */ jsx56(Typography42, { variant: "body2", color: "text.secondary", children: t("cost.noSearchMatch", "Tidak ada komponen yang cocok dengan pencarian") }) : /* @__PURE__ */ jsx56(Typography42, { variant: "body2", color: "text.secondary", sx: { fontStyle: "italic" }, children: COST_DATA_UNAVAILABLE_LABEL })
        }
      )
    ] })
  ] });
}

// src/integrated-viewer/cost-detail/encounter-cost-detail.tsx
import { jsx as jsx57, jsxs as jsxs48 } from "react/jsx-runtime";
function BillingStatusChip({ status }) {
  const label = getEncounterBillingStatusLabel(status);
  const color = getEncounterBillingStatusChipColor(status);
  if (!label || !color) return null;
  return /* @__PURE__ */ jsx57(
    Chip5,
    {
      label,
      size: "small",
      color,
      variant: "filled",
      sx: [softSx(color), { fontWeight: 600, height: 24 }]
    }
  );
}
function AmountTriplet({
  componentSummary,
  compact = false
}) {
  const invoicedLabel = formatBucketAmount(
    componentSummary.invoiceAmount,
    componentSummary.invoiceCount,
    { withCurrencySymbol: true }
  );
  const pendingLabel = formatBucketAmount(
    componentSummary.pendingAmount,
    componentSummary.pendingCount,
    { withCurrencySymbol: true }
  );
  const totalLabel = formatBucketAmount(
    componentSummary.combinedAmount,
    componentSummary.totalCount,
    { withCurrencySymbol: true }
  );
  const t = useLabels();
  const cellSx = {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    minWidth: compact ? 96 : 120
  };
  return /* @__PURE__ */ jsxs48(Stack11, { direction: "row", spacing: compact ? 1.5 : 2.5, sx: { flexShrink: 0 }, children: [
    /* @__PURE__ */ jsxs48(Box48, { sx: cellSx, children: [
      /* @__PURE__ */ jsx57(Typography43, { variant: "caption", color: "text.secondary", noWrap: true, children: t("cost.invoiced", "Sudah masuk invoice") }),
      /* @__PURE__ */ jsx57(
        Typography43,
        {
          variant: compact ? "body2" : "subtitle2",
          sx: { fontWeight: 700, color: "success.dark" },
          children: invoicedLabel
        }
      )
    ] }),
    /* @__PURE__ */ jsxs48(Box48, { sx: cellSx, children: [
      /* @__PURE__ */ jsx57(Typography43, { variant: "caption", color: "text.secondary", noWrap: true, children: t("cost.notYet", "Belum") }),
      /* @__PURE__ */ jsx57(
        Typography43,
        {
          variant: compact ? "body2" : "subtitle2",
          sx: { fontWeight: 700, color: "warning.dark" },
          children: pendingLabel
        }
      )
    ] }),
    /* @__PURE__ */ jsxs48(Box48, { sx: cellSx, children: [
      /* @__PURE__ */ jsx57(Typography43, { variant: "caption", color: "text.secondary", noWrap: true, children: t("cost.table.total", "Total") }),
      /* @__PURE__ */ jsx57(Typography43, { variant: compact ? "body2" : "subtitle2", sx: { fontWeight: 700 }, children: totalLabel })
    ] })
  ] });
}
var EncounterCostDetail = forwardRef(
  function EncounterCostDetailComponent({ encounters, onOpenRaw, expandEncounterIdx = null }, ref) {
    const t = useLabels();
    const visitSummary = useMemo12(() => buildVisitCostSummary(encounters || []), [encounters]);
    const visitComponents = useMemo12(
      () => summarizeVisitComponents(visitSummary.encounterCosts),
      [visitSummary.encounterCosts]
    );
    const [expandedIds, setExpandedIds] = useState28(() => /* @__PURE__ */ new Set());
    const expandEncounter = useCallback11((encounterIdx) => {
      const panelId = getEncounterCostPanelId(encounterIdx);
      setExpandedIds((prev) => {
        const next = new Set(prev);
        next.add(panelId);
        return next;
      });
      requestAnimationFrame(() => {
        document.getElementById(panelId)?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }, []);
    useImperativeHandle(ref, () => ({ expandEncounter }), [expandEncounter]);
    useEffect8(() => {
      if (expandEncounterIdx == null || expandEncounterIdx < 0) return;
      expandEncounter(expandEncounterIdx);
    }, [expandEncounterIdx, expandEncounter]);
    const handleAccordionChange = (panelId) => (_event, isExpanded) => {
      setExpandedIds((prev) => {
        const next = new Set(prev);
        if (isExpanded) {
          next.add(panelId);
        } else {
          next.delete(panelId);
        }
        return next;
      });
    };
    if (!encounters || encounters.length === 0) {
      return null;
    }
    const pendingPercent = visitComponents.invoicedValuePercent !== void 0 ? 100 - visitComponents.invoicedValuePercent : 0;
    return /* @__PURE__ */ jsx57(ViewJsonProvider, { value: { onOpenRaw }, children: /* @__PURE__ */ jsxs48(Box48, { id: "cost-section", sx: { mt: 4 }, children: [
      /* @__PURE__ */ jsx57(
        Box48,
        {
          display: "flex",
          justifyContent: "center",
          sx: {
            my: 2,
            p: 2,
            backgroundColor: (theme) => alpha7(tone(theme, "primary", "lighter"), 0.3)
          },
          children: /* @__PURE__ */ jsx57(Typography43, { variant: "h4", sx: { fontWeight: 300 }, children: t("cost.detailTitle", "Rincian Biaya") })
        }
      ),
      /* @__PURE__ */ jsx57(Card14, { id: "cost-summary", sx: { mb: 2, borderRadius: 2 }, children: /* @__PURE__ */ jsx57(CardContent14, { children: /* @__PURE__ */ jsxs48(Stack11, { spacing: 2, children: [
        /* @__PURE__ */ jsxs48(
          Box48,
          {
            sx: {
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              gap: 2,
              flexWrap: "wrap"
            },
            children: [
              /* @__PURE__ */ jsx57(Typography43, { variant: "h6", children: t("cost.summaryTitle", "Ringkasan Biaya") }),
              /* @__PURE__ */ jsx57(Typography43, { variant: "body2", color: "text.secondary", children: t("cost.summarySubtitle", "Per layanan: sudah dan belum masuk invoice") })
            ]
          }
        ),
        /* @__PURE__ */ jsx57(ScrollArea, { children: /* @__PURE__ */ jsxs48(Table2, { size: "small", sx: { minWidth: 720 }, children: [
          /* @__PURE__ */ jsx57(TableHead2, { children: /* @__PURE__ */ jsxs48(TableRow2, { children: [
            /* @__PURE__ */ jsx57(TableCell2, { children: t("cost.service", "Layanan") }),
            /* @__PURE__ */ jsx57(TableCell2, { children: t("cost.invoiceStatus", "Status invoice") }),
            /* @__PURE__ */ jsx57(TableCell2, { align: "right", children: t("cost.invoiced", "Sudah masuk invoice") }),
            /* @__PURE__ */ jsx57(TableCell2, { align: "right", children: t("cost.pending", "Belum masuk invoice") }),
            /* @__PURE__ */ jsx57(TableCell2, { align: "right", children: t("cost.table.total", "Total") })
          ] }) }),
          /* @__PURE__ */ jsxs48(TableBody2, { children: [
            visitSummary.encounterCosts.map((encounterCost) => {
              const componentSummary = summarizeEncounterComponents({
                displayItems: encounterCost.displayItems,
                uninvoicedItems: encounterCost.uninvoicedItems,
                invoiceSubtotal: encounterCost.subtotal,
                invoiceHasPricedItems: encounterCost.hasPricedItems
              });
              return /* @__PURE__ */ jsxs48(TableRow2, { children: [
                /* @__PURE__ */ jsx57(TableCell2, { children: /* @__PURE__ */ jsx57(
                  Typography43,
                  {
                    component: "button",
                    type: "button",
                    variant: "body2",
                    onClick: () => expandEncounter(encounterCost.encounterIdx),
                    sx: {
                      border: 0,
                      p: 0,
                      m: 0,
                      bgcolor: "transparent",
                      cursor: "pointer",
                      color: "primary.main",
                      fontWeight: 600,
                      textAlign: "left",
                      textDecoration: "underline",
                      textUnderlineOffset: 2,
                      "&:hover": { color: "primary.dark" }
                    },
                    children: encounterCost.label
                  }
                ) }),
                /* @__PURE__ */ jsx57(TableCell2, { children: /* @__PURE__ */ jsx57(BillingStatusChip, { status: encounterCost.billingStatus }) }),
                /* @__PURE__ */ jsx57(TableCell2, { align: "right", children: /* @__PURE__ */ jsx57(
                  Typography43,
                  {
                    variant: "body2",
                    sx: { fontWeight: 600, color: "success.dark" },
                    children: formatBucketAmount(
                      componentSummary.invoiceAmount,
                      componentSummary.invoiceCount,
                      { withCurrencySymbol: true }
                    )
                  }
                ) }),
                /* @__PURE__ */ jsx57(TableCell2, { align: "right", children: /* @__PURE__ */ jsx57(
                  Typography43,
                  {
                    variant: "body2",
                    sx: { fontWeight: 600, color: "warning.dark" },
                    children: formatBucketAmount(
                      componentSummary.pendingAmount,
                      componentSummary.pendingCount,
                      { withCurrencySymbol: true }
                    )
                  }
                ) }),
                /* @__PURE__ */ jsx57(TableCell2, { align: "right", children: /* @__PURE__ */ jsx57(Typography43, { variant: "body2", sx: { fontWeight: 700 }, children: formatBucketAmount(
                  componentSummary.combinedAmount,
                  componentSummary.totalCount,
                  { withCurrencySymbol: true }
                ) }) })
              ] }, `cost-summary-${encounterCost.encounterIdx}`);
            }),
            /* @__PURE__ */ jsxs48(
              TableRow2,
              {
                sx: {
                  "& td": {
                    fontWeight: 700,
                    borderTop: (theme) => `2px solid ${theme.palette.divider}`
                  }
                },
                children: [
                  /* @__PURE__ */ jsx57(TableCell2, { colSpan: 2, children: t("cost.table.total", "Total") }),
                  /* @__PURE__ */ jsx57(TableCell2, { align: "right", sx: { color: "success.dark" }, children: formatBucketAmount(
                    visitComponents.invoiceAmount,
                    visitComponents.invoiceCount,
                    { withCurrencySymbol: true }
                  ) }),
                  /* @__PURE__ */ jsx57(TableCell2, { align: "right", sx: { color: "warning.dark" }, children: formatBucketAmount(
                    visitComponents.pendingAmount,
                    visitComponents.pendingCount,
                    { withCurrencySymbol: true }
                  ) }),
                  /* @__PURE__ */ jsx57(TableCell2, { align: "right", children: formatBucketAmount(
                    visitComponents.combinedAmount,
                    visitComponents.totalCount,
                    { withCurrencySymbol: true }
                  ) })
                ]
              }
            )
          ] })
        ] }) }),
        visitComponents.invoicedValuePercent !== void 0 && /* @__PURE__ */ jsxs48(Box48, { children: [
          /* @__PURE__ */ jsxs48(
            Box48,
            {
              sx: {
                display: "flex",
                height: 8,
                borderRadius: 1,
                overflow: "hidden",
                bgcolor: (theme) => alpha7(theme.palette.warning.main, 0.35)
              },
              children: [
                /* @__PURE__ */ jsx57(
                  Box48,
                  {
                    sx: {
                      width: `${visitComponents.invoicedValuePercent}%`,
                      bgcolor: "success.main",
                      transition: (theme) => theme.transitions.create("width", {
                        duration: theme.transitions.duration.shorter
                      })
                    }
                  }
                ),
                /* @__PURE__ */ jsx57(
                  Box48,
                  {
                    sx: {
                      width: `${pendingPercent}%`,
                      bgcolor: (theme) => alpha7(theme.palette.warning.main, 0.55)
                    }
                  }
                )
              ]
            }
          ),
          /* @__PURE__ */ jsxs48(
            Typography43,
            {
              variant: "caption",
              color: "text.secondary",
              sx: { mt: 0.75, display: "block" },
              children: [
                visitComponents.invoicedValuePercent,
                "% dari total biaya sudah masuk invoice"
              ]
            }
          )
        ] })
      ] }) }) }),
      visitSummary.invoices.length > 0 && /* @__PURE__ */ jsx57(Box48, { sx: { mb: 2 }, children: /* @__PURE__ */ jsx57(
        InvoiceCards,
        {
          invoices: visitSummary.invoices,
          encounterCosts: visitSummary.encounterCosts,
          invoicedComponentTotal: visitComponents.invoicedComponentTotal
        }
      ) }),
      /* @__PURE__ */ jsx57(Stack11, { spacing: 1.5, children: visitSummary.encounterCosts.map((encounterCost) => {
        const panelId = getEncounterCostPanelId(encounterCost.encounterIdx);
        const isExpanded = expandedIds.has(panelId);
        const componentSummary = summarizeEncounterComponents({
          displayItems: encounterCost.displayItems,
          uninvoicedItems: encounterCost.uninvoicedItems,
          invoiceSubtotal: encounterCost.subtotal,
          invoiceHasPricedItems: encounterCost.hasPricedItems
        });
        return /* @__PURE__ */ jsxs48(
          Accordion3,
          {
            id: panelId,
            disableGutters: true,
            expanded: isExpanded,
            onChange: handleAccordionChange(panelId),
            sx: {
              borderRadius: 2,
              border: (theme) => `1px solid ${theme.palette.divider}`,
              [`&.${accordionClasses3.expanded}`]: {
                boxShadow: "none"
              },
              "&:before": { display: "none" }
            },
            children: [
              /* @__PURE__ */ jsxs48(
                AccordionSummary3,
                {
                  expandIcon: /* @__PURE__ */ jsx57(Icon, { icon: "eva:arrow-ios-downward-fill", width: 20 }),
                  sx: {
                    px: 2,
                    minHeight: 64,
                    "& .MuiAccordionSummary-content": {
                      my: 1.5,
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 2,
                      pr: 1,
                      flexWrap: "wrap"
                    }
                  },
                  children: [
                    /* @__PURE__ */ jsxs48(
                      Stack11,
                      {
                        direction: "row",
                        spacing: 1,
                        alignItems: "center",
                        sx: { minWidth: 0, flex: "1 1 180px" },
                        children: [
                          /* @__PURE__ */ jsx57(Typography43, { variant: "subtitle1", sx: { fontWeight: 600 }, noWrap: true, children: encounterCost.label }),
                          /* @__PURE__ */ jsx57(BillingStatusChip, { status: encounterCost.billingStatus })
                        ]
                      }
                    ),
                    /* @__PURE__ */ jsx57(AmountTriplet, { componentSummary, compact: true })
                  ]
                }
              ),
              /* @__PURE__ */ jsx57(AccordionDetails3, { sx: { px: 2, pb: 2, pt: 0 }, children: /* @__PURE__ */ jsx57(
                ChargeItemsSection,
                {
                  displayItems: encounterCost.displayItems,
                  subtotal: encounterCost.subtotal,
                  hasPricedItems: encounterCost.hasPricedItems,
                  billingStatus: encounterCost.billingStatus,
                  assignedChargeItemCount: encounterCost.assignedChargeItemCount,
                  uninvoicedItems: encounterCost.uninvoicedItems
                }
              ) })
            ]
          },
          panelId
        );
      }) })
    ] }) });
  }
);

// src/integrated-viewer/hooks/use-encounter-data.ts
import { useRef as useRef5, useState as useState29, useEffect as useEffect9, useCallback as useCallback12 } from "react";
var ENCOUNTER_VIEWER_CACHE_PREFIX = cacheKeys.encounters("");
function getEncounterCacheStorageKey(fetchKey) {
  return cacheKeys.encounters(fetchKey);
}
function readEncounterCache(storage, fetchKey) {
  if (!storage) return null;
  try {
    const raw = storage.getItem(getEncounterCacheStorageKey(fetchKey));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && "v" in parsed && parsed.v === 1 && "claimDetail" in parsed && "encounterEverythings" in parsed && Array.isArray(parsed.encounterEverythings)) {
      return parsed;
    }
  } catch {
  }
  return null;
}
function writeEncounterCache(storage, fetchKey, payload) {
  if (!storage) return;
  try {
    storage.setItem(getEncounterCacheStorageKey(fetchKey), JSON.stringify(payload));
  } catch {
  }
}
function useEncounterData(options) {
  const { fetchStrategy, autoFetch = true, fetchKey } = options;
  const ice = useOptionalIceKit();
  const client = options.client ?? ice?.client;
  const cacheEnabled = options.cache ?? ice?.cache?.encounterBundles ?? false;
  const storage = cacheEnabled ? getSessionStorage(ice?.cache?.sessionStorage) : void 0;
  const clientRef = useRef5(client);
  clientRef.current = client;
  const storageRef = useRef5(storage);
  storageRef.current = storage;
  const [encounterEverythings, setEncounterEverythings] = useState29([]);
  const [loading, setLoading] = useState29(true);
  const [error, setError] = useState29(null);
  const [claimDetail, setClaimDetail] = useState29(null);
  const fetchStrategyRef = useRef5(fetchStrategy);
  fetchStrategyRef.current = fetchStrategy;
  const fetchKeyRef = useRef5(fetchKey);
  fetchKeyRef.current = fetchKey;
  const onClaimLoadedRef = useRef5(options.onClaimLoaded);
  onClaimLoadedRef.current = options.onClaimLoaded;
  const fetchEncounterBundlesRef = useRef5(options.fetchEncounterBundles);
  fetchEncounterBundlesRef.current = options.fetchEncounterBundles;
  const onLoadErrorRef = useRef5(options.onLoadError);
  onLoadErrorRef.current = options.onLoadError;
  const applyClaimDetail = useCallback12((claim) => {
    setClaimDetail(claim);
    onClaimLoadedRef.current?.(claim);
  }, []);
  const fetchData = useCallback12(
    async (fetchOptions) => {
      const silent = fetchOptions?.silent ?? false;
      if (!silent) {
        setLoading(true);
      }
      try {
        setError(null);
        const iceClient = clientRef.current;
        if (!iceClient) {
          throw new Error("ice-kit-ui: provide `client` or wrap in <IceKitProvider>.");
        }
        const claim = await fetchStrategyRef.current();
        if (!claim) {
          setError("No claim data found");
          return;
        }
        applyClaimDetail(claim);
        if (!claim.satusehat_encounter || claim.satusehat_encounter.length === 0) {
          const message = "No encounter IDs found for this claim";
          setError(message);
          setEncounterEverythings([]);
          const key2 = fetchKeyRef.current;
          if (key2) {
            writeEncounterCache(storageRef.current, key2, {
              v: 1,
              claimDetail: claim,
              encounterEverythings: [],
              error: message
            });
          }
          return;
        }
        const batchFetch = fetchEncounterBundlesRef.current;
        if (batchFetch) {
          const { bundles, failedIds } = await batchFetch(claim.satusehat_encounter);
          setEncounterEverythings(bundles);
          let partialError2 = null;
          if (failedIds.length > 0) {
            partialError2 = `Failed to load ${failedIds.length} of ${claim.satusehat_encounter.length} encounters: ${failedIds.join(", ")}`;
            setError(partialError2);
          }
          const key2 = fetchKeyRef.current;
          if (key2) {
            writeEncounterCache(storageRef.current, key2, {
              v: 1,
              claimDetail: claim,
              encounterEverythings: bundles,
              error: partialError2
            });
          }
          return;
        }
        const encounterEverythingPromises = claim.satusehat_encounter.map(
          (encounterId) => iceClient.getEncounterEverything(encounterId)
        );
        const results = await Promise.allSettled(encounterEverythingPromises);
        const successfulEncounterEverythings = [];
        const failedEncounters = [];
        results.forEach((result, index) => {
          if (result.status === "fulfilled") {
            successfulEncounterEverythings.push(result.value);
            const failedIndex = failedEncounters.indexOf(claim.satusehat_encounter[index]);
            if (failedIndex > -1) {
              failedEncounters.splice(failedIndex, 1);
            }
          } else {
            failedEncounters.push(claim.satusehat_encounter[index]);
            console.error(
              `Failed to fetch encounter ${claim.satusehat_encounter[index]}:`,
              result.reason
            );
          }
        });
        let targetOrgRef = null;
        for (const bundle of successfulEncounterEverythings) {
          const encounterEntry = bundle.entry?.find(
            (e) => e.resource?.resourceType === "Encounter"
          );
          if (encounterEntry?.resource?.serviceProvider?.reference) {
            targetOrgRef = encounterEntry.resource.serviceProvider.reference;
            break;
          }
        }
        if (targetOrgRef && claim.satusehat_patient) {
          try {
            const patientEncountersBundle = await iceClient.searchEncountersBySubject(
              claim.satusehat_patient
            );
            const allEncounters = patientEncountersBundle.entry?.map((e) => e.resource)?.filter(
              (res) => res?.resourceType === "Encounter" && res?.serviceProvider?.reference === targetOrgRef
            ) || [];
            allEncounters.sort((a, b) => {
              const startA = a?.period?.start ? new Date(a.period.start).getTime() : 0;
              const startB = b?.period?.start ? new Date(b.period.start).getTime() : 0;
              return startB - startA;
            });
            const recentEncounters = allEncounters.slice(0, 10);
            const crossEncounterIds = recentEncounters.map((enc2) => enc2.id).filter((id) => !!id);
            const newEncounterIds = crossEncounterIds.filter(
              (id) => !claim.satusehat_encounter.includes(id)
            );
            if (newEncounterIds.length > 0) {
              const newEncounterPromises = newEncounterIds.map(
                (id) => iceClient.getEncounterEverything(id)
              );
              const newResults = await Promise.allSettled(newEncounterPromises);
              newResults.forEach((result) => {
                if (result.status === "fulfilled") {
                  successfulEncounterEverythings.push(result.value);
                }
              });
            }
          } catch (crossError) {
            console.error("Failed to fetch cross encounters:", crossError);
          }
        }
        setEncounterEverythings(successfulEncounterEverythings);
        let partialError = null;
        if (failedEncounters.length > 0) {
          partialError = `Failed to load ${failedEncounters.length} out of ${claim.satusehat_encounter.length} encounters`;
          setError(partialError);
        }
        const key = fetchKeyRef.current;
        if (key) {
          writeEncounterCache(storageRef.current, key, {
            v: 1,
            claimDetail: claim,
            encounterEverythings: successfulEncounterEverythings,
            error: partialError
          });
        }
      } catch (fetchError) {
        console.error("Error fetching encounter data:", fetchError);
        onLoadErrorRef.current?.(fetchError);
        setError("Failed to fetch encounter data");
      } finally {
        if (!silent) {
          setLoading(false);
        }
      }
    },
    [applyClaimDetail]
  );
  useEffect9(() => {
    if (!autoFetch) {
      return;
    }
    if (fetchKey) {
      const cached = readEncounterCache(storageRef.current, fetchKey);
      if (cached) {
        applyClaimDetail(cached.claimDetail);
        setEncounterEverythings(cached.encounterEverythings);
        setError(cached.error);
        setLoading(false);
        return;
      }
    }
    applyClaimDetail(null);
    setEncounterEverythings([]);
    setError(null);
    setLoading(true);
    void fetchData();
  }, [applyClaimDetail, autoFetch, fetchKey, fetchData]);
  return {
    encounterEverythings,
    claimDetail,
    loading,
    error,
    refetch: fetchData
  };
}

// src/integrated-viewer/integrated-viewer.tsx
import { Fragment as Fragment12, jsx as jsx58, jsxs as jsxs49 } from "react/jsx-runtime";
var DicomViewer2 = lazy3(
  () => import("./dicom-viewer-7PEM5ZJL.js").then((m) => ({ default: m.DicomViewer }))
);
var EMR_ACTIONS_MENU_ID = "integrated-viewer-emr-actions-menu";
var EMR_ACTIONS_MENU_ITEM_SX = {
  pl: 2,
  pr: 0.5,
  "& .MuiListItemText-root": {
    flex: "1 1 auto",
    my: 0,
    pr: 2
  },
  "& .MuiListItemIcon-root": {
    minWidth: "unset",
    flexShrink: 0,
    justifyContent: "flex-end",
    mr: 1
  }
};
function sanitizeFilenameSegment(value) {
  const trimmed = value.trim();
  const safe2 = trimmed.replace(/[/\\?%*:|"<>]/g, "_");
  return safe2.length > 0 ? safe2 : "bundle";
}
function mapEncounterClass2(encClass) {
  const normalized = encClass.trim().toUpperCase();
  if (normalized.includes("EMER") || normalized.includes("GAWAT DARURAT")) {
    return "Gawat Darurat";
  }
  if (normalized.includes("IMP") || normalized.includes("INPATIENT") || normalized.includes("RAWAT INAP")) {
    return "Rawat Inap";
  }
  if (normalized.includes("AMB") || normalized.includes("AMBULATORY") || normalized.includes("RAWAT JALAN")) {
    return "Rawat Jalan";
  }
  if (normalized.includes("OBSENC") || normalized.includes("OBSERVATION") || normalized.includes("OBSERVASI")) {
    return "Observasi";
  }
  return encClass;
}
var RESUME_TITLE_BY_COMPOSITION_TYPE3 = {
  "97663-9": "Resume Medis IGD",
  "75500-9": "Resume Triage",
  "34105-7": "Resume Medis Rawat Inap",
  "88645-7": "Resume Medis Rawat Jalan",
  "11504-8": "Laporan Operasi",
  "28570-0": "Laporan Tindakan",
  "84062-9": "Laporan Anestesi",
  "57057-2": "Laporan Persalinan"
};
function IntegratedViewerEmrActionsMenu({
  dataLoading,
  claimSep,
  encounterEverythingsRef,
  onRefreshEncounters
}) {
  const t = useLabels();
  const [menuAnchor, setMenuAnchor] = useState30(null);
  const menuOpen = Boolean(menuAnchor);
  const handleCloseMenu = useCallback13(() => {
    setMenuAnchor(null);
  }, []);
  const handleOpenMenu = useCallback13((event) => {
    setMenuAnchor(event.currentTarget);
  }, []);
  const handleRefreshEncountersClick = useCallback13(() => {
    handleCloseMenu();
    void onRefreshEncounters();
  }, [handleCloseMenu, onRefreshEncounters]);
  const handleDownloadEncounterBundles = useCallback13(() => {
    handleCloseMenu();
    const sep = claimSep ? sanitizeFilenameSegment(claimSep) : "bundle";
    const sanitized = sanitizeCreatorIdentifiers(encounterEverythingsRef.current);
    const blob = new Blob([JSON.stringify(sanitized, null, 2)], {
      type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `encounter-everything-bundles-${sep}.json`;
    anchor.rel = "noopener";
    anchor.click();
    URL.revokeObjectURL(url);
  }, [claimSep, encounterEverythingsRef, handleCloseMenu]);
  return /* @__PURE__ */ jsxs49(Fragment12, { children: [
    /* @__PURE__ */ jsx58(
      IconButton13,
      {
        id: "integrated-viewer-emr-actions-button",
        size: "small",
        "aria-label": t("viewer.emrActionsAriaLabel", "Dokumen Klaim Elektronik actions"),
        "aria-controls": menuOpen ? EMR_ACTIONS_MENU_ID : void 0,
        "aria-expanded": menuOpen ? "true" : void 0,
        "aria-haspopup": "true",
        onClick: handleOpenMenu,
        sx: {
          position: "absolute",
          right: 24,
          top: "25%"
        },
        children: /* @__PURE__ */ jsx58(Icon, { icon: "eva:more-horizontal-fill", width: 20, height: 20 })
      }
    ),
    /* @__PURE__ */ jsxs49(
      Menu,
      {
        id: EMR_ACTIONS_MENU_ID,
        anchorEl: menuAnchor,
        open: menuOpen,
        onClose: handleCloseMenu,
        anchorOrigin: { vertical: "bottom", horizontal: "right" },
        transformOrigin: { vertical: "top", horizontal: "right" },
        slotProps: {
          list: { dense: true, "aria-labelledby": "integrated-viewer-emr-actions-button" },
          transition: { timeout: 0 }
        },
        children: [
          /* @__PURE__ */ jsxs49(
            MenuItem2,
            {
              disabled: dataLoading,
              onClick: handleRefreshEncountersClick,
              sx: EMR_ACTIONS_MENU_ITEM_SX,
              children: [
                /* @__PURE__ */ jsx58(ListItemText2, { primary: t("viewer.refresh", "Refresh") }),
                /* @__PURE__ */ jsx58(ListItemIcon, { children: /* @__PURE__ */ jsx58(Icon, { icon: "solar:restart-linear", width: 20 }) })
              ]
            }
          ),
          /* @__PURE__ */ jsxs49(MenuItem2, { onClick: handleDownloadEncounterBundles, sx: EMR_ACTIONS_MENU_ITEM_SX, children: [
            /* @__PURE__ */ jsx58(ListItemText2, { primary: t("viewer.downloadBundle", "Download Bundle") }),
            /* @__PURE__ */ jsx58(ListItemIcon, { children: /* @__PURE__ */ jsx58(Icon, { icon: "solar:download-linear", width: 20 }) })
          ] })
        ]
      }
    )
  ] });
}
function IntegratedViewerWithData({
  data,
  breadcrumbConfig,
  hideClaimSection = false,
  filterConfig
}) {
  const t = useLabels();
  const {
    dicomViewer,
    imagingStudyCache,
    signatureVerification,
    evidenceDrawer,
    resourceHistoryPanel
  } = useEncounterEverythingContext();
  const { state: historyPanel, closeHistory, selectVersion, clearSelection } = resourceHistoryPanel;
  const refetchEncountersRef = useRef6(data.refetch);
  refetchEncountersRef.current = data.refetch;
  const encounterEverythingsRef = useRef6(data.encounterEverythings);
  encounterEverythingsRef.current = data.encounterEverythings;
  const [isRefreshingEncounters, setIsRefreshingEncounters] = useState30(false);
  const dataBusy = data.loading || isRefreshingEncounters;
  useSyncTteSigningCart(data.encounterEverythings);
  const confidenceResult = useClaimConfidence(data.claimDetail, data.encounterEverythings);
  const onConfidenceComputed = useOptionalIceKit()?.onConfidenceComputed;
  useEffect10(() => {
    const sep = data.claimDetail?.no_sep || data.claimDetail?.sep;
    if (!onConfidenceComputed || dataBusy || !sep || confidenceResult.overallTotal === 0) return;
    onConfidenceComputed(sep, {
      percentage: confidenceResult.overallPercentage,
      passed: confidenceResult.overallPassed,
      total: confidenceResult.overallTotal,
      status: confidenceResult.overallStatus
    });
  }, [
    dataBusy,
    data.claimDetail?.sep,
    confidenceResult.overallPercentage,
    confidenceResult.overallPassed,
    confidenceResult.overallTotal,
    confidenceResult.overallStatus
  ]);
  const sortedEncounters = useMemo13(() => {
    if (!data.encounterEverythings) return [];
    return [...data.encounterEverythings].sort((a, b) => {
      const getEncDate = (enc2) => {
        const bundleEntries = Array.isArray(enc2.entry) ? enc2.entry : [];
        const entries = bundleEntries.map((e) => e.resource || e);
        const encounterResource = entries.find((r) => r && r.resourceType === "Encounter") || enc2;
        return encounterResource?.period?.start ? new Date(encounterResource.period.start).getTime() : 0;
      };
      return getEncDate(b) - getEncDate(a);
    });
  }, [data.encounterEverythings]);
  const handleRefreshEncounters = useCallback13(async () => {
    setIsRefreshingEncounters(true);
    try {
      await refetchEncountersRef.current({ silent: true });
    } finally {
      setIsRefreshingEncounters(false);
    }
  }, []);
  useEffect10(() => {
    if (!data.encounterEverythings || data.encounterEverythings.length === 0) return void 0;
    if (dataBusy) return void 0;
    const { loadStudiesAndRelatedDataForSR } = imagingStudyCache;
    const timers = [];
    data.encounterEverythings.forEach((enc2, encIndex) => {
      const bundleEntries = Array.isArray(enc2.entry) ? enc2.entry : [];
      const entries = bundleEntries.map((e) => e.resource || e);
      const encounterResource = entries.find((r) => r && r.resourceType === "Encounter") || enc2;
      const encounterKey = encounterResource?.id || `enc-${encIndex}`;
      const srs = mapServiceRequests(entries);
      let patientId = "";
      const patientResources = entries.filter((r) => r && r.resourceType === "Patient");
      if (patientResources.length > 0) {
        patientId = patientResources[0].id || patientResources[0].resource?.id || "";
      } else {
        const encounterRes = entries.find((r) => r && r.resourceType === "Encounter") || enc2;
        const subRef = encounterRes?.subject?.reference || encounterRes?.resource?.subject?.reference || "";
        if (subRef && typeof subRef === "string") {
          patientId = subRef.split("/").pop() || "";
        }
      }
      const imagingSRs = srs.filter((sr) => srIsImaging(sr));
      imagingSRs.forEach((sr, i) => {
        timers.push(
          setTimeout(
            () => {
              void loadStudiesAndRelatedDataForSR(sr, encounterKey, patientId);
            },
            i * 200 + encIndex * 200
          )
        );
      });
    });
    return () => timers.forEach(clearTimeout);
  }, [data.encounterEverythings, dataBusy]);
  const [sidebarOpen, setSidebarOpen] = useState30(false);
  const [activeId, setActiveId] = useState30(null);
  const [expandCostEncounterIdx, setExpandCostEncounterIdx] = useState30(null);
  const costDetailRef = useRef6(null);
  useEffect10(() => {
    const idsToWatch = [];
    if (data.claimDetail && !hideClaimSection) {
      idsToWatch.push("klaim-section", "claim-kunjungan", "claim-inacbg", "claim-billing");
    }
    if (data.claimDetail?.sep || sortedEncounters.some((enc2) => extractCoverageEligibilityResponse(enc2))) {
      idsToWatch.push("enc-sep-section");
    }
    sortedEncounters.forEach((enc2, encIdx) => {
      idsToWatch.push(`encounter-section-${encIdx}`);
      idsToWatch.push(`enc-detail-${encIdx}`);
      const encounterResource = (enc2.entry || []).map((e) => e.resource || e).find((r) => r && r.resourceType === "Encounter") || enc2;
      if (isInpatientEncounter(encounterResource) || isEmergencyEncounter(encounterResource)) {
        idsToWatch.push(`enc-spri-${encIdx}`);
      }
      const compositions = getResourcesByType(enc2, "Composition");
      compositions.forEach((comp, compIdx) => {
        const compId = comp.id || `composition-${compIdx}`;
        idsToWatch.push(`enc-composition-${encIdx}-${compId}`);
      });
      idsToWatch.push(`enc-soap-${encIdx}`);
    });
    if (sortedEncounters.length > 0) {
      idsToWatch.push("cost-section", "cost-summary");
      sortedEncounters.forEach((_enc, encIdx) => {
        idsToWatch.push(getEncounterCostPanelId(encIdx));
      });
    }
    const handleScroll = () => {
      const threshold = 120;
      let currentActiveId = idsToWatch[0] || null;
      for (let i = 0; i < idsToWatch.length; i++) {
        const id = idsToWatch[i];
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= threshold) {
            currentActiveId = id;
          }
        }
      }
      if (currentActiveId) {
        setActiveId(currentActiveId);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [data.claimDetail, hideClaimSection, sortedEncounters]);
  const handleOutlineClick = (targetId) => {
    const chargeMatch = /^enc-charge-items-(\d+)$/.exec(targetId);
    if (chargeMatch) {
      const encounterIdx = Number(chargeMatch[1]);
      costDetailRef.current?.expandEncounter(encounterIdx);
      setExpandCostEncounterIdx(encounterIdx);
    } else if (targetId === "cost-section" || targetId === "cost-summary") {
      setExpandCostEncounterIdx(null);
    }
    const scrollToTarget = () => {
      const el = document.getElementById(targetId);
      if (el) {
        const headerOffset = 110;
        const elementPosition = el.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.scrollY - headerOffset;
        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth"
        });
        setActiveId(targetId);
      }
    };
    if (chargeMatch) {
      requestAnimationFrame(() => {
        requestAnimationFrame(scrollToTarget);
      });
      return;
    }
    scrollToTarget();
  };
  return /* @__PURE__ */ jsxs49(Fragment12, { children: [
    /* @__PURE__ */ jsx58(
      Breadcrumbs,
      {
        heading: breadcrumbConfig.heading,
        links: breadcrumbConfig.links,
        action: breadcrumbConfig.backHref ? /* @__PURE__ */ jsx58(
          Button12,
          {
            variant: "outlined",
            color: "inherit",
            size: "small",
            startIcon: /* @__PURE__ */ jsx58(Icon, { icon: "eva:arrow-ios-back-fill" }),
            onClick: breadcrumbConfig.onBack,
            sx: { alignSelf: "flex-end", mb: "4px" },
            children: t("common.back", "Kembali")
          }
        ) : void 0,
        sx: { mb: { xs: 3, md: 5 } }
      }
    ),
    /* @__PURE__ */ jsxs49(
      Box49,
      {
        sx: {
          display: "flex",
          gap: sidebarOpen ? 3 : 0,
          alignItems: "flex-start",
          width: "100%",
          position: "relative"
        },
        children: [
          !sidebarOpen && /* @__PURE__ */ jsx58(Tooltip8, { title: t("viewer.showOutline", "Tampilkan outline"), placement: "right", children: /* @__PURE__ */ jsx58(
            IconButton13,
            {
              onClick: () => setSidebarOpen(true),
              sx: {
                position: "sticky",
                top: 100,
                marginRight: 0.5,
                zIndex: 10,
                bgcolor: "background.paper",
                boxShadow: (theme) => iceShadow(theme, "md"),
                border: "1px solid",
                borderColor: "divider",
                "&:hover": { bgcolor: neutralBg }
              },
              children: /* @__PURE__ */ jsx58(Icon, { icon: "solar:double-alt-arrow-right-bold-duotone" })
            }
          ) }),
          sidebarOpen && /* @__PURE__ */ jsxs49(
            Paper11,
            {
              sx: {
                width: 260,
                flexShrink: 0,
                position: "sticky",
                top: 100,
                maxHeight: "calc(100vh - 140px)",
                overflowY: "auto",
                p: 1.5,
                borderRadius: 0,
                border: "none",
                borderRight: "1px solid",
                borderColor: "divider",
                bgcolor: "transparent",
                display: "flex",
                flexDirection: "column",
                gap: 1.5
              },
              children: [
                /* @__PURE__ */ jsxs49(
                  Box49,
                  {
                    sx: { display: "flex", justifyContent: "space-between", alignItems: "center", px: 1 },
                    children: [
                      /* @__PURE__ */ jsxs49(
                        Typography44,
                        {
                          variant: "subtitle2",
                          color: "text.secondary",
                          sx: { display: "flex", alignItems: "center", gap: 1, fontWeight: "500" },
                          children: [
                            /* @__PURE__ */ jsx58(Icon, { icon: "solar:file-text-bold", width: 18, color: "text.secondary" }),
                            data.claimDetail?.sep || t("viewer.defaultSep", "No. SEP")
                          ]
                        }
                      ),
                      /* @__PURE__ */ jsx58(IconButton13, { size: "small", onClick: () => setSidebarOpen(false), children: /* @__PURE__ */ jsx58(
                        Icon,
                        {
                          icon: "solar:double-alt-arrow-right-bold-duotone",
                          sx: { transform: "rotate(180deg)" },
                          width: 18
                        }
                      ) })
                    ]
                  }
                ),
                /* @__PURE__ */ jsx58(Divider18, {}),
                /* @__PURE__ */ jsxs49(Box49, { sx: { display: "flex", flexDirection: "column", gap: 1, overflowY: "auto" }, children: [
                  !data.loading && data.claimDetail && !hideClaimSection && /* @__PURE__ */ jsxs49(Box49, { children: [
                    /* @__PURE__ */ jsx58(
                      ListItemButton3,
                      {
                        onClick: () => handleOutlineClick("klaim-section"),
                        sx: {
                          borderRadius: 1,
                          py: 0.5,
                          px: 1,
                          color: activeId === "klaim-section" ? "primary.main" : "text.primary",
                          bgcolor: activeId === "klaim-section" ? (theme) => alpha8(theme.palette.primary.main, 0.08) : "transparent",
                          "&:hover": {
                            bgcolor: "action.hover"
                          }
                        },
                        children: /* @__PURE__ */ jsx58(
                          ListItemText2,
                          {
                            primary: /* @__PURE__ */ jsx58(
                              Typography44,
                              {
                                variant: "body2",
                                noWrap: true,
                                sx: {
                                  fontWeight: 400,
                                  color: activeId === "klaim-section" ? "primary.main" : "text.primary"
                                },
                                children: t("viewer.claimDetail", "Klaim Detail")
                              }
                            )
                          }
                        )
                      }
                    ),
                    /* @__PURE__ */ jsxs49(
                      Box49,
                      {
                        sx: { pl: 2.5, mt: 0.25, display: "flex", flexDirection: "column", gap: 0.25 },
                        children: [
                          /* @__PURE__ */ jsx58(
                            ListItemButton3,
                            {
                              onClick: () => handleOutlineClick("claim-kunjungan"),
                              sx: {
                                py: 0.25,
                                px: 1,
                                borderRadius: 1,
                                bgcolor: activeId === "claim-kunjungan" ? (theme) => alpha8(theme.palette.primary.main, 0.08) : "transparent"
                              },
                              children: /* @__PURE__ */ jsx58(
                                ListItemText2,
                                {
                                  primary: /* @__PURE__ */ jsx58(
                                    Typography44,
                                    {
                                      variant: "caption",
                                      noWrap: true,
                                      sx: {
                                        color: activeId === "claim-kunjungan" ? "primary.main" : "text.secondary",
                                        fontWeight: 400
                                      },
                                      children: t("viewer.visitInfo", "Informasi Kunjungan")
                                    }
                                  )
                                }
                              )
                            }
                          ),
                          /* @__PURE__ */ jsx58(
                            ListItemButton3,
                            {
                              onClick: () => handleOutlineClick("claim-inacbg"),
                              sx: {
                                py: 0.25,
                                px: 1,
                                borderRadius: 1,
                                bgcolor: activeId === "claim-inacbg" ? (theme) => alpha8(theme.palette.primary.main, 0.08) : "transparent"
                              },
                              children: /* @__PURE__ */ jsx58(
                                ListItemText2,
                                {
                                  primary: /* @__PURE__ */ jsx58(
                                    Typography44,
                                    {
                                      variant: "caption",
                                      noWrap: true,
                                      sx: {
                                        color: activeId === "claim-inacbg" ? "primary.main" : "text.secondary",
                                        fontWeight: 400
                                      },
                                      children: t("viewer.inacbgDetail", "Detail INACBG")
                                    }
                                  )
                                }
                              )
                            }
                          ),
                          /* @__PURE__ */ jsx58(
                            ListItemButton3,
                            {
                              onClick: () => handleOutlineClick("claim-billing"),
                              sx: {
                                py: 0.25,
                                px: 1,
                                borderRadius: 1,
                                bgcolor: activeId === "claim-billing" ? (theme) => alpha8(theme.palette.primary.main, 0.08) : "transparent"
                              },
                              children: /* @__PURE__ */ jsx58(
                                ListItemText2,
                                {
                                  primary: /* @__PURE__ */ jsx58(
                                    Typography44,
                                    {
                                      variant: "caption",
                                      noWrap: true,
                                      sx: {
                                        color: activeId === "claim-billing" ? "primary.main" : "text.secondary",
                                        fontWeight: 400
                                      },
                                      children: t("viewer.billing", "Billing")
                                    }
                                  )
                                }
                              )
                            }
                          )
                        ]
                      }
                    )
                  ] }),
                  dataBusy ? /* @__PURE__ */ jsxs49(Box49, { sx: { display: "flex", flexDirection: "column", gap: 1.25, px: 1, py: 0.5 }, children: [
                    data.loading && /* @__PURE__ */ jsxs49(Box49, { sx: { display: "flex", flexDirection: "column", gap: 0.5, mb: 0.5 }, children: [
                      /* @__PURE__ */ jsx58(Skeleton, { variant: "rounded", height: 24, width: "60%" }),
                      /* @__PURE__ */ jsx58(Skeleton, { variant: "rounded", height: 18, width: "75%", sx: { ml: 2 } }),
                      /* @__PURE__ */ jsx58(Skeleton, { variant: "rounded", height: 18, width: "65%", sx: { ml: 2 } }),
                      /* @__PURE__ */ jsx58(Skeleton, { variant: "rounded", height: 18, width: "45%", sx: { ml: 2 } })
                    ] }),
                    /* @__PURE__ */ jsx58(Skeleton, { variant: "rounded", height: 24, width: "80%" }),
                    /* @__PURE__ */ jsxs49(Box49, { sx: { display: "flex", flexDirection: "column", gap: 0.5 }, children: [
                      /* @__PURE__ */ jsx58(Skeleton, { variant: "rounded", height: 24, width: "70%" }),
                      /* @__PURE__ */ jsx58(Skeleton, { variant: "rounded", height: 18, width: "65%", sx: { ml: 2 } }),
                      /* @__PURE__ */ jsx58(Skeleton, { variant: "rounded", height: 18, width: "75%", sx: { ml: 2 } }),
                      /* @__PURE__ */ jsx58(Skeleton, { variant: "rounded", height: 18, width: "55%", sx: { ml: 2 } })
                    ] }),
                    /* @__PURE__ */ jsxs49(Box49, { sx: { display: "flex", flexDirection: "column", gap: 0.5 }, children: [
                      /* @__PURE__ */ jsx58(Skeleton, { variant: "rounded", height: 24, width: "75%" }),
                      /* @__PURE__ */ jsx58(Skeleton, { variant: "rounded", height: 18, width: "60%", sx: { ml: 2 } }),
                      /* @__PURE__ */ jsx58(Skeleton, { variant: "rounded", height: 18, width: "70%", sx: { ml: 2 } })
                    ] })
                  ] }) : /* @__PURE__ */ jsxs49(Fragment12, { children: [
                    (data.claimDetail?.sep || sortedEncounters.some(
                      (enc2) => extractCoverageEligibilityResponse(enc2)
                    )) && /* @__PURE__ */ jsx58(Box49, { sx: { mt: 0.5 }, children: /* @__PURE__ */ jsx58(
                      ListItemButton3,
                      {
                        onClick: () => handleOutlineClick("enc-sep-section"),
                        sx: {
                          borderRadius: 1,
                          py: 0.5,
                          px: 1,
                          color: activeId === "enc-sep-section" ? "primary.main" : "text.primary",
                          bgcolor: activeId === "enc-sep-section" ? (theme) => alpha8(theme.palette.primary.main, 0.08) : "transparent",
                          "&:hover": {
                            bgcolor: "action.hover"
                          }
                        },
                        children: /* @__PURE__ */ jsx58(
                          ListItemText2,
                          {
                            primary: /* @__PURE__ */ jsx58(
                              Typography44,
                              {
                                variant: "body2",
                                noWrap: true,
                                sx: {
                                  fontWeight: 500,
                                  color: activeId === "enc-sep-section" ? "primary.main" : "text.primary"
                                },
                                children: t("viewer.sepTitle", "Surat Eligibilitas Peserta (SEP)")
                              }
                            )
                          }
                        )
                      }
                    ) }),
                    sortedEncounters.map((enc2, encIdx) => {
                      const bundleEntries = Array.isArray(enc2.entry) ? enc2.entry : [];
                      const entries = bundleEntries.map((e) => e.resource || e);
                      const encounterResource = entries.find((r) => r && r.resourceType === "Encounter") || enc2;
                      const rawEncClass = getCodeableConceptDisplay(
                        encounterResource?.class,
                        "Encounter"
                      );
                      const encClass = mapEncounterClass2(rawEncClass);
                      const encDate = encounterResource?.period?.start ? new Date(encounterResource.period.start).toLocaleDateString(
                        getActiveLocale(),
                        {
                          day: "numeric",
                          month: "short"
                        }
                      ) : "";
                      const hasSpri = isInpatientEncounter(encounterResource) || isEmergencyEncounter(encounterResource);
                      const dispenses = entries.filter(
                        (r) => r && r.resourceType === "MedicationDispense" && !isEnteredInError(r)
                      );
                      let has7Days = false;
                      let has23Days = false;
                      dispenses.forEach((d) => {
                        const identifiers = Array.isArray(d.identifier) ? d.identifier : [];
                        const chronicId = identifiers.find(
                          (id) => id?.system === "http://sys-ids.kemkes.go.id/claim-dispense-type"
                        );
                        if (chronicId) {
                          if (chronicId.value === "7-hari-inacbg") {
                            has7Days = true;
                          } else if (chronicId.value === "23-hari-apotek-online") {
                            has23Days = true;
                          }
                        }
                      });
                      const compositions = getResourcesByType(enc2, "Composition");
                      const sortedComps = [...compositions].sort((a, b) => {
                        const codeA = a.type?.coding?.[0]?.code;
                        const codeB = b.type?.coding?.[0]?.code;
                        const reportOrderMap = {
                          "11504-8": 1,
                          // Laporan Operasi
                          "57057-2": 2,
                          // Laporan Persalinan
                          "28570-0": 3,
                          // Laporan Tindakan
                          "84062-9": 4
                          // Laporan Anestesi
                        };
                        const isReportA = codeA ? Object.prototype.hasOwnProperty.call(reportOrderMap, codeA) : false;
                        const isReportB = codeB ? Object.prototype.hasOwnProperty.call(reportOrderMap, codeB) : false;
                        if (isReportA !== isReportB) {
                          return isReportA ? 1 : -1;
                        }
                        if (isReportA && isReportB && codeA && codeB) {
                          const orderA = reportOrderMap[codeA];
                          const orderB = reportOrderMap[codeB];
                          if (orderA !== orderB) {
                            return orderA - orderB;
                          }
                        }
                        const dateA = a.date ? new Date(a.date).getTime() : 0;
                        const dateB = b.date ? new Date(b.date).getTime() : 0;
                        return dateB - dateA;
                      });
                      const isEncActive = activeId === `encounter-section-${encIdx}`;
                      return /* @__PURE__ */ jsxs49(Box49, { sx: { mt: 0.5 }, children: [
                        /* @__PURE__ */ jsx58(
                          ListItemButton3,
                          {
                            onClick: () => handleOutlineClick(`encounter-section-${encIdx}`),
                            sx: {
                              borderRadius: 1,
                              py: 0.5,
                              px: 1,
                              color: isEncActive ? "primary.main" : "text.primary",
                              bgcolor: isEncActive ? (theme) => alpha8(theme.palette.primary.main, 0.08) : "transparent",
                              "&:hover": {
                                bgcolor: "action.hover"
                              }
                            },
                            children: /* @__PURE__ */ jsx58(
                              ListItemText2,
                              {
                                primary: /* @__PURE__ */ jsx58(
                                  Typography44,
                                  {
                                    variant: "body2",
                                    noWrap: true,
                                    sx: {
                                      fontWeight: 400,
                                      color: isEncActive ? "primary.main" : "text.primary"
                                    },
                                    children: `${encClass}${encDate ? ` (${encDate})` : ""}`
                                  }
                                )
                              }
                            )
                          }
                        ),
                        /* @__PURE__ */ jsxs49(
                          Box49,
                          {
                            sx: {
                              pl: 2.5,
                              mt: 0.25,
                              display: "flex",
                              flexDirection: "column",
                              gap: 0.25
                            },
                            children: [
                              /* @__PURE__ */ jsx58(
                                ListItemButton3,
                                {
                                  onClick: () => handleOutlineClick(`enc-detail-${encIdx}`),
                                  sx: {
                                    py: 0.25,
                                    px: 1,
                                    borderRadius: 1,
                                    bgcolor: activeId === `enc-detail-${encIdx}` ? (theme) => alpha8(theme.palette.primary.main, 0.08) : "transparent"
                                  },
                                  children: /* @__PURE__ */ jsx58(
                                    ListItemText2,
                                    {
                                      primary: /* @__PURE__ */ jsx58(
                                        Typography44,
                                        {
                                          variant: "caption",
                                          noWrap: true,
                                          sx: {
                                            color: activeId === `enc-detail-${encIdx}` ? "primary.main" : "text.secondary",
                                            fontWeight: 400
                                          },
                                          children: t("viewer.encounterDetail", "Detail Encounter")
                                        }
                                      )
                                    }
                                  )
                                }
                              ),
                              hasSpri && /* @__PURE__ */ jsx58(
                                ListItemButton3,
                                {
                                  onClick: () => handleOutlineClick(`enc-spri-${encIdx}`),
                                  sx: {
                                    py: 0.25,
                                    px: 1,
                                    borderRadius: 1,
                                    bgcolor: activeId === `enc-spri-${encIdx}` ? (theme) => alpha8(theme.palette.primary.main, 0.08) : "transparent"
                                  },
                                  children: /* @__PURE__ */ jsx58(
                                    ListItemText2,
                                    {
                                      primary: /* @__PURE__ */ jsx58(
                                        Typography44,
                                        {
                                          variant: "caption",
                                          noWrap: true,
                                          sx: {
                                            color: activeId === `enc-spri-${encIdx}` ? "primary.main" : "text.secondary",
                                            fontWeight: 400
                                          },
                                          children: t("viewer.spriTitle", "SPRI / Surat Rujukan Inap")
                                        }
                                      )
                                    }
                                  )
                                }
                              ),
                              sortedComps.length > 0 ? sortedComps.map((comp, compIdx) => {
                                const compTypeCode = comp.type?.coding?.[0]?.code;
                                const resTitle = compTypeCode ? RESUME_TITLE_BY_COMPOSITION_TYPE3[compTypeCode] || t("viewer.resumeMedis", "Resume Medis") : t("viewer.resumeMedis", "Resume Medis");
                                const compId = comp.id || `composition-${compIdx}`;
                                const isCompActive = activeId === `enc-composition-${encIdx}-${compId}`;
                                return /* @__PURE__ */ jsx58(
                                  ListItemButton3,
                                  {
                                    onClick: () => handleOutlineClick(`enc-composition-${encIdx}-${compId}`),
                                    sx: {
                                      py: 0.25,
                                      px: 1,
                                      borderRadius: 1,
                                      bgcolor: isCompActive ? (theme) => alpha8(theme.palette.primary.main, 0.08) : "transparent"
                                    },
                                    children: /* @__PURE__ */ jsx58(
                                      ListItemText2,
                                      {
                                        primary: /* @__PURE__ */ jsx58(
                                          Typography44,
                                          {
                                            variant: "caption",
                                            noWrap: true,
                                            sx: {
                                              color: isCompActive ? "primary.main" : "text.secondary",
                                              fontWeight: 400
                                            },
                                            children: resTitle
                                          }
                                        )
                                      }
                                    )
                                  },
                                  `outline-enc-${encIdx}-comp-${compId}`
                                );
                              }) : /* @__PURE__ */ jsx58(
                                ListItemButton3,
                                {
                                  onClick: () => handleOutlineClick(`enc-resume-${encIdx}`),
                                  sx: {
                                    py: 0.25,
                                    px: 1,
                                    borderRadius: 1,
                                    bgcolor: activeId === `enc-resume-${encIdx}` ? (theme) => alpha8(theme.palette.primary.main, 0.08) : "transparent"
                                  },
                                  children: /* @__PURE__ */ jsx58(
                                    ListItemText2,
                                    {
                                      primary: /* @__PURE__ */ jsx58(
                                        Typography44,
                                        {
                                          variant: "caption",
                                          noWrap: true,
                                          sx: {
                                            color: activeId === `enc-resume-${encIdx}` ? "primary.main" : "text.secondary",
                                            fontWeight: 400
                                          },
                                          children: t("viewer.resumeMedis", "Resume Medis")
                                        }
                                      )
                                    }
                                  )
                                }
                              ),
                              /* @__PURE__ */ jsx58(
                                ListItemButton3,
                                {
                                  onClick: () => handleOutlineClick(`enc-soap-${encIdx}`),
                                  sx: {
                                    py: 0.25,
                                    px: 1,
                                    borderRadius: 1,
                                    bgcolor: activeId === `enc-soap-${encIdx}` ? (theme) => alpha8(theme.palette.primary.main, 0.08) : "transparent"
                                  },
                                  children: /* @__PURE__ */ jsx58(
                                    ListItemText2,
                                    {
                                      primary: /* @__PURE__ */ jsx58(
                                        Typography44,
                                        {
                                          variant: "caption",
                                          noWrap: true,
                                          sx: {
                                            color: activeId === `enc-soap-${encIdx}` ? "primary.main" : "text.secondary",
                                            fontWeight: 400
                                          },
                                          children: t("viewer.soapDocumentation", "SOAP Documentation")
                                        }
                                      )
                                    }
                                  )
                                }
                              ),
                              (has7Days || has23Days) && /* @__PURE__ */ jsxs49(
                                Box49,
                                {
                                  sx: {
                                    pl: 1,
                                    ml: 1,
                                    mt: 0.5,
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 0.25,
                                    borderLeft: "2px solid",
                                    borderColor: "primary.main"
                                  },
                                  children: [
                                    /* @__PURE__ */ jsx58(
                                      Typography44,
                                      {
                                        variant: "caption",
                                        sx: {
                                          px: 1,
                                          py: 0.25,
                                          color: "primary.main",
                                          fontWeight: 600,
                                          display: "flex",
                                          alignItems: "center",
                                          gap: 0.5
                                        },
                                        children: t("viewer.chronicMeds", "Obat Kronis > 7 hari")
                                      }
                                    ),
                                    /* @__PURE__ */ jsxs49(
                                      Box49,
                                      {
                                        sx: {
                                          pl: 0.5,
                                          display: "flex",
                                          flexDirection: "column",
                                          gap: 0.25
                                        },
                                        children: [
                                          has7Days && /* @__PURE__ */ jsx58(
                                            ListItemButton3,
                                            {
                                              onClick: () => handleOutlineClick(`enc-soap-${encIdx}`),
                                              sx: {
                                                py: 0.15,
                                                px: 1,
                                                borderRadius: 1,
                                                bgcolor: "transparent"
                                              },
                                              children: /* @__PURE__ */ jsx58(
                                                ListItemText2,
                                                {
                                                  primary: /* @__PURE__ */ jsx58(
                                                    Typography44,
                                                    {
                                                      variant: "caption",
                                                      noWrap: true,
                                                      sx: {
                                                        color: "text.secondary",
                                                        fontWeight: 400,
                                                        fontSize: "0.72rem"
                                                      },
                                                      children: t("viewer.chronicMeds1to7", "1 - 7 hari")
                                                    }
                                                  )
                                                }
                                              )
                                            }
                                          ),
                                          has23Days && /* @__PURE__ */ jsx58(
                                            ListItemButton3,
                                            {
                                              onClick: () => handleOutlineClick(`enc-soap-${encIdx}`),
                                              sx: {
                                                py: 0.15,
                                                px: 1,
                                                borderRadius: 1,
                                                bgcolor: "transparent"
                                              },
                                              children: /* @__PURE__ */ jsx58(
                                                ListItemText2,
                                                {
                                                  primary: /* @__PURE__ */ jsx58(
                                                    Typography44,
                                                    {
                                                      variant: "caption",
                                                      noWrap: true,
                                                      sx: {
                                                        color: "text.secondary",
                                                        fontWeight: 400,
                                                        fontSize: "0.72rem"
                                                      },
                                                      children: t("viewer.chronicMeds8to30", "8 - 30 hari")
                                                    }
                                                  )
                                                }
                                              )
                                            }
                                          )
                                        ]
                                      }
                                    )
                                  ]
                                }
                              )
                            ]
                          }
                        )
                      ] }, `outline-enc-${encIdx}`);
                    }),
                    sortedEncounters.length > 0 && /* @__PURE__ */ jsxs49(Box49, { sx: { mt: 0.5 }, children: [
                      /* @__PURE__ */ jsx58(
                        ListItemButton3,
                        {
                          onClick: () => handleOutlineClick("cost-section"),
                          sx: {
                            borderRadius: 1,
                            py: 0.5,
                            px: 1,
                            color: isCostDomainActiveId(activeId) ? "primary.main" : "text.primary",
                            bgcolor: isCostDomainActiveId(activeId) ? (theme) => alpha8(theme.palette.primary.main, 0.08) : "transparent",
                            "&:hover": {
                              bgcolor: "action.hover"
                            }
                          },
                          children: /* @__PURE__ */ jsx58(
                            ListItemText2,
                            {
                              primary: /* @__PURE__ */ jsx58(
                                Typography44,
                                {
                                  variant: "body2",
                                  noWrap: true,
                                  sx: {
                                    fontWeight: 500,
                                    color: isCostDomainActiveId(activeId) ? "primary.main" : "text.primary"
                                  },
                                  children: t("viewer.costDetails", "Rincian Biaya")
                                }
                              )
                            }
                          )
                        }
                      ),
                      /* @__PURE__ */ jsxs49(
                        Box49,
                        {
                          sx: {
                            pl: 2.5,
                            mt: 0.25,
                            display: "flex",
                            flexDirection: "column",
                            gap: 0.25
                          },
                          children: [
                            /* @__PURE__ */ jsx58(
                              ListItemButton3,
                              {
                                onClick: () => handleOutlineClick("cost-summary"),
                                sx: {
                                  py: 0.25,
                                  px: 1,
                                  borderRadius: 1,
                                  bgcolor: activeId === "cost-summary" ? (theme) => alpha8(theme.palette.primary.main, 0.08) : "transparent"
                                },
                                children: /* @__PURE__ */ jsx58(
                                  ListItemText2,
                                  {
                                    primary: /* @__PURE__ */ jsx58(
                                      Typography44,
                                      {
                                        variant: "caption",
                                        noWrap: true,
                                        sx: {
                                          color: activeId === "cost-summary" ? "primary.main" : "text.secondary",
                                          fontWeight: 400
                                        },
                                        children: t("viewer.costSummary", "Ringkasan Biaya")
                                      }
                                    )
                                  }
                                )
                              }
                            ),
                            sortedEncounters.map((enc2, encIdx) => {
                              const costId = getEncounterCostPanelId(encIdx);
                              const label = buildEncounterGroupLabel(enc2);
                              return /* @__PURE__ */ jsx58(
                                ListItemButton3,
                                {
                                  onClick: () => handleOutlineClick(costId),
                                  sx: {
                                    py: 0.25,
                                    px: 1,
                                    borderRadius: 1,
                                    bgcolor: activeId === costId ? (theme) => alpha8(theme.palette.primary.main, 0.08) : "transparent"
                                  },
                                  children: /* @__PURE__ */ jsx58(
                                    ListItemText2,
                                    {
                                      primary: /* @__PURE__ */ jsx58(
                                        Typography44,
                                        {
                                          variant: "caption",
                                          noWrap: true,
                                          sx: {
                                            color: activeId === costId ? "primary.main" : "text.secondary",
                                            fontWeight: 400
                                          },
                                          children: label
                                        }
                                      )
                                    }
                                  )
                                },
                                costId
                              );
                            })
                          ]
                        }
                      )
                    ] })
                  ] })
                ] })
              ]
            }
          ),
          /* @__PURE__ */ jsxs49(
            Box49,
            {
              sx: {
                flexGrow: 1,
                minWidth: 0
              },
              children: [
                historyPanel.open && historyPanel.selectedResource != null ? /* @__PURE__ */ jsx58(
                  HistoricalResourceCardView,
                  {
                    resource: historyPanel.selectedResource,
                    sourcePayload: historyPanel.sourcePayload,
                    historyContext: historyPanel.context,
                    onClearSelection: clearSelection,
                    onOpenRaw: evidenceDrawer.handleOpenRaw
                  }
                ) : null,
                /* @__PURE__ */ jsx58(
                  Activity,
                  {
                    mode: historyPanel.open && historyPanel.selectedResource != null ? "hidden" : "visible",
                    children: /* @__PURE__ */ jsxs49(Box49, { children: [
                      data.loading && /* @__PURE__ */ jsxs49(Box49, { sx: { display: "flex", flexDirection: "column", gap: 2 }, children: [
                        /* @__PURE__ */ jsxs49(Box49, { display: "flex", alignItems: "center", gap: 1.5, sx: { mb: 0.5 }, children: [
                          /* @__PURE__ */ jsx58(CircularProgress4, { size: 18 }),
                          /* @__PURE__ */ jsx58(Typography44, { variant: "body2", color: "text.secondary", children: t("viewer.loadingData", "Loading data...") })
                        ] }),
                        /* @__PURE__ */ jsxs49(Paper11, { sx: { p: 2.5 }, children: [
                          /* @__PURE__ */ jsx58(Skeleton, { variant: "text", width: "35%", height: 28, sx: { mb: 1.5 } }),
                          /* @__PURE__ */ jsxs49(
                            Box49,
                            {
                              sx: {
                                display: "grid",
                                gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                                gap: 2
                              },
                              children: [
                                /* @__PURE__ */ jsx58(Skeleton, { variant: "rounded", height: 72 }),
                                /* @__PURE__ */ jsx58(Skeleton, { variant: "rounded", height: 72 })
                              ]
                            }
                          )
                        ] }),
                        /* @__PURE__ */ jsxs49(Paper11, { sx: { p: 2.5 }, children: [
                          /* @__PURE__ */ jsx58(Skeleton, { variant: "text", width: "28%", height: 26, sx: { mb: 1.5 } }),
                          /* @__PURE__ */ jsx58(Skeleton, { variant: "rounded", height: 24, sx: { mb: 1 } }),
                          /* @__PURE__ */ jsx58(Skeleton, { variant: "rounded", height: 24, width: "85%", sx: { mb: 1 } }),
                          /* @__PURE__ */ jsx58(Skeleton, { variant: "rounded", height: 24, width: "65%" })
                        ] }),
                        /* @__PURE__ */ jsxs49(Paper11, { sx: { p: 2.5 }, children: [
                          /* @__PURE__ */ jsx58(Skeleton, { variant: "text", width: "24%", height: 26, sx: { mb: 1.5 } }),
                          /* @__PURE__ */ jsx58(Skeleton, { variant: "rounded", height: 120 })
                        ] })
                      ] }),
                      data.error && /* @__PURE__ */ jsx58(Box49, { sx: { mb: 3 }, children: /* @__PURE__ */ jsx58(Paper11, { sx: { p: 2, bgcolor: "#FFF3CD" }, children: /* @__PURE__ */ jsx58(Typography44, { variant: "body2", color: "text.secondary", children: data.error }) }) }),
                      !dataBusy && data.encounterEverythings.length === 0 && !data.error && /* @__PURE__ */ jsx58(Paper11, { sx: { p: 2, bgcolor: "background.paper" }, children: /* @__PURE__ */ jsx58(Typography44, { children: t(
                        "viewer.noEncounterDataAvailable",
                        "No encounter data available for this claim."
                      ) }) }),
                      data.claimDetail && !data.loading && !hideClaimSection && /* @__PURE__ */ jsxs49(Box49, { id: "klaim-section", children: [
                        /* @__PURE__ */ jsx58(
                          Box49,
                          {
                            display: "flex",
                            justifyContent: "center",
                            sx: {
                              my: 2,
                              p: 2,
                              backgroundColor: (theme) => alpha8(tone(theme, "primary", "lighter"), 0.3)
                            },
                            children: /* @__PURE__ */ jsx58(Typography44, { variant: "h4", sx: { fontWeight: 300 }, children: t("viewer.claimSectionTitle", "Klaim") })
                          }
                        ),
                        /* @__PURE__ */ jsx58(
                          ClaimViewer,
                          {
                            claimDetail: data.claimDetail,
                            onOpenRaw: (p) => evidenceDrawer.handleOpenRaw(p)
                          }
                        )
                      ] }),
                      isRefreshingEncounters && /* @__PURE__ */ jsxs49(Box49, { sx: { display: "flex", flexDirection: "column", gap: 2, mt: 4 }, children: [
                        /* @__PURE__ */ jsxs49(Box49, { display: "flex", alignItems: "center", gap: 1.5, sx: { mb: 0.5 }, children: [
                          /* @__PURE__ */ jsx58(CircularProgress4, { size: 18 }),
                          /* @__PURE__ */ jsx58(Typography44, { variant: "body2", color: "text.secondary", children: t("viewer.refreshingEncounters", "Refreshing encounters...") })
                        ] }),
                        /* @__PURE__ */ jsxs49(Paper11, { sx: { p: 2.5 }, children: [
                          /* @__PURE__ */ jsx58(Skeleton, { variant: "text", width: "35%", height: 28, sx: { mb: 1.5 } }),
                          /* @__PURE__ */ jsxs49(
                            Box49,
                            {
                              sx: {
                                display: "grid",
                                gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                                gap: 2
                              },
                              children: [
                                /* @__PURE__ */ jsx58(Skeleton, { variant: "rounded", height: 72 }),
                                /* @__PURE__ */ jsx58(Skeleton, { variant: "rounded", height: 72 })
                              ]
                            }
                          )
                        ] }),
                        /* @__PURE__ */ jsxs49(Paper11, { sx: { p: 2.5 }, children: [
                          /* @__PURE__ */ jsx58(Skeleton, { variant: "text", width: "28%", height: 26, sx: { mb: 1.5 } }),
                          /* @__PURE__ */ jsx58(Skeleton, { variant: "rounded", height: 24, sx: { mb: 1 } }),
                          /* @__PURE__ */ jsx58(Skeleton, { variant: "rounded", height: 24, width: "85%", sx: { mb: 1 } }),
                          /* @__PURE__ */ jsx58(Skeleton, { variant: "rounded", height: 24, width: "65%" })
                        ] }),
                        /* @__PURE__ */ jsxs49(Paper11, { sx: { p: 2.5 }, children: [
                          /* @__PURE__ */ jsx58(Skeleton, { variant: "text", width: "24%", height: 26, sx: { mb: 1.5 } }),
                          /* @__PURE__ */ jsx58(Skeleton, { variant: "rounded", height: 120 })
                        ] })
                      ] }),
                      !dataBusy && data.encounterEverythings.length > 0 && /* @__PURE__ */ jsxs49(Box49, { id: "encounter-section", sx: { mt: 4 }, children: [
                        /* @__PURE__ */ jsxs49(
                          Box49,
                          {
                            display: "flex",
                            justifyContent: "center",
                            sx: {
                              position: "relative",
                              my: 2,
                              p: 2,
                              backgroundColor: (theme) => alpha8(tone(theme, "primary", "lighter"), 0.3)
                            },
                            children: [
                              /* @__PURE__ */ jsx58(Typography44, { variant: "h4", sx: { fontWeight: 300 }, children: t("viewer.emrSectionTitle", "Dokumen Klaim Elektronik") }),
                              /* @__PURE__ */ jsx58(
                                IntegratedViewerEmrActionsMenu,
                                {
                                  claimSep: data.claimDetail?.sep,
                                  dataLoading: dataBusy,
                                  encounterEverythingsRef,
                                  onRefreshEncounters: handleRefreshEncounters
                                }
                              )
                            ]
                          }
                        ),
                        /* @__PURE__ */ jsx58(
                          EmrDetail,
                          {
                            claimDetail: data.claimDetail,
                            encounters: sortedEncounters,
                            imagingStudyCache: imagingStudyCache.imagingStudyCache,
                            onOpenDicom: dicomViewer.openDicomModal,
                            onOpenRaw: evidenceDrawer.handleOpenRaw,
                            studyObservationsCache: imagingStudyCache.studyObservationsCache,
                            studyReportsCache: imagingStudyCache.studyReportsCache
                          }
                        )
                      ] }),
                      !dataBusy && sortedEncounters.length > 0 && /* @__PURE__ */ jsx58(
                        EncounterCostDetail,
                        {
                          ref: costDetailRef,
                          encounters: sortedEncounters,
                          onOpenRaw: evidenceDrawer.handleOpenRaw,
                          expandEncounterIdx: expandCostEncounterIdx
                        }
                      )
                    ] })
                  }
                )
              ]
            }
          ),
          historyPanel.open && /* @__PURE__ */ jsx58(
            ResourceHistoryPanel,
            {
              resourceType: historyPanel.resourceType,
              resourceId: historyPanel.resourceId,
              sourcePayload: historyPanel.sourcePayload,
              context: historyPanel.context,
              selectedVersionId: historyPanel.selectedVersionId,
              onSelectVersion: selectVersion,
              onClose: closeHistory,
              onOpenRaw: evidenceDrawer.handleOpenRaw
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsx58(
      evidence_drawer_default,
      {
        open: evidenceDrawer.drawerOpen,
        onClose: evidenceDrawer.handleCloseRaw,
        payload: evidenceDrawer.drawerPayload
      }
    ),
    /* @__PURE__ */ jsx58(Suspense3, { fallback: null, children: /* @__PURE__ */ jsx58(
      DicomViewer2,
      {
        open: dicomViewer.dicomModalOpen,
        study: dicomViewer.dicomStudy,
        seriesIndex: dicomViewer.dicomSeriesIndex,
        instanceIndex: dicomViewer.dicomInstanceIndex,
        seriesThumbnails: dicomViewer.dicomSeriesThumbnails,
        onClose: dicomViewer.closeDicomModal,
        onSeriesChange: dicomViewer.handleSeriesChange,
        onInstanceChange: dicomViewer.handleInstanceChange
      }
    ) }),
    signatureVerification.signatureVerifyData && /* @__PURE__ */ jsx58(
      SignatureVerificationDialog,
      {
        open: signatureVerification.signatureVerifyDialogOpen,
        onClose: signatureVerification.closeDialog,
        provenance: signatureVerification.signatureVerifyData.provenance,
        targetResource: null
      }
    ),
    data.claimDetail && !hideClaimSection && /* @__PURE__ */ jsx58(ClaimConfidenceDock, { result: confidenceResult, loading: dataBusy })
  ] });
}
function IntegratedViewer({
  fetchStrategy: fetchStrategyProp,
  encounterIds,
  breadcrumbConfig,
  fetchKey,
  onClaimLoaded,
  hideClaimSection: hideClaimSectionProp = false,
  filterConfig,
  fetchEncounterBundles,
  onLoadError
}) {
  const hideClaimSection = hideClaimSectionProp || !!encounterIds;
  const idsKey = encounterIds?.join(",");
  const fetchStrategy = useMemo13(() => {
    if (fetchStrategyProp) return fetchStrategyProp;
    if (!encounterIds) {
      return async () => {
        throw new Error("ice-kit-ui: IntegratedViewer needs `fetchStrategy` or `encounterIds`.");
      };
    }
    const synthetic = { satusehat_encounter: encounterIds };
    return async () => synthetic;
  }, [fetchStrategyProp, idsKey]);
  const data = useEncounterData({
    fetchStrategy,
    autoFetch: true,
    fetchKey,
    onClaimLoaded,
    fetchEncounterBundles,
    onLoadError
  });
  return /* @__PURE__ */ jsx58(EncounterEverythingProvider, { children: /* @__PURE__ */ jsx58(
    IntegratedViewerWithData,
    {
      data,
      breadcrumbConfig,
      hideClaimSection,
      filterConfig
    }
  ) });
}
export {
  Breadcrumbs,
  CACHE_PREFIX,
  Chart,
  ClaimViewer,
  CopyableChip,
  DateTime,
  IceClientError,
  IceKitProvider,
  Icon,
  IntegratedViewer,
  Popover,
  ScrollArea,
  Tag,
  TteCartPanel,
  cacheKeys,
  claimLabels,
  clearIceKitCache,
  commonLabels,
  costLabels,
  createFetchRequest,
  createIceClient,
  createIceTheme,
  defaultLabels,
  dicomLabels,
  emrDialogsLabels,
  emrDocsLabels,
  emrNotesLabels,
  emrRenderersLabels,
  getLocalStorage,
  getSessionStorage,
  historyLabels,
  iceShadow,
  iceTokens,
  iceVar,
  neutralBg,
  registerResourceRenderer,
  rewriteFhirHistoryNextUrl,
  softSx,
  tone,
  tteLabels,
  useIceClient,
  useIceKit,
  useLabels,
  useOptionalIceKit,
  usePopover,
  useTte,
  viewerLabels
};
//# sourceMappingURL=index.js.map