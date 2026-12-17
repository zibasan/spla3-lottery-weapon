import * as lucideReact from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useTranslation } from "react-i18next";
import { SiGithub } from "react-icons/si";
import { Group, Panel, Separator, usePanelRef } from "react-resizable-panels";
import packageJson from "../package.json";
import {
  SUBSPECIES_TYPES,
  type SubspeciesType,
  WEAPON_CATEGORIES,
  type WeaponCategory,
} from "./data/weapons";
import { ALL_WEAPONS, drawWeapons, type LotteryWeapon } from "./utils/lottery";
import { decodeShareToken, encodeShareToken, type SharePayload } from "./utils/share";

function App() {
  const { t, i18n } = useTranslation();
  interface Player {
    id: string;
    name: string;
  }

  interface PlayerResult {
    player: Player;
    weapon: LotteryWeapon | null;
  }

  interface PlayerTemplate {
    id: string;
    name: string;
    players: Player[];
  }

  interface LotterySettingsTemplate {
    id: string;
    name: string;
    categories: WeaponCategory[];
    subspecies: SubspeciesType[];
    allowDuplicates: boolean;
    rule: "random" | "categoryRandom" | "variety";
  }

  interface LotteryHistory {
    id: string;
    createdAt: string;
    results: PlayerResult[];
    categories: WeaponCategory[];
    subspecies: SubspeciesType[];
    allowDuplicates: boolean;
    rule: "random" | "categoryRandom" | "variety";
  }

  const [selectedCategories, setSelectedCategories] = useState<WeaponCategory[]>([
    ...WEAPON_CATEGORIES,
  ]);
  const [selectedSubspecies, setSelectedSubspecies] = useState<SubspeciesType[]>([
    ...SUBSPECIES_TYPES,
  ]);
  const [players, setPlayers] = useState<Player[]>([
    { id: "1", name: t("player1") },
    { id: "2", name: t("player2") },
  ]);
  const [allowDuplicates, setAllowDuplicates] = useState<boolean>(false);
  const [lotteryRule, setLotteryRule] = useState<"random" | "categoryRandom" | "variety">("random");
  const [results, setResults] = useState<PlayerResult[]>([]);
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const [isSheetOpen, setIsSheetOpen] = useState<boolean>(false);
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [isImageSaving, setIsImageSaving] = useState<boolean>(false);
  const [history, setHistory] = useState<LotteryHistory[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);
  const [isShareMenuOpen, setIsShareMenuOpen] = useState(false);
  const [isShareCopied, setIsShareCopied] = useState(false);
  const [isGithubMenuOpen, setIsGithubMenuOpen] = useState<boolean>(false);
  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState<boolean>(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isOtherMenuOpen, setIsOtherMenuOpen] = useState(false);
  const [shareImportText, setShareImportText] = useState("");
  const [isShareImportOpen, setIsShareImportOpen] = useState(false);
  const [shareImportPreview, setShareImportPreview] = useState<SharePayload | null>(null);
  const [shareImportError, setShareImportError] = useState(false);
  const [shareImportPasteError, setShareImportPasteError] = useState(false);
  const [shareImportShake, setShareImportShake] = useState(0);
  const [shareImportDone, setShareImportDone] = useState(false);
  const [toastMessage, setToastMessage] = useState<
    "shareLinkCopiedToast" | "shareLinkLoadedToast" | null
  >(null);
  const [excludedWeapons, setExcludedWeapons] = useState<string[]>([]);
  const [templates, setTemplates] = useState<PlayerTemplate[]>([]);
  const [lotteryTemplates, setLotteryTemplates] = useState<LotterySettingsTemplate[]>([]);
  const [templateName, setTemplateName] = useState("");
  const [templateKind, setTemplateKind] = useState<"players" | "lottery">("players");
  const [animationEnabled, setAnimationEnabled] = useState(false);
  const [animationDuration, setAnimationDuration] = useState(1200);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [soundVolume, setSoundVolume] = useState(0.7);
  const [showWeaponFurigana, setShowWeaponFurigana] = useState(true);
  const [persistPlayers, setPersistPlayers] = useState(false);
  const [isRolling, setIsRolling] = useState(false);
  const [isResultLocked, setIsResultLocked] = useState(false);
  const [isUnlockHolding, setIsUnlockHolding] = useState(false);
  const [showUnlockHint, setShowUnlockHint] = useState(false);
  const [lockButtonShake, setLockButtonShake] = useState(0);
  const [expandedTemplateIds, setExpandedTemplateIds] = useState<string[]>([]);
  const [_editingTemplateId, _setEditingTemplateId] = useState<string | null>(null);
  const [detailSection, setDetailSection] = useState<
    "excluded" | "players" | "templates" | "animation" | "updates"
  >("excluded");
  const language = i18n.language === "en" ? "en" : "ja";
  const [shareFormat, setShareFormat] = useState<"markdown" | "plain">("markdown");
  const leftPanelRef = usePanelRef();
  const historyButtonRef = useRef<HTMLButtonElement>(null);
  const historyMenuRef = useRef<HTMLDivElement>(null);
  const historySheetRef = useRef<HTMLDivElement>(null);
  const shareButtonRef = useRef<HTMLDivElement>(null);
  const shareMenuRef = useRef<HTMLDivElement>(null);
  const githubButtonRef = useRef<HTMLDivElement>(null);
  const githubMenuRef = useRef<HTMLDivElement>(null);
  const languageButtonRef = useRef<HTMLDivElement>(null);
  const languageMenuRef = useRef<HTMLDivElement>(null);
  const otherMenuRef = useRef<HTMLDivElement>(null);
  const rollingTimerRef = useRef<number | null>(null);
  const rollingFinalTimerRef = useRef<number | null>(null);
  const rollAudioRef = useRef<HTMLAudioElement | null>(null);
  const resultAudioRef = useRef<HTMLAudioElement | null>(null);
  const detailSettingsLoadedRef = useRef(false);
  const shareUrlCacheRef = useRef(new Map<string, Promise<string>>());
  const toastTimerRef = useRef<number | null>(null);
  const unlockHoldTimerRef = useRef<number | null>(null);
  const unlockHintTimerRef = useRef<number | null>(null);
  const unlockHoldCompletedRef = useRef(false);

  // Electron環境検出
  const isElectron =
    typeof window !== "undefined" &&
    (navigator.userAgent.includes("Electron") || !!window.electronAPI);

  const isPortable = Boolean(window.electron?.isPortable);

  // macOS判定（ウィンドウコントロールの位置が左か右かの判断に使用）
  const isMac = typeof window !== "undefined" && navigator.userAgent.includes("Macintosh");

  // アップデート関連State
  const [updateStatus, setUpdateStatus] = useState<
    "idle" | "checking" | "available" | "downloading" | "downloaded" | "not-available" | "error"
  >("idle");
  const [updateVersion, setUpdateVersion] = useState<string | null>(null);
  const [downloadProgress, setDownloadProgress] = useState<number>(0);
  const [updateErrorMsg, setUpdateErrorMsg] = useState<string | null>(null);
  const [autoDownloadUpdates, setAutoDownloadUpdates] = useState<boolean>(() => {
    if (typeof localStorage === "undefined") return true;
    const saved = localStorage.getItem("spla3-auto-download-updates");
    return saved !== null ? saved === "true" : true;
  });
  const [updateCheckInterval, setUpdateCheckInterval] = useState<number>(() => {
    if (typeof localStorage === "undefined") return 4;
    const saved = localStorage.getItem("spla3-update-check-interval");
    return saved !== null ? Number(saved) : 4;
  });

  useEffect(() => {
    if (!window.electronAPI) return;

    window.electronAPI.setAutoDownload(autoDownloadUpdates);
    window.electronAPI.setCheckInterval(updateCheckInterval);

    const unsubChecking = window.electronAPI.onCheckingForUpdate(() => {
      setUpdateStatus("checking");
    });
    const unsubAvailable = window.electronAPI.onUpdateAvailable((info) => {
      setUpdateStatus("available");
      setUpdateVersion(info.version);
    });
    const unsubNotAvailable = window.electronAPI.onUpdateNotAvailable(() => {
      setUpdateStatus("not-available");
      window.setTimeout(() => {
        setUpdateStatus((prev) => (prev === "not-available" ? "idle" : prev));
      }, 5000);
    });
    const unsubProgress = window.electronAPI.onDownloadProgress((progress) => {
      setUpdateStatus("downloading");
      setDownloadProgress(Math.round(progress.percent));
    });
    const unsubDownloaded = window.electronAPI.onUpdateDownloaded((info) => {
      setUpdateStatus("downloaded");
      setUpdateVersion(info.version);
    });
    const unsubError = window.electronAPI.onUpdateError((error) => {
      setUpdateStatus("error");
      setUpdateErrorMsg(error);
      window.setTimeout(() => {
        setUpdateStatus((prev) => (prev === "error" ? "idle" : prev));
      }, 7000);
    });

    return () => {
      unsubChecking();
      unsubAvailable();
      unsubNotAvailable();
      unsubProgress();
      unsubDownloaded();
      unsubError();
    };
  }, [autoDownloadUpdates, updateCheckInterval]);

  /** 抽選条件＋結果から共有トークンURLを得る。同じペイロードは1回の生成に抑える */
  const createShareUrl = useCallback((): Promise<string> => {
    const payload: SharePayload = {
      categories: selectedCategories,
      subspecies: selectedSubspecies,
      allowDuplicates,
      rule: lotteryRule,
      players,
      results,
      excludedWeapons,
    };
    const key = JSON.stringify(payload);
    const cached = shareUrlCacheRef.current.get(key);
    if (cached) return cached;
    const promise = (async () => {
      const origin = `${window.location.origin}${window.location.pathname}`;
      return `${origin}?s=${await encodeShareToken(payload)}`;
    })();
    shareUrlCacheRef.current.set(key, promise);
    if (shareUrlCacheRef.current.size > 50) {
      const firstKey = shareUrlCacheRef.current.keys().next().value;
      if (firstKey !== undefined) shareUrlCacheRef.current.delete(firstKey);
    }
    return promise;
  }, [
    selectedCategories,
    selectedSubspecies,
    allowDuplicates,
    lotteryRule,
    players,
    results,
    excludedWeapons,
  ]);

  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem("spla3-detail-settings");
      if (savedSettings) {
        const settings = JSON.parse(savedSettings) as Partial<{
          excludedWeapons: string[];
          templates: PlayerTemplate[];
          lotteryTemplates?: LotterySettingsTemplate[];
          animationEnabled: boolean;
          animationDuration: number;
          soundEnabled: boolean;
          soundVolume: number;
          showWeaponFurigana: boolean;
          detailSection: "excluded" | "players" | "templates" | "animation";
          persistPlayers: boolean;
          savedPlayers: Player[];
        }>;
        setExcludedWeapons(settings.excludedWeapons ?? []);
        setTemplates(settings.templates ?? []);
        setLotteryTemplates(settings.lotteryTemplates ?? []);
        setAnimationEnabled(settings.animationEnabled ?? false);
        setAnimationDuration(settings.animationDuration ?? 1200);
        setSoundEnabled(settings.soundEnabled ?? false);
        setSoundVolume(settings.soundVolume ?? 0.7);
        setShowWeaponFurigana(settings.showWeaponFurigana ?? true);
        setDetailSection(settings.detailSection ?? "excluded");
        setPersistPlayers(settings.persistPlayers ?? false);
        if (
          settings.persistPlayers &&
          Array.isArray(settings.savedPlayers) &&
          settings.savedPlayers.length > 0
        ) {
          setPlayers(settings.savedPlayers);
        }
      }
      detailSettingsLoadedRef.current = true;
      // 共有URLの復元（?s= トークン / ?share= 旧形式）
      {
        const params = new URLSearchParams(window.location.search);
        const tokenParam = params.get("s");
        const shareParam = params.get("share");
        if (tokenParam || shareParam) {
          void (async () => {
            try {
              let shared: SharePayload | null = null;
              if (tokenParam) {
                shared = await decodeShareToken(tokenParam);
              } else if (shareParam) {
                shared = JSON.parse(decodeURIComponent(shareParam)) as SharePayload;
              }
              if (shared && Array.isArray(shared.results)) {
                const restoredPlayers =
                  Array.isArray(shared.players) && shared.players.length > 0
                    ? shared.players
                    : shared.results.map((r) => r.player);
                setSelectedCategories(shared.categories ?? [...WEAPON_CATEGORIES]);
                setSelectedSubspecies(shared.subspecies ?? [...SUBSPECIES_TYPES]);
                setAllowDuplicates(shared.allowDuplicates ?? false);
                setLotteryRule(shared.rule ?? "random");
                if (restoredPlayers.length > 0) {
                  setPlayers(restoredPlayers);
                }
                setResults(shared.results);
                setExcludedWeapons(shared.excludedWeapons ?? []);
                const cleanUrl = `${window.location.pathname}${window.location.hash}`;
                window.history.replaceState({}, "", cleanUrl);
              }
            } catch {
              // 不正な共有URLは通常起動として扱う
            }
          })();
        }
        const saved = localStorage.getItem("spla3-lottery-history");
        if (saved) {
          setHistory(JSON.parse(saved) as LotteryHistory[]);
        }
      }
    } catch {
      // 保存データが壊れていてもアプリはそのまま利用できる
    }
  }, []);

  useEffect(() => {
    const rollAudio = new Audio("./audio/lottery_roll.mp3");
    const resultAudio = new Audio("./audio/lottery_result.mp3");
    rollAudio.preload = "auto";
    resultAudio.preload = "auto";
    rollAudioRef.current = rollAudio;
    resultAudioRef.current = resultAudio;
    return () => {
      rollAudio.pause();
      resultAudio.pause();
      rollAudioRef.current = null;
      resultAudioRef.current = null;
    };
  }, []);

  // 抽選結果がある場合、共有URLを事前生成しておく（共有操作を即座に完了させる）
  useEffect(() => {
    if (results.length === 0) return;
    void createShareUrl();
  }, [results, createShareUrl]);

  // 共有メニューを開いたときも即座にURLを生成する
  useEffect(() => {
    if (!isShareMenuOpen || results.length === 0) return;
    void createShareUrl();
  }, [isShareMenuOpen, results, createShareUrl]);

  useEffect(() => {
    if (!detailSettingsLoadedRef.current) return;
    const saveTimer = window.setTimeout(() => {
      localStorage.setItem(
        "spla3-detail-settings",
        JSON.stringify({
          excludedWeapons,
          templates,
          lotteryTemplates,
          animationEnabled,
          animationDuration,
          soundEnabled,
          soundVolume,
          showWeaponFurigana,
          detailSection,
          persistPlayers,
          savedPlayers: persistPlayers ? players : undefined,
        }),
      );
    }, 0);
    return () => window.clearTimeout(saveTimer);
  }, [
    excludedWeapons,
    templates,
    lotteryTemplates,
    animationEnabled,
    animationDuration,
    soundEnabled,
    soundVolume,
    showWeaponFurigana,
    detailSection,
    persistPlayers,
    players,
  ]);

  useEffect(() => {
    if (!isHistoryOpen) return;

    const handleOutsidePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        historyButtonRef.current?.contains(target) ||
        historyMenuRef.current?.contains(target) ||
        historySheetRef.current?.contains(target)
      ) {
        return;
      }
      setIsHistoryOpen(false);
    };

    document.addEventListener("pointerdown", handleOutsidePointerDown);
    return () => document.removeEventListener("pointerdown", handleOutsidePointerDown);
  }, [isHistoryOpen]);

  useEffect(() => {
    if (!isShareMenuOpen) return;
    const handleOutsidePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (shareButtonRef.current?.contains(target) || shareMenuRef.current?.contains(target))
        return;
      setIsShareMenuOpen(false);
    };
    document.addEventListener("pointerdown", handleOutsidePointerDown);
    return () => document.removeEventListener("pointerdown", handleOutsidePointerDown);
  }, [isShareMenuOpen]);

  useEffect(() => {
    if (!isGithubMenuOpen) return;

    const handleOutsidePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (githubButtonRef.current?.contains(target) || githubMenuRef.current?.contains(target)) {
        return;
      }
      setIsGithubMenuOpen(false);
    };

    document.addEventListener("pointerdown", handleOutsidePointerDown);
    return () => document.removeEventListener("pointerdown", handleOutsidePointerDown);
  }, [isGithubMenuOpen]);

  useEffect(() => {
    if (!isLanguageMenuOpen) return;

    const handleOutsidePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        languageButtonRef.current?.contains(target) ||
        languageMenuRef.current?.contains(target)
      ) {
        return;
      }
      setIsLanguageMenuOpen(false);
    };

    document.addEventListener("pointerdown", handleOutsidePointerDown);
    return () => document.removeEventListener("pointerdown", handleOutsidePointerDown);
  }, [isLanguageMenuOpen]);

  useEffect(() => {
    if (!isOtherMenuOpen) return;
    const handleOutside = (event: PointerEvent) => {
      if (!otherMenuRef.current?.contains(event.target as Node)) setIsOtherMenuOpen(false);
    };
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, [isOtherMenuOpen]);

  useEffect(
    () => () => {
      if (rollingTimerRef.current !== null) window.clearInterval(rollingTimerRef.current);
      if (rollingFinalTimerRef.current !== null) window.clearTimeout(rollingFinalTimerRef.current);
    },
    [],
  );

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    document.title = t("title");
  }, [t]);

  const saveHistory = useCallback(
    (newResults: PlayerResult[]) => {
      const nextHistory: LotteryHistory[] = [
        {
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
          results: newResults,
          categories: selectedCategories,
          subspecies: selectedSubspecies,
          allowDuplicates,
          rule: lotteryRule,
        },
        ...history,
      ].slice(0, 10);
      setHistory(nextHistory);
      localStorage.setItem("spla3-lottery-history", JSON.stringify(nextHistory));
    },
    [allowDuplicates, history, lotteryRule, selectedCategories, selectedSubspecies],
  );

  const togglePanel = () => {
    const panel = leftPanelRef.current;
    if (!panel) {
      return;
    }
    if (panel.isCollapsed()) {
      panel.expand();
      setIsCollapsed(false);
    } else {
      panel.collapse();
      setIsCollapsed(true);
    }
  };

  // 条件に合うブキの総数と、不足しているかの判定
  const availableWeaponCount = ALL_WEAPONS.filter((w) => {
    if (!selectedCategories.includes(w.category)) {
      return false;
    }
    if (excludedWeapons.includes(w.name)) return false;
    if (w.subspeciesType) {
      return selectedSubspecies.includes(w.subspeciesType);
    }
    return true;
  }).length;
  const availableCategoryCount = new Set(
    ALL_WEAPONS.filter((w) => {
      if (!selectedCategories.includes(w.category)) return false;
      if (excludedWeapons.includes(w.name)) return false;
      return !w.subspeciesType || selectedSubspecies.includes(w.subspeciesType);
    }).map((w) => w.category),
  ).size;

  const isShortage =
    lotteryRule === "variety"
      ? availableCategoryCount < players.length
      : allowDuplicates
        ? availableWeaponCount === 0
        : availableWeaponCount < players.length;

  const addPlayer = () => {
    if (players.length >= 8) {
      return;
    }
    const nextNumber = players.length + 1;
    setPlayers((prev) => [
      ...prev,
      { id: crypto.randomUUID(), name: `${t("player")}${nextNumber}` },
    ]);
  };

  const removePlayer = (id: string) => {
    if (players.length <= 1) {
      return;
    }
    setPlayers((prev) => prev.filter((p) => p.id !== id));
  };

  const updatePlayerName = (id: string, newName: string) => {
    setPlayers((prev) => prev.map((p) => (p.id === id ? { ...p, name: newName } : p)));
  };

  const toggleCategory = (category: WeaponCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category],
    );
  };

  const toggleSubspecies = (subspecies: SubspeciesType) => {
    setSelectedSubspecies((prev) =>
      prev.includes(subspecies) ? prev.filter((c) => c !== subspecies) : [...prev, subspecies],
    );
  };

  const selectAll = () => setSelectedCategories([...WEAPON_CATEGORIES]);
  const clearAll = () => setSelectedCategories([]);

  const playLotterySound = useCallback(
    (isFinal = false) => {
      if (!soundEnabled) return;
      const audio = isFinal ? resultAudioRef.current : rollAudioRef.current;
      if (!audio) return;
      audio.volume = soundVolume;
      audio.currentTime = 0;
      void audio.play().catch(() => {
        // ブラウザの自動再生制限などで再生できない場合は無視する
      });
    },
    [soundEnabled, soundVolume],
  );

  const stopLotteryRollSound = useCallback(() => {
    const audio = rollAudioRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
  }, []);

  const handleDraw = useCallback(() => {
    if (isResultLocked) return;
    const makeResults = (): PlayerResult[] => {
      const drawnWeapons = drawWeapons({
        categories: selectedCategories,
        subspecies: selectedSubspecies,
        count: players.length,
        allowDuplicates,
        rule: lotteryRule,
        excludedWeapons,
      });
      return players.map((player, index) => ({
        player,
        weapon: drawnWeapons[index] ?? null,
      }));
    };
    const finishRoll = (finalResults: PlayerResult[]) => {
      if (rollingTimerRef.current !== null) window.clearInterval(rollingTimerRef.current);
      if (rollingFinalTimerRef.current !== null) {
        window.clearTimeout(rollingFinalTimerRef.current);
      }
      rollingTimerRef.current = null;
      rollingFinalTimerRef.current = null;
      setResults(finalResults);
      saveHistory(finalResults);
      stopLotteryRollSound();
      playLotterySound(true);
      setIsRolling(false);
    };
    if (isRolling) {
      finishRoll(makeResults());
      return;
    }
    if (!animationEnabled || animationDuration <= 0) {
      const newResults = makeResults();
      setResults(newResults);
      saveHistory(newResults);
      if (animationEnabled && animationDuration <= 0) playLotterySound(true);
      return;
    }
    setIsRolling(true);
    playLotterySound();
    rollingTimerRef.current = window.setInterval(() => {
      setResults(makeResults());
    }, 80);
    rollingFinalTimerRef.current = window.setTimeout(() => {
      rollingFinalTimerRef.current = null;
      finishRoll(makeResults());
    }, animationDuration);
  }, [
    allowDuplicates,
    animationDuration,
    animationEnabled,
    excludedWeapons,
    isRolling,
    isResultLocked,
    lotteryRule,
    players,
    saveHistory,
    selectedCategories,
    selectedSubspecies,
    playLotterySound,
    stopLotteryRollSound,
  ]);

  const restoreHistory = (item: LotteryHistory) => {
    setResults(item.results);
    setIsResultLocked(false);
    const restoredPlayers = item.results.map((r) => r.player);
    if (restoredPlayers.length > 0) {
      setPlayers(restoredPlayers);
    }
    setSelectedCategories(item.categories ?? [...WEAPON_CATEGORIES]);
    setSelectedSubspecies(item.subspecies ?? [...SUBSPECIES_TYPES]);
    setAllowDuplicates(item.allowDuplicates ?? false);
    setLotteryRule(item.rule ?? "random");
    setIsHistoryOpen(false);
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("spla3-lottery-history");
  };

  // Enterキーでも抽選できるようにする
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key !== "Enter" ||
        isShortage ||
        isResultLocked ||
        event.target instanceof HTMLButtonElement
      ) {
        return;
      }
      event.preventDefault();
      handleDraw();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isShortage, isResultLocked, handleDraw]);

  // プレイヤーごとの個別再抽選
  const handleRedrawSingle = (playerId: string) => {
    if (isResultLocked) return;
    let pool = ALL_WEAPONS.filter((w) => {
      if (!selectedCategories.includes(w.category)) {
        return false;
      }
      if (excludedWeapons.includes(w.name)) return false;
      if (w.subspeciesType) {
        return selectedSubspecies.includes(w.subspeciesType);
      }
      return true;
    });

    const otherResults = results.filter((r) => r.player.id !== playerId && r.weapon !== null);

    // バラエティルールのときは、他のプレイヤーが使用しているカテゴリを除外
    if (lotteryRule === "variety") {
      const otherCategories = new Set(otherResults.map((r) => r.weapon?.category));
      pool = pool.filter((w) => !otherCategories.has(w.category));
    }

    // ブキ種抽演出（全員同一カテゴリ）ルールのときは、他プレイヤーが使用しているカテゴリに限定
    if (lotteryRule === "categoryRandom") {
      const currentCategory = otherResults[0]?.weapon?.category;
      if (currentCategory) {
        pool = pool.filter((w) => w.category === currentCategory);
      }
    }

    // 被りなし設定の場合は、他のプレイヤーが現在持っているブキを除外
    const otherAssignedNames = allowDuplicates ? [] : otherResults.map((r) => r.weapon?.name);

    const availablePool = pool.filter((w) => !otherAssignedNames.includes(w.name));
    if (availablePool.length === 0) {
      return;
    }

    const randomIndex = Math.floor(Math.random() * availablePool.length);
    const newWeapon = availablePool[randomIndex];

    setResults((prev) =>
      prev.map((r) => (r.player.id === playerId ? { ...r, weapon: newWeapon } : r)),
    );
  };

  // シェア用テキストの生成（共有URLは非同期で解決する）
  const generateShareText = async () => {
    if (results.length === 0) return "";
    const shareLink = await createShareUrl();
    const lines = results.map(({ player, weapon }, index) => {
      const pName = player.name || `${t("player")} ${index + 1}`;
      if (!weapon) {
        return shareFormat === "markdown"
          ? `- **${pName}**：${t("none")}`
          : `${pName}: ${t("none")}`;
      }
      const sub = weapon.subspeciesType
        ? `・${t(`subspeciesCategories.${weapon.subspeciesType}`)}`
        : "";
      const weaponName = language === "ja" ? weapon.name : weapon.nameEn;
      const weaponCategoryName = t(`weaponCategories.${weapon.category}`);

      return shareFormat === "markdown"
        ? `- **${pName}**：${weaponName} (${weaponCategoryName}${sub})`
        : `${pName}: ${weaponName} (${weaponCategoryName}${sub})`;
    });

    if (shareFormat === "markdown") {
      return `## ${t("resultTitleLong")}\n\n${lines.join("\n")}\n\n[結果と抽選条件を見る](${shareLink})`;
    }
    return `${t("resultTitleLong")}\n${lines.join("\n")}\n\n結果と抽選条件を見る: ${shareLink}`;
  };

  const handleShareLink = async () => {
    const url = await createShareUrl();
    if (navigator.share) {
      try {
        await navigator.share({
          title: t("title"),
          text: t("shareDescription"),
          url,
        });
        setIsShareMenuOpen(false);
        return;
      } catch {
        // キャンセル時はメニューを開いたままにする
      }
    }
    await navigator.clipboard.writeText(url);
    setIsShareCopied(true);
    showToast("shareLinkCopiedToast");
    window.setTimeout(() => setIsShareCopied(false), 2000);
  };

  const handleCopyShareLink = async () => {
    await navigator.clipboard.writeText(await createShareUrl());
    setIsShareCopied(true);
    showToast("shareLinkCopiedToast");
    window.setTimeout(() => setIsShareCopied(false), 2000);
  };

  const showToast = (message: "shareLinkCopiedToast" | "shareLinkLoadedToast") => {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    setToastMessage(message);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2800);
  };

  // クリップボードへコピー
  const handleCopy = async () => {
    const text = await generateShareText();
    if (!text) {
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch {
      // コピー失敗時のフォールバック（何もしない）
    }
  };

  // X（Twitter）でシェア
  const handleShareTwitter = async () => {
    const text = await generateShareText();
    if (!text) {
      return;
    }
    const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(tweetUrl, "_blank", "noopener,noreferrer");
  };

  const handleDownloadImage = () => {
    if (results.length === 0 || isImageSaving) return;
    setIsImageSaving(true);

    const canvas = document.createElement("canvas");
    const scale = 2;
    const width = 900;
    const cardHeight = 92;
    const height = 150 + results.length * cardHeight + 54;
    canvas.width = width * scale;
    canvas.height = height * scale;
    const context = canvas.getContext("2d");
    if (!context) {
      setIsImageSaving(false);
      return;
    }
    context.scale(scale, scale);
    const imageFont = language === "ja" ? "'Zen Kaku Gothic New'" : "Inter";
    context.fillStyle = "#0f172a";
    context.fillRect(0, 0, width, height);
    context.fillStyle = "#FEFD4A";
    context.font = `900 34px ${imageFont}, sans-serif`;
    context.fillText(t("resultTitleShort"), 48, 62);
    context.fillStyle = "#94a3b8";
    context.font = `600 16px 'Google Sans Code', sans-serif`;
    context.fillText(new Date().toLocaleString("ja-JP"), 48, 92);

    results.forEach(({ player, weapon }, index) => {
      const y = 124 + index * cardHeight;
      context.fillStyle = "#26105f";
      context.beginPath();
      context.roundRect(40, y, width - 80, 72, 16);
      context.fill();
      context.fillStyle = "#6A46FE";
      context.beginPath();
      context.roundRect(56, y + 12, 270, 48, 12);
      context.fill();
      context.fillStyle = "#ffffff";
      context.font = `700 22px 'Google Sans Code', 'LINE Seed JP', sans-serif`;
      context.fillText(`#${index + 1} ${player.name || `${t("player")} ${index + 1}`}`, 74, y + 43);
      context.fillStyle = "#FEFD4A";
      context.font = `700 18px ${imageFont}, sans-serif`;
      context.fillText(t(`weaponCategories.${weapon?.category}`) ?? t("none"), 350, y + 31);
      context.fillStyle = "#ffffff";
      context.font =
        language === "ja" ? `700 24px 'LINE Seed JP', sans-serif` : `700 24px 'Inter', sans-serif`;
      const weaponName = (language === "ja" ? weapon?.name : weapon?.nameEn) ?? t("noMatchWeapons");
      context.fillText(weaponName, 350, y + 57);
      if (weapon?.ruby) {
        const rubyIndex = weaponName.indexOf(weapon.ruby.target);
        if (rubyIndex >= 0) {
          const prefixWidth = context.measureText(weaponName.slice(0, rubyIndex)).width;
          const targetWidth = context.measureText(weapon.ruby.target).width;
          context.font = `600 12px 'LINE Seed JP', sans-serif`;
          context.fillStyle = "#FEFD4A";
          const rubyWidth = context.measureText(weapon.ruby.text).width;
          context.fillText(
            weapon.ruby.text,
            350 + prefixWidth + (targetWidth - rubyWidth) / 2,
            y + 72,
          );
        }
      }
    });

    const link = document.createElement("a");
    link.download = `spla3-lottery-${new Date().toISOString().slice(0, 10)}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    setIsImageSaving(false);
  };

  // シェアボタングループ
  const renderShareButtons = () => (
    <div className="result-actions-container rounded-xl border border-slate-700 bg-slate-900/70 p-1.5">
      <div className="result-actions-toolbar">
        <div className="result-copy-format">
          <button
            type="button"
            onClick={handleCopy}
            title={t("copyResultDesc")}
            className="result-action-button result-action-copy rounded-lg bg-slate-800 px-4 text-xs font-bold text-slate-300 shadow-sm transition hover:bg-slate-700 active:scale-95 font-button cursor-pointer"
          >
            {isCopied ? (
              <>
                <lucideReact.Check className="result-action-icon h-3.5 w-3.5 text-emerald-400" />
                <span
                  className={`text-emerald-500 ${language === "ja" ? "font-app-ja" : "font-app-en"}`}
                >
                  {t("copied")}
                </span>
              </>
            ) : (
              <>
                <lucideReact.Copy className="result-action-icon h-3.5 w-3.5 text-slate-400" />
                <span className={language === "ja" ? "font-app-ja" : "font-app-en"}>
                  {t("copyResult")}
                </span>
              </>
            )}
          </button>
          <div className="result-action-formats flex shrink-0 items-center rounded-lg bg-slate-800 p-0.5 text-[11px] font-bold font-button">
            {(["markdown", "plain"] as const).map((format) => (
              <button
                key={format}
                type="button"
                onClick={() => setShareFormat(format)}
                className={`result-action-format-choice rounded-md transition cursor-pointer ${
                  shareFormat === format
                    ? "bg-[#FEFD4A] text-slate-900 shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {format === "markdown" ? t("markdown") : t("plain")}
              </button>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={handleShareTwitter}
          title={t("postDesc")}
          className="result-action-button result-action-post rounded-lg bg-slate-800 px-3 text-xs font-bold text-slate-300 transition hover:bg-slate-700 hover:text-white active:scale-95 font-button cursor-pointer"
        >
          <svg
            aria-hidden="true"
            className="result-action-icon h-3 w-3 fill-current"
            viewBox="0 0 24 24"
          >
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
          <span>{t("post")}</span>
        </button>
        <button
          type="button"
          onClick={handleDownloadImage}
          title={t("saveImageDesc")}
          className="result-action-button result-action-save max-lg:hidden rounded-lg bg-[#6A46FE] px-3 text-xs font-bold text-white transition hover:bg-[#6A46FE] active:scale-95 font-button cursor-pointer"
        >
          <lucideReact.ImageDown className="result-action-icon h-3.5 w-3.5" />
          <span>{isImageSaving ? "Saving…" : t("saveImage")}</span>
        </button>
      </div>
    </div>
  );

  const renderHistoryContent = () => (
    <div className="space-y-2">
      {history.length === 0 ? (
        <p className="py-4 text-center text-xs text-slate-500">{t("noHistory")}</p>
      ) : (
        history.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => restoreHistory(item)}
            className="w-full rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-2 text-left transition hover:border-[#6A46FE] hover:bg-[#6A46FE]/20 cursor-pointer"
          >
            <span className="block text-[11px] text-slate-400">
              {new Date(item.createdAt).toLocaleString("ja-JP")}
            </span>
            <span className="block text-[11px] text-[#FEFD4A]">
              {item.rule === "categoryRandom"
                ? t("categoryRandom")
                : item.rule === "variety"
                  ? t("variety")
                  : `${t("random")}${item.allowDuplicates ? t("duplicateOn") : t("duplicateOff")}`}
            </span>
            <span className="block truncate text-xs font-bold text-white">
              {item.results
                .map(
                  (result) =>
                    (language === "ja" ? result.weapon?.name : result.weapon?.nameEn) ?? t("none"),
                )
                .join(" ／ ")}
            </span>
          </button>
        ))
      )}
      {history.length > 0 && (
        <div className="sticky -bottom-4 z-10 -mx-4 -mb-6 mt-3 bg-slate-900 px-4 pb-6 pt-3">
          <button
            type="button"
            onClick={clearHistory}
            className="w-full rounded-2xl bg-[#6A46FE] py-3.5 text-sm font-black text-slate-100 shadow-lg transition hover:bg-rose-400/90 cursor-pointer"
          >
            {t("deleteHistory")}
          </button>
        </div>
      )}
    </div>
  );

  function WeaponName({ weapon, muted = false }: { weapon: LotteryWeapon; muted?: boolean }) {
    if (language === "en") {
      return (
        <span className={`inline-block ${muted ? "text-slate-500" : ""}`}>{weapon.nameEn}</span>
      );
    }

    if (!weapon.ruby || !showWeaponFurigana) {
      return <span className={`inline-block ${muted ? "text-slate-500" : ""}`}>{weapon.name}</span>;
    }

    const { target, text } = weapon.ruby;
    const parts = weapon.name.split(target);

    return (
      <span className={`inline-block ${muted ? "text-slate-500" : ""}`}>
        {parts[0]}
        <ruby>
          {target}
          <rt
            className={`text-xs font-normal select-none ${muted ? "text-slate-500" : "text-[#FEFD4A]"}`}
          >
            {text}
          </rt>
        </ruby>
        {parts[1]}
      </span>
    );
  }

  const importShareLink = async () => {
    setShareImportError(false);
    setShareImportDone(false);
    try {
      const input = shareImportText.trim();
      let token: string | null = null;
      let legacy: string | null = null;
      try {
        const parsedUrl = new URL(input, window.location.origin);
        token = parsedUrl.searchParams.get("s");
        legacy = parsedUrl.searchParams.get("share");
      } catch {
        // 下で形式不正として扱う
      }
      let shared: SharePayload | null = null;
      if (token) {
        shared = await decodeShareToken(token);
      } else if (legacy) {
        shared = JSON.parse(decodeURIComponent(legacy)) as SharePayload;
      }
      if (!shared || !Array.isArray(shared.results)) throw new Error("Invalid share link");
      setShareImportPreview(shared);
      closeShareImport();
    } catch {
      setShareImportError(true);
      setShareImportShake((count) => count + 1);
    }
  };

  const closeShareImport = () => {
    setShareImportText("");
    setShareImportError(false);
    setShareImportPasteError(false);
    setIsShareImportOpen(false);
  };

  const applyShareImportPreview = () => {
    if (!shareImportPreview) return;
    const shared = shareImportPreview;
    const restoredPlayers =
      Array.isArray(shared.players) && shared.players.length > 0
        ? shared.players
        : shared.results.map((result) => result.player);
    setSelectedCategories(shared.categories ?? [...WEAPON_CATEGORIES]);
    setSelectedSubspecies(shared.subspecies ?? [...SUBSPECIES_TYPES]);
    setAllowDuplicates(shared.allowDuplicates ?? false);
    setLotteryRule(shared.rule ?? "random");
    if (restoredPlayers.length > 0) setPlayers(restoredPlayers);
    setResults(shared.results);
    setIsResultLocked(false);
    setExcludedWeapons(shared.excludedWeapons ?? []);
    setShareImportPreview(null);
    setShareImportDone(true);
    showToast("shareLinkLoadedToast");
  };

  const pasteShareLink = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setShareImportText(text.trim());
      setShareImportError(false);
      setShareImportPasteError(false);
    } catch {
      setShareImportPasteError(true);
    }
  };

  useEffect(() => {
    if (!shareImportDone) return;
    const timer = window.setTimeout(() => setShareImportDone(false), 2500);
    return () => window.clearTimeout(timer);
  }, [shareImportDone]);

  useEffect(
    () => () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    },
    [],
  );

  const showUnlockHintMessage = () => {
    setShowUnlockHint(true);
    setLockButtonShake((count) => count + 1);
    if (unlockHintTimerRef.current !== null) {
      window.clearTimeout(unlockHintTimerRef.current);
    }
    unlockHintTimerRef.current = window.setTimeout(() => {
      setShowUnlockHint(false);
      unlockHintTimerRef.current = null;
    }, 2600);
  };

  const startUnlockHold = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!isResultLocked || isRolling) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    unlockHoldCompletedRef.current = false;
    setShowUnlockHint(false);
    if (unlockHintTimerRef.current !== null) {
      window.clearTimeout(unlockHintTimerRef.current);
      unlockHintTimerRef.current = null;
    }
    setIsUnlockHolding(true);
    unlockHoldTimerRef.current = window.setTimeout(() => {
      unlockHoldTimerRef.current = null;
      unlockHoldCompletedRef.current = true;
      setIsResultLocked(false);
      setIsUnlockHolding(false);
      setShowUnlockHint(false);
      if (unlockHintTimerRef.current !== null) {
        window.clearTimeout(unlockHintTimerRef.current);
        unlockHintTimerRef.current = null;
      }
    }, 1200);
  };

  const finishUnlockHold = () => {
    if (unlockHoldTimerRef.current === null) {
      if (unlockHoldCompletedRef.current) {
        window.setTimeout(() => {
          unlockHoldCompletedRef.current = false;
        }, 0);
      }
      return;
    }
    if (unlockHoldTimerRef.current !== null) {
      window.clearTimeout(unlockHoldTimerRef.current);
      unlockHoldTimerRef.current = null;
      setIsUnlockHolding(false);
      showUnlockHintMessage();
    }
  };

  const cancelUnlockHold = () => {
    if (unlockHoldTimerRef.current !== null) {
      window.clearTimeout(unlockHoldTimerRef.current);
      unlockHoldTimerRef.current = null;
    }
    setIsUnlockHolding(false);
    unlockHoldCompletedRef.current = false;
  };

  const handleLockButtonClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    if (unlockHoldCompletedRef.current) {
      unlockHoldCompletedRef.current = false;
      return;
    }
    if (isResultLocked) {
      if (event.detail === 0) showUnlockHintMessage();
      return;
    }
    setIsResultLocked(true);
    setShowUnlockHint(false);
    if (unlockHintTimerRef.current !== null) {
      window.clearTimeout(unlockHintTimerRef.current);
      unlockHintTimerRef.current = null;
    }
  };

  const renderResultLockButton = (size: "mobile" | "desktop") => (
    <div className="relative shrink-0">
      {showUnlockHint && isResultLocked && (
        <div
          key={lockButtonShake}
          role="status"
          className={`unlock-hint-lifecycle pointer-events-none z-100 mb-2 w-max max-w-56 rounded-xl bg-[#FEFD4A] px-3 py-2 text-center text-xs font-bold text-slate-900 shadow-lg ${size === "mobile" ? "fixed bottom-20 right-4" : "absolute bottom-full left-0"}`}
          onAnimationEnd={(event) => {
            if (event.animationName === "unlock-hint-lifecycle") setShowUnlockHint(false);
          }}
        >
          {t("holdToUnlockHint")}
          <span
            className={`absolute -bottom-1 h-2.5 w-2.5 rotate-45 bg-[#FEFD4A] ${size === "mobile" ? "right-6" : "left-6"}`}
          />
        </div>
      )}
      <button
        type="button"
        aria-label={t(isResultLocked ? "unlockResult" : "lockResult")}
        aria-pressed={isResultLocked}
        title={t(isResultLocked ? "unlockResult" : "lockResult")}
        disabled={results.length === 0 || isRolling}
        onClick={handleLockButtonClick}
        onPointerDown={startUnlockHold}
        onPointerUp={finishUnlockHold}
        onPointerCancel={cancelUnlockHold}
        onContextMenu={(event) => event.preventDefault()}
        onDragStart={(event) => event.preventDefault()}
        key={lockButtonShake}
        className={`flex select-none touch-none items-center justify-center gap-2 rounded-2xl shadow-lg transition active:scale-95 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${isResultLocked ? (size === "desktop" ? "h-16 w-32 px-2" : "h-14 w-26 px-2") : size === "desktop" ? "h-16 w-16" : "h-14 w-14"} ${isResultLocked ? "bg-red-300 text-slate-900 hover:bg-red-300" : "border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white"} ${isUnlockHolding ? "lock-hold-fill" : ""} ${showUnlockHint ? "lock-button-shake" : ""}`}
      >
        {isResultLocked ? (
          <>
            <lucideReact.LockKeyhole className="h-6 w-6 shrink-0" />
            <span className="whitespace-pre-line text-[11px] font-bold leading-tight text-center">
              {t("holdToUnlockButton")}
            </span>
          </>
        ) : (
          <lucideReact.LockKeyholeOpen className="h-6 w-6" />
        )}
      </button>
    </div>
  );

  useEffect(
    () => () => {
      if (unlockHoldTimerRef.current !== null) window.clearTimeout(unlockHoldTimerRef.current);
      if (unlockHintTimerRef.current !== null) window.clearTimeout(unlockHintTimerRef.current);
    },
    [],
  );

  // 設定コンポーネント（PC左ペイン・スマホ設定画面・ボトムシートで共通使用）
  const renderSettings = () => (
    <>
      <button
        type="button"
        onClick={() => {
          setShareImportError(false);
          setShareImportDone(false);
          setIsShareImportOpen(true);
        }}
        className={`flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-dashed py-2 text-xs font-bold transition cursor-pointer font-button ${shareImportDone ? "border-emerald-400/60 text-emerald-300" : "border-slate-700 text-slate-400 hover:border-[#FEFD4A]/60 hover:text-[#FEFD4A]"}`}
      >
        <lucideReact.Link2 className="h-4 w-4" />
        <span>{shareImportDone ? t("shareLinkLoadedButton") : t("loadShareLink")}</span>
      </button>

      {/* カテゴリ絞り込み */}
      <section className="bg-slate-800/80 border border-slate-700 rounded-2xl p-5 lg:p-6 shadow-xl">
        <div className="mb-3 flex items-center justify-between gap-3">
          <span className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5 text-sm font-bold text-slate-300 select-none">
            <span>{t("categoryFilter")}</span>
            <span className="whitespace-nowrap text-xs text-[#FEFD4A] bg-[#FEFD4A]/10 px-2 py-0.5 rounded-full font-bold">
              {t("weaponCandiateAmount", { count: availableWeaponCount })}
            </span>
          </span>
          <div className="flex shrink-0 items-center gap-3 text-xs font-button">
            <button
              type="button"
              onClick={selectAll}
              className="text-slate-400 hover:text-[#FEFD4A] enabled:underline cursor-pointer transition disabled:text-slate-600 disabled:cursor-not-allowed"
              disabled={selectedCategories.length === 11}
            >
              {t("selectAll")}
            </button>
            <button
              type="button"
              onClick={clearAll}
              className="text-slate-400 hover:text-[#FEFD4A] enabled:underline cursor-pointer transition disabled:text-slate-600 disabled:cursor-not-allowed"
              disabled={selectedCategories.length === 0}
            >
              {t("clearAll")}
            </button>
          </div>
        </div>

        {/* カテゴリボタン */}
        <div className="flex flex-wrap gap-2">
          {WEAPON_CATEGORIES.map((category) => {
            const isSelected = selectedCategories.includes(category);
            return (
              <button
                key={category}
                type="button"
                onClick={() => toggleCategory(category)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer font-button ${
                  isSelected
                    ? "bg-[#FEFD4A] text-slate-900 shadow-sm"
                    : "bg-[#6A46FE] text-white hover:bg-[#6A46FE] hover:text-white"
                }`}
              >
                {t(`weaponCategories.${category}`)}
              </button>
            );
          })}
        </div>

        {/* 亜種フィルター */}
        <div className="mt-5 pt-4 border-t border-slate-700/60">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-sm font-bold text-slate-300 select-none">
              {t("subspeciesFilter")}
            </span>
            <div className="space-x-3 text-xs font-button">
              <button
                type="button"
                onClick={() => setSelectedSubspecies([...SUBSPECIES_TYPES])}
                className="text-slate-400 hover:text-[#FEFD4A] cursor-pointer enabled:underline transition disabled:text-slate-600 disabled:cursor-not-allowed"
                disabled={selectedSubspecies.length === 6}
              >
                {t("selectAll")}
              </button>
              <button
                type="button"
                onClick={() => setSelectedSubspecies([])}
                className="text-slate-400 hover:text-[#FEFD4A] cursor-pointer enabled:underline transition disabled:text-slate-600 disabled:cursor-not-allowed"
                disabled={selectedSubspecies.length === 0}
              >
                {t("clearAll")}
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {SUBSPECIES_TYPES.map((subspecies) => {
              const isSelected = selectedSubspecies.includes(subspecies);
              return (
                <button
                  key={subspecies}
                  type="button"
                  onClick={() => toggleSubspecies(subspecies)}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer font-button ${
                    isSelected
                      ? "bg-[#FEFD4A] text-slate-900 shadow-sm"
                      : "bg-[#6A46FE] text-white hover:bg-[#6A46FE] hover:text-white"
                  }`}
                >
                  {t(`subspeciesCategories.${subspecies}`)}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* プレイヤー設定エリア */}
      <section className="settings-player-container bg-slate-800/80 border border-slate-700 rounded-2xl p-5 lg:p-6 shadow-xl space-y-4">
        <div>
          <span className="text-sm font-bold text-slate-300 select-none">{t("drawRule")}</span>
          <div className="settings-rule-grid mt-2">
            {(
              [
                ["random", t("random")],
                ["categoryRandom", t("categoryRandom")],
                ["variety", t("variety")],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setLotteryRule(value)}
                className={`settings-rule-button rounded-xl px-3 py-2 text-xs font-bold transition cursor-pointer font-button ${
                  lotteryRule === value
                    ? "bg-[#FEFD4A] text-slate-900 shadow-sm"
                    : "bg-[#6A46FE] text-white hover:bg-[#6A46FE] hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-slate-400">
            {lotteryRule === "categoryRandom"
              ? t("categoryRandomDescription")
              : lotteryRule === "variety"
                ? t("varietyDescription")
                : t("randomDescription")}
          </p>
        </div>
        <div className="settings-player-heading">
          <span className="settings-player-count text-sm font-bold text-slate-300 select-none">
            {t("players")} ({players.length}
            {t("people")})
          </span>
          <label
            className={`settings-duplicate-toggle flex items-center gap-2.5 text-xs font-bold select-none ${lotteryRule === "variety" ? "text-slate-600 cursor-not-allowed" : "text-slate-300 cursor-pointer"}`}
          >
            <span className="settings-duplicate-label">{t("allowDuplicates")}</span>
            <div className="relative inline-flex shrink-0 items-center">
              <input
                type="checkbox"
                checked={allowDuplicates}
                onChange={(e) => setAllowDuplicates(e.target.checked)}
                disabled={lotteryRule === "variety"}
                className="sr-only peer"
              />
              <div className="relative w-9 h-5 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:bg-[#FEFD4A] peer-disabled:opacity-40 transition-colors">
                <span
                  className={`absolute top-0.5 left-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-white text-[10px] font-black leading-none text-slate-700 shadow-[0_1px_4px_rgba(0,0,0,0.55)] transition-transform ${allowDuplicates ? "translate-x-4" : ""}`}
                >
                  {allowDuplicates ? (
                    <lucideReact.Check className="h-2.5 w-2.5" strokeWidth={3} />
                  ) : (
                    <lucideReact.X className="h-2.5 w-2.5" strokeWidth={3} />
                  )}
                </span>
              </div>
            </div>
          </label>
        </div>

        {/* プレイヤー名入力リスト */}
        <div className="space-y-2 max-h-47 overflow-y-auto pr-1.5 custom-scrollbar">
          {players.map((player, index) => (
            <div key={player.id} className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500 w-6 text-right font-number">
                #{index + 1}
              </span>
              <input
                type="text"
                value={player.name}
                onChange={(e) => updatePlayerName(player.id, e.target.value)}
                placeholder={`${t("player")} ${index + 1}`}
                className="min-w-0 flex-1 bg-slate-900/90 border border-slate-700 rounded-xl px-3 py-1.5 text-sm text-white focus:outline-none focus:border-[#FEFD4A] font-result transition-colors"
              />
              {players.length > 1 && (
                <button
                  type="button"
                  onClick={() => removePlayer(player.id)}
                  className="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-700/60 hover:bg-rose-500/80 text-slate-400 hover:text-white transition cursor-pointer text-xs font-bold"
                >
                  <lucideReact.X className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* プレイヤー追加ボタン */}
        {players.length < 8 && (
          <button
            type="button"
            onClick={addPlayer}
            className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-slate-700 py-2 text-xs font-bold text-slate-400 transition hover:border-[#FEFD4A]/60 hover:text-[#FEFD4A] cursor-pointer font-button"
          >
            <lucideReact.Plus className="h-4 w-4" />
            <span>{t("addPlayer").replace(/^[＋+]\s*/, "")}</span>
          </button>
        )}
      </section>
    </>
  );

  // 結果カードリスト（個別再抽選ボタン付き）
  const renderResultsList = () => (
    <div className="space-y-3 w-full">
      {results.map(({ player, weapon }, index) => (
        <div
          key={player.id}
          className="bg-violet-950/95 border border-violet-700/70 rounded-2xl p-3 lg:px-5 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-3 lg:gap-4 transition hover:border-violet-400/80 min-h-17 transform-[perspective(800px)_rotateY(-2deg)_rotateZ(-1deg)]"
        >
          {/* 上段（スマホ） / 左側（PC）: プレイヤー名 */}
          <div className="flex items-center justify-between lg:justify-start gap-2.5 shrink-0 min-w-28">
            <div className="flex items-center gap-2 rounded-xl bg-violet-700/80 border border-violet-400/40 px-3 py-2 shadow-inner">
              <span className="text-ms font-bold text-white font-number">#{index + 1}</span>
              <span className="font-bold text-white font-result text-base">
                {player.name || `プレイヤー${index + 1}`}
              </span>
            </div>

            {/* スマホのみ上段右端に再抽選ボタンを配置 */}
            <button
              type="button"
              onClick={() => handleRedrawSingle(player.id)}
              disabled={isRolling || isResultLocked}
              title={t("redrawWeapon", {
                name: player.name || `${t("player")} ${index + 1}`,
              })}
              className="lg:hidden flex h-10 w-10 items-center justify-center rounded-xl bg-slate-700/60 p-2 hover:bg-[#FEFD4A] hover:text-slate-900 text-slate-300 transition active:scale-90 cursor-pointer shrink-0 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-slate-700/60 disabled:hover:text-slate-300"
            >
              <lucideReact.RotateCcw className="h-5 w-5" />
            </button>
          </div>

          {/* 下段（スマホ） / 右側（PC）: ブキ情報 ＆ PC用再抽選ボタン */}
          <div className="flex items-center justify-between lg:justify-end gap-3 flex-1 min-w-0 pt-2 lg:pt-0 border-t border-violet-700/50 lg:border-t-0">
            {weapon ? (
              <div className="flex flex-wrap items-center justify-start lg:justify-end gap-x-2.5 gap-y-1 min-w-0 flex-1">
                {/* カテゴリバッジ */}
                <span
                  className={`text-[10px] lg:text-[11px] font-semibold px-2 lg:px-2.5 py-0.5 rounded-full font-result shrink-0 ${isRolling ? "bg-slate-700/50 text-slate-500" : "bg-yellow-400/20 text-yellow-300"}`}
                >
                  {t(`weaponCategories.${weapon.category}`)}
                </span>

                {/* ブキ名 */}
                <span
                  className={`text-base lg:text-lg font-bold font-result ${isRolling ? "text-slate-500" : "text-white"}`}
                >
                  <WeaponName weapon={weapon} muted={isRolling} />
                </span>

                {/* 亜種ラベル */}
                {weapon.subspeciesType && (
                  <span
                    className={`text-xs font-result shrink-0 ${isRolling ? "text-slate-500" : "text-slate-400"}`}
                  >
                    ({t(`subspeciesCategories.${weapon.subspeciesType}`)})
                  </span>
                )}
              </div>
            ) : (
              <p className="text-rose-400 text-xs py-1 font-result">{t("noWeapon")}</p>
            )}

            {/* PCの再抽選ボタン */}
            <button
              type="button"
              onClick={() => handleRedrawSingle(player.id)}
              disabled={isRolling || isResultLocked}
              title={t("redrawWeapon", {
                name: player.name || `${t("player")} ${index + 1}`,
              })}
              className="hidden lg:flex p-2 rounded-xl bg-slate-700/60 hover:bg-[#FEFD4A] hover:text-slate-900 text-slate-300 transition active:scale-90 cursor-pointer shrink-0 ml-2 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-slate-700/60 disabled:hover:text-slate-300"
            >
              <lucideReact.RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );

  const DetailToggle = ({
    checked,
    onChange,
    disabled = false,
  }: {
    checked: boolean;
    onChange: (checked: boolean) => void;
    disabled?: boolean;
  }) => (
    <label
      className={`flex items-center gap-2.5 text-xs font-bold select-none ${disabled ? "text-slate-600 cursor-not-allowed" : "text-slate-300 cursor-pointer"}`}
    >
      <div className="relative inline-flex items-center">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          disabled={disabled}
          className="sr-only peer"
        />
        <div className="relative h-5 w-9 rounded-full bg-slate-700 transition-colors duration-200 peer-checked:bg-[#FEFD4A] peer-focus:outline-none peer-disabled:opacity-40">
          <span
            className={`absolute left-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-white text-[10px] font-black leading-none text-slate-700 shadow-[0_1px_4px_rgba(0,0,0,0.55)] transition-transform duration-200 peer-checked:translate-x-4 ${checked ? "translate-x-4" : ""}`}
          >
            {checked ? (
              <lucideReact.Check className="h-2.5 w-2.5" strokeWidth={3} />
            ) : (
              <lucideReact.X className="h-2.5 w-2.5" strokeWidth={3} />
            )}
          </span>
        </div>
      </div>
    </label>
  );

  const detailsContent = (
    <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
      <nav className="hidden w-56 shrink-0 border-r border-slate-800 bg-slate-950/30 p-3 lg:block">
        {[
          ["excluded", t("excludedWeapons")],
          ["players", t("playerLists")],
          ["templates", t("templates")],
          ["animation", t("lotterySettings")],
          ...(isElectron && !isPortable ? [["updates", t("appUpdates")]] : []),
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() =>
              setDetailSection(
                value as "excluded" | "players" | "templates" | "animation" | "updates",
              )
            }
            className={`mb-1 w-full rounded-xl px-3 py-2 text-left text-sm font-bold cursor-pointer transition ${detailSection === value ? "bg-[#6A46FE] text-white" : "text-slate-400 hover:bg-slate-800 hover:text-white"}`}
          >
            {label}
          </button>
        ))}
      </nav>
      <div className="min-h-0 flex-1 overflow-y-auto p-5 custom-scrollbar">
        <section className={detailSection === "excluded" ? "" : "hidden"}>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-bold text-white">{t("excludedWeapons")}</h3>
            <button
              type="button"
              onClick={() => setExcludedWeapons([])}
              className="text-sm text-[#FEFD4A] transition cursor-pointer disabled:text-slate-500 disabled:cursor-not-allowed enabled:underline"
              disabled={excludedWeapons.length === 0}
            >
              {t("clearExcluded")}
            </button>
          </div>
          <p className="mb-3 text-sm text-slate-400">
            {t("excludedCount", { count: excludedWeapons.length })}
          </p>
          <div className="grid max-h-132 grid-cols-3 gap-2 rounded-xl border border-slate-700 p-2 overflow-y-auto">
            {ALL_WEAPONS.map((weapon) => {
              const checked = excludedWeapons.includes(weapon.name);
              const limitReached =
                !checked && excludedWeapons.length >= Math.max(0, ALL_WEAPONS.length - 10);
              return (
                <button
                  key={weapon.name}
                  type="button"
                  disabled={limitReached}
                  onClick={() =>
                    setExcludedWeapons((prev) =>
                      checked
                        ? prev.filter((name) => name !== weapon.name)
                        : [...prev, weapon.name],
                    )
                  }
                  className={`flex min-w-0 items-center gap-2 rounded-xl border px-2 py-2 text-left text-xs transition cursor-pointer ${checked ? "border-[#FEFD4A] bg-[#FEFD4A]/15 text-white" : "border-slate-700 bg-slate-800/70 text-slate-300 hover:border-[#6A46FE]"} disabled:cursor-not-allowed disabled:opacity-30`}
                >
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-md border ${checked ? "border-[#FEFD4A] bg-[#FEFD4A] text-slate-900" : "border-slate-500"}`}
                  >
                    {checked && <lucideReact.Check className="h-3 w-3" strokeWidth={3} />}
                  </span>
                  <span className="max-w-full overflow-hidden whitespace-normal wrap-break-word">
                    {language === "ja" ? weapon.name : weapon.nameEn}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
        <section className={detailSection === "players" ? "" : "hidden"}>
          <h3 className="mb-2 font-bold text-white">{t("playerLists")}</h3>
          <div className="flex items-center justify-between rounded-lg bg-slate-800 px-3 py-3 text-sm text-slate-200">
            <span>{t("savePlayers")}</span>
            <DetailToggle checked={persistPlayers} onChange={setPersistPlayers} />
          </div>
        </section>
        <section className={detailSection === "templates" ? "" : "hidden"}>
          <h3 className="mb-1 font-bold text-white">{t("templates")}</h3>
          <p className="mb-4 text-sm text-slate-400">{t("templatesDescription")}</p>
          <div className="mb-3 flex gap-2 rounded-xl bg-slate-800 p-1">
            {(
              [
                ["players", t("playerTemplates")],
                ["lottery", t("lotteryTemplates")],
              ] as const
            ).map(([kind, label]) => (
              <button
                key={kind}
                type="button"
                onClick={() => {
                  setTemplateKind(kind);
                  setTemplateName("");
                }}
                className={`flex-1 rounded-lg px-3 py-2 text-sm font-bold transition cursor-pointer ${templateKind === kind ? "bg-[#6A46FE] text-white" : "text-slate-400 hover:bg-slate-700 hover:text-white"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={templateName}
              onChange={(event) => setTemplateName(event.target.value)}
              placeholder={t("templateNamePlaceholder")}
              className="min-w-0 flex-1 rounded-lg border focus:border-[1.55px] transition border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white outline-none focus:border-[#6A46FE]"
            />
            <button
              type="button"
              onClick={() => {
                if (templateKind === "players") {
                  const name = templateName.trim() || `${t("template")} ${templates.length + 1}`;
                  setTemplates((prev) =>
                    [
                      ...prev,
                      {
                        id: crypto.randomUUID(),
                        name,
                        players: players.map((player) => ({ ...player })),
                      },
                    ].slice(-10),
                  );
                } else {
                  const name =
                    templateName.trim() || `${t("template")} ${lotteryTemplates.length + 1}`;
                  setLotteryTemplates((prev) =>
                    [
                      ...prev,
                      {
                        id: crypto.randomUUID(),
                        name,
                        categories: [...selectedCategories],
                        subspecies: [...selectedSubspecies],
                        allowDuplicates,
                        rule: lotteryRule,
                      },
                    ].slice(-10),
                  );
                }
                setTemplateName("");
              }}
              className="rounded-lg bg-[#6A46FE] px-3 py-2 text-xs font-bold text-white transition cursor-pointer hover:bg-[#fefd4a] hover:text-slate-800"
              title="保存"
            >
              <lucideReact.Save className="h-5 w-5" strokeWidth={2} />
            </button>
          </div>
          <div className="mt-2 space-y-2">
            {(templateKind === "players" ? templates.length : lotteryTemplates.length) === 0 ? (
              <p className="text-sm text-slate-400">{t("noTemplates")}</p>
            ) : templateKind === "players" ? (
              templates.map((template) => {
                const expanded = expandedTemplateIds.includes(template.id);
                return (
                  <div
                    key={template.id}
                    className="rounded-xl border border-slate-700 bg-slate-800/70 p-2"
                  >
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setPlayers(template.players.map((player) => ({ ...player })));
                          setIsDetailsOpen(false);
                        }}
                        className="min-w-0 flex-1 truncate rounded-lg px-2 py-1 text-left text-sm font-bold text-slate-200 cursor-pointer transition hover:bg-slate-700 hover:text-[#FEFD4A]"
                      >
                        {template.name}
                      </button>
                      <button
                        type="button"
                        aria-label={t("showTemplatePlayers")}
                        title={t("showTemplatePlayers")}
                        onClick={() =>
                          setExpandedTemplateIds((prev) =>
                            expanded
                              ? prev.filter((id) => id !== template.id)
                              : [...prev, template.id],
                          )
                        }
                        className="rounded-lg p-2 transition text-slate-300 hover:bg-slate-700 hover:text-white cursor-pointer"
                      >
                        <lucideReact.ChevronDown
                          className={`h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""}`}
                        />
                      </button>
                      <button
                        type="button"
                        aria-label={t("renameTemplate")}
                        title={t("renameTemplate")}
                        onClick={() => {
                          const nextName = window
                            .prompt(t("templateNamePlaceholder"), template.name)
                            ?.trim();
                          if (nextName)
                            setTemplates((prev) =>
                              prev.map((item) =>
                                item.id === template.id ? { ...item, name: nextName } : item,
                              ),
                            );
                        }}
                        className="rounded-lg p-2 transition text-slate-300 hover:bg-slate-700 hover:text-white cursor-pointer"
                      >
                        <lucideReact.Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={t("deleteTemplate")}
                        title={t("deleteTemplate")}
                        onClick={() =>
                          setTemplates((prev) => prev.filter((item) => item.id !== template.id))
                        }
                        className="rounded-lg p-2 transition text-slate-300 hover:bg-red-500/20 hover:text-red-300 cursor-pointer"
                      >
                        <lucideReact.Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    {expanded && (
                      <div className="mt-2 grid grid-cols-2 gap-2">
                        {template.players.map((player) => (
                          <div
                            key={player.id}
                            className="rounded-xl border border-[#6A46FE]/50 bg-[#26105f] px-3 py-3 text-sm font-bold text-white shadow-inner"
                          >
                            {player.name}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              lotteryTemplates.map((template) => {
                const expanded = expandedTemplateIds.includes(template.id);
                return (
                  <div
                    key={template.id}
                    className="rounded-xl border border-slate-700 bg-slate-800/70 p-2"
                  >
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCategories([...template.categories]);
                          setSelectedSubspecies([...template.subspecies]);
                          setAllowDuplicates(template.allowDuplicates);
                          setLotteryRule(template.rule);
                          setIsDetailsOpen(false);
                        }}
                        className="min-w-0 flex-1 truncate rounded-lg px-2 py-1 text-left text-sm font-bold text-slate-200 cursor-pointer transition hover:bg-slate-700 hover:text-[#FEFD4A]"
                      >
                        {template.name}
                      </button>
                      <button
                        type="button"
                        aria-label={t("showTemplateSettings")}
                        title={t("showTemplateSettings")}
                        onClick={() =>
                          setExpandedTemplateIds((prev) =>
                            expanded
                              ? prev.filter((id) => id !== template.id)
                              : [...prev, template.id],
                          )
                        }
                        className="rounded-lg p-2 transition text-slate-300 hover:bg-slate-700 hover:text-white cursor-pointer"
                      >
                        <lucideReact.ChevronDown
                          className={`h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""}`}
                        />
                      </button>
                      <button
                        type="button"
                        aria-label={t("renameTemplate")}
                        title={t("renameTemplate")}
                        onClick={() => {
                          const nextName = window
                            .prompt(t("templateNamePlaceholder"), template.name)
                            ?.trim();
                          if (nextName)
                            setLotteryTemplates((prev) =>
                              prev.map((item) =>
                                item.id === template.id ? { ...item, name: nextName } : item,
                              ),
                            );
                        }}
                        className="rounded-lg p-2 transition text-slate-300 hover:bg-slate-700 hover:text-white cursor-pointer"
                      >
                        <lucideReact.Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={t("deleteTemplate")}
                        title={t("deleteTemplate")}
                        onClick={() =>
                          setLotteryTemplates((prev) =>
                            prev.filter((item) => item.id !== template.id),
                          )
                        }
                        className="rounded-lg p-2 transition text-slate-300 hover:bg-red-500/20 hover:text-red-300 cursor-pointer"
                      >
                        <lucideReact.Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    {expanded && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        <div className="rounded-xl border border-[#6A46FE]/50 bg-[#26105f] px-3 py-2 text-sm font-bold text-white">
                          {t("drawRule")}: {t(template.rule)}
                        </div>
                        <div className="rounded-xl border border-[#6A46FE]/50 bg-[#26105f] px-3 py-2 text-sm font-bold text-white">
                          {t("allowDuplicates")}:{" "}
                          {t(template.allowDuplicates ? "duplicateOn" : "duplicateOff")}
                        </div>
                        <div className="rounded-xl border border-[#6A46FE]/50 bg-[#26105f] px-3 py-2 text-sm font-bold text-white">
                          {t("categoryFilter")}:{" "}
                          {template.categories
                            .map((category) => t(`weaponCategories.${category}`))
                            .join(", ")}
                        </div>
                        <div className="rounded-xl border border-[#6A46FE]/50 bg-[#26105f] px-3 py-2 text-sm font-bold text-white">
                          {t("subspeciesFilter")}:{" "}
                          {template.subspecies
                            .map((subspecies) => t(`subspeciesCategories.${subspecies}`))
                            .join(", ")}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>
        <section className={detailSection === "animation" ? "" : "hidden"}>
          <div className="space-y-5">
            <section>
              <h3 className="mb-2 font-bold text-white">{t("lotteryAnimation")}</h3>
              <div className="flex items-center justify-between rounded-lg bg-slate-800 px-3 py-3 text-sm text-slate-200">
                <span>{t("enableAnimation")}</span>
                <DetailToggle checked={animationEnabled} onChange={setAnimationEnabled} />
              </div>
              {animationEnabled && (
                <div className="mt-2 space-y-2">
                  <div className="rounded-lg bg-slate-800 px-3 py-3">
                    <div className="mb-2 flex items-center justify-between text-sm text-slate-200">
                      <span>{t("animationDuration")}</span>
                      <span className="font-number font-bold text-[#FEFD4A]">
                        {(animationDuration / 1000).toFixed(1)}s
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="3000"
                      step="100"
                      value={animationDuration}
                      onChange={(event) => setAnimationDuration(Number(event.target.value))}
                      className="h-2 w-full cursor-ew-resize appearance-none rounded-full bg-slate-600 accent-[#FEFD4A] [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-slate-900 [&::-webkit-slider-thumb]:bg-[#FEFD4A]"
                    />
                  </div>
                  <div className="flex items-center justify-between rounded-lg bg-slate-800 px-3 py-3 text-sm text-slate-200">
                    <span className="flex items-center gap-2">
                      <span>{t("enableLotterySound")}</span>
                      <a
                        href="https://soundeffect-lab.info/"
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11px] font-normal text-slate-400 underline decoration-slate-600 underline-offset-2 hover:text-[#FEFD4A]"
                      >
                        {t("soundSource")}
                      </a>
                    </span>
                    <DetailToggle checked={soundEnabled} onChange={setSoundEnabled} />
                  </div>
                  {soundEnabled && (
                    <div className="rounded-lg bg-slate-800 px-3 py-3">
                      <div className="mb-2 flex items-center justify-between text-sm text-slate-200">
                        <span>{t("soundVolume")}</span>
                        <span className="font-number font-bold text-[#FEFD4A]">
                          {Math.round(soundVolume * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={soundVolume}
                        onChange={(event) => setSoundVolume(Number(event.target.value))}
                        className="h-2 w-full cursor-ew-resize appearance-none rounded-full bg-slate-600 accent-[#FEFD4A] [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-slate-900 [&::-webkit-slider-thumb]:bg-[#FEFD4A]"
                      />
                    </div>
                  )}
                </div>
              )}
            </section>
            <section className="border-t border-slate-700 pt-4">
              <h3 className="mb-2 font-bold text-white">{t("lotteryResults")}</h3>
              <div className="flex items-center justify-between gap-4 rounded-lg bg-slate-800 px-3 py-3 text-sm text-slate-200">
                <span>
                  {t("showWeaponFuriganaPrefix")}
                  <ruby>
                    {t("furiganaKanji")}
                    <rt className="text-xs font-normal select-none text-[#FEFD4A]">
                      {t("furiganaKanjiReading")}
                    </rt>
                  </ruby>
                  {t("furiganaRemainder")}
                  <ruby>
                    {t("furiganaSecondKanji")}
                    <rt className="text-xs font-normal select-none text-[#FEFD4A]">
                      {t("furiganaSecondReading")}
                    </rt>
                  </ruby>
                  {t("showWeaponFuriganaSuffix")}
                </span>
                <DetailToggle checked={showWeaponFurigana} onChange={setShowWeaponFurigana} />
              </div>
            </section>
          </div>
        </section>
        {isElectron && (
          <section className={detailSection === "updates" ? "" : "hidden"}>
            <h3 className="mb-2 font-bold text-white">{t("appUpdates")}</h3>
            <div className="space-y-3">
              {/* 自動ダウンロード切り替え */}
              <div className="flex items-center justify-between rounded-lg bg-slate-800 px-3 py-3 text-sm text-slate-200">
                <span>{t("autoDownloadUpdates")}</span>
                <DetailToggle
                  checked={autoDownloadUpdates}
                  onChange={(checked) => {
                    setAutoDownloadUpdates(checked);
                    localStorage.setItem("spla3-auto-download-updates", String(checked));
                    window.electronAPI?.setAutoDownload(checked);
                  }}
                />
              </div>

              {/* 自動確認間隔スライダー */}
              <div className="rounded-lg bg-slate-800 px-3 py-3">
                <div className="mb-2 flex items-center justify-between text-sm text-slate-200">
                  <span>{t("updateCheckInterval")}</span>
                  <span className="font-number font-bold text-[#FEFD4A]">
                    {updateCheckInterval === 0
                      ? t("intervalDisabled")
                      : t("intervalHours", { count: updateCheckInterval })}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="24"
                  step="1"
                  value={updateCheckInterval}
                  onChange={(event) => {
                    const hours = Number(event.target.value);
                    setUpdateCheckInterval(hours);
                    localStorage.setItem("spla3-update-check-interval", String(hours));
                    window.electronAPI?.setCheckInterval(hours);
                  }}
                  className="h-2 w-full cursor-ew-resize appearance-none rounded-full bg-slate-600 accent-[#FEFD4A] [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-slate-900 [&::-webkit-slider-thumb]:bg-[#FEFD4A]"
                />
                <div className="mt-1 flex justify-between text-[10px] text-slate-500">
                  <span>{t("intervalDisabled")}</span>
                  <span>12h</span>
                  <span>24h</span>
                </div>
              </div>

              {/* 手動確認ボタンとステータス表示 */}
              <div className="flex items-center justify-between rounded-lg bg-slate-800 px-3 py-3 text-sm text-slate-200">
                <div className="flex flex-col">
                  <span className="font-bold text-white">{t("checkForUpdates")}</span>
                  <span className="text-xs text-slate-400 mt-0.5">
                    {updateStatus === "checking" && t("checkingForUpdates")}
                    {updateStatus === "available" &&
                      t("updateAvailable", { version: updateVersion ?? "" })}
                    {updateStatus === "downloading" &&
                      t("downloadingUpdate", { percent: downloadProgress })}
                    {updateStatus === "downloaded" && t("updateDownloaded")}
                    {updateStatus === "not-available" && t("updateNotAvailable")}
                    {updateStatus === "error" && (updateErrorMsg || t("updateError"))}
                    {updateStatus === "idle" && `v${packageJson.version}`}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={updateStatus === "checking" || updateStatus === "downloading"}
                  onClick={() => {
                    setUpdateStatus("checking");
                    window.electronAPI?.checkForUpdates();
                  }}
                  className="flex items-center gap-1.5 rounded-lg bg-[#6A46FE] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#FEFD4A] hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                >
                  {updateStatus === "checking" ? (
                    <lucideReact.RotateCw className="h-4 w-4 animate-spin" />
                  ) : (
                    <lucideReact.RefreshCw className="h-4 w-4" />
                  )}
                  <span>{t("checkForUpdates")}</span>
                </button>
              </div>

              {/* ダウンロード待機中のアクション */}
              {updateStatus === "available" && (
                <div className="flex items-center justify-between rounded-lg border border-[#FEFD4A]/40 bg-[#FEFD4A]/10 p-3">
                  <span className="text-xs font-bold text-[#FEFD4A]">
                    {t("updateAvailable", { version: updateVersion ?? "" })}
                  </span>
                  <button
                    type="button"
                    onClick={() => window.electronAPI?.startDownload()}
                    className="rounded-lg bg-[#FEFD4A] px-3 py-1.5 text-xs font-black text-slate-900 shadow-md transition hover:bg-yellow-300 cursor-pointer"
                  >
                    {t("updateReadyToDownload", {
                      version: updateVersion ?? "",
                    })}
                  </button>
                </div>
              )}

              {/* ダウンロード完了時のアクション */}
              {updateStatus === "downloaded" && (
                <div className="flex items-center justify-between rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3">
                  <span className="text-xs font-bold text-emerald-400">
                    {t("updateDownloaded")}
                  </span>
                  <button
                    type="button"
                    onClick={() => window.electronAPI?.quitAndInstall()}
                    className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-black text-slate-950 shadow-md transition hover:bg-emerald-400 cursor-pointer"
                  >
                    {t("updateDownloaded")}
                  </button>
                </div>
              )}

              {/* 開発モード用シミュレーションテスト */}
              {import.meta.env.DEV && (
                <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-amber-400">
                      🧪 アップデート動作テスト（Dev用）
                    </span>
                    <span className="text-[11px] text-slate-400">
                      更新検知→ダウンロード→再起動のUIフローをシミュレーション
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.electronAPI?.simulateUpdate) {
                        window.electronAPI.simulateUpdate();
                      }
                    }}
                    className="flex items-center gap-1 rounded-lg border border-amber-500/50 bg-amber-500/20 px-2.5 py-1.5 text-xs font-bold text-amber-300 hover:bg-amber-500 hover:text-slate-900 transition cursor-pointer"
                  >
                    <lucideReact.Play className="h-3.5 w-3.5" />
                    <span>テスト実行</span>
                  </button>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );

  return (
    <div
      className={`h-screen min-h-0 bg-slate-900 text-white flex flex-col overflow-hidden supports-[height:100dvh]:h-dvh ${language === "ja" ? "font-app-ja" : "font-app-en"}`}
    >
      {/* ヘッダー */}
      <header
        className="sticky top-0 z-40 flex h-14 shrink-0 items-center justify-between border-b border-slate-800 bg-slate-900/95 px-4 backdrop-blur"
        style={isElectron ? ({ WebkitAppRegion: "drag" } as React.CSSProperties) : undefined}
      >
        <div
          className="flex items-center gap-3"
          style={isElectron ? ({ WebkitAppRegion: "no-drag" } as React.CSSProperties) : undefined}
        >
          {/* macOSのウィンドウコントロール（左側）のスペーサー */}
          {isElectron && isMac && <div className="w-16 shrink-0" aria-hidden="true" />}
          {/* 左ペイン開閉ボタン */}
          <button
            type="button"
            onClick={togglePanel}
            className="hidden lg:flex p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-[#FEFD4A] transition cursor-pointer"
            title={isCollapsed ? t("expandSidebar") : t("collapseSidebar")}
          >
            {isCollapsed ? (
              <lucideReact.PanelLeftOpen className="w-5 h-5" />
            ) : (
              <lucideReact.PanelLeftClose className="w-5 h-5" />
            )}
          </button>
          <h1
            className={`text-xl lg:text-2xl tracking-wider text-[#FEFD4A] select-none ${
              language === "ja" ? "font-title-ja" : "font-title-en font-extrabold"
            }`}
          >
            {t("title")}
          </h1>
          <span className="hidden rounded-full border border-[#6A46FE]/60 bg-[#6A46FE]/20 px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#FEFD4A] font-number select-none lg:inline-flex">
            v{packageJson.version}
          </span>
        </div>
        <div
          className="flex items-center gap-2"
          style={isElectron ? ({ WebkitAppRegion: "no-drag" } as React.CSSProperties) : undefined}
        >
          {/* Electron アップデートボタン (1. ダウンロード可能時) */}
          {isElectron && updateStatus === "available" && !isPortable && (
            <button
              type="button"
              onClick={() => window.electronAPI?.startDownload()}
              title={t("updateReadyToDownload", {
                version: updateVersion ?? "",
              })}
              className="flex items-center gap-1.5 rounded-xl border border-[#FEFD4A] bg-[#FEFD4A]/20 px-2.5 py-1.5 text-xs font-bold text-[#FEFD4A] transition hover:bg-[#FEFD4A] hover:text-slate-900 cursor-pointer shadow-sm animate-pulse"
            >
              <lucideReact.Download className="h-4 w-4" />
              <span className="hidden sm:inline">
                {t("updateReadyToDownload", { version: updateVersion ?? "" })}
              </span>
            </button>
          )}

          {/* Electron アップデートボタン (2. ダウンロード中: リロードアイコンぐるぐる) */}
          {isElectron && updateStatus === "downloading" && !isPortable && (
            <div
              title={t("downloadingUpdate", { percent: downloadProgress })}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-bold text-slate-200 shadow-sm"
            >
              <lucideReact.RotateCw className="h-4 w-4 animate-spin text-[#FEFD4A]" />
              <span className="font-number font-bold text-[#FEFD4A]">{downloadProgress}%</span>
            </div>
          )}

          {/* Electron アップデートボタン (3. 再起動すれば適用可能時) */}
          {isElectron && updateStatus === "downloaded" && !isPortable && (
            <button
              type="button"
              onClick={() => window.electronAPI?.quitAndInstall()}
              title={t("updateDownloaded")}
              className="flex items-center gap-1.5 rounded-xl border border-emerald-500 bg-emerald-500/20 px-2.5 py-1.5 text-xs font-bold text-emerald-400 transition hover:bg-emerald-500 hover:text-slate-950 cursor-pointer shadow-sm"
            >
              <lucideReact.Sparkles className="h-4 w-4 text-emerald-300" />
              <span>{t("updateDownloaded")}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsDetailsOpen(true)}
            title={t("detailsSettings")}
            className="hidden items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 p-2 text-xs font-bold text-slate-300 transition hover:bg-slate-700 hover:text-white lg:flex cursor-pointer"
          >
            <lucideReact.Settings2 className="h-5 w-5" />
          </button>
          <div ref={otherMenuRef} className="relative lg:hidden">
            <button
              type="button"
              onClick={() => setIsOtherMenuOpen((open) => !open)}
              title={t("other")}
              className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 p-2 text-xs font-bold text-slate-300"
            >
              <lucideReact.MoreHorizontal className="h-5 w-5" />
            </button>
            {isOtherMenuOpen && (
              <div className="absolute right-0 top-11 z-50 w-44 rounded-xl border border-slate-700 bg-slate-900 p-1.5 shadow-2xl">
                <div className="mb-1 flex items-center justify-between border-b border-slate-800 px-3 pb-2 text-[10px] font-bold text-slate-500">
                  <span>{t("version")}</span>
                  <span className="rounded-full border border-[#6A46FE]/60 bg-[#6A46FE]/20 px-2 py-0.5 text-[#FEFD4A] font-number">
                    v{packageJson.version}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsDetailsOpen(true);
                    setIsOtherMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-bold text-slate-300 hover:bg-[#6A46FE] hover:text-white"
                >
                  <lucideReact.Settings2 className="h-4 w-4" />
                  {t("detailsSettings")}
                </button>
                <a
                  href="https://github.com/zibasan/spla3-lottery-weapon"
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded-lg px-3 py-2 text-xs font-bold text-slate-300 hover:bg-[#6A46FE] hover:text-white"
                >
                  {t("repository")}
                </a>
                <a
                  href="https://github.com/zibasan/spla3-lottery-weapon/issues/new"
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded-lg px-3 py-2 text-xs font-bold text-slate-300 hover:bg-[#6A46FE] hover:text-white"
                >
                  {t("bugReport")}
                </a>
                <a
                  href={
                    language === "ja"
                      ? "https://github.com/zibasan/spla3-lottery-weapon/blob/main/README.md"
                      : "https://github.com/zibasan/spla3-lottery-weapon/blob/main/README.en.md"
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded-lg px-3 py-2 text-xs font-bold text-slate-300 hover:bg-[#6A46FE] hover:text-white"
                >
                  {t("openReadme")}
                </a>
                <div className="my-1 border-t border-slate-800 pt-1">
                  <span className="block px-3 py-1 text-[10px] font-bold uppercase text-slate-500">
                    {t("languageSettings")}
                  </span>
                  {(
                    [
                      ["ja", t("japanese")],
                      ["en", t("english")],
                    ] as const
                  ).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => {
                        i18n.changeLanguage(value);
                        localStorage.setItem("spla3-language", value);
                        setIsOtherMenuOpen(false);
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-bold text-slate-300 hover:bg-[#6A46FE] hover:text-white"
                    >
                      <span>{label}</span>
                      {language === value && (
                        <lucideReact.Check className="h-4 w-4 text-[#FEFD4A]" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="hidden lg:block">
            <div
              ref={githubButtonRef}
              className="relative rounded-xl border border-slate-700 bg-slate-800"
            >
              <div className="flex items-stretch overflow-hidden rounded-xl">
                <button
                  type="button"
                  title={t("openRepo")}
                  onClick={() =>
                    window.open(
                      "https://github.com/zibasan/spla3-lottery-weapon",
                      "_blank",
                      "noopener,noreferrer",
                    )
                  }
                  className="flex items-center rounded-l-xl p-2 text-slate-300 transition hover:bg-slate-700 hover:text-white cursor-pointer"
                >
                  <SiGithub className="h-5 w-5" />
                  <span className="sr-only">{t("openRepo")}</span>
                </button>
                <button
                  type="button"
                  title={t("openRepoMenu")}
                  aria-expanded={isGithubMenuOpen}
                  onClick={() => setIsGithubMenuOpen((open) => !open)}
                  className="flex items-center rounded-r-xl border-l border-slate-700 p-2 text-slate-300 transition hover:bg-slate-700 hover:text-white cursor-pointer"
                >
                  <lucideReact.ChevronDown className="h-4 w-4" />
                  <span className="sr-only">{t("openRepoMenu")}</span>
                </button>
              </div>
              {isGithubMenuOpen && (
                <div
                  ref={githubMenuRef}
                  className="absolute right-0 top-11 z-50 w-48 rounded-xl border border-slate-700 bg-slate-900 p-1.5 shadow-2xl"
                >
                  <a
                    href="https://github.com/zibasan/spla3-lottery-weapon"
                    target="_blank"
                    rel="noreferrer"
                    className="block rounded-lg px-3 py-2 text-xs font-bold text-slate-300 transition hover:bg-[#6A46FE] hover:text-white"
                  >
                    {t("repository")}
                  </a>
                  <a
                    href="https://github.com/zibasan/spla3-lottery-weapon/issues/new"
                    target="_blank"
                    rel="noreferrer"
                    className="block rounded-lg px-3 py-2 text-xs font-bold text-slate-300 transition hover:bg-[#6A46FE] hover:text-white"
                  >
                    {t("bugReport")}
                  </a>
                  <a
                    href={
                      language === "ja"
                        ? "https://github.com/zibasan/spla3-lottery-weapon/blob/main/README.md"
                        : "https://github.com/zibasan/spla3-lottery-weapon/blob/main/README.en.md"
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="block rounded-lg px-3 py-2 text-xs font-bold text-slate-300 transition hover:bg-[#6A46FE] hover:text-white"
                  >
                    {t("openReadme")}
                  </a>
                </div>
              )}
            </div>
          </div>
          <div ref={shareButtonRef} className="relative">
            <button
              type="button"
              aria-expanded={isShareMenuOpen}
              onClick={() => setIsShareMenuOpen((open) => !open)}
              title={t("shareMenu")}
              className="rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-300 transition hover:bg-slate-700 hover:text-white cursor-pointer"
            >
              <lucideReact.Share2 className="h-5 w-5" />
              <span className="sr-only">{t("shareMenu")}</span>
            </button>
            {isShareMenuOpen && (
              <div
                ref={shareMenuRef}
                className="absolute right-0 top-11 z-50 w-56 rounded-xl border border-slate-700 bg-slate-900 p-1.5 shadow-2xl"
              >
                <button
                  type="button"
                  onClick={handleShareLink}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-bold text-slate-300 cursor-pointer transition hover:bg-[#6A46FE] hover:text-white"
                >
                  <lucideReact.Share2 className="h-4 w-4" />
                  {t("shareLink")}
                </button>
                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-bold cursor-pointer transition hover:bg-[#6A46FE] hover:text-white ${isShareCopied ? "text-emerald-400" : "text-slate-300"}`}
                >
                  <lucideReact.Copy className="h-4 w-4" />
                  {isShareCopied ? t("copied") : t("copyShareLink")}
                </button>
              </div>
            )}
          </div>
          <div
            ref={languageButtonRef}
            className="relative hidden rounded-xl border border-slate-700 bg-slate-800 lg:block"
          >
            <button
              type="button"
              aria-expanded={isLanguageMenuOpen}
              onClick={() => setIsLanguageMenuOpen((open) => !open)}
              className="flex h-9 min-h-9 items-center gap-1 rounded-xl px-2 text-xs font-bold text-slate-300 transition hover:bg-slate-700 hover:text-white cursor-pointer font-button"
            >
              <lucideReact.Globe2 className="h-5 w-5 lg:hidden" />
              <span className="hidden lg:inline">
                {language === "ja" ? t("japanese") : t("english")}
              </span>
              <lucideReact.ChevronDown className="hidden h-4 w-4 lg:block" />
              <span className="sr-only">言語を選択</span>
            </button>
            {isLanguageMenuOpen && (
              <div
                ref={languageMenuRef}
                className="absolute right-0 top-11 z-50 w-36 rounded-xl border border-slate-700 bg-slate-900 p-1.5 shadow-2xl"
              >
                {(
                  [
                    ["ja", t("japanese")],
                    ["en", t("english")],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => {
                      i18n.changeLanguage(value);
                      localStorage.setItem("spla3-language", value);
                      setIsLanguageMenuOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-bold text-slate-300 transition hover:bg-[#6A46FE] hover:text-white cursor-pointer"
                  >
                    {label}
                    {language === value && <lucideReact.Check className="h-4 w-4 text-[#FEFD4A]" />}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={handleDownloadImage}
            disabled={results.length === 0 || isImageSaving}
            title={t("saveImageDesc")}
            className="flex items-center rounded-xl border border-slate-700 bg-[#6A46FE] p-2 text-white transition hover:bg-[#6A46FE] disabled:cursor-not-allowed disabled:opacity-40 font-button lg:hidden"
          >
            <lucideReact.ImageDown className="h-5 w-5" />
            <span className="sr-only">画像保存</span>
          </button>
          <div className="relative">
            <button
              type="button"
              ref={historyButtonRef}
              onClick={() => setIsHistoryOpen((open) => !open)}
              title={t("history")}
              className="relative rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-300 transition hover:bg-slate-700 hover:text-white font-button cursor-pointer"
            >
              <lucideReact.History className="h-5 w-5" />
              {history.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FEFD4A] px-1 text-[10px] font-black text-slate-900">
                  {history.length}
                </span>
              )}
            </button>
            {isHistoryOpen && (
              <div
                ref={historyMenuRef}
                className="custom-scrollbar absolute right-0 top-11 z-40 hidden max-h-[calc(100vh-5rem)] w-80 overflow-x-hidden overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-4 shadow-2xl lg:block"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-bold text-white">{t("history")}</span>
                  <span className="text-[11px] text-slate-500">{t("max10")}</span>
                </div>
                {renderHistoryContent()}
              </div>
            )}
          </div>
          {/* Windowsのウィンドウコントロール（右側）のスペーサー */}
          {isElectron && !isMac && <div className="w-36 shrink-0" aria-hidden="true" />}
        </div>
      </header>

      {/* 1. PC向けレイアウト（lg以上）：リサイズ可能2ペイン */}
      <div className="hidden lg:flex flex-1 overflow-hidden">
        <Group orientation="horizontal" className="h-full w-full">
          {/* 左ペイン: フィルター ＆ プレイヤー管理 ＆ 抽選ボタン */}
          <Panel
            panelRef={leftPanelRef}
            defaultSize={450}
            minSize={400}
            collapsible={true}
            collapsedSize={0}
            collapsedThreshold={80}
            onResize={(size) => {
              setIsCollapsed(size.inPixels === 0);
            }}
            className={`h-full flex flex-col bg-slate-900/40 ${
              isCollapsed ? "hidden overflow-hidden" : "overflow-hidden"
            }`}
          >
            {!isCollapsed && (
              <div className="flex h-full min-w-95 flex-col">
                <div className="custom-scrollbar flex-1 overflow-y-auto p-6 space-y-6">
                  {renderSettings()}
                </div>

                {/* 抽選ボタン */}
                <div className="flex shrink-0 gap-3 border-t border-slate-800 bg-slate-900/95 p-6 backdrop-blur">
                  {renderResultLockButton("desktop")}
                  <button
                    type="button"
                    onClick={handleDraw}
                    disabled={isResultLocked || (!isRolling && isShortage)}
                    className={`min-w-0 flex-1 ${isRolling ? "bg-[#6A46FE] text-white hover:bg-[#6A46FE]" : "bg-[#FEFD4A] text-slate-900 hover:bg-[#FEFD4A]"} disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed active:scale-[0.98] font-black font-button rounded-2xl shadow-lg transition duration-150 cursor-pointer ${isResultLocked ? "py-3 text-base" : "py-4 text-lg"}`}
                  >
                    {isRolling
                      ? t("skipAnimation")
                      : isResultLocked
                        ? t("resultLocked")
                        : availableWeaponCount === 0
                          ? `${t("noWeapon")} (${availableWeaponCount}${language === "ja" ? "ブキ / " : " weapons / "}${players.length}${t("people")})`
                          : isShortage
                            ? `${t("notEnoughWeapons")} (${availableWeaponCount}${language === "ja" ? "ブキ / " : " weapons / "}${players.length}${t("people")})`
                            : `${t("draw", { count: players.length })}`}
                  </button>
                </div>
              </div>
            )}
          </Panel>

          {/* スプリッター（リサイザーハンドル） */}
          <Separator className="w-2 bg-slate-950/40 hover:bg-[#FEFD4A]/80 active:bg-[#FEFD4A] transition-colors cursor-col-resize relative flex items-center justify-center group shrink-0">
            <div className="w-0.5 h-8 bg-slate-600 group-hover:bg-slate-900 rounded-full transition-colors" />
          </Separator>

          {/* 右ペイン: 抽選結果 */}
          <Panel
            minSize={590}
            className="h-full overflow-y-auto custom-scrollbar p-6 flex flex-col items-center"
          >
            <div className="w-full max-w-2xl py-2">
              <div className="result-actions-header mb-6 pb-3 border-b border-slate-800">
                <span className="text-sm font-bold text-slate-400 font-result">
                  {t("drawResults")}{" "}
                  {results.length > 0 &&
                    `(${results.length}${language === "ja" ? "人分" : t("people")})`}
                </span>
                {results.length > 0 && renderShareButtons()}
              </div>

              {results.length > 0 ? (
                renderResultsList()
              ) : (
                <div className="text-center text-slate-500 font-result py-24 select-none">
                  {t("drawPrompt", { count: players.length })
                    .split("\n")
                    .map((line) => (
                      <span className="block" key={line}>
                        {line}
                      </span>
                    ))}
                </div>
              )}
            </div>
          </Panel>
        </Group>
      </div>

      {/* 2. スマホ・タブレット向けレイアウト（lg未満）：全画面切り替え ＆ ボトムシート */}
      <div className="flex lg:hidden flex-1 overflow-hidden relative flex-col">
        {results.length === 0 ? (
          // 【抽選前】：全面に設定画面を表示
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain custom-scrollbar p-4 pb-40 space-y-4">
            {renderSettings()}
          </div>
        ) : (
          // 【抽選後】：全面に結果リストを表示
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain custom-scrollbar p-4 pb-40">
            <div className="result-actions-header mb-4 pb-2 border-b border-slate-800">
              <span className="text-xs font-bold text-slate-400 font-result">
                {t("drawResults")} ({results.length}
                {t("people")})
              </span>
              {renderShareButtons()}
            </div>
            {renderResultsList()}
          </div>
        )}

        {/* スマホ専用 固定フッターバー */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-slate-900/95 backdrop-blur border-t border-slate-800 z-20">
          {results.length === 0 ? (
            // 抽選前：鍵と抽選ボタンを横並びで表示
            <div className="flex gap-3">
              {renderResultLockButton("mobile")}
              <button
                type="button"
                onClick={handleDraw}
                disabled={isResultLocked || (!isRolling && isShortage)}
                className={`min-w-0 flex-1 ${isRolling ? "bg-[#6A46FE] text-white hover:bg-[#6A46FE]" : "bg-[#FEFD4A] text-slate-900 hover:bg-[#FEFD4A]"} disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed active:scale-[0.98] font-black font-button text-lg py-3.5 rounded-2xl shadow-lg transition duration-150 cursor-pointer`}
              >
                {isRolling ? (
                  <>
                    <lucideReact.FastForward className="mr-2 inline h-5 w-5" />
                    {t("skipAnimation")}
                  </>
                ) : isResultLocked ? (
                  t("resultLocked")
                ) : availableWeaponCount === 0 ? (
                  `${t("noWeapon")} (${availableWeaponCount}${language === "ja" ? "ブキ" : " weapons"})`
                ) : isShortage ? (
                  `${t("notEnoughWeapons")} (${availableWeaponCount}${language === "ja" ? "ブキ / " : " weapons / "}${players.length}${t("people")})`
                ) : (
                  `${t("draw", { count: players.length })}`
                )}
              </button>
            </div>
          ) : (
            // 抽選後：[設定] と [抽選する！] の2分割ボタン
            <div className="relative flex gap-3">
              {/* 抽選ボタンdisabled時の「設定を確認してね」吹き出し */}
              {isShortage && !isResultLocked && (
                <div className="absolute -top-12 left-4 z-30 animate-bounce pointer-events-none">
                  <div className="relative bg-[#FEFD4A] text-slate-900 text-xs font-bold font-button px-3 py-1.5 rounded-xl shadow-lg flex items-center gap-1">
                    <span>{t("checkSettings")}</span>
                    {/* 吹き出しの三角 */}
                    <div className="absolute -bottom-1 left-6 w-2.5 h-2.5 bg-[#FEFD4A] rotate-45" />
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => setIsSheetOpen(true)}
                className="flex-1 bg-slate-800 hover:bg-slate-700 active:scale-[0.98] border border-slate-700 text-white font-bold font-button text-base py-3.5 rounded-2xl transition cursor-pointer flex items-center justify-center gap-2 shadow-md"
              >
                <lucideReact.SlidersHorizontal className="w-5 h-5 text-[#FEFD4A]" />
                {t("settings")}
              </button>
              <button
                type="button"
                onClick={handleDraw}
                disabled={isResultLocked || (!isRolling && isShortage)}
                className={`min-w-0 ${isResultLocked ? "flex-[1.2] px-1 py-3 text-xs leading-tight" : "flex-[1.5] py-3.5 text-base"} ${isRolling ? "bg-[#6A46FE] text-white hover:bg-[#6A46FE]" : "bg-[#FEFD4A] text-slate-900 hover:bg-[#FEFD4A]"} disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed active:scale-[0.98] font-black font-button rounded-2xl shadow-lg transition duration-150 cursor-pointer flex items-center justify-center gap-2`}
              >
                {isRolling ? (
                  <lucideReact.FastForward className="h-5 w-5 shrink-0" />
                ) : (
                  !isResultLocked && <lucideReact.RotateCcw className="h-5 w-5 shrink-0" />
                )}
                <span className="min-w-0 text-center">
                  {isRolling
                    ? t("skipAnimation")
                    : isResultLocked
                      ? t("resultLocked")
                      : t("drawShort")}
                </span>
              </button>
              {renderResultLockButton("mobile")}
            </div>
          )}
        </div>

        {/* スマホ専用 ボトムシート（設定モーダル） */}
        {isSheetOpen && (
          <div className="fixed inset-0 z-50 flex flex-col justify-end">
            {/* 背景オーバーレイ */}
            <button
              type="button"
              aria-label={t("closeMenu")}
              className="absolute inset-0 bg-black/70 backdrop-blur-xs transition-opacity cursor-default"
              onClick={() => setIsSheetOpen(false)}
            />

            {/* シート本体 */}
            <div className="relative bg-slate-900 border-t border-slate-700 rounded-t-3xl max-h-[85vh] flex flex-col shadow-2xl z-10 animate-in slide-in-from-bottom duration-200">
              {/* ツマミ（ハンドルバー） */}
              <div className="pt-3 pb-1 flex justify-center shrink-0">
                <div className="w-12 h-1.5 bg-slate-600 rounded-full" />
              </div>

              {/* シートヘッダー */}
              <div className="px-6 py-2.5 flex items-center justify-between border-b border-slate-800 shrink-0">
                <span className="font-bold text-slate-200 font-result text-sm">
                  抽選条件・プレイヤー設定
                </span>
                <button
                  type="button"
                  onClick={() => setIsSheetOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                >
                  <lucideReact.X className="w-5 h-5" />
                </button>
              </div>

              {/* シート内スクロールエリア */}
              <div className="p-4 overflow-y-auto custom-scrollbar space-y-4 flex-1">
                {renderSettings()}
              </div>

              {/* シート内フッター */}
              <div className="p-4 bg-slate-900/95 border-t border-slate-800 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setIsSheetOpen(false);
                    handleDraw();
                  }}
                  disabled={isResultLocked || (!isRolling && isShortage)}
                  className={`w-full ${isRolling ? "bg-[#6A46FE] text-white hover:bg-[#6A46FE]" : "bg-[#FEFD4A] text-slate-900 hover:bg-[#FEFD4A]"} disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed active:scale-[0.98] font-black font-button text-base py-3.5 rounded-2xl shadow-lg transition duration-150 cursor-pointer`}
                >
                  {isRolling
                    ? t("skipAnimation")
                    : isResultLocked
                      ? t("resultLocked")
                      : isShortage
                        ? `${t("notEnoughWeapons")} (${availableWeaponCount}${language === "ja" ? "ブキ" : " weapons"})`
                        : t("applyAndDraw")}
                </button>
              </div>
            </div>
          </div>
        )}

        {isHistoryOpen && (
          <div className="fixed inset-0 z-50 flex flex-col justify-end lg:hidden">
            <button
              type="button"
              aria-label={t("closeHistory")}
              className="absolute inset-0 bg-black/70 backdrop-blur-xs"
              onClick={() => setIsHistoryOpen(false)}
            />
            <div
              ref={historySheetRef}
              className="relative z-10 flex max-h-[75vh] min-h-0 flex-col rounded-t-3xl border-t border-slate-700 bg-slate-900 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
                <span className="text-sm font-bold text-white">{t("history")}</span>
                <button
                  type="button"
                  onClick={() => setIsHistoryOpen(false)}
                  className="text-xs text-slate-400"
                >
                  {t("close")}
                </button>
              </div>
              <div className="custom-scrollbar min-h-0 flex-1 overflow-x-hidden overflow-y-auto p-4">
                {renderHistoryContent()}
              </div>
            </div>
          </div>
        )}
      </div>

      {isShareImportOpen && (
        <div className="fixed inset-0 z-80 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label={t("closeMenu")}
            className="absolute inset-0 cursor-pointer bg-black/70 backdrop-blur-sm"
            onClick={closeShareImport}
          />
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="share-import-title"
            onSubmit={(event) => {
              event.preventDefault();
              void importShareLink();
            }}
            className="relative z-10 w-full max-w-2xl rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 id="share-import-title" className="text-lg font-bold text-white">
                {t("loadShareLink")}
              </h2>
              <button
                type="button"
                onClick={closeShareImport}
                aria-label={t("closeMenu")}
                className="cursor-pointer rounded-lg p-1 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              >
                <lucideReact.X className="h-5 w-5" />
              </button>
            </div>
            <textarea
              key={shareImportShake}
              id="share-link-import"
              rows={4}
              autoFocus
              value={shareImportText}
              onChange={(event) => {
                setShareImportText(event.target.value);
                setShareImportError(false);
                setShareImportPasteError(false);
                setShareImportDone(false);
              }}
              placeholder={t("shareLinkPlaceholder")}
              className={`w-full resize-none h-37.75 break-all rounded-lg border bg-slate-800 px-3 py-2.5 font-number text-sm text-white placeholder:font-sans placeholder:text-slate-500 focus:outline-none ${shareImportError ? "share-link-shake border-red-400 focus:border-red-400" : "border-slate-600 focus:border-[#FEFD4A]"}`}
            />
            <div className="mt-2 flex items-center justify-between gap-3">
              {shareImportPasteError ? (
                <p role="alert" className="text-sm text-red-400">
                  {t("clipboardReadError")}
                </p>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={() => void pasteShareLink()}
                className="flex shrink-0 items-center cursor-pointer gap-1.5 rounded-lg bg-slate-700/60 px-3.5 py-2.5 text-xs font-bold text-slate-300 transition hover:bg-[#FEFD4A] hover:text-slate-900"
              >
                <lucideReact.ClipboardPaste className="h-4 w-4" />
                {t("paste")}
              </button>
            </div>
            {shareImportError && (
              <p role="alert" className="mt-2 text-sm text-red-400">
                {t("invalidShareLink")}
              </p>
            )}
            {shareImportDone && (
              <p role="status" className="mt-2 text-sm text-emerald-400">
                {t("shareLinkLoaded")}
              </p>
            )}
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={closeShareImport}
                className="rounded-lg cursor-pointer px-4 py-2 text-sm font-bold text-slate-300 transition hover:bg-slate-800"
              >
                {t("close")}
              </button>
              <button
                type="submit"
                disabled={!shareImportText.trim()}
                className="rounded-lg cursor-pointer bg-[#FEFD4A] px-6 py-2 text-sm font-bold disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed text-slate-900 transition hover:bg-yellow-300 disabled:opacity-50"
              >
                {t("load")}
              </button>
            </div>
          </form>
        </div>
      )}

      {shareImportPreview && (
        <div className="fixed inset-0 z-90 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label={t("closeMenu")}
            className="absolute inset-0 cursor-pointer bg-black/70 backdrop-blur-sm"
            onClick={() => setShareImportPreview(null)}
          />
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="share-preview-title"
            className="relative z-10 flex max-h-[85vh] w-full max-w-xl flex-col rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl"
          >
            <header className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
              <h2 id="share-preview-title" className="text-lg font-bold text-white">
                {t("shareImportPreviewTitle")}
              </h2>
              <button
                type="button"
                onClick={() => setShareImportPreview(null)}
                aria-label={t("closeMenu")}
                className="cursor-pointer rounded-lg p-1 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              >
                <lucideReact.X className="h-5 w-5" />
              </button>
            </header>
            <div className="custom-scrollbar space-y-4 overflow-y-auto p-5">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-700 bg-slate-800/70 p-3">
                  <p className="text-xs font-bold text-slate-400">{t("drawRule")}</p>
                  <p className="mt-1 font-bold text-[#FEFD4A]">{t(shareImportPreview.rule)}</p>
                </div>
                <div className="rounded-xl border border-slate-700 bg-slate-800/70 p-3">
                  <p className="text-xs font-bold text-slate-400">{t("allowDuplicates")}</p>
                  <p className="mt-1 font-bold text-white">
                    {t(shareImportPreview.allowDuplicates ? "duplicateOn" : "duplicateOff")}
                  </p>
                </div>
              </div>
              <section>
                <h3 className="mb-2 text-sm font-bold text-slate-200">
                  {t("sharePreviewMembers", {
                    count: shareImportPreview.players.length || shareImportPreview.results.length,
                  })}
                </h3>
                <ul className="max-h-56 space-y-2 overflow-y-auto">
                  {(shareImportPreview.players.length > 0
                    ? shareImportPreview.players
                    : shareImportPreview.results.map((result) => result.player)
                  ).map((player, index) => {
                    const result =
                      shareImportPreview.results.find((item) => item.player.id === player.id) ??
                      shareImportPreview.results[index];
                    return (
                      <li
                        key={`${player.id}-${index}`}
                        className="flex items-center justify-between gap-3 rounded-lg bg-slate-800 px-3 py-2 text-sm"
                      >
                        <span className="truncate font-bold text-white">
                          {player.name || t("none")}
                        </span>
                        <span className="truncate text-right text-slate-400">
                          {result?.weapon
                            ? language === "en"
                              ? (result.weapon.nameEn ?? result.weapon.name)
                              : result.weapon.name
                            : t("noSharedWeapon")}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </section>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-violet-500/15 px-3 py-1.5 font-bold text-violet-200">
                  {t("sharePreviewCategories", { count: shareImportPreview.categories.length })}
                </span>
                <span className="rounded-full bg-slate-700 px-3 py-1.5 font-bold text-slate-300">
                  {t("sharePreviewExcluded", {
                    count: shareImportPreview.excludedWeapons?.length ?? 0,
                  })}
                </span>
              </div>
            </div>
            <footer className="flex justify-end gap-2 border-t border-slate-800 p-4">
              <button
                type="button"
                onClick={() => setShareImportPreview(null)}
                className="cursor-pointer rounded-lg px-4 py-2 text-sm font-bold text-slate-300 transition hover:bg-slate-800"
              >
                {t("cancel")}
              </button>
              <button
                type="button"
                onClick={applyShareImportPreview}
                className="cursor-pointer rounded-lg bg-[#FEFD4A] px-4 py-2 text-sm font-bold text-slate-900 transition hover:bg-yellow-300"
              >
                {t("applyShareImport")}
              </button>
            </footer>
          </section>
        </div>
      )}

      {isDetailsOpen && (
        <div className="fixed inset-0 z-70 flex items-end justify-center lg:items-center lg:p-8 animate-in fade-in duration-150">
          <button
            type="button"
            aria-label={t("closeMenu")}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setIsDetailsOpen(false)}
          />
          <div className="relative z-10 flex max-h-[85vh] w-full flex-col rounded-t-3xl border-t border-slate-700 bg-slate-900 shadow-2xl animate-in slide-in-from-bottom duration-200 lg:h-[min(720px,90vh)] lg:max-h-[90vh] lg:max-w-4xl lg:rounded-3xl lg:border lg:slide-in-from-bottom-0 lg:zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
              <div className="flex min-w-0 items-center gap-2">
                <h2 className="truncate font-bold text-white">{t("detailsSettings")}</h2>
                <select
                  aria-label={t("detailsSettings")}
                  value={detailSection}
                  onChange={(event) =>
                    setDetailSection(
                      event.target.value as
                        | "excluded"
                        | "players"
                        | "templates"
                        | "animation"
                        | "updates",
                    )
                  }
                  className="rounded-lg border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-200 outline-none lg:hidden"
                >
                  <option value="excluded">{t("excludedWeapons")}</option>
                  <option value="players">{t("playerLists")}</option>
                  <option value="templates">{t("templates")}</option>
                  <option value="animation">{t("lotterySettings")}</option>
                  {isElectron && <option value="updates">{t("appUpdates")}</option>}
                </select>
              </div>
              <button
                type="button"
                onClick={() => setIsDetailsOpen(false)}
                title={t("closeMenu")}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer transition"
              >
                <lucideReact.X className="h-6 w-6" />
              </button>
            </div>
            {detailsContent}
          </div>
        </div>
      )}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed bottom-5 right-5 z-100 flex max-w-[calc(100vw-2.5rem)] items-center gap-2 rounded-xl border border-emerald-400/40 bg-slate-900 px-4 py-3 text-sm font-bold text-white shadow-2xl animate-in slide-in-from-bottom-2 fade-in duration-200"
        >
          <lucideReact.CircleCheck className="h-5 w-5 shrink-0 text-emerald-400" />
          <span>{t(toastMessage)}</span>
        </div>
      )}
    </div>
  );
}

export default App;
