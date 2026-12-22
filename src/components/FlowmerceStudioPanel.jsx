"use client";

import clsx from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fetchUserProfile, getSession, updateSessionData } from "@/lib/auth";
import { boutiqueSites, coreSourcingSites, highEndSites } from "@/lib/pricingData";
import {
   createWorkspaceSchedule,
   deleteWorkspaceMapping,
   deleteWorkspaceMargin,
   deleteWorkspacePlatformMapping,
   deleteWorkspaceReplacement,
   fetchWorkspaceCafe24AuthorizeUrl,
   fetchWorkspaceCollectionMappings,
   fetchWorkspaceDesignerOptions,
   fetchWorkspaceHostingAccounts,
   fetchWorkspaceHostingCategories,
   fetchWorkspaceMappedCategories,
   fetchWorkspaceMargins,
   fetchWorkspacePlatformCategories,
   fetchWorkspacePlatformMappings,
   fetchWorkspacePlatformTargets,
   fetchWorkspaceReplacements,
   fetchWorkspaceSourceCategories,
   loadWorkspaceSelectedDesigners,
   processWorkspaceCettireFilter,
   refetchWorkspaceHostingCategories,
   refetchWorkspacePlatformCategories,
   refreshWorkspaceSourceCategories,
   saveWorkspaceHostingAccount,
   saveWorkspaceMapping,
   saveWorkspaceMargin,
   saveWorkspacePlatformMapping,
   saveWorkspaceReplacement,
   saveWorkspaceSelectedDesigners,
   syncWorkspacePlatformProducts,
} from "@/lib/workspace";

const TABS = [
   { id: "collection", label: "상품수집" },
   { id: "platformSync", label: "상품연동" },
   { id: "margin", label: "마진" },
   { id: "replacement", label: "치환" },
];

const PLATFORM_OPTIONS = ["smartstore", "godomall", "cafe24", "makeshop"];
const CAFE24_OAUTH_STATE_KEY = "flowmerce_cafe24_oauth_state";

const PLATFORM_SYNC_TARGETS = [
   { id: "lotteon", label: "롯데ON", enabled: true },
   { id: "coupang", label: "쿠팡", enabled: true },
   { id: "11st", label: "11번가", enabled: true },
   { id: "auction", label: "옥션", enabled: false },
   { id: "gmarket", label: "지마켓", enabled: false },
   { id: "kakaoshopping", label: "카카오쇼핑", enabled: false },
   { id: "ssg", label: "SSG닷컴", enabled: false },
   { id: "shinsegaemall", label: "신세계몰", enabled: false },
   { id: "emartmall", label: "이마트몰", enabled: false },
   { id: "lfmall", label: "LFmall", enabled: false },
   { id: "gsshop", label: "GSSHOP", enabled: false },
   { id: "homeandshopping", label: "홈앤쇼핑", enabled: false },
   { id: "feelway", label: "필웨이", enabled: false },
   { id: "ably", label: "ABLY(에이블리)", enabled: false },
   { id: "musinsa", label: "무신사", enabled: false },
   { id: "lottedepartment", label: "롯데백화점", enabled: false },
   { id: "shinsegaev", label: "신세계V", enabled: false },
   { id: "cjmall", label: "CJ온스타일", enabled: false },
   { id: "mustit", label: "머스트잇", enabled: false },
   { id: "trenbe", label: "트렌비", enabled: false },
];

function normalizePlatformTargets(targets = []) {
   const targetById = new Map(
      (Array.isArray(targets) ? targets : [])
         .filter((target) => target?.id)
         .map((target) => [target.id, target]),
   );

   return PLATFORM_SYNC_TARGETS.map((target) => ({
      ...(targetById.get(target.id) || {}),
      ...target,
   }));
}

const SITE_LABELS = {
   Farfetch: "파페치",
   Cettire: "세타이어",
   "24S": "24S",
   Mytheresa: "마이테레사",
   BROWNS: "브라운스",
   "GIGLIO.COM": "질리오",
   TheDoubleF: "더블에프",
   Club21: "클럽21",
   YSL: "생로랑",
   Prada: "프라다",
   Lv: "루이비통",
   Dior: "디올",
   Burberry: "버버리",
   Celine: "셀린느",
   Balenciaga: "발렌시아가",
   Miumiu: "미우미우",
   Bottega: "보테가",
   Fendi: "펜디",
   Loropiana: "로로피아나",
   Maisonmargiela: "메종마르지엘라",
   Loewe: "로에베",
   Stone: "스톤아일랜드",
   Lemaire: "르메르",
   Ferragamo: "페라가모",
   Dolce: "돌체앤가바나",
   Therow: "더로우",
   Maxmara: "막스마라",
   Moncler: "몽클레어",
   Alexander: "알렉산더맥퀸",
   Givenchy: "지방시",
   Sandro: "산드로",
   Tods: "토즈",
   Valentino: "발렌티노",
   Acne: "아크네",
   Brunello: "브루넬로",
   Herno: "에르노",
   Thombrowne: "톰브라운",
   Tomford: "톰포드",
   Hermes: "에르메스",
   Ami: "아미",
   Jacquemus: "자크뮈스",
   Jilsander: "질샌더",
   Ourlegacy: "아워레가시",
   Polene: "폴렌느",
   Rickowens: "릭오웬스",
   Apc: "아페쎄",
   Chloe: "끌로에",
   Gucci: "구찌",
   Isabelmarant: "이자벨마랑",
   Longchamp: "롱샴",
   Maisonkitsune: "메종키츠네",
   Maje: "마쥬",
   CPcompany: "CP컴퍼니",
   Rogervivier: "로저비비에",
   Alaia: "알라이아",
   Toteme: "토템",
   Delvaux: "델보",
   Jimmychoo: "지미추",
   Versace: "베르사체",
   Berluti: "벨루티",
   Offwhite: "오프화이트",
   Etro: "에트로",
};

const PROGRAM_SITE_ORDER = [
   "Gucci",
   "Chloe",
   "Therow",
   "Dolce",
   "Loropiana",
   "Loewe",
   "Stone",
   "Lv",
   "Lemaire",
   "Rickowens",
   "Maje",
   "Maxmara",
   "Maisonmargiela",
   "Maisonkitsune",
   "Moncler",
   "Miumiu",
   "Balenciaga",
   "Valentino",
   "Burberry",
   "Bottega",
   "Brunello",
   "Sandro",
   "Cettire",
   "Celine",
   "Ami",
   "Ourlegacy",
   "Acne",
   "Apc",
   "Alexander",
   "Herno",
   "Hermes",
   "Isabelmarant",
   "Jacquemus",
   "Givenchy",
   "Jilsander",
   "Tods",
   "Thombrowne",
   "Tomford",
   "Farfetch",
   "Ferragamo",
   "Fendi",
   "Polene",
   "Prada",
   "CPcompany",
   "Rogervivier",
   "Alaia",
   "Toteme",
   "Delvaux",
   "Jimmychoo",
   "Versace",
   "Berluti",
   "Offwhite",
   "Etro",
   "YSL",
   "Dior",
   "24S",
   "Mytheresa",
   "BROWNS",
   "GIGLIO.COM",
   "TheDoubleF",
   "Club21",
];

const ALL_SITES = [...new Set([...coreSourcingSites, ...highEndSites])];

function encodeCafe24State(payload) {
   const serialized = JSON.stringify(payload);
   return btoa(serialized).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function formatMonthDay(value) {
   if (!value) {
      return "-";
   }

   const parsed = new Date(value);

   if (Number.isNaN(parsed.getTime())) {
      return "-";
   }

   return new Intl.DateTimeFormat("ko-KR", {
      month: "2-digit",
      day: "2-digit",
   }).format(parsed);
}

function formatDateTime(value) {
   if (!value) {
      return "-";
   }

   const parsed = new Date(value);

   if (Number.isNaN(parsed.getTime())) {
      return "-";
   }

   return new Intl.DateTimeFormat("ko-KR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
   }).format(parsed);
}

function toDateTimeLocalValue(value) {
   if (!value) {
      return "";
   }

   const parsed = new Date(value);
   if (Number.isNaN(parsed.getTime())) {
      return "";
   }

   const offset = parsed.getTimezoneOffset();
   const local = new Date(parsed.getTime() - offset * 60 * 1000);
   return local.toISOString().slice(0, 16);
}

function parseDateTimeLocalValue(value) {
   if (!value) {
      return null;
   }

   const parsed = new Date(value);
   return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

function parseListText(value) {
   if (!String(value || "").trim()) {
      return [];
   }

   return String(value)
      .split(/\r?\n|,/)
      .map((item) => item.trim())
      .filter(Boolean);
}

function stringifyList(value) {
   if (!Array.isArray(value) || value.length === 0) {
      return "";
   }

   return value.join("\n");
}

function createEmptyHostingForm(customId = "") {
   return {
      id: "",
      customId,
      platform: "smartstore",
      accountPlatform: "",
      partnerKey: "",
      apiKey: "",
      refreshToken: "",
      tokenExpiresAt: "",
      refreshTokenExpiresAt: "",
      topImages: "",
      bottomImages: "",
      createdAt: "",
      updatedAt: "",
   };
}

function createEmptyMarginForm(site = "") {
   return {
      id: "",
      minAmount: "",
      maxAmount: "",
      minMargin: "",
      marginValue: "",
      exchangeRate: "",
      discountRate: "",
      site,
   };
}

function createEmptyReplacementForm() {
   return {
      id: "",
      beforeWord: "",
      afterWord: "",
   };
}

function normalizeCategoryName(value) {
   return String(value || "").trim();
}

const CATEGORY_SORT_COLLATOR = new Intl.Collator("ko-KR", {
   numeric: true,
   sensitivity: "base",
});

function getCategorySortValue(item) {
   return normalizeCategoryName(
      item?.label ||
         item?.categoryName ||
         item?.categoryPath ||
         item?.godoMallCategoryName ||
         item?.name ||
         "",
   );
}

function sortCategoryItems(items) {
   return [...items].sort((a, b) => {
      const primary = CATEGORY_SORT_COLLATOR.compare(
         getCategorySortValue(a),
         getCategorySortValue(b),
      );

      if (primary !== 0) {
         return primary;
      }

      return CATEGORY_SORT_COLLATOR.compare(
         String(a?.url || a?.siteUrl || a?.categoryCode || a?.key || ""),
         String(b?.url || b?.siteUrl || b?.categoryCode || b?.key || ""),
      );
   });
}

const HOSTING_CATEGORY_PRIORITY = new Map([
   ["패션의류", 0],
   ["패션잡화", 1],
]);

function getHostingCategoryPriority(item) {
   const rootCategoryName = getCategorySortValue(item).split(">")[0].trim();
   return HOSTING_CATEGORY_PRIORITY.get(rootCategoryName) ?? Number.MAX_SAFE_INTEGER;
}

function sortHostingCategoryItems(items) {
   return [...items].sort((a, b) => {
      const priorityDifference =
         getHostingCategoryPriority(a) - getHostingCategoryPriority(b);

      if (priorityDifference !== 0) {
         return priorityDifference;
      }

      const primary = CATEGORY_SORT_COLLATOR.compare(
         getCategorySortValue(a),
         getCategorySortValue(b),
      );

      if (primary !== 0) {
         return primary;
      }

      return CATEGORY_SORT_COLLATOR.compare(
         String(a?.url || a?.siteUrl || a?.categoryCode || a?.key || ""),
         String(b?.url || b?.siteUrl || b?.categoryCode || b?.key || ""),
      );
   });
}

function normalizeDesignerItem(item) {
   const name = String(item?.designerName || item?.designer_name || item?.name || "").trim();
   const code = String(item?.designerCode || item?.designer_code || name).trim();

   return {
      key: code || name,
      name,
      code,
   };
}

function normalizeSourceItem(item) {
   const categoryName = normalizeCategoryName(item?.categoryName || item?.category_name);
   const url = String(item?.url || item?.siteUrl || "").trim();
   const categoryNumbers = String(item?.categoryNumbers || item?.category_numbers || "").trim();
   const meta = String(item?.meta || "").trim();
   const site = String(item?.site || "").trim();

   return {
      key: url || categoryName,
      categoryName,
      url,
      categoryNumbers,
      meta,
      site,
   };
}

function normalizeMallCategory(item) {
   const categoryName = normalizeCategoryName(
      item?.categoryName || item?.fullCategoryName || item?.full_category_name,
   );
   const categoryCode = String(item?.categoryCode || item?.category_no || "").trim();

   return {
      key: categoryCode || categoryName,
      categoryName,
      categoryCode,
   };
}

function normalizeMappedCategory(item) {
   const godoMallCategoryName = normalizeCategoryName(item?.godoMallCategoryName);
   const categoryName = normalizeCategoryName(item?.categoryName);
   const siteUrl = String(item?.siteUrl || "").trim();
   const godoMallCategoryCode = String(item?.godoMallCategoryCode || "").trim();
   const site = String(item?.site || "").trim();
   const customId = String(item?.customId || "").trim();
   const accountPlatform = String(item?.accountPlatform || "").trim();

   return {
      key: [siteUrl, godoMallCategoryCode, categoryName].filter(Boolean).join("::"),
      label: `${godoMallCategoryName} | ${categoryName}`,
      godoMallCategoryName,
      godoMallCategoryCode,
      categoryName,
      siteUrl,
      site,
      customId,
      accountPlatform,
   };
}

function normalizePlatformCategory(item) {
   const categoryName = normalizeCategoryName(
      item?.categoryName || item?.targetCategoryName || item?.categoryPath,
   );
   const categoryCode = String(item?.categoryCode || item?.targetCategoryCode || "").trim();
   const categoryPath = normalizeCategoryName(item?.categoryPath || item?.targetCategoryPath);

   return {
      key: categoryCode || categoryPath || categoryName,
      categoryName,
      categoryCode,
      categoryPath,
      label: categoryPath || categoryName,
   };
}

function normalizePlatformMapping(item) {
   const id = String(item?.id || "").trim();
   const sourceCategoryName = normalizeCategoryName(item?.sourceCategoryName);
   const sourceSiteUrl = String(item?.sourceSiteUrl || "").trim();
   const targetCategoryName = normalizeCategoryName(item?.targetCategoryName);
   const targetCategoryCode = String(item?.targetCategoryCode || "").trim();
   const targetCategoryPath = normalizeCategoryName(item?.targetCategoryPath);

   return {
      key: id || [sourceSiteUrl, targetCategoryCode, targetCategoryName].filter(Boolean).join("::"),
      id,
      sourceCategoryName,
      sourceSiteUrl,
      targetCategoryName,
      targetCategoryCode,
      targetCategoryPath,
      label: `${targetCategoryPath || targetCategoryName} | ${sourceCategoryName}`,
   };
}

function appendQueryParams(rawUrl, params) {
   try {
      const nextUrl = new URL(String(rawUrl || ""));

      Object.entries(params || {}).forEach(([key, value]) => {
         if (value === undefined || value === null || value === "") {
            return;
         }

         nextUrl.searchParams.set(key, String(value));
      });

      return nextUrl.toString();
   } catch {
      const query = Object.entries(params || {})
         .filter(([, value]) => value !== undefined && value !== null && value !== "")
         .map(
            ([key, value]) =>
               `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`,
         )
         .join("&");

      if (!query) {
         return String(rawUrl || "");
      }

      return `${rawUrl}${String(rawUrl || "").includes("?") ? "&" : "?"}${query}`;
   }
}

function getCafe24TokenStatus(account) {
   if (!account || account.platform !== "cafe24") {
      return null;
   }

   if (!account.refreshTokenExpiresAt) {
      return {
         tone: "neutral",
         label: "미확인",
         expiresAt: "-",
      };
   }

   const expiresAt = new Date(account.refreshTokenExpiresAt);
   if (Number.isNaN(expiresAt.getTime())) {
      return {
         tone: "neutral",
         label: "미확인",
         expiresAt: "-",
      };
   }

   const diffMs = expiresAt.getTime() - Date.now();
   if (diffMs <= 0) {
      return {
         tone: "danger",
         label: "만료",
         expiresAt: formatMonthDay(expiresAt),
      };
   }

   const remainingDays = Math.ceil(diffMs / (24 * 60 * 60 * 1000));
   if (remainingDays <= 3) {
      return {
         tone: "warning",
         label: "갱신 필요",
         expiresAt: formatMonthDay(expiresAt),
      };
   }

   return {
      tone: "success",
      label: "정상",
      expiresAt: formatMonthDay(expiresAt),
   };
}

function getSiteLabel(site) {
   return SITE_LABELS[site] || site;
}

function getHostingCategoriesCacheKey(customId, accountPlatform) {
   return [customId || "", accountPlatform || ""].join("::");
}

function getCollectionWorkspaceCacheKey(customId, accountPlatform, brand) {
   return [customId || "", accountPlatform || "", brand || ""].join("::");
}

function PrimaryButton({ children, className, ...props }) {
   return (
      <button
         type="button"
         className={clsx(
            "rounded-md border border-zinc-950 bg-zinc-950 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#8c6333] disabled:cursor-not-allowed disabled:opacity-60",
            className,
         )}
         {...props}
      >
         {children}
      </button>
   );
}

function SecondaryButton({ children, className, ...props }) {
   return (
      <button
         type="button"
         className={clsx(
            "rounded-md border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-800 shadow-sm transition hover:bg-zinc-50 hover:text-zinc-950 active:bg-zinc-100 active:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-60",
            className,
         )}
         {...props}
      >
         {children}
      </button>
   );
}

function StatusMessage({ message }) {
   if (!message?.text) {
      return null;
   }

   return (
      <div
         className={clsx(
            "rounded-md border px-4 py-3 text-sm font-medium",
            message.tone === "error" && "border-red-200 bg-red-50 text-red-700",
            message.tone === "success" && "border-amber-200 bg-[#fbf7ef] text-amber-900",
            message.tone !== "error" &&
               message.tone !== "success" &&
               "border-zinc-200 bg-zinc-50 text-zinc-700",
         )}
      >
         {message.text}
      </div>
   );
}

function ProgramListView({
   title,
   items,
   selectedKeys,
   onToggle,
   emptyText,
   multi = true,
   secondaryText,
   showCheckboxes = false,
   onToggleAll,
   allSelected = false,
   sortItems = sortCategoryItems,
}) {
   const sortedItems = useMemo(() => sortItems(items), [items, sortItems]);

   return (
      <div className="border border-zinc-300 bg-white">
         <div className="flex items-center justify-between gap-3 border-b border-zinc-300 px-3 py-2">
            <p className="text-sm font-medium text-zinc-900">{title}</p>
            {showCheckboxes && sortedItems.length > 0 && onToggleAll ? (
               <button
                  type="button"
                  onClick={onToggleAll}
                  className="text-xs font-medium text-[#8c6333] transition hover:text-zinc-950"
               >
                  {allSelected ? "전체해제" : "전체체크"}
               </button>
            ) : null}
         </div>
         <div className="h-[360px] overflow-x-auto overflow-y-auto">
            {sortedItems.length === 0 ? (
               <div className="px-3 py-6 text-sm text-zinc-500">{emptyText}</div>
            ) : (
               <ul className="divide-y divide-zinc-200">
                  {sortedItems.map((item) => {
                     const selected = selectedKeys.includes(item.key);

                     return (
                        <li key={item.key}>
                           <button
                              type="button"
                              onClick={() => onToggle(item, multi)}
                              className={clsx(
                                 "flex w-full min-w-max items-start px-3 py-2 text-left text-sm transition",
                                 selected ? "bg-[#fbf7ef] text-zinc-950" : "hover:bg-zinc-50",
                              )}
                           >
                              {showCheckboxes ? (
                                 <span
                                    className={clsx(
                                       "mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] font-bold",
                                       selected
                                          ? "border-zinc-950 bg-zinc-950 text-white"
                                          : "border-zinc-300 bg-white text-transparent",
                                    )}
                                 >
                                    ✓
                                 </span>
                              ) : null}
                              <div
                                 className={clsx(
                                    "min-w-0",
                                    showCheckboxes
                                       ? "ml-2 flex flex-col items-start gap-1"
                                       : "flex flex-col items-start gap-1",
                                 )}
                              >
                                 <span className="whitespace-nowrap leading-5">
                                    {item.label || item.name || item.categoryName || item.categoryCode}
                                 </span>
                                 {secondaryText ? (
                                    <span className="whitespace-nowrap text-xs text-zinc-500">
                                       {secondaryText(item)}
                                    </span>
                                 ) : null}
                              </div>
                           </button>
                        </li>
                     );
                  })}
               </ul>
            )}
         </div>
      </div>
   );
}

function TabButton({ active, children, onClick }) {
   return (
      <button
         type="button"
         onClick={onClick}
         className={clsx(
            "rounded-md border px-4 py-2.5 text-sm font-medium transition",
            active
               ? "border-zinc-950 bg-zinc-950 text-white shadow-sm"
               : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50",
         )}
      >
         {children}
      </button>
   );
}

function HostingAccountRow({ account, selected, onClick }) {
   const cafe24TokenStatus = getCafe24TokenStatus(account);

   return (
      <button
         type="button"
         onClick={onClick}
         className={clsx(
            "flex w-full flex-col items-start gap-1 border-b border-zinc-200 px-3 py-3 text-left text-sm transition last:border-b-0",
            selected ? "bg-[#fbf7ef]" : "hover:bg-zinc-50",
         )}
      >
         <div className="flex w-full items-center justify-between gap-3">
            <span className="font-medium text-zinc-900">{account.accountPlatform}</span>
            <span className="text-xs text-zinc-500">{account.platform}</span>
         </div>
         {account.platform === "cafe24" && cafe24TokenStatus ? (
            <span
               className={clsx(
                  "inline-flex items-center gap-2 rounded-full border px-2 py-0.5 text-[11px] font-medium",
                  cafe24TokenStatus.tone === "success" &&
                     "border-amber-200 bg-[#fbf7ef] text-amber-900",
                  cafe24TokenStatus.tone === "warning" &&
                     "border-amber-200 bg-amber-50 text-amber-700",
                  cafe24TokenStatus.tone === "danger" &&
                     "border-red-200 bg-red-50 text-red-700",
                  cafe24TokenStatus.tone === "neutral" &&
                     "border-zinc-200 bg-zinc-50 text-zinc-700",
               )}
            >
               <span>{cafe24TokenStatus.label}</span>
               <span>{cafe24TokenStatus.expiresAt}</span>
            </span>
         ) : null}
      </button>
   );
}

export default function FlowmerceStudioPanel() {
   const router = useRouter();
   const collectionWorkspaceRequestIdRef = useRef(0);
   const collectionWorkspaceContextRef = useRef({
      customId: "",
      accountPlatform: "",
      brand: "",
   });
   const platformSyncRequestIdRef = useRef(0);
   const platformSyncContextRef = useRef({
      customId: "",
      accountPlatform: "",
      brand: "",
      targetPlatform: "",
      targetAccountPlatform: "",
   });
   const hostingCategoriesCacheRef = useRef(new Map());
   const collectionWorkspaceCacheRef = useRef(new Map());

   const [session, setSession] = useState(null);
   const [profile, setProfile] = useState(null);
   const [checkingSession, setCheckingSession] = useState(true);
   const [activeTab, setActiveTab] = useState("collection");

   const [accounts, setAccounts] = useState([]);
   const [selectedAccountPlatform, setSelectedAccountPlatform] = useState("");
   const [hostingForm, setHostingForm] = useState(createEmptyHostingForm());
   const [showHostingPanel, setShowHostingPanel] = useState(false);
   const [loadingAccounts, setLoadingAccounts] = useState(false);
   const [savingHosting, setSavingHosting] = useState(false);
   const [connectingCafe24, setConnectingCafe24] = useState(false);
   const [hostingMessage, setHostingMessage] = useState({ tone: "neutral", text: "" });

   const [selectedBrand, setSelectedBrand] = useState("");
   const [designerItems, setDesignerItems] = useState([]);
   const [sourceCategories, setSourceCategories] = useState([]);
   const [mallCategories, setMallCategories] = useState([]);
   const [mappedCategories, setMappedCategories] = useState([]);
   const [collectionCategories, setCollectionCategories] = useState([]);

   const [selectedDesignerKeys, setSelectedDesignerKeys] = useState([]);
   const [designerSelectionAction, setDesignerSelectionAction] = useState("");
   const [selectedSourceKeys, setSelectedSourceKeys] = useState([]);
   const [selectedMallKey, setSelectedMallKey] = useState("");
   const [selectedMappedKeys, setSelectedMappedKeys] = useState([]);
   const [selectedCollectionKeys, setSelectedCollectionKeys] = useState([]);

   const [loadingCollection, setLoadingCollection] = useState(false);
   const [collectionMessage, setCollectionMessage] = useState({ tone: "neutral", text: "" });

   const [platformTargets, setPlatformTargets] = useState(() => normalizePlatformTargets());
   const [selectedPlatformTarget, setSelectedPlatformTarget] = useState("coupang");
   const [platformCategories, setPlatformCategories] = useState([]);
   const [platformMappings, setPlatformMappings] = useState([]);
   const [selectedPlatformSourceKey, setSelectedPlatformSourceKey] = useState("");
   const [selectedPlatformCategoryKey, setSelectedPlatformCategoryKey] = useState("");
   const [selectedPlatformMappingKeys, setSelectedPlatformMappingKeys] = useState([]);
   const [selectedPlatformWorkKeys, setSelectedPlatformWorkKeys] = useState([]);
   const [loadingPlatformSync, setLoadingPlatformSync] = useState(false);
   const [savingPlatformMapping, setSavingPlatformMapping] = useState(false);
   const [deletingPlatformMapping, setDeletingPlatformMapping] = useState(false);
   const [syncingPlatformProducts, setSyncingPlatformProducts] = useState(false);
   const [platformMessage, setPlatformMessage] = useState({ tone: "neutral", text: "" });

   const [margins, setMargins] = useState([]);
   const [selectedMarginId, setSelectedMarginId] = useState("");
   const [marginForm, setMarginForm] = useState(createEmptyMarginForm());
   const [loadingMargins, setLoadingMargins] = useState(false);
   const [marginMessage, setMarginMessage] = useState({ tone: "neutral", text: "" });

   const [replacements, setReplacements] = useState([]);
   const [selectedReplacementId, setSelectedReplacementId] = useState("");
   const [replacementForm, setReplacementForm] = useState(createEmptyReplacementForm());
   const [loadingReplacements, setLoadingReplacements] = useState(false);
   const [replacementMessage, setReplacementMessage] = useState({
      tone: "neutral",
      text: "",
   });

   useEffect(() => {
      const syncSession = () => {
         const currentSession = getSession();

         if (!currentSession) {
            router.replace("/login?next=%2Fflowmerce-studio");
            return;
         }

         setSession(currentSession);
         setCheckingSession(false);
      };

      syncSession();
      window.addEventListener("flowmerce-auth", syncSession);
      window.addEventListener("storage", syncSession);

      return () => {
         window.removeEventListener("flowmerce-auth", syncSession);
         window.removeEventListener("storage", syncSession);
      };
   }, [router]);

   const subscribedSites = useMemo(() => {
      const rawSites = Array.isArray(session?.sites) ? session.sites.filter(Boolean) : [];
      const allowedSites = session?.plan === "enterprise" || rawSites.includes("ALL")
         ? ALL_SITES : rawSites.filter((site) => site !== "ALL");

      return [...allowedSites].sort((left, right) => {
         const labelCompare = getSiteLabel(left).localeCompare(getSiteLabel(right), "ko");

         if (labelCompare !== 0) {
            return labelCompare;
         }

         return PROGRAM_SITE_ORDER.indexOf(left) - PROGRAM_SITE_ORDER.indexOf(right);
      });
   }, [session?.sites, session?.plan]);

   const activeAccount = useMemo(
      () => accounts.find((account) => account.accountPlatform === selectedAccountPlatform) || null,
      [accounts, selectedAccountPlatform],
   );

   const hasAll = useMemo(() => Array.isArray(session?.sites) && session.sites.includes("ALL"), [session?.sites]);
   const hasCettire = hasAll || subscribedSites.includes("Cettire");

   const canSaveAndLoadDesigners = boutiqueSites.includes(selectedBrand) || hasAll || boutiqueSites.some((site) => subscribedSites.includes(site));
   const canFilter = hasCettire;

   const selectedMallCategory = useMemo(
      () => mallCategories.find((item) => item.key === selectedMallKey) || null,
      [mallCategories, selectedMallKey],
   );

   const selectedMappedItems = useMemo(
      () => mappedCategories.filter((item) => selectedMappedKeys.includes(item.key)),
      [mappedCategories, selectedMappedKeys],
   );

   const selectedCollectionItems = useMemo(
      () => collectionCategories.filter((item) => selectedCollectionKeys.includes(item.key)),
      [collectionCategories, selectedCollectionKeys],
   );

   const resolvedTargetAccountPlatform = useMemo(
      () => `${selectedPlatformTarget}_1`,
      [selectedPlatformTarget],
   );

   const selectedPlatformSourceCategory = useMemo(
      () => mappedCategories.find((item) => item.key === selectedPlatformSourceKey) || null,
      [mappedCategories, selectedPlatformSourceKey],
   );

   const selectedPlatformCategory = useMemo(
      () => platformCategories.find((item) => item.key === selectedPlatformCategoryKey) || null,
      [platformCategories, selectedPlatformCategoryKey],
   );

   const selectedPlatformMappings = useMemo(
      () => platformMappings.filter((item) => selectedPlatformMappingKeys.includes(item.key)),
      [platformMappings, selectedPlatformMappingKeys],
   );

   const selectedPlatformWorkItems = useMemo(
      () => platformMappings.filter((item) => selectedPlatformWorkKeys.includes(item.key)),
      [platformMappings, selectedPlatformWorkKeys],
   );

   const allPlatformMappingsSelected = useMemo(
      () =>
         platformMappings.length > 0 &&
         platformMappings.every((item) => selectedPlatformMappingKeys.includes(item.key)),
      [platformMappings, selectedPlatformMappingKeys],
   );

   const allPlatformWorkSelected = useMemo(
      () =>
         platformMappings.length > 0 &&
         platformMappings.every((item) => selectedPlatformWorkKeys.includes(item.key)),
      [platformMappings, selectedPlatformWorkKeys],
   );

   const loadProfile = useCallback(async () => {
      if (!session?.customId) {
         return;
      }

      try {
         const result = await fetchUserProfile(session.customId);
         const user = result?.user || result;

         if (!user) {
            return;
         }

         setProfile(user);
         updateSessionData({
            plan: user.plan || "none",
            subscriptionStartAt: user.subscriptionStartAt || null,
            subscriptionEndAt: user.subscriptionEndAt || null,
            sites: Array.isArray(user.sites) ? user.sites : [],
            email: user.email || "",
            name: user.name || user.customId || user.loginId,
            customId: user.customId || "",
            loginId: user.loginId || "",
         });
      } catch {
         // Keep the page usable even if profile refresh fails.
      }
   }, [session?.customId]);

   const loadAccounts = useCallback(async () => {
      if (!session?.customId) {
         return;
      }

      setLoadingAccounts(true);

      try {
         const nextAccounts = await fetchWorkspaceHostingAccounts(session.customId);
         setAccounts(nextAccounts);

         if (!selectedAccountPlatform && nextAccounts.length > 0) {
            setSelectedAccountPlatform(nextAccounts[0].accountPlatform);
         }
      } catch (error) {
         setHostingMessage({
            tone: "error",
            text: error.message || "호스팅 계정을 불러오지 못했습니다.",
         });
      } finally {
         setLoadingAccounts(false);
      }
   }, [selectedAccountPlatform, session?.customId]);

   const loadReplacements = useCallback(async () => {
      if (!session?.customId) {
         return;
      }

      setLoadingReplacements(true);

      try {
         const items = await fetchWorkspaceReplacements(session.customId);
         setReplacements(items);
      } catch (error) {
         setReplacementMessage({
            tone: "error",
            text: error.message || "치환 목록을 불러오지 못했습니다.",
         });
      } finally {
         setLoadingReplacements(false);
      }
   }, [session?.customId]);

   const loadMargins = useCallback(async () => {
      if (!session?.customId || !selectedAccountPlatform) {
         return;
      }

      setLoadingMargins(true);

      try {
         const items = await fetchWorkspaceMargins(session.customId, selectedAccountPlatform);
         setMargins(items);
      } catch (error) {
         setMarginMessage({
            tone: "error",
            text: error.message || "마진 목록을 불러오지 못했습니다.",
         });
      } finally {
         setLoadingMargins(false);
      }
   }, [selectedAccountPlatform, session?.customId]);

   useEffect(() => {
      let mounted = true;

      fetchWorkspacePlatformTargets()
         .then((items) => {
            if (!mounted || !Array.isArray(items) || items.length === 0) {
               return;
            }
            setPlatformTargets(normalizePlatformTargets(items));
         })
         .catch(() => {
            if (mounted) {
               setPlatformTargets(normalizePlatformTargets());
            }
         });

      return () => {
         mounted = false;
      };
   }, []);

   useEffect(() => {
      if (!session?.customId) {
         return;
      }

      void loadProfile();
      void loadAccounts();
      void loadReplacements();
      setHostingForm(createEmptyHostingForm(session.customId));
   }, [loadAccounts, loadProfile, loadReplacements, session?.customId]);

   useEffect(() => {
      if (!selectedBrand && subscribedSites.length > 0) {
         setSelectedBrand(subscribedSites[0]);
      }
   }, [selectedBrand, subscribedSites]);

   useEffect(() => {
      if (!selectedBrand) {
         return;
      }

      setMarginForm((current) => ({
         ...current,
         site: current.site || selectedBrand,
      }));
   }, [selectedBrand]);

   useEffect(() => {
      collectionWorkspaceContextRef.current = {
         customId: session?.customId || "",
         accountPlatform: selectedAccountPlatform || "",
         brand: selectedBrand || "",
      };
      platformSyncContextRef.current = {
         customId: session?.customId || "",
         accountPlatform: selectedAccountPlatform || "",
         brand: selectedBrand || "",
         targetPlatform: selectedPlatformTarget || "",
         targetAccountPlatform: resolvedTargetAccountPlatform || "",
      };
   }, [
      resolvedTargetAccountPlatform,
      selectedAccountPlatform,
      selectedBrand,
      selectedPlatformTarget,
      session?.customId,
   ]);

   useEffect(() => {
      if (!selectedAccountPlatform || !session?.customId) {
         return;
      }

      void loadMargins();
   }, [loadMargins, selectedAccountPlatform, session?.customId]);

   useEffect(() => {
      if (!activeAccount) {
         return;
      }

      setHostingForm((current) => ({
         ...current,
         id: String(activeAccount.id || ""),
         customId: activeAccount.customId || session?.customId || current.customId,
         platform: activeAccount.platform || current.platform,
         accountPlatform: activeAccount.accountPlatform || current.accountPlatform,
         partnerKey: activeAccount.partnerKey || current.partnerKey,
         apiKey: activeAccount.apiKey || current.apiKey,
         refreshToken: activeAccount.refreshToken || current.refreshToken,
         tokenExpiresAt:
            toDateTimeLocalValue(activeAccount.tokenExpiresAt) || current.tokenExpiresAt,
         refreshTokenExpiresAt:
            toDateTimeLocalValue(activeAccount.refreshTokenExpiresAt) ||
            current.refreshTokenExpiresAt,
         topImages: stringifyList(activeAccount.topImages) || current.topImages,
         bottomImages: stringifyList(activeAccount.bottomImages) || current.bottomImages,
         createdAt: activeAccount.createdAt || current.createdAt,
         updatedAt: activeAccount.updatedAt || current.updatedAt,
      }));
   }, [activeAccount, session?.customId]);

   const syncHostingAccountDetail = useCallback(
      (detail) => {
         if (!detail) {
            return;
         }

         setMallCategories(
            Array.isArray(detail.categories)
               ? sortHostingCategoryItems(
                    detail.categories.map(normalizeMallCategory).filter((item) => item.key),
                 )
               : [],
         );

         setAccounts((current) =>
            current.map((account) =>
               account.accountPlatform === selectedAccountPlatform
                  ? {
                       ...account,
                       partnerKey: detail.partnerKey || account.partnerKey || "",
                       apiKey: detail.apiKey || account.apiKey || "",
                    }
                  : account,
            ),
         );

         setHostingForm((current) => ({
            ...current,
            customId: current.customId || session?.customId || "",
            platform: activeAccount?.platform || current.platform,
            accountPlatform: selectedAccountPlatform || current.accountPlatform,
            partnerKey: detail.partnerKey || current.partnerKey || "",
            apiKey: detail.apiKey || current.apiKey || "",
         }));
      },
      [activeAccount?.platform, selectedAccountPlatform, session?.customId],
   );

   const loadCollectionWorkspace = useCallback(
      async (options = {}) => {
         if (!session?.customId || !selectedAccountPlatform || !selectedBrand) {
            return;
         }

         const { keepCollection = false } = options;
         const requestId = ++collectionWorkspaceRequestIdRef.current;
         const requestCustomId = session.customId;
         const requestAccountPlatform = selectedAccountPlatform;
         const requestBrand = selectedBrand;
         const currentContext = collectionWorkspaceContextRef.current;
         if (
            currentContext.customId !== requestCustomId ||
            currentContext.accountPlatform !== requestAccountPlatform ||
            currentContext.brand !== requestBrand
         ) {
            return;
         }

         const hostingCacheKey = getHostingCategoriesCacheKey(
            requestCustomId,
            requestAccountPlatform,
         );
         const workspaceCacheKey = getCollectionWorkspaceCacheKey(
            requestCustomId,
            requestAccountPlatform,
            requestBrand,
         );
         const cachedHostingDetail = hostingCategoriesCacheRef.current.get(hostingCacheKey);
         const cachedWorkspace = collectionWorkspaceCacheRef.current.get(workspaceCacheKey);

         if (cachedHostingDetail) {
            syncHostingAccountDetail(cachedHostingDetail);
         }

         if (cachedWorkspace) {
            setSourceCategories(cachedWorkspace.sourceCategories);
            setMappedCategories(cachedWorkspace.mappedCategories);
            setCollectionCategories(cachedWorkspace.collectionCategories);
            setDesignerItems(cachedWorkspace.designerItems);

            if (!keepCollection) {
               setSelectedCollectionKeys([]);
            }
         }

         setLoadingCollection(!cachedWorkspace);

         try {
            const hostingCategoriesRequest = cachedHostingDetail
               ? Promise.resolve(cachedHostingDetail)
               : fetchWorkspaceHostingCategories(requestCustomId, requestAccountPlatform).then(
                    (detail) => {
                       hostingCategoriesCacheRef.current.set(hostingCacheKey, detail);
                       return detail;
                    },
                 );

            const requests = [
               hostingCategoriesRequest,
               fetchWorkspaceSourceCategories(requestBrand),
               fetchWorkspaceMappedCategories(
                  requestBrand,
                  requestCustomId,
                  requestAccountPlatform,
               ),
               fetchWorkspaceCollectionMappings(
                  requestBrand,
                  requestCustomId,
                  requestAccountPlatform,
               ),
            ];

            if (boutiqueSites.includes(requestBrand)) {
               requests.push(fetchWorkspaceDesignerOptions(requestBrand));
            } else {
               requests.push(Promise.resolve([]));
            }

            const [
               hostingDetail,
               nextSourceCategories,
               nextMappedCategories,
               nextCollectionCategories,
               nextDesignerItems,
            ] = await Promise.all(requests);

            const latestContext = collectionWorkspaceContextRef.current;
            if (
               collectionWorkspaceRequestIdRef.current !== requestId ||
               latestContext.customId !== requestCustomId ||
               latestContext.accountPlatform !== requestAccountPlatform ||
               latestContext.brand !== requestBrand
            ) {
               return;
            }

            const normalizedSourceCategories = Array.isArray(nextSourceCategories)
               ? nextSourceCategories
                    .map(normalizeSourceItem)
                    .filter((item) => item.key && (!item.site || item.site === requestBrand))
               : [];
            const normalizedMappedCategories = Array.isArray(nextMappedCategories)
               ? nextMappedCategories.map(normalizeMappedCategory).filter((item) => item.key)
               : [];
            const normalizedCollectionCategories = Array.isArray(nextCollectionCategories)
               ? nextCollectionCategories
                    .map(normalizeMappedCategory)
                    .filter((item) => item.key)
               : [];
            const normalizedDesignerItems = Array.isArray(nextDesignerItems)
               ? nextDesignerItems.map(normalizeDesignerItem).filter((item) => item.key)
               : [];
            const sortedSourceCategories = sortCategoryItems(normalizedSourceCategories);
            const sortedMappedCategories = sortCategoryItems(normalizedMappedCategories);
            const sortedCollectionCategories = sortCategoryItems(normalizedCollectionCategories);

            collectionWorkspaceCacheRef.current.set(workspaceCacheKey, {
               sourceCategories: sortedSourceCategories,
               mappedCategories: sortedMappedCategories,
               collectionCategories: sortedCollectionCategories,
               designerItems: normalizedDesignerItems,
            });

            syncHostingAccountDetail(hostingDetail);
            setSourceCategories(sortedSourceCategories);
            setMappedCategories(sortedMappedCategories);
            setCollectionCategories(sortedCollectionCategories);
            setDesignerItems(normalizedDesignerItems);

            if (!keepCollection) {
               setSelectedCollectionKeys([]);
            }
         } catch (error) {
            const latestContext = collectionWorkspaceContextRef.current;
            if (
               collectionWorkspaceRequestIdRef.current !== requestId ||
               latestContext.customId !== requestCustomId ||
               latestContext.accountPlatform !== requestAccountPlatform ||
               latestContext.brand !== requestBrand
            ) {
               return;
            }

            setCollectionMessage({
               tone: "error",
               text: error.message || "상품수집 화면 데이터를 불러오지 못했습니다.",
            });
         } finally {
            const latestContext = collectionWorkspaceContextRef.current;
            if (
               collectionWorkspaceRequestIdRef.current === requestId &&
               latestContext.customId === requestCustomId &&
               latestContext.accountPlatform === requestAccountPlatform &&
               latestContext.brand === requestBrand
            ) {
               setLoadingCollection(false);
            }
         }
      },
      [selectedAccountPlatform, selectedBrand, session?.customId, syncHostingAccountDetail],
   );

   const loadPlatformSyncWorkspace = useCallback(async () => {
      if (
         !session?.customId ||
         !selectedAccountPlatform ||
         !selectedBrand ||
         !selectedPlatformTarget
      ) {
         return;
      }

      const requestId = ++platformSyncRequestIdRef.current;
      const requestCustomId = session.customId;
      const requestAccountPlatform = selectedAccountPlatform;
      const requestBrand = selectedBrand;
      const requestTargetPlatform = selectedPlatformTarget;
      const requestTargetAccountPlatform = resolvedTargetAccountPlatform;
      const currentContext = platformSyncContextRef.current;
      if (
         currentContext.customId !== requestCustomId ||
         currentContext.accountPlatform !== requestAccountPlatform ||
         currentContext.brand !== requestBrand ||
         currentContext.targetPlatform !== requestTargetPlatform ||
         currentContext.targetAccountPlatform !== requestTargetAccountPlatform
      ) {
         return;
      }

      setLoadingPlatformSync(true);

      try {
         const [nextCategories, nextMappings] = await Promise.all([
            fetchWorkspacePlatformCategories(requestTargetPlatform),
            fetchWorkspacePlatformMappings({
               customId: requestCustomId,
               sourceAccountPlatform: requestAccountPlatform,
               targetPlatform: requestTargetPlatform,
               targetAccountPlatform: requestTargetAccountPlatform,
               site: requestBrand,
            }),
         ]);

         const latestContext = platformSyncContextRef.current;
         if (
            platformSyncRequestIdRef.current !== requestId ||
            latestContext.customId !== requestCustomId ||
            latestContext.accountPlatform !== requestAccountPlatform ||
            latestContext.brand !== requestBrand ||
            latestContext.targetPlatform !== requestTargetPlatform ||
            latestContext.targetAccountPlatform !== requestTargetAccountPlatform
         ) {
            return;
         }

         setPlatformCategories(
            Array.isArray(nextCategories)
               ? sortCategoryItems(
                    nextCategories.map(normalizePlatformCategory).filter((item) => item.key),
                 )
               : [],
         );
         setPlatformMappings(
            Array.isArray(nextMappings)
               ? sortCategoryItems(
                    nextMappings.map(normalizePlatformMapping).filter((item) => item.key),
                 )
               : [],
         );
         setSelectedPlatformCategoryKey("");
         setSelectedPlatformMappingKeys([]);
         setSelectedPlatformWorkKeys([]);
      } catch (error) {
         const latestContext = platformSyncContextRef.current;
         if (
            platformSyncRequestIdRef.current !== requestId ||
            latestContext.customId !== requestCustomId ||
            latestContext.accountPlatform !== requestAccountPlatform ||
            latestContext.brand !== requestBrand ||
            latestContext.targetPlatform !== requestTargetPlatform ||
            latestContext.targetAccountPlatform !== requestTargetAccountPlatform
         ) {
            return;
         }

         setPlatformMessage({
            tone: "error",
            text: error.message || "상품연동 정보를 불러오지 못했습니다.",
         });
      } finally {
         const latestContext = platformSyncContextRef.current;
         if (
            platformSyncRequestIdRef.current === requestId &&
            latestContext.customId === requestCustomId &&
            latestContext.accountPlatform === requestAccountPlatform &&
            latestContext.brand === requestBrand &&
            latestContext.targetPlatform === requestTargetPlatform &&
            latestContext.targetAccountPlatform === requestTargetAccountPlatform
         ) {
            setLoadingPlatformSync(false);
         }
      }
   }, [
      resolvedTargetAccountPlatform,
      selectedAccountPlatform,
      selectedBrand,
      selectedPlatformTarget,
      session?.customId,
   ]);

   const clearBrandScopedState = useCallback(
      (brand) => {
         collectionWorkspaceRequestIdRef.current += 1;
         platformSyncRequestIdRef.current += 1;
         collectionWorkspaceContextRef.current = {
            customId: session?.customId || "",
            accountPlatform: selectedAccountPlatform || "",
            brand: brand || "",
         };
         platformSyncContextRef.current = {
            customId: session?.customId || "",
            accountPlatform: selectedAccountPlatform || "",
            brand: brand || "",
            targetPlatform: selectedPlatformTarget || "",
            targetAccountPlatform: resolvedTargetAccountPlatform || "",
         };
         setSelectedDesignerKeys([]);
         setSelectedSourceKeys([]);
         setSelectedMallKey("");
         setSelectedMappedKeys([]);
         setSelectedCollectionKeys([]);
         setDesignerItems([]);
         setSourceCategories([]);
         setMappedCategories([]);
         setCollectionCategories([]);
         setSelectedPlatformSourceKey("");
         setSelectedPlatformCategoryKey("");
         setSelectedPlatformMappingKeys([]);
         setSelectedPlatformWorkKeys([]);
         setPlatformMappings([]);
         setCollectionMessage({ tone: "neutral", text: "" });
         setPlatformMessage({ tone: "neutral", text: "" });
      },
      [
         resolvedTargetAccountPlatform,
         selectedAccountPlatform,
         selectedPlatformTarget,
         session?.customId,
      ],
   );

   const handleSelectBrand = useCallback(
      (site) => {
         if (!site || site === selectedBrand) {
            return;
         }

         clearBrandScopedState(site);
         setSelectedBrand(site);
      },
      [clearBrandScopedState, selectedBrand],
   );

   useEffect(() => {
      if (!session?.customId || !selectedAccountPlatform || !selectedBrand) {
         return;
      }

      collectionWorkspaceRequestIdRef.current += 1;
      setSelectedDesignerKeys([]);
      setSelectedSourceKeys([]);
      setSelectedMallKey("");
      setSelectedMappedKeys([]);
      setSelectedCollectionKeys([]);
      setSelectedPlatformSourceKey("");
      setSelectedPlatformCategoryKey("");
      setSelectedPlatformMappingKeys([]);
      setSelectedPlatformWorkKeys([]);
      setDesignerItems([]);
      setSourceCategories([]);
      setMallCategories([]);
      setMappedCategories([]);
      setCollectionCategories([]);
      setPlatformMappings([]);
      setCollectionMessage({ tone: "neutral", text: "" });
      void loadCollectionWorkspace();
   }, [loadCollectionWorkspace, selectedAccountPlatform, selectedBrand, session?.customId]);

   useEffect(() => {
      if (activeTab !== "platformSync") {
         return;
      }

      void loadCollectionWorkspace({ keepCollection: true });
      void loadPlatformSyncWorkspace();
   }, [activeTab, loadCollectionWorkspace, loadPlatformSyncWorkspace]);

   useEffect(() => {
      const handleMessage = (event) => {
         if (event.origin !== window.location.origin) {
            return;
         }

         if (event.data?.type !== "flowmerce-cafe24-connected") {
            return;
         }

         setHostingMessage({
            tone: "success",
            text: "Cafe24 연동이 완료되었습니다. 최신 토큰 정보를 다시 불러왔습니다.",
         });
         setConnectingCafe24(false);
         void loadAccounts();
         void loadCollectionWorkspace({ keepCollection: true });
      };

      window.addEventListener("message", handleMessage);
      return () => window.removeEventListener("message", handleMessage);
   }, [loadAccounts, loadCollectionWorkspace]);

   const toggleSelection = useCallback((setter) => {
      return (item, multi = true) => {
         setter((current) => {
            if (!multi) {
               return current[0] === item.key ? [] : [item.key];
            }

            return current.includes(item.key)
               ? current.filter((key) => key !== item.key)
               : [...current, item.key];
         });
      };
   }, []);

   const allowMultipleSourceSelection =
      boutiqueSites.includes(selectedBrand);
   const canRefreshMallCategoryButton =
      String(session?.customId || "").trim() === "bcm499";

   const handleSelectMallCategory = useCallback((item) => {
      setSelectedMallKey((current) => (current === item.key ? "" : item.key));
   }, []);

   const handleSelectSourceCategory = useCallback(
      (item, multi = false) => {
         setSelectedSourceKeys((current) => {
            if (!(multi && allowMultipleSourceSelection)) {
               return current[0] === item.key ? [] : [item.key];
            }

            return current.includes(item.key)
               ? current.filter((key) => key !== item.key)
               : [...current, item.key];
         });
      },
      [allowMultipleSourceSelection],
   );

   const allMappedSelected = useMemo(
      () =>
         mappedCategories.length > 0 &&
         mappedCategories.every((item) => selectedMappedKeys.includes(item.key)),
      [mappedCategories, selectedMappedKeys],
   );

   const allCollectionSelected = useMemo(
      () =>
         collectionCategories.length > 0 &&
         collectionCategories.every((item) => selectedCollectionKeys.includes(item.key)),
      [collectionCategories, selectedCollectionKeys],
   );

   const handleToggleAllMapped = useCallback(() => {
      setSelectedMappedKeys(allMappedSelected ? [] : mappedCategories.map((item) => item.key));
   }, [allMappedSelected, mappedCategories]);

   const handleToggleAllCollection = useCallback(() => {
      setSelectedCollectionKeys(
         allCollectionSelected ? [] : collectionCategories.map((item) => item.key),
      );
   }, [allCollectionSelected, collectionCategories]);

   const handleToggleAllPlatformMappings = useCallback(() => {
      setSelectedPlatformMappingKeys(
         allPlatformMappingsSelected ? [] : platformMappings.map((item) => item.key),
      );
   }, [allPlatformMappingsSelected, platformMappings]);

   const handleToggleAllPlatformWork = useCallback(() => {
      setSelectedPlatformWorkKeys(
         allPlatformWorkSelected ? [] : platformMappings.map((item) => item.key),
      );
   }, [allPlatformWorkSelected, platformMappings]);

   const handleRefreshPlatformCategories = useCallback(async () => {
      if (!selectedPlatformTarget) {
         return;
      }

      setLoadingPlatformSync(true);
      setPlatformMessage({ tone: "neutral", text: "" });

      try {
         const result = await refetchWorkspacePlatformCategories(selectedPlatformTarget);
         const nextCategories = Array.isArray(result?.categories)
            ? result.categories
            : await fetchWorkspacePlatformCategories(selectedPlatformTarget);
         const normalizedCategories = nextCategories
            .map(normalizePlatformCategory)
            .filter((item) => item.key);
         const sortedCategories = sortCategoryItems(normalizedCategories);

         setPlatformCategories(sortedCategories);
         setSelectedPlatformCategoryKey("");
         const platformLabel =
            platformTargets.find((item) => item.id === selectedPlatformTarget)?.label ||
            selectedPlatformTarget;
         setPlatformMessage({
            tone: "success",
            text: `${platformLabel} 카테고리 ${sortedCategories.length}개를 가져왔습니다.`,
         });
      } catch (error) {
         setPlatformMessage({
            tone: "error",
            text: error.message || "쇼핑몰 카테고리를 가져오지 못했습니다.",
         });
      } finally {
         setLoadingPlatformSync(false);
      }
   }, [platformTargets, selectedPlatformTarget]);

   const handleSavePlatformMapping = useCallback(async () => {
      if (!session?.customId || !selectedAccountPlatform || !selectedBrand) {
         return;
      }

      if (!selectedPlatformSourceCategory) {
         setPlatformMessage({
            tone: "error",
            text: "연동할 카테고리를 먼저 선택해 주세요.",
         });
         return;
      }

      if (!selectedPlatformCategory) {
         setPlatformMessage({
            tone: "error",
            text: "쇼핑몰 카테고리를 먼저 선택해 주세요.",
         });
         return;
      }

      setSavingPlatformMapping(true);
      setPlatformMessage({ tone: "neutral", text: "" });

      try {
         await saveWorkspacePlatformMapping({
            customId: session.customId,
            sourceAccountPlatform: selectedAccountPlatform,
            targetPlatform: selectedPlatformTarget,
            targetAccountPlatform: resolvedTargetAccountPlatform,
            site: selectedBrand,
            sourceCategoryName: selectedPlatformSourceCategory.categoryName,
            sourceSiteUrl: selectedPlatformSourceCategory.siteUrl,
            targetCategoryCode: selectedPlatformCategory.categoryCode,
            targetCategoryName: selectedPlatformCategory.categoryName,
            targetCategoryPath: selectedPlatformCategory.categoryPath,
         });

         await loadPlatformSyncWorkspace();
         setSelectedPlatformSourceKey("");
         setSelectedPlatformCategoryKey("");
         setPlatformMessage({
            tone: "success",
            text: "상품연동 카테고리 매핑을 저장했습니다.",
         });
      } catch (error) {
         setPlatformMessage({
            tone: "error",
            text: error.message || "상품연동 카테고리 매핑을 저장하지 못했습니다.",
         });
      } finally {
         setSavingPlatformMapping(false);
      }
   }, [
      loadPlatformSyncWorkspace,
      resolvedTargetAccountPlatform,
      selectedAccountPlatform,
      selectedBrand,
      selectedPlatformCategory,
      selectedPlatformSourceCategory,
      selectedPlatformTarget,
      session?.customId,
   ]);

   const handleDeletePlatformMapping = useCallback(async () => {
      if (!session?.customId) {
         return;
      }

      if (selectedPlatformMappings.length === 0) {
         setPlatformMessage({
            tone: "error",
            text: "삭제할 상품연동 매핑을 먼저 선택해 주세요.",
         });
         return;
      }

      setDeletingPlatformMapping(true);
      setPlatformMessage({ tone: "neutral", text: "" });

      try {
         const deletableMappings = selectedPlatformMappings.filter((item) => item.id);

         if (!deletableMappings.length) {
            throw new Error("삭제할 수 있는 상품연동 매핑이 없습니다.");
         }

         await Promise.all(
            deletableMappings.map((item) =>
               deleteWorkspacePlatformMapping(item.id, session.customId),
            ),
         );

         await loadPlatformSyncWorkspace();
         setSelectedPlatformMappingKeys([]);
         setSelectedPlatformWorkKeys([]);
         setPlatformMessage({
            tone: "success",
            text: "선택한 상품연동 매핑을 삭제했습니다.",
         });
      } catch (error) {
         setPlatformMessage({
            tone: "error",
            text: error.message || "상품연동 매핑을 삭제하지 못했습니다.",
         });
      } finally {
         setDeletingPlatformMapping(false);
      }
   }, [loadPlatformSyncWorkspace, selectedPlatformMappings, session?.customId]);

   const handleSyncPlatformProducts = useCallback(async () => {
      if (!session?.customId || !selectedAccountPlatform || !selectedBrand) {
         return;
      }

      const mappingsToSync =
         selectedPlatformWorkItems.length > 0 ? selectedPlatformWorkItems : platformMappings;

      if (!mappingsToSync.length) {
         setPlatformMessage({
            tone: "error",
            text: "상품연동할 매핑 카테고리를 먼저 선택해 주세요.",
         });
         return;
      }

      setSyncingPlatformProducts(true);
      setPlatformMessage({ tone: "neutral", text: "" });

      try {
         const result = await syncWorkspacePlatformProducts({
            customId: session.customId,
            sourceAccountPlatform: selectedAccountPlatform,
            targetPlatform: selectedPlatformTarget,
            targetAccountPlatform: resolvedTargetAccountPlatform,
            site: selectedBrand,
            sourceSiteUrls: mappingsToSync.map((item) => item.sourceSiteUrl).filter(Boolean),
         });

         setPlatformMessage({
            tone: "success",
            text: `상품연동 완료: 신규 ${result?.created || 0}개, 업데이트 ${result?.updated || 0}개, 삭제표시 ${result?.deleted || 0}개`,
         });
         await loadPlatformSyncWorkspace();
      } catch (error) {
         setPlatformMessage({
            tone: "error",
            text: error.message || "상품연동을 실행하지 못했습니다.",
         });
      } finally {
         setSyncingPlatformProducts(false);
      }
   }, [
      loadPlatformSyncWorkspace,
      platformMappings,
      resolvedTargetAccountPlatform,
      selectedAccountPlatform,
      selectedBrand,
      selectedPlatformWorkItems,
      selectedPlatformTarget,
      session?.customId,
   ]);

   const handleSelectHostingAccount = useCallback(
      (account) => {
         setSelectedAccountPlatform(account.accountPlatform || "");
         setShowHostingPanel(true);

         setHostingForm({
            id: String(account.id || ""),
            customId: account.customId || session?.customId || "",
            platform: account.platform || "smartstore",
            accountPlatform: account.accountPlatform || "",
            partnerKey: account.partnerKey || "",
            apiKey: account.apiKey || "",
            refreshToken: account.refreshToken || "",
            tokenExpiresAt: toDateTimeLocalValue(account.tokenExpiresAt),
            refreshTokenExpiresAt: toDateTimeLocalValue(account.refreshTokenExpiresAt),
            topImages: stringifyList(account.topImages),
            bottomImages: stringifyList(account.bottomImages),
            createdAt: account.createdAt || "",
            updatedAt: account.updatedAt || "",
         });
      },
      [session?.customId],
   );

   const handleHostingFieldChange = useCallback((field, value) => {
      setHostingForm((current) => ({
         ...current,
         [field]: value,
      }));
   }, []);

   const handleSaveHosting = useCallback(async () => {
      if (!session?.customId) {
         return;
      }

      setSavingHosting(true);
      setHostingMessage({ tone: "neutral", text: "" });

      try {
         const payload = {
            id: hostingForm.id || undefined,
            customId: session.customId,
            platform: hostingForm.platform,
            accountPlatform: hostingForm.accountPlatform.trim(),
            partnerKey: hostingForm.partnerKey.trim(),
            apiKey: hostingForm.apiKey.trim(),
            refreshToken: hostingForm.refreshToken.trim(),
            tokenExpiresAt: parseDateTimeLocalValue(hostingForm.tokenExpiresAt),
            refreshTokenExpiresAt: parseDateTimeLocalValue(
               hostingForm.refreshTokenExpiresAt,
            ),
            topImages: parseListText(hostingForm.topImages),
            bottomImages: parseListText(hostingForm.bottomImages),
         };

         await saveWorkspaceHostingAccount(payload);

         setHostingMessage({
            tone: "success",
            text: "호스팅 계정을 저장했습니다.",
         });
         await loadAccounts();
      } catch (error) {
         setHostingMessage({
            tone: "error",
            text: error.message || "호스팅 계정을 저장하지 못했습니다.",
         });
      } finally {
         setSavingHosting(false);
      }
   }, [hostingForm, loadAccounts, session?.customId]);

   const handleConnectCafe24 = useCallback(async () => {
      if (!session?.customId || !hostingForm.accountPlatform.trim()) {
         setHostingMessage({
            tone: "error",
            text: "Cafe24 연동 전에 accountPlatform을 먼저 입력해 주세요.",
         });
         return;
      }

      if (!hostingForm.partnerKey.trim()) {
         setHostingMessage({
            tone: "error",
            text: "Cafe24 mallId를 먼저 입력해 주세요.",
         });
         return;
      }

      setConnectingCafe24(true);
      setHostingMessage({ tone: "neutral", text: "" });

      try {
         const state = encodeCafe24State({
            customId: session.customId,
            accountPlatform: hostingForm.accountPlatform.trim(),
            mallId: hostingForm.partnerKey.trim(),
            ts: Date.now(),
         });

         window.localStorage.setItem(
            CAFE24_OAUTH_STATE_KEY,
            JSON.stringify({
               state,
               customId: session.customId,
               accountPlatform: hostingForm.accountPlatform.trim(),
               origin: window.location.origin,
               targetOrigin: window.location.origin,
               targetPath: "/flowmerce-studio",
            }),
         );

         const { url } = await fetchWorkspaceCafe24AuthorizeUrl({
            mallId: hostingForm.partnerKey.trim(),
            state,
         });

         if (!url) {
            throw new Error("Cafe24 연동 URL을 만들지 못했습니다.");
         }

         const popup = window.open(
            url,
            "flowmerce-cafe24-connect",
            "width=520,height=720,noopener,noreferrer",
         );

         if (!popup) {
            throw new Error("팝업이 차단되었습니다. 팝업 허용 후 다시 시도해 주세요.");
         }

         setHostingMessage({
            tone: "success",
            text: "Cafe24 연동 창을 열었습니다. 승인이 끝나면 자동으로 최신 토큰을 반영합니다.",
         });
      } catch (error) {
         setConnectingCafe24(false);
         setHostingMessage({
            tone: "error",
            text: error.message || "Cafe24 연동을 시작하지 못했습니다.",
         });
      }
   }, [hostingForm.accountPlatform, hostingForm.partnerKey, session?.customId]);

   const handleRefreshHostingCategories = useCallback(async () => {
      if (!session?.customId || !selectedAccountPlatform) {
         return;
      }

      setCollectionMessage({ tone: "neutral", text: "" });

      try {
         const hostingCacheKey = getHostingCategoriesCacheKey(
            session.customId,
            selectedAccountPlatform,
         );
         const workspaceCachePrefix = `${hostingCacheKey}::`;
         hostingCategoriesCacheRef.current.delete(hostingCacheKey);
         Array.from(collectionWorkspaceCacheRef.current.keys()).forEach((key) => {
            if (key.startsWith(workspaceCachePrefix)) {
               collectionWorkspaceCacheRef.current.delete(key);
            }
         });

         await refetchWorkspaceHostingCategories(session.customId, selectedAccountPlatform);
         await loadCollectionWorkspace({ keepCollection: true });
         setCollectionMessage({
            tone: "success",
            text: "호스팅 카테고리를 다시 가져왔습니다.",
         });
      } catch (error) {
         setCollectionMessage({
            tone: "error",
            text: error.message || "호스팅 카테고리를 새로고침하지 못했습니다.",
         });
      }
   }, [loadCollectionWorkspace, selectedAccountPlatform, session?.customId]);

   const handleRefreshSourceCategories = useCallback(async () => {
      if (!selectedBrand) {
         return;
      }

      if (!canRefreshMallCategoryButton) {
         setCollectionMessage({
            tone: "error",
            text: "관리자 전용 버튼입니다.",
         });
         return;
      }

      const requestBrand = selectedBrand;
      const requestCustomId = session?.customId || "";
      const requestAccountPlatform = selectedAccountPlatform || "";

      try {
         collectionWorkspaceCacheRef.current.delete(
            getCollectionWorkspaceCacheKey(
               requestCustomId,
               requestAccountPlatform,
               requestBrand,
            ),
         );
         await refreshWorkspaceSourceCategories(requestBrand);
         await loadCollectionWorkspace({ keepCollection: true });
         const latestContext = collectionWorkspaceContextRef.current;
         if (
            latestContext.customId !== requestCustomId ||
            latestContext.accountPlatform !== requestAccountPlatform ||
            latestContext.brand !== requestBrand
         ) {
            return;
         }

         setCollectionMessage({
            tone: "success",
            text: `${getSiteLabel(requestBrand)} 카테고리를 새로 가져왔습니다.`,
         });
      } catch (error) {
         const latestContext = collectionWorkspaceContextRef.current;
         if (
            latestContext.customId !== requestCustomId ||
            latestContext.accountPlatform !== requestAccountPlatform ||
            latestContext.brand !== requestBrand
         ) {
            return;
         }

         setCollectionMessage({
            tone: "error",
            text: error.message || "브랜드 카테고리를 새로고침하지 못했습니다.",
         });
      }
   }, [
      canRefreshMallCategoryButton,
      loadCollectionWorkspace,
      selectedAccountPlatform,
      selectedBrand,
      session?.customId,
   ]);

   const handleFetchCollectionCategories = useCallback(async () => {
      if (!session?.customId || !selectedAccountPlatform || !selectedBrand) {
         return;
      }

      try {
         const items = await fetchWorkspaceCollectionMappings(
            selectedBrand,
            session.customId,
            selectedAccountPlatform,
         );

         const normalizedCollectionCategories = Array.isArray(items)
            ? items.map(normalizeMappedCategory).filter((item) => item.key)
            : [];
         const sortedCollectionCategories = sortCategoryItems(normalizedCollectionCategories);
         setCollectionCategories(sortedCollectionCategories);
         const cacheKey = getCollectionWorkspaceCacheKey(
            session.customId,
            selectedAccountPlatform,
            selectedBrand,
         );
         const cachedWorkspace = collectionWorkspaceCacheRef.current.get(cacheKey);
         if (cachedWorkspace) {
            collectionWorkspaceCacheRef.current.set(cacheKey, {
               ...cachedWorkspace,
               collectionCategories: sortedCollectionCategories,
            });
         }
         setSelectedCollectionKeys([]);
         setCollectionMessage({
            tone: "success",
            text: "수집 카테고리를 불러왔습니다.",
         });
      } catch (error) {
         setCollectionMessage({
            tone: "error",
            text: error.message || "수집 카테고리를 불러오지 못했습니다.",
         });
      }
   }, [selectedAccountPlatform, selectedBrand, session?.customId]);

   const handleSaveDesigners = useCallback(async () => {
      if (designerSelectionAction || loadingCollection || !session?.customId || !selectedAccountPlatform || !boutiqueSites.includes(selectedBrand)) {
         return;
      }

      if (!boutiqueSites.includes(selectedBrand)) {
         setCollectionMessage({
            tone: "error",
            text: "디자이너 저장은 부티끄 사이트에서만 사용할 수 있습니다.",
         });
         return;
      }

      const selectedItems = designerItems.filter((item) => selectedDesignerKeys.includes(item.key));
      const designerNames =
         selectedBrand === "Farfetch"
            ? selectedItems.map((item) => item.code)
            : selectedItems.map((item) => item.name);

      const requestContext = { customId: session.customId, accountPlatform: selectedAccountPlatform, brand: selectedBrand };
      const isCurrentContext = () => {
         const current = collectionWorkspaceContextRef.current;
         return current.customId === requestContext.customId && current.accountPlatform === requestContext.accountPlatform && current.brand === requestContext.brand;
      };
      setDesignerSelectionAction("save");
      try {
         await saveWorkspaceSelectedDesigners({
            designerNames,
            site: selectedBrand,
            customId: session.customId,
            accountPlatform: selectedAccountPlatform,
         });

         if (!isCurrentContext()) return;
         setCollectionMessage({
            tone: "success",
            text: `${selectedBrand} 브랜드 ${designerNames.length}개를 저장했습니다. (${session.customId} / ${selectedAccountPlatform})`,
         });
      } catch (error) {
         if (!isCurrentContext()) return;
         setCollectionMessage({
            tone: "error",
            text: error.message || "디자이너를 저장하지 못했습니다.",
         });
      } finally {
         setDesignerSelectionAction("");
      }
   }, [
      designerItems,
      selectedAccountPlatform,
      selectedBrand,
      selectedDesignerKeys,
      session?.customId,
      designerSelectionAction,
      loadingCollection,
   ]);

   const handleLoadDesigners = useCallback(async () => {
      if (designerSelectionAction || loadingCollection || !session?.customId || !selectedAccountPlatform || !boutiqueSites.includes(selectedBrand)) {
         return;
      }

      const requestContext = { customId: session.customId, accountPlatform: selectedAccountPlatform, brand: selectedBrand };
      const isCurrentContext = () => {
         const current = collectionWorkspaceContextRef.current;
         return current.customId === requestContext.customId && current.accountPlatform === requestContext.accountPlatform && current.brand === requestContext.brand;
      };
      setDesignerSelectionAction("load");
      try {
         const savedValues = await loadWorkspaceSelectedDesigners(
            selectedBrand,
            session.customId,
            selectedAccountPlatform,
         );

         if (!isCurrentContext()) return;
         const normalize = (value) => String(value || "").normalize("NFKD").toLocaleLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
         const savedSet = new Set(savedValues.map(normalize));
         const nextSelectedKeys = designerItems
            .filter((item) =>
               savedSet.has(normalize(item.code)) || savedSet.has(normalize(item.name)),
            )
            .map((item) => item.key);

         setSelectedDesignerKeys(nextSelectedKeys);
         setCollectionMessage({
            tone: "success",
            text: savedValues.length
               ? `${selectedBrand} 저장 브랜드 ${savedValues.length}개 중 ${nextSelectedKeys.length}개를 선택했습니다. (${session.customId} / ${selectedAccountPlatform})`
               : `${selectedBrand}에 저장된 브랜드 선택이 없습니다. (${session.customId} / ${selectedAccountPlatform})`,
         });
      } catch (error) {
         if (!isCurrentContext()) return;
         setCollectionMessage({
            tone: "error",
            text: error.message || "저장된 디자이너를 불러오지 못했습니다.",
         });
      } finally {
         setDesignerSelectionAction("");
      }
   }, [
      designerItems,
      selectedAccountPlatform,
      selectedBrand,
      session?.customId,
      designerSelectionAction,
      loadingCollection,
   ]);

   const handleFilterCettire = useCallback(async () => {
      if (!session?.customId || !selectedAccountPlatform) {
         return;
      }

      try {
         await processWorkspaceCettireFilter(session.customId, selectedAccountPlatform);
         setCollectionMessage({
            tone: "success",
            text: "Cettire 필터링 작업을 실행했습니다.",
         });
      } catch (error) {
         setCollectionMessage({
            tone: "error",
            text: error.message || "Cettire 필터링을 실행하지 못했습니다.",
         });
      }
   }, [selectedAccountPlatform, session?.customId]);

   const handleSaveMapping = useCallback(async () => {
      if (!session?.customId || !selectedAccountPlatform || !selectedBrand) {
         return;
      }

      if (!selectedMallCategory) {
         setCollectionMessage({
            tone: "error",
            text: "쇼핑몰 카테고리를 먼저 선택해 주세요.",
         });
         return;
      }

      try {
         if (selectedBrand === "Farfetch") {
            const selectedCategories = sourceCategories.filter((item) =>
               selectedSourceKeys.includes(item.key),
            );
            const selectedDesigners = designerItems.filter((item) =>
               selectedDesignerKeys.includes(item.key),
            );

            if (selectedCategories.length === 0) {
               throw new Error("Farfetch 카테고리를 먼저 선택해 주세요.");
            }

            const designerCodes = selectedDesigners
               .map((item) => item.code)
               .filter(Boolean);
            const designerNames = selectedDesigners
               .map((item) => item.name)
               .filter(Boolean);
            const designerPart = designerCodes.join("|");
            const categoriesWithNumbers = selectedCategories.filter(
               (item) => item.categoryNumbers,
            );
            const directCategories = selectedCategories.filter(
               (item) => !item.categoryNumbers,
            );
            const saveTasks = [];

            if (categoriesWithNumbers.length > 0) {
               const baseUrl = categoriesWithNumbers[0]?.url;
               const categoryPart = categoriesWithNumbers
                  .map((item) => item.categoryNumbers)
                  .filter(Boolean)
                  .join("|");

               saveTasks.push(
                  saveWorkspaceMapping(selectedBrand, {
                     siteUrl: appendQueryParams(baseUrl, {
                        page: 1,
                        category: categoryPart,
                        designer: designerPart,
                     }),
                     categoryName: categoriesWithNumbers
                        .map((item) => item.categoryName)
                        .join(","),
                     categoryTitle: designerNames.join(","),
                     godoMallCategoryCode: selectedMallCategory.categoryCode,
                     godoMallCategoryName: selectedMallCategory.categoryName,
                     designers: designerCodes,
                     customId: session.customId,
                     accountPlatform: selectedAccountPlatform,
                  }),
               );
            }

            directCategories.forEach((source) => {
               saveTasks.push(
                  saveWorkspaceMapping(selectedBrand, {
                     siteUrl: appendQueryParams(source.url, {
                        page: 1,
                        designer: designerPart,
                     }),
                     categoryName: source.categoryName,
                     categoryTitle: designerNames.join(","),
                     godoMallCategoryCode: selectedMallCategory.categoryCode,
                     godoMallCategoryName: selectedMallCategory.categoryName,
                     designers: designerCodes,
                     customId: session.customId,
                     accountPlatform: selectedAccountPlatform,
                  }),
               );
            });

            await Promise.all(saveTasks);
         } else if (selectedBrand === "Cettire") {
            const selectedSources = sourceCategories.filter((item) =>
               selectedSourceKeys.includes(item.key),
            );
            const selectedDesigners = designerItems.filter((item) =>
               selectedDesignerKeys.includes(item.key),
            );

            if (selectedSources.length === 0) {
               throw new Error("Cettire 카테고리를 먼저 선택해 주세요.");
            }

            await Promise.all(
               selectedSources.map((source) =>
                  saveWorkspaceMapping(selectedBrand, {
                     siteUrl: source.url,
                     categoryName: source.categoryName,
                     godoMallCategoryCode: selectedMallCategory.categoryCode,
                     godoMallCategoryName: selectedMallCategory.categoryName,
                     designers: selectedDesigners.map((item) => item.name),
                     customId: session.customId,
                     accountPlatform: selectedAccountPlatform,
                  }),
               ),
            );
         } else if (boutiqueSites.includes(selectedBrand)) {
            const selectedSources = sourceCategories.filter((item) => selectedSourceKeys.includes(item.key));
            if (!selectedSources.length) throw new Error("소싱 카테고리를 먼저 선택해 주세요.");
            const designers = designerItems.filter((item) => selectedDesignerKeys.includes(item.key)).map((item) => item.name);
            if (!designers.length) throw new Error("수집할 브랜드를 먼저 선택해 주세요.");
            for (const source of selectedSources) {
               await saveWorkspaceMapping(selectedBrand, {
                  siteUrl: source.url,
                  categoryName: source.categoryName,
                  godoMallCategoryCode: selectedMallCategory.categoryCode,
                  godoMallCategoryName: selectedMallCategory.categoryName,
                  designers,
                  customId: session.customId,
                  accountPlatform: selectedAccountPlatform,
               });
            }
         } else {
            const source = sourceCategories.find((item) => selectedSourceKeys.includes(item.key));

            if (!source) {
               throw new Error("브랜드 카테고리를 먼저 선택해 주세요.");
            }

            await saveWorkspaceMapping(selectedBrand, {
               siteUrl: source.url,
               categoryName: source.categoryName,
               godoMallCategoryCode: selectedMallCategory.categoryCode,
               godoMallCategoryName: selectedMallCategory.categoryName,
               customId: session.customId,
               accountPlatform: selectedAccountPlatform,
            });
         }

         const [nextMapped, nextCollection] = await Promise.all([
            fetchWorkspaceMappedCategories(selectedBrand, session.customId, selectedAccountPlatform),
            fetchWorkspaceCollectionMappings(
               selectedBrand,
               session.customId,
               selectedAccountPlatform,
            ),
         ]);
         const nextMappedCategories = sortCategoryItems(
            Array.isArray(nextMapped)
               ? nextMapped.map(normalizeMappedCategory).filter((item) => item.key)
               : [],
         );
         const nextCollectionCategories = sortCategoryItems(
            Array.isArray(nextCollection)
               ? nextCollection.map(normalizeMappedCategory).filter((item) => item.key)
               : [],
         );

         setMappedCategories(nextMappedCategories);
         setCollectionCategories(nextCollectionCategories);
         collectionWorkspaceCacheRef.current.set(
            getCollectionWorkspaceCacheKey(
               session.customId,
               selectedAccountPlatform,
               selectedBrand,
            ),
            {
               sourceCategories,
               mappedCategories: nextMappedCategories,
               collectionCategories: nextCollectionCategories,
               designerItems,
            },
         );
         setSelectedSourceKeys([]);
         setSelectedMallKey("");
         setCollectionMessage({
            tone: "success",
            text: "카테고리 매핑을 저장했습니다.",
         });
      } catch (error) {
         setCollectionMessage({
            tone: "error",
            text: error.message || "카테고리 매핑을 저장하지 못했습니다.",
         });
      }
   }, [
      designerItems,
      selectedAccountPlatform,
      selectedBrand,
      selectedDesignerKeys,
      selectedMallCategory,
      selectedSourceKeys,
      session?.customId,
      sourceCategories,
   ]);

   const handleDeleteMapping = useCallback(async () => {
      if (selectedMappedItems.length === 0) {
         setCollectionMessage({
            tone: "error",
            text: "삭제할 매핑을 먼저 선택해 주세요.",
         });
         return;
      }

      try {
         await Promise.all(
            selectedMappedItems.map((item) =>
               deleteWorkspaceMapping({
                  site: item.site || selectedBrand,
                  siteUrl: item.siteUrl,
                  customId: item.customId || session?.customId,
                  accountPlatform: item.accountPlatform || selectedAccountPlatform,
               }),
            ),
         );

         const [nextMapped, nextCollection] = await Promise.all([
            fetchWorkspaceMappedCategories(selectedBrand, session.customId, selectedAccountPlatform),
            fetchWorkspaceCollectionMappings(
               selectedBrand,
               session.customId,
               selectedAccountPlatform,
            ),
         ]);
         const nextMappedCategories = sortCategoryItems(
            Array.isArray(nextMapped)
               ? nextMapped.map(normalizeMappedCategory).filter((item) => item.key)
               : [],
         );
         const nextCollectionCategories = sortCategoryItems(
            Array.isArray(nextCollection)
               ? nextCollection.map(normalizeMappedCategory).filter((item) => item.key)
               : [],
         );

         setMappedCategories(nextMappedCategories);
         setCollectionCategories(nextCollectionCategories);
         collectionWorkspaceCacheRef.current.set(
            getCollectionWorkspaceCacheKey(
               session.customId,
               selectedAccountPlatform,
               selectedBrand,
            ),
            {
               sourceCategories,
               mappedCategories: nextMappedCategories,
               collectionCategories: nextCollectionCategories,
               designerItems,
            },
         );
         setSelectedMappedKeys([]);
         setCollectionMessage({
            tone: "success",
            text: "선택한 매핑을 삭제했습니다.",
         });
      } catch (error) {
         setCollectionMessage({
            tone: "error",
            text: error.message || "매핑을 삭제하지 못했습니다.",
         });
      }
   }, [
      designerItems,
      selectedMappedItems,
      selectedBrand,
      selectedAccountPlatform,
      session?.customId,
      sourceCategories,
   ]);

   const handleCreateSchedule = useCallback(async () => {
      if (!session?.customId || !selectedAccountPlatform || !selectedBrand) {
         return;
      }

      if (!activeAccount?.partnerKey && !hostingForm.partnerKey.trim()) {
         setCollectionMessage({
            tone: "error",
            text: "선택한 호스팅 계정의 partnerKey를 먼저 확인해 주세요.",
         });
         return;
      }

      if (selectedCollectionItems.length === 0) {
         setCollectionMessage({
            tone: "error",
            text: "수집예약할 카테고리를 먼저 선택해 주세요.",
         });
         return;
      }

      try {
         const partnerKey = activeAccount?.partnerKey || hostingForm.partnerKey.trim();
         const apiKey = activeAccount?.apiKey || hostingForm.apiKey.trim();

         const results = await Promise.allSettled(
            selectedCollectionItems.map((item) =>
               createWorkspaceSchedule({
                  site: selectedBrand,
                  siteUrls: item.siteUrl,
                  godoMallCategoryCode: item.godoMallCategoryCode,
                  godoMallCategoryName: item.godoMallCategoryName,
                  categoryName: item.categoryName,
                  partnerKey,
                  apiKey,
                  customId: session.customId,
                  accountPlatform: selectedAccountPlatform,
               }),
            ),
         );

         let successCount = 0;
         let duplicateCount = 0;
         let failedCount = 0;
         const failedMessages = [];

         results.forEach((result) => {
            if (result.status === "fulfilled") {
               const duplicated =
                  result.value?.duplicated === true ||
                  String(result.value?.message || "").includes("이미 예약된 작업입니다");

               if (duplicated) {
                  duplicateCount += 1;
               } else {
                  successCount += 1;
               }
               return;
            }

            failedCount += 1;
            failedMessages.push(result.reason?.message || "알 수 없는 오류");
         });

         const summaryText = `예약 성공 ${successCount}건 · 중복 ${duplicateCount}건 · 실패 ${failedCount}건`;

         setCollectionMessage({
            tone: failedCount > 0 ? (successCount > 0 || duplicateCount > 0 ? "neutral" : "error") : "success",
            text: summaryText,
         });
         setSelectedCollectionKeys([]);
         await loadProfile();

         const alertText =
            failedCount > 0 && failedMessages[0]
               ? `${summaryText}\n\n첫 번째 실패 사유: ${failedMessages[0]}`
               : summaryText;

         window.alert(alertText);
      } catch (error) {
         setCollectionMessage({
            tone: "error",
            text: error.message || "수집예약을 등록하지 못했습니다.",
         });
         window.alert(error.message || "수집예약 중 오류가 발생했습니다.");
      }
   }, [
      activeAccount?.apiKey,
      activeAccount?.partnerKey,
      hostingForm.apiKey,
      hostingForm.partnerKey,
      loadProfile,
      selectedAccountPlatform,
      selectedBrand,
      selectedCollectionItems,
      session?.customId,
   ]);

   const handleSaveMargin = useCallback(async () => {
      if (!session?.customId || !selectedAccountPlatform) {
         return;
      }

      try {
         await saveWorkspaceMargin({
            id: marginForm.id ? Number(marginForm.id) : undefined,
            minAmount: Number(marginForm.minAmount),
            maxAmount: Number(marginForm.maxAmount),
            minMargin: Number(marginForm.minMargin),
            marginValue: Number(marginForm.marginValue),
            exchangeRate: Number(marginForm.exchangeRate),
            discountRate: Number(marginForm.discountRate),
            site: marginForm.site,
            customId: session.customId,
            accountPlatform: selectedAccountPlatform,
         });

         setMarginMessage({
            tone: "success",
            text: "마진 규칙을 저장했습니다.",
         });
         setMarginForm(createEmptyMarginForm(marginForm.site || selectedBrand));
         setSelectedMarginId("");
         await loadMargins();
      } catch (error) {
         setMarginMessage({
            tone: "error",
            text: error.message || "마진 규칙을 저장하지 못했습니다.",
         });
      }
   }, [loadMargins, marginForm, selectedAccountPlatform, selectedBrand, session?.customId]);

   const handleDeleteMargin = useCallback(async () => {
      if (!selectedMarginId) {
         return;
      }

      try {
         await deleteWorkspaceMargin(selectedMarginId);
         setMarginMessage({
            tone: "success",
            text: "선택한 마진 규칙을 삭제했습니다.",
         });
         setMarginForm(createEmptyMarginForm(marginForm.site || selectedBrand));
         setSelectedMarginId("");
         await loadMargins();
      } catch (error) {
         setMarginMessage({
            tone: "error",
            text: error.message || "마진 규칙을 삭제하지 못했습니다.",
         });
      }
   }, [loadMargins, marginForm.site, selectedMarginId, selectedBrand]);

   const handleSaveReplacement = useCallback(async () => {
      if (!session?.customId) {
         return;
      }

      try {
         await saveWorkspaceReplacement({
            id: replacementForm.id ? Number(replacementForm.id) : undefined,
            beforeWord: replacementForm.beforeWord.trim(),
            afterWord: replacementForm.afterWord.trim(),
            customId: session.customId,
         });

         setReplacementMessage({
            tone: "success",
            text: "단어 치환 규칙을 저장했습니다.",
         });
         setReplacementForm(createEmptyReplacementForm());
         setSelectedReplacementId("");
         await loadReplacements();
      } catch (error) {
         setReplacementMessage({
            tone: "error",
            text: error.message || "단어 치환 규칙을 저장하지 못했습니다.",
         });
      }
   }, [loadReplacements, replacementForm, session?.customId]);

   const handleDeleteReplacement = useCallback(async () => {
      if (!selectedReplacementId) {
         return;
      }

      try {
         await deleteWorkspaceReplacement(selectedReplacementId);
         setReplacementMessage({
            tone: "success",
            text: "선택한 치환 규칙을 삭제했습니다.",
         });
         setReplacementForm(createEmptyReplacementForm());
         setSelectedReplacementId("");
         await loadReplacements();
      } catch (error) {
         setReplacementMessage({
            tone: "error",
            text: error.message || "치환 규칙을 삭제하지 못했습니다.",
         });
      }
   }, [loadReplacements, selectedReplacementId]);

   if (checkingSession) {
      return (
         <section className="border border-zinc-200 bg-white px-6 py-16 text-center">
            <p className="text-sm text-zinc-600">로그인 정보를 확인하고 있습니다.</p>
         </section>
      );
   }

   return (
      <div className="space-y-6">
         <section className="border border-zinc-200 bg-white px-5 py-5 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
               <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-900">
                     Flowmerce Studio
                  </p>
                  <h1 className="mt-2 text-2xl font-semibold text-zinc-950">
                     수집 작업 공간
                  </h1>
                  <p className="mt-2 text-sm leading-6 text-zinc-600">
                     이용자의 특별한 공간, 상품 수집부터 마진 치환까지 한번에 해결할 수 있습니다.
                  </p>
               </div>

               <div className="min-w-[320px] space-y-2">
                  <p className="text-sm font-medium text-zinc-800">
                     로그인 된 계정 :{" "}
                     <span className="font-semibold text-zinc-950">
                        {session?.customId || "-"}
                     </span>
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                     <label className="text-sm font-medium text-zinc-800">
                        선택 된 호스팅 :
                     </label>
                     <select
                        value={selectedAccountPlatform}
                        onChange={(event) => setSelectedAccountPlatform(event.target.value)}
                        className="min-w-[220px] rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm"
                     >
                        <option value="">계정 선택</option>
                        {accounts.map((account) => (
                           <option key={account.accountPlatform} value={account.accountPlatform}>
                              {account.accountPlatform}
                           </option>
                        ))}
                     </select>
                     <Link
                        href="/mypage"
                        className="inline-flex items-center justify-center rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-800 shadow-sm transition hover:bg-zinc-50"
                     >
                        마이페이지
                     </Link>
                  </div>
               </div>
            </div>
         </section>

         <section className="border border-zinc-200 bg-white px-5 py-4 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
               <div className="flex flex-wrap gap-2">
                  {TABS.map((tab) => (
                     <TabButton
                        key={tab.id}
                        active={activeTab === tab.id}
                        onClick={() => setActiveTab(tab.id)}
                     >
                        {tab.label}
                     </TabButton>
                  ))}
               </div>
               <Link
                  href="/program"
                  className="inline-flex items-center gap-2 rounded-md border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-800 shadow-sm transition hover:bg-zinc-50"
               >
                  <svg
                     aria-hidden="true"
                     viewBox="0 0 20 20"
                     className="h-4 w-4"
                     fill="none"
                     stroke="currentColor"
                     strokeWidth="1.6"
                  >
                     <path d="M4.5 3.5h8a3 3 0 0 1 3 3v9h-8a3 3 0 0 0-3 3v-15Z" />
                     <path d="M15.5 15.5h-8a3 3 0 0 0-3 3" />
                  </svg>
                  <span>사용 메뉴얼</span>
               </Link>
            </div>
         </section>

         {activeTab === "collection" ? (
            <section className="border border-zinc-200 bg-white px-4 py-4 sm:px-5">
               <div className="space-y-5">
                  <div className="flex flex-wrap gap-2">
                     {subscribedSites.map((site) => (
                        <SecondaryButton
                           key={site}
                           onClick={() => handleSelectBrand(site)}
                           className={clsx(
                              "px-3 py-2 text-xs sm:text-sm",
                              selectedBrand === site &&
                                 "!border-zinc-950 !bg-zinc-950 !text-white hover:!border-zinc-950 hover:!bg-zinc-950 hover:!text-white active:!border-zinc-950 active:!bg-zinc-950 active:!text-white focus-visible:!border-zinc-950 focus-visible:!bg-zinc-950 focus-visible:!text-white",
                           )}
                        >
                           {getSiteLabel(site)}
                        </SecondaryButton>
                     ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                     <SecondaryButton onClick={handleFetchCollectionCategories}>
                        수집
                     </SecondaryButton>
                     <SecondaryButton
                        onClick={handleRefreshHostingCategories}
                        disabled={!selectedAccountPlatform}
                     >
                        호스팅 카테고리
                     </SecondaryButton>
                     <SecondaryButton onClick={() => setShowHostingPanel((current) => !current)}>
                        호스팅 로그인
                     </SecondaryButton>
                     {canSaveAndLoadDesigners ? (
                        <>
                           <SecondaryButton
                              onClick={handleSaveDesigners}
                              disabled={!boutiqueSites.includes(selectedBrand) || !selectedAccountPlatform || loadingCollection || Boolean(designerSelectionAction)}
                              title={
                                 !boutiqueSites.includes(selectedBrand)
                                    ? "부티끄 사이트 전용 버튼"
                                    : undefined
                              }
                           >
                              {designerSelectionAction === "save" ? "저장 중..." : "저장"}
                           </SecondaryButton>
                           <SecondaryButton
                              onClick={handleLoadDesigners}
                              disabled={!boutiqueSites.includes(selectedBrand) || !selectedAccountPlatform || loadingCollection || Boolean(designerSelectionAction)}
                              title={
                                 !boutiqueSites.includes(selectedBrand)
                                    ? "부티끄 사이트 전용 버튼"
                                    : undefined
                              }
                           >
                              {designerSelectionAction === "load" ? "불러오는 중..." : "불러오기"}
                           </SecondaryButton>
                        </>
                     ) : null}
                     {canFilter ? (
                        <SecondaryButton
                           onClick={handleFilterCettire}
                           disabled={selectedBrand !== "Cettire"}
                           title={
                              selectedBrand !== "Cettire" ? "Cettire 전용 버튼" : undefined
                           }
                        >
                           필터링
                        </SecondaryButton>
                     ) : null}

                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500">
                     {canSaveAndLoadDesigners && !boutiqueSites.includes(selectedBrand) ? (
                        <span>저장, 불러오기는 부티끄 사이트 전용 버튼입니다.</span>
                     ) : null}
                     {canFilter && selectedBrand !== "Cettire" ? (
                        <span>필터링은 Cettire 전용 버튼입니다.</span>
                     ) : null}
                  </div>

                  {showHostingPanel ? (
                     <div className="grid gap-4 border border-zinc-200 bg-zinc-50 p-4 lg:grid-cols-[280px,1fr]">
                        <div className="border border-zinc-300 bg-white">
                           <div className="border-b border-zinc-300 px-3 py-2">
                              <p className="text-sm font-medium text-zinc-900">호스팅 계정</p>
                           </div>
                           <div className="max-h-[420px] overflow-auto">
                              {loadingAccounts ? (
                                 <div className="px-3 py-6 text-sm text-zinc-500">
                                    계정 목록을 불러오는 중입니다.
                                 </div>
                              ) : accounts.length === 0 ? (
                                 <div className="px-3 py-6 text-sm text-zinc-500">
                                    등록된 호스팅 계정이 없습니다.
                                 </div>
                              ) : (
                                 accounts.map((account) => (
                                    <HostingAccountRow
                                       key={account.accountPlatform}
                                       account={account}
                                       selected={selectedAccountPlatform === account.accountPlatform}
                                       onClick={() => handleSelectHostingAccount(account)}
                                    />
                                 ))
                              )}
                           </div>
                        </div>

                        <div className="space-y-4 border border-zinc-300 bg-white p-4">
                           <StatusMessage message={hostingMessage} />

                           <div className="grid gap-4 md:grid-cols-2">
                              <label className="block">
                                 <span className="text-sm font-medium text-zinc-600">
                                    platform
                                 </span>
                                 <select
                                    value={hostingForm.platform}
                                    onChange={(event) =>
                                       handleHostingFieldChange("platform", event.target.value)
                                    }
                                    className="mt-1.5 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm"
                                 >
                                    {PLATFORM_OPTIONS.map((platform) => (
                                       <option key={platform} value={platform}>
                                          {platform}
                                       </option>
                                    ))}
                                 </select>
                              </label>

                              <label className="block">
                                 <span className="text-sm font-medium text-zinc-600">
                                    accountPlatform
                                 </span>
                                 <input
                                    value={hostingForm.accountPlatform}
                                    onChange={(event) =>
                                       handleHostingFieldChange(
                                          "accountPlatform",
                                          event.target.value,
                                       )
                                    }
                                    className="mt-1.5 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm"
                                 />
                              </label>

                              <label className="block">
                                 <span className="text-sm font-medium text-zinc-600">
                                    {hostingForm.platform === "cafe24"
                                       ? "mallId (partnerKey)"
                                       : "partnerKey"}
                                 </span>
                                 <input
                                    value={hostingForm.partnerKey}
                                    onChange={(event) =>
                                       handleHostingFieldChange("partnerKey", event.target.value)
                                    }
                                    className="mt-1.5 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm"
                                 />
                              </label>

                              <label className="block">
                                 <span className="text-sm font-medium text-zinc-600">apiKey</span>
                                 <input
                                    value={hostingForm.apiKey}
                                    onChange={(event) =>
                                       handleHostingFieldChange("apiKey", event.target.value)
                                    }
                                    className="mt-1.5 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm"
                                 />
                              </label>

                              {hostingForm.platform === "cafe24" ? (
                                 <>
                                    <label className="block">
                                       <span className="text-sm font-medium text-zinc-600">
                                          refreshToken
                                       </span>
                                       <input
                                          value={hostingForm.refreshToken}
                                          onChange={(event) =>
                                             handleHostingFieldChange(
                                                "refreshToken",
                                                event.target.value,
                                             )
                                          }
                                          className="mt-1.5 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm"
                                       />
                                    </label>
                                    <label className="block">
                                       <span className="text-sm font-medium text-zinc-600">
                                          accessToken 만료
                                       </span>
                                       <input
                                          type="datetime-local"
                                          value={hostingForm.tokenExpiresAt}
                                          onChange={(event) =>
                                             handleHostingFieldChange(
                                                "tokenExpiresAt",
                                                event.target.value,
                                             )
                                          }
                                          className="mt-1.5 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm"
                                       />
                                    </label>
                                    <label className="block">
                                       <span className="text-sm font-medium text-zinc-600">
                                          refreshToken 만료
                                       </span>
                                       <input
                                          type="datetime-local"
                                          value={hostingForm.refreshTokenExpiresAt}
                                          onChange={(event) =>
                                             handleHostingFieldChange(
                                                "refreshTokenExpiresAt",
                                                event.target.value,
                                             )
                                          }
                                          className="mt-1.5 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm"
                                       />
                                    </label>
                                 </>
                              ) : null}
                           </div>

                           <div className="grid gap-4 md:grid-cols-2">
                              <label className="block">
                                 <span className="text-sm font-medium text-zinc-600">
                                    topImages
                                 </span>
                                 <textarea
                                    rows={5}
                                    value={hostingForm.topImages}
                                    onChange={(event) =>
                                       handleHostingFieldChange("topImages", event.target.value)
                                    }
                                    className="mt-1.5 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm"
                                 />
                              </label>
                              <label className="block">
                                 <span className="text-sm font-medium text-zinc-600">
                                    bottomImages
                                 </span>
                                 <textarea
                                    rows={5}
                                    value={hostingForm.bottomImages}
                                    onChange={(event) =>
                                       handleHostingFieldChange(
                                          "bottomImages",
                                          event.target.value,
                                       )
                                    }
                                    className="mt-1.5 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm"
                                 />
                              </label>
                           </div>

                           <div className="flex flex-wrap gap-2">
                              <PrimaryButton onClick={handleSaveHosting} disabled={savingHosting}>
                                 {savingHosting ? "저장 중..." : "저장"}
                              </PrimaryButton>
                              {hostingForm.platform === "cafe24" ? (
                                 <SecondaryButton
                                    onClick={handleConnectCafe24}
                                    disabled={savingHosting || connectingCafe24}
                                 >
                                    {connectingCafe24 ? "Cafe24 연동 중..." : "Cafe24 연동"}
                                 </SecondaryButton>
                              ) : null}
                           </div>
                        </div>
                     </div>
                  ) : null}

                  <StatusMessage message={collectionMessage} />

                  <div>
                     <div className="grid grid-cols-5 gap-3">
                        <ProgramListView
                           title={`${getSiteLabel(selectedBrand) || "브랜드"} 브랜드`}
                           items={designerItems.map((item) => ({
                              key: item.key,
                              label: item.name,
                              name: item.name,
                           }))}
                           selectedKeys={selectedDesignerKeys}
                           onToggle={toggleSelection(setSelectedDesignerKeys)}
                           emptyText={
                              boutiqueSites.includes(selectedBrand)
                                 ? "디자이너 목록이 아직 없습니다."
                                 : "부티끄 쇼핑몰 전용 입니다."
                           }
                        />

                        <ProgramListView
                           title={`${getSiteLabel(selectedBrand) || "브랜드"} 카테고리`}
                           items={sourceCategories.map((item) => ({
                              key: item.key,
                              label: item.categoryName,
                              categoryName: item.categoryName,
                              url: item.url,
                              categoryNumbers: item.categoryNumbers,
                           }))}
                           selectedKeys={selectedSourceKeys}
                           onToggle={handleSelectSourceCategory}
                           emptyText={
                              loadingCollection
                                 ? "카테고리를 불러오는 중입니다."
                                 : "브랜드 카테고리가 없습니다."
                           }
                           multi={allowMultipleSourceSelection}
                        />

                        <ProgramListView
                           title="쇼핑몰 카테고리"
                           sortItems={sortHostingCategoryItems}
                           items={mallCategories.map((item) => ({
                              key: item.key,
                              label: item.categoryName,
                              categoryName: item.categoryName,
                              categoryCode: item.categoryCode,
                           }))}
                           selectedKeys={selectedMallKey ? [selectedMallKey] : []}
                           onToggle={handleSelectMallCategory}
                           emptyText="호스팅 카테고리를 먼저 가져와 주세요."
                           multi={false}
                        />

                        <ProgramListView
                           title="매핑한 카테고리"
                           items={mappedCategories.map((item) => ({
                              key: item.key,
                              label: item.label,
                           }))}
                           selectedKeys={selectedMappedKeys}
                           onToggle={toggleSelection(setSelectedMappedKeys)}
                           emptyText="저장된 매핑이 없습니다."
                           showCheckboxes
                           onToggleAll={handleToggleAllMapped}
                           allSelected={allMappedSelected}
                        />

                        <ProgramListView
                           title="수집 카테고리"
                           items={collectionCategories.map((item) => ({
                              key: item.key,
                              label: item.label,
                           }))}
                           selectedKeys={selectedCollectionKeys}
                           onToggle={toggleSelection(setSelectedCollectionKeys)}
                           emptyText="매핑된 수집 카테고리가 없습니다."
                           showCheckboxes
                           onToggleAll={handleToggleAllCollection}
                           allSelected={allCollectionSelected}
                        />
                     </div>
                  </div>

                  <div className="flex flex-wrap justify-center gap-3">
                     <SecondaryButton
                        onClick={handleRefreshSourceCategories}
                        disabled={!canRefreshMallCategoryButton}
                        title={
                           !canRefreshMallCategoryButton
                              ? "관리자 전용 버튼"
                              : undefined
                        }
                     >
                        쇼핑몰 카테고리
                     </SecondaryButton>
                     <SecondaryButton onClick={handleSaveMapping}>매핑</SecondaryButton>
                     <SecondaryButton onClick={handleDeleteMapping}>매핑 삭제</SecondaryButton>
                     <SecondaryButton onClick={() => setActiveTab("margin")}>
                        마진설정
                     </SecondaryButton>
                     <SecondaryButton onClick={() => setActiveTab("replacement")}>
                        단어치환
                     </SecondaryButton>
                  </div>

                  <div className="border border-zinc-300 bg-zinc-50 px-4 py-4">
                     <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                           <p className="text-sm font-medium text-zinc-900">
                              수집 현황: {profile?.collectionMessage || "대기 중"}
                           </p>
                           <p className="mt-1 text-xs text-zinc-500">
                              {profile?.collectionCurrentCount ?? 0} /{" "}
                              {profile?.collectionTotalCount ?? 0} 완료
                              {profile?.collectionCurrentCategoryName
                                 ? ` · ${profile.collectionCurrentCategoryName}`
                                 : ""}
                           </p>
                        </div>
                        <SecondaryButton onClick={loadProfile}>새로고침</SecondaryButton>
                     </div>

                     <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-zinc-200">
                        <div
                           className="h-full rounded-full bg-[#8c6333] transition-all"
                           style={{
                              width: `${Math.max(
                                 0,
                                 Math.min(100, Number(profile?.collectionProgressPercent || 0)),
                              )}%`,
                           }}
                        />
                     </div>
                  </div>

                  <div className="grid gap-3">
                     <PrimaryButton
                        onClick={handleCreateSchedule}
                        className="w-full py-4 text-base"
                     >
                        수집예약
                     </PrimaryButton>
                  </div>
               </div>
            </section>
         ) : null}

         {activeTab === "platformSync" ? (
            <section className="border border-zinc-200 bg-white px-4 py-4 sm:px-5">
               <div className="space-y-5">
                  <div className="flex flex-wrap gap-2">
                     {platformTargets.map((platform) => {
                        const enabled = platform.enabled !== false;

                        return (
                           <SecondaryButton
                              key={platform.id}
                              onClick={() => {
                                 if (!enabled) {
                                    return;
                                 }
                                 setSelectedPlatformTarget(platform.id);
                                 setSelectedPlatformSourceKey("");
                                 setSelectedPlatformCategoryKey("");
                                 setSelectedPlatformMappingKeys([]);
                                 setSelectedPlatformWorkKeys([]);
                                 setPlatformMessage({ tone: "neutral", text: "" });
                              }}
                              disabled={!enabled}
                              title={!enabled ? "준비중" : undefined}
                              className={clsx(
                                 "px-3 py-2 text-xs sm:text-sm",
                                 selectedPlatformTarget === platform.id &&
                                    enabled &&
                                    "!border-zinc-950 !bg-zinc-950 !text-white hover:!border-zinc-950 hover:!bg-zinc-950 hover:!text-white",
                                 !enabled && "!border-zinc-200 !bg-zinc-100 !text-zinc-400",
                              )}
                           >
                              {platform.label}
                           </SecondaryButton>
                        );
                     })}
                  </div>

                  <div className="flex flex-wrap gap-2">
                     {subscribedSites.map((site) => (
                        <SecondaryButton
                           key={site}
                           onClick={() => handleSelectBrand(site)}
                           className={clsx(
                              "px-3 py-2 text-xs sm:text-sm",
                              selectedBrand === site &&
                                 "!border-zinc-950 !bg-zinc-950 !text-white hover:!border-zinc-950 hover:!bg-zinc-950 hover:!text-white",
                           )}
                        >
                           {getSiteLabel(site)}
                        </SecondaryButton>
                     ))}
                  </div>

                  <StatusMessage message={platformMessage} />

                  <div className="grid grid-cols-4 gap-3">
                     <ProgramListView
                        title="연동할 카테고리"
                        items={mappedCategories.map((item) => ({
                           key: item.key,
                           label: item.label,
                           categoryName: item.categoryName,
                           siteUrl: item.siteUrl,
                        }))}
                        selectedKeys={selectedPlatformSourceKey ? [selectedPlatformSourceKey] : []}
                        onToggle={(item) =>
                           setSelectedPlatformSourceKey((current) =>
                              current === item.key ? "" : item.key,
                           )
                        }
                        emptyText={
                           loadingCollection
                              ? "수집 카테고리를 불러오는 중입니다."
                              : "먼저 상품수집 탭에서 카테고리를 매핑해 주세요."
                        }
                        multi={false}
                     />

                     <ProgramListView
                        title="쇼핑몰 카테고리"
                        items={platformCategories.map((item) => ({
                           key: item.key,
                           label: item.label,
                           categoryName: item.categoryName,
                           categoryCode: item.categoryCode,
                           categoryPath: item.categoryPath,
                        }))}
                        selectedKeys={
                           selectedPlatformCategoryKey ? [selectedPlatformCategoryKey] : []
                        }
                        onToggle={(item) =>
                           setSelectedPlatformCategoryKey((current) =>
                              current === item.key ? "" : item.key,
                           )
                        }
                        emptyText={
                           loadingPlatformSync
                              ? "쇼핑몰 카테고리를 불러오는 중입니다."
                              : "쇼핑몰 카테고리가 없습니다."
                        }
                        multi={false}
                     />

                     <ProgramListView
                        title="매핑한 카테고리"
                        items={platformMappings.map((item) => ({
                           key: item.key,
                           label: item.label,
                        }))}
                        selectedKeys={selectedPlatformMappingKeys}
                        onToggle={toggleSelection(setSelectedPlatformMappingKeys)}
                        emptyText="저장된 상품연동 매핑이 없습니다."
                        showCheckboxes
                        onToggleAll={handleToggleAllPlatformMappings}
                        allSelected={allPlatformMappingsSelected}
                     />

                     <ProgramListView
                        title="작업 카테고리"
                        items={platformMappings.map((item) => ({
                           key: item.key,
                           label: item.label,
                        }))}
                        selectedKeys={selectedPlatformWorkKeys}
                        onToggle={toggleSelection(setSelectedPlatformWorkKeys)}
                        emptyText="작업할 상품연동 카테고리가 없습니다."
                        showCheckboxes
                        onToggleAll={handleToggleAllPlatformWork}
                        allSelected={allPlatformWorkSelected}
                     />
                  </div>

                  <div className="flex flex-wrap justify-center gap-3">
                     <SecondaryButton
                        onClick={handleRefreshPlatformCategories}
                        disabled={loadingPlatformSync}
                     >
                        {loadingPlatformSync ? "카테고리 수집 중..." : "플랫폼 카테고리"}
                     </SecondaryButton>
                     <SecondaryButton
                        onClick={handleRefreshHostingCategories}
                        disabled={!selectedAccountPlatform}
                     >
                        호스팅 카테고리
                     </SecondaryButton>
                     <SecondaryButton
                        onClick={handleSavePlatformMapping}
                        disabled={savingPlatformMapping}
                     >
                        {savingPlatformMapping ? "매핑 저장 중..." : "매핑 저장"}
                     </SecondaryButton>
                     <SecondaryButton
                        onClick={handleDeletePlatformMapping}
                        disabled={deletingPlatformMapping}
                     >
                        {deletingPlatformMapping ? "매핑삭제 중..." : "매핑삭제"}
                     </SecondaryButton>
                     <SecondaryButton
                        onClick={loadPlatformSyncWorkspace}
                        disabled={loadingPlatformSync}
                     >
                        목록 새로고침
                     </SecondaryButton>
                  </div>

                  <PrimaryButton
                     onClick={handleSyncPlatformProducts}
                     disabled={syncingPlatformProducts}
                     className="w-full py-4 text-base"
                  >
                     {syncingPlatformProducts ? "상품연동 중..." : "상품연동"}
                  </PrimaryButton>
               </div>
            </section>
         ) : null}

         {activeTab === "margin" ? (
            <section className="border border-zinc-200 bg-white px-4 py-4 sm:px-5">
               <div className="space-y-4">
                  <StatusMessage message={marginMessage} />

                  <div className="border border-zinc-300 bg-white">
                     <div className="border-b border-zinc-300 px-3 py-2">
                        <p className="text-sm font-medium text-zinc-900">현재 설정중인 마진</p>
                     </div>
                     <div className="h-[220px] overflow-auto">
                        {loadingMargins ? (
                           <div className="px-3 py-6 text-sm text-zinc-500">
                              마진 목록을 불러오는 중입니다.
                           </div>
                        ) : margins.length === 0 ? (
                           <div className="px-3 py-6 text-sm text-zinc-500">
                              저장된 마진 규칙이 없습니다.
                           </div>
                        ) : (
                           <ul className="divide-y divide-zinc-200">
                              {margins.map((item) => {
                                 const selected = String(item.id) === String(selectedMarginId);

                                 return (
                                    <li key={item.id}>
                                       <button
                                          type="button"
                                          onClick={() => {
                                             setSelectedMarginId(String(item.id));
                                             setMarginForm({
                                                id: String(item.id || ""),
                                                minAmount: String(item.minAmount ?? ""),
                                                maxAmount: String(item.maxAmount ?? ""),
                                                minMargin: String(item.minMargin ?? ""),
                                                marginValue: String(item.marginValue ?? ""),
                                                exchangeRate: String(item.exchangeRate ?? ""),
                                                discountRate: String(item.discountRate ?? ""),
                                                site: item.site || selectedBrand || "",
                                             });
                                          }}
                                          className={clsx(
                                             "flex w-full flex-col items-start gap-1 px-3 py-2 text-left text-sm transition",
                                             selected
                                                ? "bg-[#fbf7ef] text-zinc-950"
                                                : "hover:bg-zinc-50",
                                          )}
                                       >
                                          <span className="font-medium">
                                             {getSiteLabel(item.site || "공통")}
                                          </span>
                                          <span className="text-xs text-zinc-500">
                                             {item.minAmount} ~ {item.maxAmount} / 마진 {item.marginValue}%
                                          </span>
                                       </button>
                                    </li>
                                 );
                              })}
                           </ul>
                        )}
                     </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-[100px,1fr] md:items-center">
                     <label className="text-sm text-zinc-700">최소 금액:</label>
                     <input
                        value={marginForm.minAmount}
                        onChange={(event) =>
                           setMarginForm((current) => ({
                              ...current,
                              minAmount: event.target.value,
                           }))
                        }
                        placeholder="최소 금액 입력"
                        className="rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm"
                     />

                     <label className="text-sm text-zinc-700">최대 금액:</label>
                     <input
                        value={marginForm.maxAmount}
                        onChange={(event) =>
                           setMarginForm((current) => ({
                              ...current,
                              maxAmount: event.target.value,
                           }))
                        }
                        placeholder="최대 금액 입력"
                        className="rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm"
                     />

                     <label className="text-sm text-zinc-700">최소 마진:</label>
                     <input
                        value={marginForm.minMargin}
                        onChange={(event) =>
                           setMarginForm((current) => ({
                              ...current,
                              minMargin: event.target.value,
                           }))
                        }
                        placeholder="최소 마진 입력"
                        className="rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm"
                     />

                     <label className="text-sm text-zinc-700">마진 값 (%):</label>
                     <input
                        value={marginForm.marginValue}
                        onChange={(event) =>
                           setMarginForm((current) => ({
                              ...current,
                              marginValue: event.target.value,
                           }))
                        }
                        placeholder="마진 값 입력"
                        className="rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm"
                     />

                     <label className="text-sm text-zinc-700">환율:</label>
                     <input
                        value={marginForm.exchangeRate}
                        onChange={(event) =>
                           setMarginForm((current) => ({
                              ...current,
                              exchangeRate: event.target.value,
                           }))
                        }
                        placeholder="환율 입력"
                        className="rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm"
                     />

                     <label className="text-sm text-zinc-700">거래처 할인율 (%):</label>
                     <input
                        value={marginForm.discountRate}
                        onChange={(event) =>
                           setMarginForm((current) => ({
                              ...current,
                              discountRate: event.target.value,
                           }))
                        }
                        placeholder="거래처 할인율 입력"
                        className="rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm"
                     />

                     <label className="text-sm text-zinc-700">사이트:</label>
                     <select
                        value={marginForm.site}
                        onChange={(event) =>
                           setMarginForm((current) => ({
                              ...current,
                              site: event.target.value,
                           }))
                        }
                        className="rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm"
                     >
                        <option value="">사이트 선택</option>
                        {subscribedSites.map((site) => (
                           <option key={site} value={site}>
                              {getSiteLabel(site)}
                           </option>
                        ))}
                     </select>
                  </div>

                  <div className="flex flex-wrap gap-2">
                     <PrimaryButton onClick={handleSaveMargin}>저장</PrimaryButton>
                     <SecondaryButton onClick={handleDeleteMargin} disabled={!selectedMarginId}>
                        삭제
                     </SecondaryButton>
                  </div>
               </div>
            </section>
         ) : null}

         {activeTab === "replacement" ? (
            <section className="border border-zinc-200 bg-white px-4 py-4 sm:px-5">
               <div className="space-y-4">
                  <StatusMessage message={replacementMessage} />

                  <div className="border border-zinc-300 bg-white">
                     <div className="border-b border-zinc-300 px-3 py-2">
                        <p className="text-sm font-medium text-zinc-900">현재 설정중인 단어 치환</p>
                     </div>
                     <div className="h-[220px] overflow-auto">
                        {loadingReplacements ? (
                           <div className="px-3 py-6 text-sm text-zinc-500">
                              치환 목록을 불러오는 중입니다.
                           </div>
                        ) : replacements.length === 0 ? (
                           <div className="px-3 py-6 text-sm text-zinc-500">
                              저장된 치환 규칙이 없습니다.
                           </div>
                        ) : (
                           <ul className="divide-y divide-zinc-200">
                              {replacements.map((item) => {
                                 const selected =
                                    String(item.id) === String(selectedReplacementId);

                                 return (
                                    <li key={item.id}>
                                       <button
                                          type="button"
                                          onClick={() => {
                                             setSelectedReplacementId(String(item.id));
                                             setReplacementForm({
                                                id: String(item.id || ""),
                                                beforeWord: item.beforeWord || "",
                                                afterWord: item.afterWord || "",
                                             });
                                          }}
                                          className={clsx(
                                             "flex w-full flex-col items-start gap-1 px-3 py-2 text-left text-sm transition",
                                             selected
                                                ? "bg-[#fbf7ef] text-zinc-950"
                                                : "hover:bg-zinc-50",
                                          )}
                                       >
                                          <span className="font-medium">{item.beforeWord}</span>
                                          <span className="text-xs text-zinc-500">
                                             {item.afterWord}
                                          </span>
                                       </button>
                                    </li>
                                 );
                              })}
                           </ul>
                        )}
                     </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-[120px,1fr] md:items-center">
                     <label className="text-sm text-zinc-700">치환할 단어:</label>
                     <input
                        value={replacementForm.beforeWord}
                        onChange={(event) =>
                           setReplacementForm((current) => ({
                              ...current,
                              beforeWord: event.target.value,
                           }))
                        }
                        placeholder="치환할 단어 입력"
                        className="rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm"
                     />

                     <label className="text-sm text-zinc-700">치환된 단어:</label>
                     <input
                        value={replacementForm.afterWord}
                        onChange={(event) =>
                           setReplacementForm((current) => ({
                              ...current,
                              afterWord: event.target.value,
                           }))
                        }
                        placeholder="치환된 단어 입력"
                        className="rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm"
                     />
                  </div>

                  <div className="flex flex-wrap gap-2">
                     <PrimaryButton onClick={handleSaveReplacement}>저장</PrimaryButton>
                     <SecondaryButton
                        onClick={handleDeleteReplacement}
                        disabled={!selectedReplacementId}
                     >
                        삭제
                     </SecondaryButton>
                  </div>
               </div>
            </section>
         ) : null}
      </div>
   );
}
