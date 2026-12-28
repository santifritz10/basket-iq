// ===============================
// AUTENTICACIÓN (Supabase)
// ===============================
// El inicio de sesión, el registro y la recuperación de contraseña viven en
// las pantallas de Next (/login, /registro, /recuperar-contrasena...). Esta
// página solo valida la sesión compartida (mismo almacenamiento) y, si no
// hay, manda al login.

var authCurrentUser = null;
var authLoggingOut = false;

function isSupabaseReady() {
    return Boolean(window.basketLabSupabase && window.basketLabSupabase.client);
}

function getSupabaseClient() {
    return isSupabaseReady() ? window.basketLabSupabase.client : null;
}

function normalizeUsername(value) {
    return String(value || "").trim().toLowerCase().replace(/[^a-z0-9_]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 24) || "usuario";
}

function getCurrentUser() {
    return authCurrentUser;
}

function toAppUser(authUser, profile) {
    var userMeta = (authUser && authUser.user_metadata) || {};
    var username = (profile && profile.username) || userMeta.username || (authUser && authUser.email ? authUser.email.split("@")[0] : "usuario");
    var name = (profile && profile.full_name) || userMeta.full_name || username;
    return {
        id: authUser ? authUser.id : null,
        username: username,
        email: authUser ? authUser.email : "",
        name: name
    };
}

async function upsertProfile(authUser, profileInput) {
    var client = getSupabaseClient();
    if (!client || !authUser) return;
    var usernameRaw = (profileInput && profileInput.username) || (authUser.user_metadata && authUser.user_metadata.username) || (authUser.email ? authUser.email.split("@")[0] : "usuario");
    var username = normalizeUsername(usernameRaw);
    var fullName = (profileInput && profileInput.full_name) || (authUser.user_metadata && authUser.user_metadata.full_name) || username;
    // Solo crea el perfil si falta: nunca pisa un perfil existente.
    var candidates = [username, username + "_" + String(authUser.id).slice(0, 6)];
    for (var i = 0; i < candidates.length; i++) {
        var insertResult = await client
            .from("profiles")
            .upsert({ id: authUser.id, username: candidates[i], full_name: fullName }, { onConflict: "id", ignoreDuplicates: true });
        if (!insertResult.error) return;
        if (insertResult.error.code !== "23505") throw insertResult.error;
    }
}

async function loadCurrentUserFromSession() {
    var client = getSupabaseClient();
    if (!client) {
        authCurrentUser = null;
        return null;
    }

    var sessionResult = await client.auth.getSession();
    if (sessionResult.error) throw sessionResult.error;

    var session = sessionResult.data && sessionResult.data.session;
    if (!session || !session.user) {
        authCurrentUser = null;
        return null;
    }

    var authUser = session.user;
    var profileData = null;

    try {
        var profileResult = await client
            .from("profiles")
            .select("username, full_name")
            .eq("id", authUser.id)
            .maybeSingle();

        if (profileResult.error) throw profileResult.error;

        if (!profileResult.data) {
            try {
                await upsertProfile(authUser, {});
                profileResult = await client
                    .from("profiles")
                    .select("username, full_name")
                    .eq("id", authUser.id)
                    .maybeSingle();
                if (profileResult.error) throw profileResult.error;
                profileData = profileResult.data || null;
            } catch (upsertError) {
                console.error("[Auth][session] Could not create/read profile, using auth metadata fallback", upsertError);
            }
        } else {
            profileData = profileResult.data;
        }
    } catch (profileQueryError) {
        console.error("[Auth][session] profiles query failed, using auth metadata fallback", profileQueryError);
    }

    authCurrentUser = toAppUser(authUser, profileData);
    return authCurrentUser;
}

function redirectToLogin(reason) {
    var params = new URLSearchParams();
    var here = window.location.pathname + window.location.search;
    if (here && here !== "/") params.set("next", here);
    if (reason) params.set("motivo", reason);
    var qs = params.toString();
    window.location.replace("/login" + (qs ? "?" + qs : ""));
}

function showApp() {
    var authScreen = document.getElementById("auth-screen");
    var appContainer = document.getElementById("app-container");
    if (authScreen) authScreen.classList.add("hidden");
    if (appContainer) appContainer.hidden = false;
    syncAuthCookiesFromClient();
    bootstrapUserDataSync()
        .finally(function () {
            loadSavedPlaysFromStorage();
            entrenamientos = getEntrenamientos();
            loadContent("dashboard");
            openRequestedSection();
        });
}

/**
 * Las pantallas de Next que comparten la barra lateral (Shooting Lab) llevan a
 * la app con /?seccion=<id>. Se abre esa sección (como un clic en el menú) y la
 * dirección vuelve a quedar limpia.
 */
function openRequestedSection() {
    var requested = "";
    try {
        requested = new URLSearchParams(window.location.search).get("seccion") || "";
    } catch (e) {
        requested = "";
    }
    if (!requested) return;
    try {
        var url = new URL(window.location.href);
        url.searchParams.delete("seccion");
        window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
    } catch (e) { /* sin historial: igual se abre la sección */ }
    if (!/^[a-z0-9_-]{1,80}$/i.test(requested) || requested === "dashboard") return;
    if (requested === "pizarra") {
        if (typeof loadBoard === "function") loadBoard();
        return;
    }
    loadContent(requested);
}

function showAuthScreen(reason) {
    authCurrentUser = null;
    redirectToLogin(reason);
}

async function syncAuthCookiesFromClient(sessionOverride) {
    var client = getSupabaseClient();
    if (!client) return;
    try {
        var session = sessionOverride;
        if (!session) {
            var sessionResult = await client.auth.getSession();
            session = sessionResult.data && sessionResult.data.session;
        }
        if (!session || !session.access_token) return;
        await fetch("/api/auth/sync-session", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "same-origin",
            body: JSON.stringify({ access_token: session.access_token })
        });
    } catch (e) {
        console.warn("[Auth] No se pudo sincronizar la sesión con el servidor.");
    }
}

function logout() {
    authLoggingOut = true;
    authCurrentUser = null;
    dataSyncDirtyTypes = {};
    dataSyncBootstrapPromise = null;
    window.location.assign("/cerrar-sesion");
}

function bindAuthLifecycle() {
    var client = getSupabaseClient();
    if (!client || window.__basketLabAuthBound) return;
    window.__basketLabAuthBound = true;
    client.auth.onAuthStateChange(function (event, session) {
        // La sesión se renueva sola en el navegador: copiamos el token nuevo
        // a la cookie del servidor para que /assistant, /players, etc. sigan
        // funcionando sin pedir login otra vez.
        if (event === "TOKEN_REFRESHED" && session) {
            syncAuthCookiesFromClient(session);
        }
        if (event === "SIGNED_OUT" && !authLoggingOut) {
            fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" }).catch(function () {});
            showAuthScreen("expirada");
        }
    });
}

function initAuth() {
    if (window.__basketLabRedirecting) return;
    if (!isSupabaseReady()) {
        showAuthScreen("servicio");
        return;
    }
    bindAuthLifecycle();
    var client = getSupabaseClient();
    client.auth.getUser()
        .then(function (res) {
            // getUser valida el token con Supabase (no solo lo lee del almacenamiento).
            if (res.data && res.data.user) return loadCurrentUserFromSession();
            var status = Number((res.error && res.error.status) || 0);
            // Sin conexión o servicio caído: no tiramos la sesión guardada.
            if (res.error && (status === 0 || status >= 500)) return loadCurrentUserFromSession();
            return null;
        })
        .then(function (user) {
            if (user) showApp(); else showAuthScreen();
        })
        .catch(function () {
            showAuthScreen();
        });
}

// Ejecutar al cargar la página
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAuth);
} else {
    initAuth();
}

// ===============================
// VARIABLES GLOBALES
// ===============================

// Jugadas
let savedPlays = [];
let deletedPlayTombstones = [];
const PLAYS_STORAGE_KEY = "basketIQ_plays";
const ENTRENAMIENTOS_STORAGE_KEY = "basketLab_entrenamientos";
const PLANIFICACION_ANUAL_STORAGE_KEY = "basketLab_planificacion_anual";
const SHOOTING_HEATMAP_STORAGE_KEY = "basketLab_shootingHeatmap7";
const PLAYERS_TRACKING_STORAGE_KEY = "basketLab_playersTracking";
const COACH_SETTINGS_STORAGE_KEY = "basketLab_coach_settings";
const LEARNING_PROGRESS_STORAGE_KEY = "basketLab_learningProgress";
const TRAINING_TEMPLATES_STORAGE_KEY = "basketLab_trainingTemplates";

const APP_DATA_TYPES = {
    plays: "plays",
    trainings: "trainings",
    annualPlans: "annual_plans",
    shootingHeatmap: "shooting_heatmap",
    playersTracking: "players_tracking",
    learningProgress: "learning_progress",
    trainingTemplates: "training_templates"
};

const APP_DATA_STORAGE_KEYS = {
    [APP_DATA_TYPES.plays]: PLAYS_STORAGE_KEY,
    [APP_DATA_TYPES.trainings]: ENTRENAMIENTOS_STORAGE_KEY,
    [APP_DATA_TYPES.annualPlans]: PLANIFICACION_ANUAL_STORAGE_KEY,
    [APP_DATA_TYPES.shootingHeatmap]: SHOOTING_HEATMAP_STORAGE_KEY,
    [APP_DATA_TYPES.playersTracking]: PLAYERS_TRACKING_STORAGE_KEY,
    [APP_DATA_TYPES.learningProgress]: LEARNING_PROGRESS_STORAGE_KEY,
    [APP_DATA_TYPES.trainingTemplates]: TRAINING_TEMPLATES_STORAGE_KEY
};

// Tipos que la base todavía no acepta (por ejemplo, si falta correr una migración).
// Se siguen guardando en el dispositivo y no frenan la sincronización del resto.
var dataSyncUnsupportedTypes = {};

let dataSyncFlushTimer = null;
let dataSyncDirtyTypes = {};
let dataSyncInProgress = false;
let dataSyncBootstrapPromise = null;
let dataSyncBoundOnlineListener = false;
let dataSyncBoundLifecycleListener = false;

function getDefaultDataForType(dataType) {
    if (dataType === APP_DATA_TYPES.shootingHeatmap) return {};
    return [];
}

function hasDataContent(dataType, value) {
    if (dataType === APP_DATA_TYPES.shootingHeatmap) {
        return value && typeof value === "object" && Object.keys(value).length > 0;
    }
    return Array.isArray(value) && value.length > 0;
}

function getItemSyncTimestamp(item) {
    if (!item || typeof item !== "object") return 0;
    var ts = Date.parse(item.updated_at || item.created_at || 0);
    return isNaN(ts) ? 0 : ts;
}

function getArraySyncTimestamp(arr) {
    if (!Array.isArray(arr) || !arr.length) return 0;
    return arr.reduce(function (max, item) {
        return Math.max(max, getItemSyncTimestamp(item));
    }, 0);
}

function getObjectSyncTimestamp(value) {
    if (!value || typeof value !== "object") return 0;
    if (Array.isArray(value.sessions)) {
        return getArraySyncTimestamp(value.sessions);
    }
    return getItemSyncTimestamp(value);
}

function mergeArrayDataById(localArr, remoteArr) {
    var local = Array.isArray(localArr) ? localArr : [];
    var remote = Array.isArray(remoteArr) ? remoteArr : [];
    var map = {};

    remote.forEach(function (item) {
        if (!item || item.id == null) return;
        map[String(item.id)] = item;
    });
    local.forEach(function (item) {
        if (!item || item.id == null) return;
        var id = String(item.id);
        var existing = map[id];
        if (!existing) {
            map[id] = item;
            return;
        }
        map[id] = getItemSyncTimestamp(item) >= getItemSyncTimestamp(existing) ? item : existing;
    });

    return Object.keys(map).map(function (id) {
        return map[id];
    });
}

function resolveSyncData(dataType, localData, remoteData) {
    var hasRemote = remoteData !== undefined && remoteData !== null;
    var hasLocal = hasDataContent(dataType, localData);
    var hasRemoteContent = hasRemote && hasDataContent(dataType, remoteData);

    if (!hasRemote) {
        return { data: localData, pushLocal: hasLocal };
    }
    if (!hasLocal) {
        return { data: remoteData, pushLocal: false };
    }
    if (!hasRemoteContent) {
        return { data: localData, pushLocal: true };
    }

    if (Array.isArray(localData) && Array.isArray(remoteData)) {
        var merged = mergeArrayDataById(localData, remoteData);
        var pushLocal = JSON.stringify(merged) !== JSON.stringify(remoteData);
        return { data: merged, pushLocal: pushLocal };
    }

    if (dataType === APP_DATA_TYPES.shootingHeatmap) {
        if (getObjectSyncTimestamp(localData) > getObjectSyncTimestamp(remoteData)) {
            return { data: localData, pushLocal: true };
        }
        return { data: remoteData, pushLocal: false };
    }

    return { data: remoteData, pushLocal: false };
}

function bindDataSyncLifecycleListeners() {
    if (dataSyncBoundLifecycleListener) return;
    dataSyncBoundLifecycleListener = true;
    document.addEventListener("visibilitychange", function () {
        if (document.visibilityState === "hidden") {
            flushPendingDataSync();
        }
    });
    window.addEventListener("pagehide", function () {
        flushPendingDataSync();
    });
}

function readJsonStorageValue(storageKey, fallbackValue) {
    try {
        const raw = localStorage.getItem(storageKey);
        if (raw == null) return fallbackValue;
        const parsed = JSON.parse(raw);
        return parsed == null ? fallbackValue : parsed;
    } catch (e) {
        return fallbackValue;
    }
}

function getStorageKeyForCurrentUser(baseStorageKey) {
    const user = getCurrentUser();
    const userId = user && user.id ? user.id : "guest";
    return baseStorageKey + "__" + userId;
}

// Si localStorage se llena, los datos quedan en memoria durante la sesión y se
// siguen sincronizando con Supabase (en vez de perderse en silencio).
const localDataMemoryFallback = {};

function getLocalDataByType(dataType) {
    const baseStorageKey = APP_DATA_STORAGE_KEYS[dataType];
    if (!baseStorageKey) return getDefaultDataForType(dataType);

    const scopedKey = getStorageKeyForCurrentUser(baseStorageKey);
    if (Object.prototype.hasOwnProperty.call(localDataMemoryFallback, scopedKey)) {
        return localDataMemoryFallback[scopedKey];
    }
    const scopedRaw = localStorage.getItem(scopedKey);
    if (scopedRaw != null) {
        return readJsonStorageValue(scopedKey, getDefaultDataForType(dataType));
    }

    // Migración silenciosa desde clave legacy (sin scope de usuario).
    const legacyRaw = localStorage.getItem(baseStorageKey);
    if (legacyRaw != null) {
        const legacyData = readJsonStorageValue(baseStorageKey, getDefaultDataForType(dataType));
        try {
            localStorage.setItem(scopedKey, JSON.stringify(legacyData));
        } catch (e) {
            // No-op: si no se puede persistir cache local, la app sigue.
        }
        return legacyData;
    }

    return getDefaultDataForType(dataType);
}

function setLocalDataByType(dataType, value) {
    const baseStorageKey = APP_DATA_STORAGE_KEYS[dataType];
    if (!baseStorageKey) return;
    const scopedKey = getStorageKeyForCurrentUser(baseStorageKey);
    try {
        localStorage.setItem(scopedKey, JSON.stringify(value));
        delete localDataMemoryFallback[scopedKey];
        return true;
    } catch (e) {
        console.warn("[DataSync] localStorage lleno o bloqueado; se usa memoria para", dataType, e);
        localDataMemoryFallback[scopedKey] = value;
        return false;
    }
}

function markDataTypeDirty(dataType) {
    dataSyncDirtyTypes[dataType] = true;
    if (dataSyncFlushTimer) clearTimeout(dataSyncFlushTimer);
    dataSyncFlushTimer = setTimeout(function () {
        flushPendingDataSync();
    }, 600);
}

function syncDataTypeImmediately(dataType) {
    dataSyncDirtyTypes[dataType] = true;
    if (dataSyncFlushTimer) {
        clearTimeout(dataSyncFlushTimer);
        dataSyncFlushTimer = null;
    }
    return flushPendingDataSync();
}

async function upsertRemoteDataType(dataType) {
    var cfg = window.BasketLabPlayerDomainConfig || {};
    if (
        (cfg.write || cfg.enabled) &&
        (dataType === APP_DATA_TYPES.playersTracking || dataType === APP_DATA_TYPES.shootingHeatmap)
    ) {
        return;
    }

    if (dataSyncUnsupportedTypes[dataType]) return;

    const client = getSupabaseClient();
    const user = getCurrentUser();
    if (!client || !user || !user.id) return;

    const payload = getLocalDataByType(dataType);
    const result = await client.from("user_app_data").upsert({
        user_id: user.id,
        data_type: dataType,
        payload: payload
    }, { onConflict: "user_id,data_type" });

    if (result.error) {
        // 23514 = la restricción CHECK de data_type no incluye este tipo (falta docs/sql/008 o 017).
        if ((dataType === APP_DATA_TYPES.learningProgress || dataType === APP_DATA_TYPES.trainingTemplates) && String(result.error.code) === "23514") {
            dataSyncUnsupportedTypes[dataType] = true;
            console.warn("[DataSync] Supabase todavía no acepta " + dataType + "; se guarda solo en este dispositivo hasta correr " + (dataType === APP_DATA_TYPES.trainingTemplates ? "docs/sql/017-training-templates.sql" : "docs/sql/008-learning-progress.sql"));
            return;
        }
        throw result.error;
    }
}

async function flushPendingDataSync() {
    if (dataSyncInProgress) return;
    if (!navigator.onLine) return;
    const client = getSupabaseClient();
    const user = getCurrentUser();
    if (!client || !user || !user.id) return;

    const types = Object.keys(dataSyncDirtyTypes).filter(function (t) { return dataSyncDirtyTypes[t]; });
    if (!types.length) return;

    dataSyncInProgress = true;
    try {
        for (var i = 0; i < types.length; i++) {
            var dataType = types[i];
            await upsertRemoteDataType(dataType);
            dataSyncDirtyTypes[dataType] = false;
        }
    } catch (error) {
        console.error("[DataSync] flush error", error);
    } finally {
        dataSyncInProgress = false;
    }
}

async function pullRemoteDataType(dataType) {
    var user = getCurrentUser();
    if (!user || !user.id) return;

    if (
        window.BasketLabPlayerDomainConfig &&
        (window.BasketLabPlayerDomainConfig.read || window.BasketLabPlayerDomainConfig.enabled) &&
        (dataType === APP_DATA_TYPES.playersTracking || dataType === APP_DATA_TYPES.shootingHeatmap)
    ) {
        try {
            await syncAuthCookiesFromClient();
            if (dataType === APP_DATA_TYPES.playersTracking) {
                var playersRes = await fetch("/api/players", { credentials: "same-origin" });
                var playersJson = await playersRes.json();
                if (playersJson.ok && Array.isArray(playersJson.items)) {
                    setLocalDataByType(dataType, playersJson.items);
                    return;
                }
            }
            if (dataType === APP_DATA_TYPES.shootingHeatmap) {
                var shootingRes = await fetch("/api/shooting", { credentials: "same-origin" });
                var shootingJson = await shootingRes.json();
                if (shootingJson.ok && shootingJson.payload) {
                    setLocalDataByType(dataType, shootingJson.payload);
                    return;
                }
            }
        } catch (apiErr) {
            console.warn("[PlayerDomain] relational read fallback to blob", dataType, apiErr);
        }
    }

    var client = getSupabaseClient();
    if (!client) return;

    try {
        var result = await client
            .from("user_app_data")
            .select("payload")
            .eq("user_id", user.id)
            .eq("data_type", dataType)
            .maybeSingle();

        if (result.error) throw result.error;

        var remoteData = result.data ? result.data.payload : undefined;
        var localData = getLocalDataByType(dataType);
        var resolution = resolveSyncData(dataType, localData, remoteData);
        setLocalDataByType(dataType, resolution.data);
        if (resolution.pushLocal) {
            await upsertRemoteDataType(dataType);
            dataSyncDirtyTypes[dataType] = false;
        }
    } catch (error) {
        console.error("[DataSync] pull error", dataType, error);
    }
}

async function bootstrapUserDataSync() {
    const client = getSupabaseClient();
    const user = getCurrentUser();
    if (!client || !user || !user.id) return;

    if (!dataSyncBoundOnlineListener) {
        window.addEventListener("online", function () {
            flushPendingDataSync();
        });
        dataSyncBoundOnlineListener = true;
    }
    bindDataSyncLifecycleListeners();

    if (dataSyncBootstrapPromise) return dataSyncBootstrapPromise;

    dataSyncBootstrapPromise = (async function () {
        const dataTypes = [
            APP_DATA_TYPES.plays,
            APP_DATA_TYPES.trainings,
            APP_DATA_TYPES.annualPlans,
            APP_DATA_TYPES.shootingHeatmap,
            APP_DATA_TYPES.playersTracking,
            APP_DATA_TYPES.learningProgress,
            APP_DATA_TYPES.trainingTemplates
        ];

        try {
            const remoteResult = await client
                .from("user_app_data")
                .select("data_type,payload")
                .eq("user_id", user.id);

            if (remoteResult.error) throw remoteResult.error;

            const remoteMap = {};
            (remoteResult.data || []).forEach(function (row) {
                remoteMap[row.data_type] = row.payload;
            });

            for (var i = 0; i < dataTypes.length; i++) {
                var t = dataTypes[i];
                var remoteData = Object.prototype.hasOwnProperty.call(remoteMap, t) ? remoteMap[t] : undefined;
                var localData = getLocalDataByType(t);

                var resolution = resolveSyncData(t, localData, remoteData);
                setLocalDataByType(t, resolution.data);
                if (resolution.pushLocal) {
                    await upsertRemoteDataType(t);
                }
            }

            await flushPendingDataSync();
            console.log("[DataSync] bootstrap completed");
        } catch (error) {
            console.error("[DataSync] bootstrap error", error);
        } finally {
            dataSyncBootstrapPromise = null;
        }
    })();

    return dataSyncBootstrapPromise;
}

window.BasketLabDataSync = {
    loadData: function (dataType) {
        return getLocalDataByType(dataType);
    },
    saveData: function (dataType, value) {
        setLocalDataByType(dataType, value);
        markDataTypeDirty(dataType);
    },
    flush: function () {
        return flushPendingDataSync();
    }
};

// ===============================
// UTILIDAD: JUGADAS GUARDADAS
// ===============================

// Las jugadas borradas se guardan como marcas { id, deleted: true, updated_at }
// para que la sincronización entre dispositivos no las vuelva a traer.
function loadSavedPlaysFromStorage() {
    const parsed = getLocalDataByType(APP_DATA_TYPES.plays);
    const all = Array.isArray(parsed) ? parsed : [];
    savedPlays = all.filter(function (p) { return p && !p.deleted; });
    deletedPlayTombstones = all.filter(function (p) { return p && p.deleted; });
}

function savePlaysToStorage() {
    const storedLocally = setLocalDataByType(APP_DATA_TYPES.plays, savedPlays.concat(deletedPlayTombstones));
    markDataTypeDirty(APP_DATA_TYPES.plays);
    return storedLocally;
}

// ===============================
// PLANIFICACIÓN DE ENTRENAMIENTOS
// ===============================

let entrenamientos = [];

/** Lista guardada completa, incluidas las marcas de borrado { id, deleted, deleted_at, updated_at }. */
function getPlanificacionesAnualesRaw() {
    const parsed = getLocalDataByType(APP_DATA_TYPES.annualPlans);
    return Array.isArray(parsed) ? parsed : [];
}

/** Planificaciones visibles (sin marcas de borrado, que solo sirven para sincronizar). */
function getPlanificacionesAnuales() {
    return getPlanificacionesAnualesRaw().filter(function (p) { return p && p.id != null && !p.deleted && !p.deleted_at; });
}

function savePlanificacionesAnuales(list) {
    // Conserva las marcas de borrado para que otro dispositivo no "resucite" una planificación eliminada.
    var ids = {};
    (list || []).forEach(function (p) { if (p && p.id != null) ids[String(p.id)] = true; });
    var tomb = getPlanificacionesAnualesRaw().filter(function (p) { return p && (p.deleted || p.deleted_at) && !ids[String(p.id)]; });
    setLocalDataByType(APP_DATA_TYPES.annualPlans, (list || []).concat(tomb));
    markDataTypeDirty(APP_DATA_TYPES.annualPlans);
}

function createCiclosBimestrales(anio) {
    var y = Number(anio) || new Date().getFullYear();
    var febLast = new Date(y, 2, 0).getDate();
    var meses = [
        { nombre: "Enero-Febrero", ini: [1, 1], fin: [2, febLast] },
        { nombre: "Marzo-Abril", ini: [3, 1], fin: [4, 30] },
        { nombre: "Mayo-Junio", ini: [5, 1], fin: [6, 30] },
        { nombre: "Julio-Agosto", ini: [7, 1], fin: [8, 31] },
        { nombre: "Septiembre-Octubre", ini: [9, 1], fin: [10, 31] },
        { nombre: "Noviembre-Diciembre", ini: [11, 1], fin: [12, 31] }
    ];
    var ciclos = [];
    var baseId = Date.now();
    meses.forEach(function (m, idx) {
        var id = baseId + idx;
        var dIni = new Date(y, m.ini[0] - 1, m.ini[1]);
        var dFin = new Date(y, m.fin[0] - 1, m.fin[1]);
        ciclos.push({
            id: id,
            nombre: m.nombre,
            fecha_inicio: dIni.toISOString().slice(0, 10),
            fecha_fin: dFin.toISOString().slice(0, 10),
            objetivo_principal: "",
            fundamentos_trabajados: "",
            notas: ""
        });
    });
    return ciclos;
}

function createCiclosFlexibles(anio) {
    var y = Number(anio) || new Date().getFullYear();
    var tramos = [
        { nombre: "Tramo 1 · Base", ini: [1, 1], fin: [3, 31] },
        { nombre: "Tramo 2 · Desarrollo", ini: [4, 1], fin: [6, 30] },
        { nombre: "Tramo 3 · Competitivo", ini: [7, 1], fin: [9, 30] },
        { nombre: "Tramo 4 · Cierre", ini: [10, 1], fin: [12, 31] }
    ];
    var ciclos = [];
    var baseId = Date.now();
    tramos.forEach(function (t, idx) {
        var id = baseId + idx;
        var dIni = new Date(y, t.ini[0] - 1, t.ini[1]);
        var dFin = new Date(y, t.fin[0] - 1, t.fin[1]);
        ciclos.push({
            id: id,
            nombre: t.nombre,
            fecha_inicio: dIni.toISOString().slice(0, 10),
            fecha_fin: dFin.toISOString().slice(0, 10),
            objetivo_principal: "",
            fundamentos_trabajados: "",
            notas: ""
        });
    });
    return ciclos;
}

function getPlanificacionMetodoInfo(metodo) {
    var key = String(metodo || "bimestral");
    if (key === "flexible") {
        return {
            label: "Planificación flexible",
            descripcion: "Permite adaptar el volumen y los objetivos según calendario, torneos y disponibilidad del equipo.",
            ciclosTitulo: "Tramos de planificación flexible"
        };
    }
    return {
        label: "Planificación bimestral",
        descripcion: "Muy común en muchos países por su equilibrio entre estructura, seguimiento y ajustes durante la temporada.",
        ciclosTitulo: "Ciclos bimestrales"
    };
}

function getAllCiclos() {
    const planificaciones = getPlanificacionesAnuales();
    const out = [];
    planificaciones.forEach(function (p) {
        // Las plantillas de Season Lab no tienen fechas reales: no se ofrecen como ciclo de un entrenamiento.
        if (p.es_plantilla || p.estado === "plantilla") return;
        (p.ciclos || []).forEach(function (c) {
            out.push({ ciclo: c, planificacionNombre: p.nombre || p.temporada || "Planificación", planificacionId: p.id });
        });
    });
    return out;
}

const TIPOS_BLOQUE = [
    { value: "calentamiento", label: "Calentamiento" },
    { value: "fundamentos", label: "Fundamentos" },
    { value: "tiro", label: "Tiro" },
    { value: "ejercicio", label: "Ejercicio" },
    { value: "tactica", label: "Táctica" },
    { value: "juego", label: "Juego" },
    { value: "vuelta_calma", label: "Vuelta a la calma" },
    { value: "notas", label: "Notas" }
];

function getBloquePlayIds(bloque) {
    return Array.isArray(bloque && bloque.play_ids) ? bloque.play_ids : [];
}

function buildBloquePlaysPrintHtml(playIds) {
    if (!playIds || !playIds.length) return "";
    loadSavedPlaysFromStorage();
    const plays = playIds
        .map(function (id) {
            return savedPlays.find(function (p) { return String(p.id) === String(id); });
        })
        .filter(Boolean);
    if (!plays.length) return "";

    return plays
        .map(function (play) {
            const steps = getPlayStepImages(play, 900);
            const stepsHtml = steps.length
                ? steps
                      .map(function (stepUrl, idx) {
                          const src = typeof stepUrl === "string" ? stepUrl : "";
                          return (
                              '<div class="bloquePdfPlayStep">' +
                              '<span class="bloquePdfPlayStepNum">Paso ' +
                              (idx + 1) +
                              "</span>" +
                              '<img src="' +
                              src +
                              '" alt="Paso ' +
                              (idx + 1) +
                              '" />' +
                              "</div>"
                          );
                      })
                      .join("")
                : '<p class="bloquePdfPlayEmpty">Sin pasos en esta jugada.</p>';
            const desc = String(play.description || "").trim();
            return (
                '<div class="bloquePdfPlay">' +
                '<div class="bloquePdfPlayHead">' +
                "<strong>" +
                escapeHtml(play.name || "Jugada") +
                "</strong>" +
                (steps.length ? '<span class="bloquePdfPlayMeta">' + steps.length + " paso(s)</span>" : "") +
                "</div>" +
                (desc ? '<p class="bloquePdfPlayDesc">' + escapeHtml(desc) + "</p>" : "") +
                '<div class="bloquePdfPlaySteps">' +
                stepsHtml +
                "</div></div>"
            );
        })
        .join("");
}

/** Lista completa guardada, incluidas las marcas de borrado { id, deleted, deleted_at, updated_at }. */
function getEntrenamientosRaw() {
    const parsed = getLocalDataByType(APP_DATA_TYPES.trainings);
    return Array.isArray(parsed) ? parsed : [];
}

/** Entrenamientos visibles: sin las marcas de borrado (que solo sirven para sincronizar). */
function getEntrenamientos() {
    return getEntrenamientosRaw().filter(function (e) { return e && e.id != null && !e.deleted && !e.deleted_at; });
}

/** Marcas de borrado guardadas que no están en la lista que se va a guardar (para no perderlas). */
function keepTrainingTombstones(list) {
    var ids = {};
    (list || []).forEach(function (e) { if (e && e.id != null) ids[String(e.id)] = true; });
    return getEntrenamientosRaw().filter(function (e) { return e && (e.deleted || e.deleted_at) && !ids[String(e.id)]; });
}

/*
 * Marca con updated_at los entrenamientos que cambiaron respecto de lo guardado.
 * Sin esta marca, la sincronización entre dispositivos (mergeArrayDataById) no puede saber
 * cuál versión es la nueva y una copia vieja de otro dispositivo pisaba los bloques nuevos.
 */
function stampChangedEntrenamientos(list) {
    var before = getLocalDataByType(APP_DATA_TYPES.trainings);
    var prev = {};
    (Array.isArray(before) ? before : []).forEach(function (e) {
        if (e && e.id != null) prev[String(e.id)] = e;
    });
    var now = new Date().toISOString();
    function sig(e) {
        var c = Object.assign({}, e);
        delete c.updated_at;
        return JSON.stringify(c);
    }
    (list || []).forEach(function (e) {
        if (!e || e.id == null) return;
        var old = prev[String(e.id)];
        if (!old || sig(old) !== sig(e)) e.updated_at = now;
    });
}

function saveEntrenamientos() {
    stampChangedEntrenamientos(entrenamientos);
    var stored = setLocalDataByType(APP_DATA_TYPES.trainings, entrenamientos.concat(keepTrainingTombstones(entrenamientos)));
    markDataTypeDirty(APP_DATA_TYPES.trainings);
    return stored;
}

/*
 * Guarda un tipo de datos en la cuenta ahora mismo y espera el resultado (no en segundo plano).
 * Devuelve { sync: "remote" | "local" (sin sesión) | "offline" | "error", error }.
 * Si falla, el tipo queda pendiente y se vuelve a intentar con la próxima sincronización.
 */
async function persistDataTypeNow(dataType) {
    var client = getSupabaseClient();
    var user = getCurrentUser();
    if (!client || !user || !user.id) return { sync: "local" };
    dataSyncDirtyTypes[dataType] = true;
    if (typeof navigator !== "undefined" && navigator.onLine === false) return { sync: "offline" };
    if (dataSyncFlushTimer) {
        clearTimeout(dataSyncFlushTimer);
        dataSyncFlushTimer = null;
    }
    try {
        await upsertRemoteDataType(dataType);
        dataSyncDirtyTypes[dataType] = false;
        return { sync: "remote" };
    } catch (error) {
        console.error("[DataSync] No se pudo guardar " + dataType + " en la cuenta", error);
        var msg = (error && (error.message || error.code)) || "error de conexión";
        if (error && (String(error.code) === "42501" || /row-level security|permission/i.test(String(error.message || "")))) {
            msg = "la cuenta no tiene permiso para guardar (" + msg + ")";
        }
        return { sync: "error", error: msg };
    }
}

function calcularDuracionTotal(bloques) {
    if (!Array.isArray(bloques)) return 0;
    return bloques.reduce((sum, b) => sum + (Number(b.duracion_minutos) || 0), 0);
}

/*
 * Training Lab (js/training-lab.js) es el planificador. Estas rutas internas no suman entradas
 * al menú global: "planificacion" (inicio), "trlab_lista" (Mis entrenamientos) y
 * "trlab_editor__<id>" (editor). renderPlanificacionView se mantiene como punto de entrada
 * para el dashboard, la planificación anual y las fichas de ejercicio.
 */
function renderPlanificacionView(editingId) {
    if (editingId !== undefined && editingId !== null) loadContent("trlab_editor__" + editingId);
    else loadContent("planificacion");
}

function trainingLabRoute(sectionId) {
    if (sectionId === "planificacion") return "inicio";
    if (sectionId === "trlab_lista") return "lista";
    if (sectionId === "trlab_calendario") return "calendario";
    if (sectionId === "trlab_plantillas") return "plantillas";
    if (sectionId === "trlab_historial") return "historial";
    if (sectionId.indexOf("trlab_plantilla__") === 0) return "editor:" + sectionId.slice("trlab_plantilla__".length) + ":plantilla";
    if (sectionId.indexOf("trlab_editor__") === 0) return "editor:" + sectionId.slice("trlab_editor__".length);
    if (sectionId.indexOf("trlab_cancha__") === 0) return "cancha:" + sectionId.slice("trlab_cancha__".length);
    if (sectionId.indexOf("trlab_analisis__") === 0) return "analisis:" + sectionId.slice("trlab_analisis__".length);
    return null;
}

function renderTrainingLabSection(route) {
    var contentDiv = document.getElementById("content");
    if (!contentDiv) return;
    entrenamientos = getEntrenamientos();
    preloadTrainingPdfLogo();
    if (!window.BasketTrainingLab || !window.BasketTrainingLabCore) {
        contentDiv.innerHTML = '<section class="manual-section"><h2>Training Lab</h2><p>No se pudo cargar el planificador. Recargá la página: tus entrenamientos siguen guardados.</p></section>';
        return;
    }
    var tpl = /:plantilla$/.test(route);
    window.BasketTrainingLab.render(contentDiv, tpl ? route.replace(/:plantilla$/, "") : route, getTrainingLabHost(tpl ? "template" : null));
}

function getEntrenamientoFechaKey(entrenamiento) {
    var raw = String((entrenamiento && entrenamiento.fecha) || "").trim();
    if (!raw) return "";
    var d = new Date(raw + "T00:00:00");
    if (isNaN(d.getTime())) return "";
    // Fecha local (no UTC): con toISOString el día se corría en husos horarios al este de UTC.
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

function formatEntrenamientoFecha(entrenamiento) {
    var key = getEntrenamientoFechaKey(entrenamiento);
    if (!key) return "Sin fecha";
    return new Date(key + "T00:00:00").toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" });
}


function escapeHtml(str) {
    if (str == null) return "";
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
}

function formatFechaAR(iso) {
    if (!iso) return "—";
    try {
        // "AAAA-MM-DD" es una fecha local: new Date("2026-11-30") la toma como UTC y en Argentina mostraba el 29.
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso));
        const d = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(iso);
        return d.toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" });
    } catch (e) {
        return String(iso);
    }
}

function getTipoBloqueLabel(value) {
    const t = TIPOS_BLOQUE.find(x => x.value === value);
    return t ? t.label : (value || "—");
}

/*
 * Documento para descargar de un entrenamiento (formatos completo, resumen e informe técnico).
 * El armado vive en js/training-pdf.js; acá se le pasa lo que depende de la app:
 * pizarras de la Academia, jugadas guardadas, logo, fechas y el catálogo (cuando lo da Training Lab).
 */
// El logo va incrustado en el documento (data URL) para que la ventana de impresión no dependa
// de volver a pedirlo a la red. Se usa el PNG oficial (el mismo de los correos): el SVG tiene
// degradados y sombras que algunos visores de PDF dibujan mal. Si todavía no se cargó, va la dirección.
var TRAINING_PDF_LOGO_URL = "/assets/images/logo-basketlab-email.png";
var trainingPdfLogo = null;
function preloadTrainingPdfLogo() {
    if (trainingPdfLogo || typeof fetch !== "function" || typeof FileReader !== "function") return;
    fetch(window.location.origin + TRAINING_PDF_LOGO_URL)
        .then(function (r) { return r.ok ? r.blob() : null; })
        .then(function (blob) {
            if (!blob || !/^image\//.test(blob.type)) return;
            var fr = new FileReader();
            fr.onload = function () { if (typeof fr.result === "string") trainingPdfLogo = fr.result; };
            fr.readAsDataURL(blob);
        })
        .catch(function () { /* se usa la dirección normal */ });
}

function buildEntrenamientoPrintHtml(ent, opts) {
    opts = opts || {};
    preloadTrainingPdfLogo();
    const user = getCurrentUser();
    const env = {
        Core: window.BasketTrainingLabCore,
        esc: escapeHtml,
        fmtDate: formatFechaAR,
        coach: user && (user.name || user.username) ? user.name || user.username : "",
        logo: trainingPdfLogo || window.location.origin + TRAINING_PDF_LOGO_URL,
        generatedAt: formatFechaAR(new Date().toISOString()),
        describeConditions: window.BasketExercises ? window.BasketExercises.describeConditions : null,
        boardFrames: academyBoardFrames,
        // Jugadas adjuntas en el formato corto: los pasos, sin descripción.
        playImages: function (b, width) {
            loadSavedPlaysFromStorage();
            return (getBloquePlayIds(b) || []).reduce(function (all, id) {
                var play = savedPlays.find(function (p) { return String(p.id) === String(id); });
                return play ? all.concat(getPlayStepImages(play, width)) : all;
            }, []);
        },
        playsHtml: function (b) { return buildBloquePlaysPrintHtml(getBloquePlayIds(b)); },
        exerciseFor: typeof opts.exerciseFor === "function" ? opts.exerciseFor : null,
        topicOf: typeof opts.topicOf === "function" ? opts.topicOf : null,
        methodInfo: typeof opts.methodInfo === "function" ? opts.methodInfo : null,
        taskTypeLabel: window.BasketExercises && window.BasketExercises.taskTypeLabel ? window.BasketExercises.taskTypeLabel : null
    };
    return window.BasketTrainingPdf.build(ent, opts, env);
}

/** Datos del entrenamiento para PDF: si estás en el editor, usa lo que hay en el formulario (aunque no guardaste). */
/** Pizarra del ejercicio de la Academia (o de su variante) para el PDF, sin copiarla a "Jugadas". */
/** Índices de fotogramas para el PDF: todos si son pocos; si no, inicio, intermedios repartidos y final. */
function pdfBoardFramePicks(n, max) {
    if (n <= max) return Array.from({ length: n }, (_, i) => i);
    if (max <= 1) return [0];
    const out = [];
    for (let k = 0; k < max; k++) out.push(Math.round(k * (n - 1) / (max - 1)));
    return out.filter((v, i, a) => a.indexOf(v) === i);
}

/** Pasos que aportan algo: se saltea el que no tiene flechas y ubica a todos igual que el siguiente. */
function usefulBoardPhases(phases) {
    const layout = p => JSON.stringify((p.objects || []).map(o => [o.id, o.x, o.y]).sort());
    return phases.map((_p, i) => i).filter(i => {
        const next = phases[i + 1];
        return !next || (phases[i].strokes || []).length > 0 || layout(phases[i]) !== layout(next);
    });
}

/**
 * Fotogramas de la pizarra del ejercicio de la Academia (o de la variante elegida) para el documento.
 * Devuelve { title, total, frames: [{ n, src, name, note }], phases: [{ name, note }] } o null.
 * max = "utiles": todos los pasos menos los que solo repiten la ubicación del siguiente, sin rótulo.
 */
function academyBoardFrames(b, max, width) {
    var ref = b && b.academy_ref;
    var engine = getBoardEngine();
    if (!ref || !ref.board_id || !engine || !window.BasketAcademy) return null;
    // Los ejercicios de preparación física no están en BasketAcademy: se buscan en la biblioteca completa.
    var art = window.BasketAcademy.get(ref.article_id) || getExercisesHost().articles().find(function (a) { return a.id === ref.article_id; });
    var def = art && (art.boards || []).find(function (x) { return x.id === ref.board_id; });
    if (!def) return null;
    try {
        var doc = window.BasketAcademy.boardFromSpec(def.spec, engine);
        // Secuencias largas: fotogramas representativos (inicio, intermedios y final) y la secuencia completa en texto.
        var useful = max === "utiles";
        var picks = useful ? usefulBoardPhases(doc.phases) : pdfBoardFramePicks(doc.phases.length, max || 4);
        return {
            title: def.title,
            total: doc.phases.length,
            tall: !!(doc.view && doc.view.court === "full"),
            frames: picks.map(function (i) {
                var ph = doc.phases[i];
                return { n: i + 1, src: engine.renderPhaseImage(doc, i, { width: width || 900, label: useful ? false : undefined }), name: ph.name || "", note: ph.note || "" };
            }),
            phases: doc.phases.map(function (ph) { return { name: ph.name || "", note: ph.note || "" }; })
        };
    } catch (e) {
        console.warn("[Descarga] no se pudo dibujar la pizarra del ejercicio", e);
        return null;
    }
}

function getEntrenamientoForPdf(entrenamientoId) {
    return getEntrenamientos().find(function (e) { return String(e.id) === String(entrenamientoId); }) || null;
}

function printEntrenamiento(entrenamientoId, opts) {
    const ent = getEntrenamientoForPdf(entrenamientoId);
    if (!ent) return;
    printEntrenamientoRecord(ent, opts);
}

function printEntrenamientoRecord(ent, opts) {
    const html = buildEntrenamientoPrintHtml(ent, opts);
    window.BasketPrintDoc.open(html);
}

function buildPlayPrintHtml(play) {
    const user = getCurrentUser();
    const coachName = (user && (user.name || user.username)) ? escapeHtml(user.name || user.username) : "—";
    const name = escapeHtml(play.name || "Jugada");
    const steps = getPlayStepImages(play, 1100);
    const phaseNames = play.board && Array.isArray(play.board.phases) ? play.board.phases : [];
    const stepsHtml = steps.length
        ? steps.map((stepUrl, idx) => {
            const src = typeof stepUrl === "string" ? stepUrl : "";
            return `
            <div class="jPaso">
              <div class="jPasoBar">
                <span class="jPasoTit">${phaseNames[idx] ? "Fase " + (idx + 1) + " · " + escapeHtml(phaseNames[idx].name || "") : "Paso " + (idx + 1)}</span>
                <span class="jPasoSub">de ${steps.length}</span>
              </div>
              <div class="jPasoImgWrap">
                <img src="${src}" alt="Paso ${idx + 1}" />
              </div>
              ${phaseNames[idx] && phaseNames[idx].note ? `<p class="jPasoNota">${escapeHtml(phaseNames[idx].note)}</p>` : ""}
            </div>`;
        }).join("")
        : `<p class="jEmpty">No hay pasos en esta jugada.</p>`;

    const descRaw = String(play.description || "").trim();
    const descripcionBlock = descRaw
        ? `<section class="jDescripcion">
            <h2 class="jDescripcionTit">Descripción</h2>
            <div class="jDescripcionBody">${escapeHtml(descRaw)}</div>
          </section>`
        : "";

    return `
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Jugada — ${name}</title>
  <style>
    *{box-sizing:border-box}
    body{margin:0;padding:28px;font-family:"Segoe UI",system-ui,sans-serif;color:#111;background:#fff}
    .page{max-width:820px;margin:0 auto}
    .header{display:flex;align-items:center;gap:18px;padding-bottom:16px;border-bottom:2px solid #e5e7eb}
    .logo{width:74px;height:74px;flex-shrink:0}
    h1{margin:0;font-size:26px;line-height:1.15}
    .sub{margin:8px 0 0;color:#6b7280;font-size:14px}
    .badge{display:inline-block;padding:6px 12px;border-radius:999px;background:linear-gradient(135deg,rgba(255,152,0,.2),rgba(230,81,0,.12));color:#7c2d12;font-weight:800;font-size:12px;border:1px solid rgba(255,152,0,.4)}
    .intro{margin:20px 0;padding:14px 16px;background:#fff8e1;border-left:4px solid #ff9800;border-radius:0 10px 10px 0;font-size:14px;line-height:1.5}
    .jPaso{margin-bottom:22px;border:2px solid #1e3a5f;border-radius:14px;overflow:hidden;page-break-inside:avoid;box-shadow:0 2px 10px rgba(0,0,0,.08)}
    .jPasoBar{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;background:linear-gradient(135deg,#1e3a5f,#2d5a87);color:#fff}
    .jPasoTit{font-size:16px;font-weight:800}
    .jPasoSub{font-size:13px;opacity:.9}
    .jPasoImgWrap{padding:12px;background:#f8fafc;text-align:center}
    .jPasoImgWrap img{max-width:100%;height:auto;display:block;margin:0 auto;border-radius:8px;border:1px solid #e5e7eb}
    .jPasoNota{margin:0;padding:10px 16px 14px;background:#f8fafc;font-size:13px;line-height:1.5;color:#1f2937;white-space:pre-wrap}
    .jEmpty{color:#6b7280;padding:20px;text-align:center}
    .jDescripcion{margin:20px 0 24px;padding:16px 18px;background:#f0f7ff;border:2px solid #1e3a5f;border-radius:12px;page-break-inside:avoid}
    .jDescripcionTit{margin:0 0 10px;font-size:15px;font-weight:800;color:#1e3a5f;text-transform:uppercase;letter-spacing:.04em}
    .jDescripcionBody{font-size:14px;line-height:1.55;color:#1a1a1a;white-space:pre-wrap}
    .footer{margin-top:24px;display:flex;justify-content:space-between;color:#6b7280;font-size:12px;border-top:1px solid #e5e7eb;padding-top:14px}
    .printHint{margin-top:14px;padding:10px 12px;border:1px dashed rgba(17,24,39,.25);border-radius:12px;color:#6b7280;font-size:12px}
    @media print{
      body{padding:0}
      .page{max-width:none;margin:0}
      .printHint{display:none}
      @page{size:A4;margin:12mm}
    }
  </style>
</head>
<body>
  <div class="page">
    <div class="header">
      <img class="logo" src="${window.location.origin}/assets/images/logo-basketlab.svg" alt="Basket Lab" />
      <div>
        <h1>${name}</h1>
        <p class="sub"><span class="badge">Jugada · ${steps.length} paso(s)</span> &nbsp; Coach: <strong>${coachName}</strong></p>
      </div>
    </div>
    ${descripcionBlock}
    <p class="intro"><strong>Paso a paso:</strong> cada recuadro muestra el estado de la pizarra en orden. Ideal para repasar con el equipo o imprimir como guía.</p>
    ${stepsHtml}
    <div class="footer">
      <div>Basket Lab · By Coach Fritz</div>
      <div>Generado: ${formatFechaAR(new Date().toISOString())}</div>
    </div>
    <div class="printHint">Tip: en impresión elegí <strong>Guardar como PDF</strong>.</div>
  </div>
  <script>
    window.addEventListener('load', function () { window.focus(); window.print(); });
  </script>
</body>
</html>`;
}

function printPlayPdf(playId) {
    loadSavedPlaysFromStorage();
    const play = savedPlays.find(p => String(p.id) === String(playId));
    if (!play) return;
    printPlayRecord(play);
}

function printPlayRecord(play) {
    const html = buildPlayPrintHtml(play);
    window.BasketPrintDoc.open(html);
}

/**
 * Elimina un entrenamiento dejando una marca de borrado sincronizable: así otro dispositivo con
 * una copia vieja no lo vuelve a traer al sincronizar (antes reaparecía).
 */
async function deleteEntrenamiento(id) {
    var now = new Date().toISOString();
    var raw = getEntrenamientosRaw().map(function (e) {
        return e && String(e.id) === String(id) ? { id: e.id, deleted: true, deleted_at: now, updated_at: now } : e;
    });
    setLocalDataByType(APP_DATA_TYPES.trainings, raw);
    entrenamientos = getEntrenamientos();
    return persistDataTypeNow(APP_DATA_TYPES.trainings);
}

// ===============================
// PLANIFICACIÓN ANUAL
// ===============================

function getEntrenamientosByCiclo(cicloId) {
    return getEntrenamientos().filter(function (e) { return e.ciclo_id != null && String(e.ciclo_id) === String(cicloId); });
}

/** Entrenamientos cuya fecha cae dentro del rango del ciclo. Opcionalmente filtra por categoría de la planificación. */
function getEntrenamientosForCicloByDate(ciclo, plan) {
    var lista = getEntrenamientos();
    var ini = ciclo.fecha_inicio ? new Date(ciclo.fecha_inicio) : null;
    var fin = ciclo.fecha_fin ? new Date(ciclo.fecha_fin) : null;
    var catPlan = (plan && plan.categoria) ? String(plan.categoria).trim() : "";
    return lista.filter(function (e) {
        if (!e.fecha) return false;
        var d = new Date(e.fecha);
        if (ini && d < ini) return false;
        if (fin && d > fin) return false;
        if (catPlan && String(e.categoria || "").trim() !== catPlan) return false;
        return true;
    });
}

function renderPlanificacionAnualView() {
    var contentDiv = document.getElementById("content");
    if (!contentDiv) return;
    var list = getPlanificacionesAnuales();
    var user = getCurrentUser();
    var usuarioId = (user && user.username) ? user.username : "default";

    var cards = list.map(function (p) {
        var fechaIni = p.fecha_inicio ? formatFechaAR(p.fecha_inicio) : "—";
        var fechaFin = p.fecha_fin ? formatFechaAR(p.fecha_fin) : "—";
        var metodoInfo = getPlanificacionMetodoInfo(p.metodo_planificacion);
        return (
            '<article class="planificacion-anual-card" data-id="' + p.id + '">' +
            '  <div class="planificacion-anual-card-main">' +
            '    <h3>' + escapeHtml(p.nombre || "Planificación " + (p.temporada || "")) + '</h3>' +
            '    <p class="planificacion-anual-meta">' + escapeHtml(p.categoria || "—") + ' · Temporada ' + escapeHtml(String(p.temporada || "")) + '</p>' +
            '    <p class="planificacion-anual-fechas">' + fechaIni + ' – ' + fechaFin + '</p>' +
            '    <p class="planificacion-anual-metodo"><strong>' + escapeHtml(metodoInfo.label) + ":</strong> " + escapeHtml(metodoInfo.descripcion) + '</p>' +
            '  </div>' +
            '  <div class="planificacion-anual-card-actions">' +
            '    <button type="button" class="btn-editar" onclick="renderPlanificacionAnualDetalleView(' + p.id + ')">Ver ciclos</button>' +
            '    <button type="button" class="btn-borrar" onclick="deletePlanificacionAnual(' + p.id + ')">Borrar</button>' +
            '  </div>' +
            '</article>'
        );
    }).join("");

    contentDiv.innerHTML = (
        '<section class="manual-section planificacion-view">' +
        '  <h2>Planificación anual</h2>' +
        '  <p>Elegí el método de planificación que mejor se adapte a tu equipo: bimestral (estructura tradicional) o flexible (ajuste según calendario).</p>' +
        '  <div class="planificacion-actions">' +
        '    <button type="button" class="toolbar-button toolbar-button-accent" onclick="mostrarModalPlanificacionAnual()">Crear planificación anual</button>' +
        '  </div>' +
        '  <div class="entrenamientos-list" id="planificacion-anual-list">' +
        (cards || '<p class="text-muted">No hay planificaciones anuales. Creá una para empezar.</p>') +
        '  </div>' +
        '</section>' +
        '<div id="modal-planificacion-anual" class="modal" style="display:none;">' +
        '  <div class="modal-content">' +
        '    <h3>Nueva planificación anual</h3>' +
        '    <form id="form-planificacion-anual">' +
        '      <div class="form-row"><label>Nombre</label><input type="text" name="nombre" placeholder="Ej: Planificación U15 2026" required></div>' +
        '      <div class="form-row"><label>Categoría</label><select name="categoria">' +
        '        <option value="U13">U13</option><option value="U15">U15</option><option value="U17">U17</option><option value="Primera">Primera</option><option value="Otro">Otro</option>' +
        '      </select></div>' +
        '      <div class="form-row"><label>Temporada (año)</label><input type="number" name="temporada" min="2020" max="2030" value="' + new Date().getFullYear() + '" required></div>' +
        '      <div class="form-row">' +
        '        <label>Método de planificación</label>' +
        '        <div class="plan-method-grid">' +
        '          <label class="plan-method-option">' +
        '            <input type="radio" name="metodo_planificacion" value="bimestral" checked>' +
        '            <span class="plan-method-title">Bimestral (6 ciclos)</span>' +
        '            <small>Muy común en muchos países. Ideal para sostener orden y evaluar avances cada 2 meses.</small>' +
        '          </label>' +
        '          <label class="plan-method-option">' +
        '            <input type="radio" name="metodo_planificacion" value="flexible">' +
        '            <span class="plan-method-title">Flexible (4 tramos)</span>' +
        '            <small>Recomendado si querés ajustar carga y objetivos según torneos, calendario y realidad del grupo.</small>' +
        '          </label>' +
        '        </div>' +
        '      </div>' +
        '      <div class="form-actions">' +
        '        <button type="submit" class="toolbar-button toolbar-button-accent">Crear planificación</button>' +
        '        <button type="button" class="toolbar-button" onclick="cerrarModalPlanificacionAnual()">Cancelar</button>' +
        '      </div>' +
        '    </form>' +
        '  </div>' +
        '</div>'
    );

    var form = document.getElementById("form-planificacion-anual");
    if (form) {
        form.onsubmit = function (ev) {
            ev.preventDefault();
            var fd = new FormData(form);
            var nombre = fd.get("nombre") || "";
            var categoria = fd.get("categoria") || "";
            var temporada = parseInt(fd.get("temporada"), 10) || new Date().getFullYear();
            var metodo = String(fd.get("metodo_planificacion") || "bimestral");
            var listP = getPlanificacionesAnuales();
            var id = Date.now();
            var ciclos = metodo === "flexible" ? createCiclosFlexibles(temporada) : createCiclosBimestrales(temporada);
            var fechaIni = temporada + "-01-01";
            var fechaFin = temporada + "-12-31";
            listP.push({
                id: id,
                nombre: nombre,
                categoria: categoria,
                temporada: temporada,
                metodo_planificacion: metodo,
                fecha_inicio: fechaIni,
                fecha_fin: fechaFin,
                usuario_id: usuarioId,
                ciclos: ciclos
            });
            savePlanificacionesAnuales(listP);
            cerrarModalPlanificacionAnual();
            renderPlanificacionAnualDetalleView(id);
        };
    }
    injectNavBackButton();
}

function mostrarModalPlanificacionAnual() {
    var modal = document.getElementById("modal-planificacion-anual");
    if (modal) modal.style.display = "flex";
}

function cerrarModalPlanificacionAnual() {
    var modal = document.getElementById("modal-planificacion-anual");
    if (modal) modal.style.display = "none";
}

function deletePlanificacionAnual(id) {
    if (!confirm("¿Borrar esta planificación anual y sus ciclos? Los entrenamientos no se borran, solo se desvincula el ciclo.")) return;
    removeSeasonPlan(id).then(function () { renderPlanificacionAnualView(); });
}

function renderPlanificacionAnualDetalleView(planificacionId) {
    var contentDiv = document.getElementById("content");
    if (!contentDiv) return;
    var list = getPlanificacionesAnuales();
    var plan = list.find(function (p) { return p.id === planificacionId; });
    if (!plan) {
        renderPlanificacionAnualView();
        return;
    }

    var metodoInfo = getPlanificacionMetodoInfo(plan.metodo_planificacion);
    var ciclosHtml = (plan.ciclos || []).map(function (c, idx) {
        var entList = getEntrenamientosForCicloByDate(c, plan);
        var count = entList.length;
        var entLinks = entList.slice(0, 15).map(function (e) {
            return '<a href="#" class="plan-anual-ent-link" onclick="renderPlanificacionView(' + e.id + '); return false;">' + escapeHtml(e.nombre || "Sin nombre") + '</a>';
        }).join(", ");
        if (entList.length > 15) entLinks += " <span class=\"text-muted\">+ " + (entList.length - 15) + " más</span>";
        return (
            '<div class="ciclo-card" data-ciclo-id="' + c.id + '">' +
            '  <div class="ciclo-card-header">' +
            '    <span class="ciclo-card-num">Ciclo ' + (idx + 1) + '</span>' +
            '    <span class="ciclo-card-nombre">' + escapeHtml(c.nombre) + '</span>' +
            '  </div>' +
            '  <p class="ciclo-card-fechas">' + (c.fecha_inicio ? formatFechaAR(c.fecha_inicio) : "—") + ' – ' + (c.fecha_fin ? formatFechaAR(c.fecha_fin) : "—") + '</p>' +
            '  <p class="ciclo-card-objetivo"><strong>Objetivo:</strong> ' + (c.objetivo_principal ? escapeHtml(c.objetivo_principal) : '<span class="text-muted">Sin definir</span>') + '</p>' +
            '  <p class="ciclo-card-count">Entrenamientos: <strong>' + count + '</strong></p>' +
            (entLinks ? '<p class="ciclo-card-entrenamientos">' + entLinks + '</p>' : '') +
            '  <button type="button" class="btn-editar-small" onclick="editarCiclo(' + plan.id + ',' + c.id + ')">Editar ciclo</button>' +
            '</div>'
        );
    }).join("");

    contentDiv.innerHTML = (
        '<section class="manual-section planificacion-view">' +
        '  <div class="planificacion-header">' +
        '    <button type="button" class="btn-back" onclick="renderPlanificacionAnualView()">← Volver a planificaciones</button>' +
        '    <h2>' + escapeHtml(plan.nombre || "Planificación " + plan.temporada) + '</h2>' +
        '  </div>' +
        '  <p class="planificacion-anual-meta">' + escapeHtml(plan.categoria || "—") + ' · Temporada ' + plan.temporada + '</p>' +
        '  <p class="planificacion-anual-metodo"><strong>' + escapeHtml(metodoInfo.label) + ":</strong> " + escapeHtml(metodoInfo.descripcion) + '</p>' +
        '  <h3 class="section-title">' + escapeHtml(metodoInfo.ciclosTitulo) + '</h3>' +
        '  <div class="ciclos-grid" id="ciclos-grid">' + ciclosHtml + '</div>' +
        '</section>' +
        '<div id="modal-ciclo" class="modal" style="display:none;">' +
        '  <div class="modal-content">' +
        '    <h3>Editar ciclo</h3>' +
        '    <form id="form-ciclo">' +
        '      <input type="hidden" name="planificacion_id" id="ciclo-planificacion-id">' +
        '      <input type="hidden" name="ciclo_id" id="ciclo-id-input">' +
        '      <div class="form-row"><label>Objetivo principal</label><input type="text" name="objetivo_principal" id="ciclo-objetivo" placeholder="Ej: Dribbling"></div>' +
        '      <div class="form-row"><label>Fundamentos trabajados</label><input type="text" name="fundamentos_trabajados" id="ciclo-fundamentos" placeholder="Ej: Crossover, between legs"></div>' +
        '      <div class="form-row"><label>Notas</label><textarea name="notas" id="ciclo-notas" rows="2"></textarea></div>' +
        '      <div class="form-actions">' +
        '        <button type="submit" class="toolbar-button toolbar-button-accent">Guardar</button>' +
        '        <button type="button" class="toolbar-button" onclick="cerrarModalCiclo()">Cancelar</button>' +
        '      </div>' +
        '    </form>' +
        '  </div>' +
        '</div>'
    );

    var formCiclo = document.getElementById("form-ciclo");
    if (formCiclo) {
        formCiclo.onsubmit = function (ev) {
            ev.preventDefault();
            var planId = parseInt(document.getElementById("ciclo-planificacion-id").value, 10);
            var cicloId = parseInt(document.getElementById("ciclo-id-input").value, 10);
            var listP = getPlanificacionesAnuales();
            var plan = listP.find(function (p) { return p.id === planId; });
            if (!plan || !plan.ciclos) return;
            var ciclo = plan.ciclos.find(function (c) { return c.id === cicloId; });
            if (!ciclo) return;
            ciclo.objetivo_principal = document.getElementById("ciclo-objetivo").value.trim();
            ciclo.fundamentos_trabajados = document.getElementById("ciclo-fundamentos").value.trim();
            ciclo.notas = document.getElementById("ciclo-notas").value.trim();
            savePlanificacionesAnuales(listP);
            cerrarModalCiclo();
            renderPlanificacionAnualDetalleView(planId);
        };
    }
    injectNavBackButton();
}

function editarCiclo(planificacionId, cicloId) {
    var list = getPlanificacionesAnuales();
    var plan = list.find(function (p) { return p.id === planificacionId; });
    if (!plan || !plan.ciclos) return;
    var ciclo = plan.ciclos.find(function (c) { return c.id === cicloId; });
    if (!ciclo) return;
    document.getElementById("ciclo-planificacion-id").value = planificacionId;
    document.getElementById("ciclo-id-input").value = cicloId;
    document.getElementById("ciclo-objetivo").value = ciclo.objetivo_principal || "";
    document.getElementById("ciclo-fundamentos").value = ciclo.fundamentos_trabajados || "";
    document.getElementById("ciclo-notas").value = ciclo.notas || "";
    document.getElementById("modal-ciclo").style.display = "flex";
}

function cerrarModalCiclo() {
    var modal = document.getElementById("modal-ciclo");
    if (modal) modal.style.display = "none";
}

// ===============================
// SEGUIMIENTO DE JUGADORES
// ===============================

var PLAYER_FUNDAMENTALS_SCHEMA = [
    {
        group: "Dribbling",
        items: [
            { key: "drib_control", label: "Control" },
            { key: "drib_weak_hand", label: "Mano débil" }
        ]
    },
    {
        group: "Tiro",
        items: [
            { key: "shot_mechanics", label: "Mecánica" },
            { key: "shot_consistency", label: "Consistencia" }
        ]
    },
    {
        group: "Pase",
        items: [
            { key: "pass_accuracy", label: "Precisión" },
            { key: "pass_decisions", label: "Decisiones" }
        ]
    },
    {
        group: "Finalización",
        items: [
            { key: "finish_definition", label: "Definición" },
            { key: "finish_both_hands", label: "Uso de ambas manos" }
        ]
    }
];

var PLAYER_STATS_FIELDS = [
    { key: "ft_pct", label: "% tiros libres" },
    { key: "fg_pct", label: "% tiros de campo" },
    { key: "three_pct", label: "% triples" },
    { key: "assists", label: "Asistencias" },
    { key: "turnovers", label: "Pérdidas" },
    { key: "rebounds", label: "Rebotes" }
];

function nowIso() {
    return new Date().toISOString();
}

function formatDateTimeAR(iso) {
    if (!iso) return "—";
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function getPlayersTracking() {
    var parsed = getLocalDataByType(APP_DATA_TYPES.playersTracking);
    return Array.isArray(parsed) ? parsed : [];
}

function savePlayersTracking(list) {
    setLocalDataByType(APP_DATA_TYPES.playersTracking, list);
    if (window.BasketLabPlayerDomainApi && window.BasketLabPlayerDomainApi.isWrite()) return;
    syncDataTypeImmediately(APP_DATA_TYPES.playersTracking);
}

function getDefaultPlayerFundamentals() {
    var out = {};
    PLAYER_FUNDAMENTALS_SCHEMA.forEach(function (group) {
        group.items.forEach(function (item) {
            out[item.key] = 3;
        });
    });
    return out;
}

function getDefaultPlayerStats() {
    return {
        ft_pct: "",
        fg_pct: "",
        three_pct: "",
        assists: "",
        turnovers: "",
        rebounds: ""
    };
}

function normalizePlayer(raw) {
    var p = raw || {};
    return {
        id: String(p.id || ("player_" + Date.now() + "_" + Math.round(Math.random() * 1000))),
        name: String(p.name || "").trim(),
        position: String(p.position || "").trim(),
        age: p.age == null ? "" : p.age,
        height: String(p.height || "").trim(),
        level: String(p.level || "").trim(),
        team: String(p.team || "").trim(),
        category: String(p.category || "").trim(),
        photo_url: String(p.photo_url || "").trim(),
        club_shield_url: String(p.club_shield_url || "").trim(),
        fundamentals: Object.assign(getDefaultPlayerFundamentals(), p.fundamentals || {}),
        stats: Object.assign(getDefaultPlayerStats(), p.stats || {}),
        notes_history: Array.isArray(p.notes_history) ? p.notes_history : [],
        goals: Array.isArray(p.goals) ? p.goals : [],
        evolution: Array.isArray(p.evolution) ? p.evolution : [],
        created_at: p.created_at || nowIso(),
        updated_at: p.updated_at || nowIso()
    };
}

function getPlayerById(playerId) {
    var list = getPlayersTracking();
    return list.find(function (p) { return String(p.id) === String(playerId); }) || null;
}

async function upsertPlayer(player) {
    if (window.BasketLabPlayerDomainApi && window.BasketLabPlayerDomainApi.isWrite()) {
        var api = window.BasketLabPlayerDomainApi;
        try {
            if (api.isUuid(player.id)) {
                await api.patchPlayer(player.id, player);
            } else {
                var created = await api.createPlayer({
                    legacy_id: player.id,
                    display_name: player.name,
                    name: player.name,
                    position: player.position,
                    age: player.age,
                    height: player.height,
                    level: player.level,
                    team: player.team,
                    category: player.category,
                    photo_url: player.photo_url,
                    club_shield_url: player.club_shield_url,
                    fundamentals: player.fundamentals,
                    game_stats: player.stats
                });
                if (created && created.id) player.id = created.id;
            }
            await api.refreshLocalPlayerData();
        } catch (e) {
            console.error("[PlayerDomain] upsertPlayer failed", e);
            alert(e.message || "No se pudo guardar el jugador.");
        }
        return;
    }
    var list = getPlayersTracking();
    var idx = list.findIndex(function (p) { return String(p.id) === String(player.id); });
    if (idx >= 0) list[idx] = player; else list.unshift(player);
    savePlayersTracking(list);
}

async function removePlayer(playerId) {
    if (window.BasketLabPlayerDomainApi && window.BasketLabPlayerDomainApi.isWrite()) {
        try {
            await window.BasketLabPlayerDomainApi.archivePlayer(playerId);
            await window.BasketLabPlayerDomainApi.refreshLocalPlayerData();
        } catch (e) {
            console.error("[PlayerDomain] removePlayer failed", e);
            alert(e.message || "No se pudo eliminar el jugador.");
        }
        return;
    }
    var list = getPlayersTracking().filter(function (p) { return String(p.id) !== String(playerId); });
    savePlayersTracking(list);
}

function playerInitials(name) {
    var txt = String(name || "").trim();
    if (!txt) return "PL";
    var chunks = txt.split(/\s+/).slice(0, 2);
    return chunks.map(function (c) { return c.charAt(0).toUpperCase(); }).join("");
}

function readImageFileAsDataUrl(file) {
    return new Promise(function (resolve, reject) {
        if (!file) {
            resolve("");
            return;
        }
        if (!file.type || file.type.indexOf("image/") !== 0) {
            reject(new Error("Seleccioná un archivo de imagen válido."));
            return;
        }
        // Limita payload para evitar problemas de almacenamiento/sincronización.
        if (file.size > 2 * 1024 * 1024) {
            reject(new Error("La imagen supera 2MB. Elegí una más liviana."));
            return;
        }
        var reader = new FileReader();
        reader.onload = function () {
            resolve(String(reader.result || ""));
        };
        reader.onerror = function () {
            reject(new Error("No se pudo leer la imagen seleccionada."));
        };
        reader.readAsDataURL(file);
    });
}

async function pushPlayerEvolution(player, message) {
    if (!message) return;
    if (window.BasketLabPlayerDomainApi && window.BasketLabPlayerDomainApi.isWrite() && window.BasketLabPlayerDomainApi.isUuid(player.id)) {
        try {
            await window.BasketLabPlayerDomainApi.createEvolution(player.id, message);
        } catch (e) {
            console.warn("[PlayerDomain] evolution event failed", e);
        }
        return;
    }
    if (!Array.isArray(player.evolution)) player.evolution = [];
    player.evolution.unshift({
        id: "ev_" + Date.now() + "_" + Math.round(Math.random() * 1000),
        text: message,
        created_at: nowIso()
    });
    if (player.evolution.length > 120) player.evolution = player.evolution.slice(0, 120);
}

function renderPlayerClubShield(player, className) {
    var cls = className || "player-profile-shield";
    var team = String(player.team || "Club").trim() || "Club";
    if (player.club_shield_url) {
        return '<img src="' + escapeHtml(player.club_shield_url) + '" alt="Escudo de ' + escapeHtml(team) + '" class="' + cls + '">';
    }
    return '<div class="' + cls + ' player-profile-shield-placeholder" title="Sin escudo cargado">' + escapeHtml(playerInitials(team)) + "</div>";
}

function renderPlayerCard(player) {
    var teamLabel = escapeHtml(player.team || "Sin equipo");
    var categoryLabel = escapeHtml(player.category || "Sin categoría");
    return (
        '<article class="player-card" data-id="' + escapeHtml(player.id) + '" onclick="renderPlayerProfile(\'' + escapeHtml(player.id) + '\')">' +
        '  <div class="player-card-shield-wrap">' + renderPlayerClubShield(player, "player-card-shield") + "</div>" +
        '  <div class="player-card-main">' +
        '    <h3>' + escapeHtml(player.name || "Jugador sin nombre") + '</h3>' +
        '    <p class="player-card-meta">' + escapeHtml(player.position || "Sin posición") + " · " + (player.age || "—") + " años</p>" +
        '    <p class="player-card-teamcat">Equipo: ' + teamLabel + " · " + categoryLabel + "</p>" +
        '    <p class="player-card-level">' + escapeHtml(player.level || "Nivel no definido") + "</p>" +
        "  </div>" +
        "</article>"
    );
}

function renderPlayerList() {
    var contentDiv = document.getElementById("content");
    if (!contentDiv) return;
    var players = getPlayersTracking().map(normalizePlayer);
    players.sort(function (a, b) {
        var teamCmp = String(a.team || "Sin equipo").localeCompare(String(b.team || "Sin equipo"), "es");
        if (teamCmp !== 0) return teamCmp;
        var categoryCmp = String(a.category || "Sin categoría").localeCompare(String(b.category || "Sin categoría"), "es");
        if (categoryCmp !== 0) return categoryCmp;
        return String(a.name || "").localeCompare(String(b.name || ""), "es");
    });
    var grouped = {};
    players.forEach(function (player) {
        var teamKey = String(player.team || "").trim() || "Sin equipo";
        var categoryKey = String(player.category || "").trim() || "Sin categoría";
        if (!grouped[teamKey]) {
            grouped[teamKey] = { total: 0, categories: {} };
        }
        if (!grouped[teamKey].categories[categoryKey]) {
            grouped[teamKey].categories[categoryKey] = [];
        }
        grouped[teamKey].categories[categoryKey].push(player);
        grouped[teamKey].total += 1;
    });
    var teamSections = Object.keys(grouped).sort(function (a, b) { return a.localeCompare(b, "es"); }).map(function (team) {
        var block = grouped[team];
        var categoriesHtml = Object.keys(block.categories).sort(function (a, b) { return a.localeCompare(b, "es"); }).map(function (category) {
            var cards = block.categories[category].map(renderPlayerCard).join("");
            return (
                '<section class="players-team-category">' +
                '  <h4 class="players-team-category-title">' + escapeHtml(category) + "</h4>" +
                '  <div class="players-grid">' + cards + "</div>" +
                "</section>"
            );
        }).join("");
        return (
            '<section class="players-team-group">' +
            '  <header class="players-team-head">' +
            "    <h3>" + escapeHtml(team) + "</h3>" +
            '    <span>' + block.total + " jugador" + (block.total === 1 ? "" : "es") + "</span>" +
            "  </header>" +
            categoriesHtml +
            "</section>"
        );
    }).join("");
    contentDiv.innerHTML = (
        '<section class="manual-section players-view">' +
        '  <div class="players-header">' +
        "    <h2>Seguimiento de Jugadores</h2>" +
        "    <p>Registrá, evaluá y seguí la evolución individual de tus jugadores por equipo y categoría.</p>" +
        '    <div class="players-actions">' +
        '      <button type="button" class="toolbar-button toolbar-button-accent" onclick="renderPlayerCreateForm()">Agregar jugador</button>' +
        "    </div>" +
        "  </div>" +
        (teamSections || '<p class="text-muted">Todavía no hay jugadores cargados.</p>') +
        "</section>"
    );
    injectNavBackButton();
}

function renderPlayerCreateForm() {
    var contentDiv = document.getElementById("content");
    if (!contentDiv) return;
    contentDiv.innerHTML = (
        '<section class="manual-section players-view">' +
        '  <div class="planificacion-header">' +
        '    <button type="button" class="btn-back" onclick="renderPlayerList()">← Volver a jugadores</button>' +
        "    <h2>Nuevo jugador</h2>" +
        "  </div>" +
        '  <form id="player-create-form" class="player-basic-form">' +
        '    <div class="form-row"><label>Nombre</label><input type="text" name="name" required placeholder="Ej: Juan Pérez"></div>' +
        '    <div class="form-row form-row-inline">' +
        '      <div><label>Posición</label><input type="text" name="position" placeholder="Base / Escolta / Alero"></div>' +
        '      <div><label>Edad</label><input type="number" name="age" min="6" max="55" placeholder="15"></div>' +
        "    </div>" +
        '    <div class="form-row form-row-inline">' +
        '      <div><label>Altura</label><input type="text" name="height" placeholder="1.82 m"></div>' +
        '      <div><label>Nivel</label><input type="text" name="level" placeholder="Inicial / Intermedio / Avanzado"></div>' +
        "    </div>" +
        '    <div class="form-row form-row-inline">' +
        '      <div><label>Equipo</label><input type="text" name="team" placeholder="Ej: CAB U17"></div>' +
        '      <div><label>Categoría</label><input type="text" name="category" placeholder="Ej: U17"></div>' +
        "    </div>" +
        '    <div class="form-row">' +
        '      <label>Foto del jugador (opcional)</label>' +
        '      <input type="file" name="photo_file" accept="image/*">' +
        '      <small class="text-muted">Formatos: JPG, PNG, WEBP · Máx 2MB</small>' +
        "    </div>" +
        '    <div class="form-row">' +
        '      <label>Escudo del club (opcional)</label>' +
        '      <input type="file" name="club_shield_file" accept="image/*">' +
        '      <small class="text-muted">Logo o escudo del equipo al que pertenece el jugador.</small>' +
        "    </div>" +
        '    <div class="form-actions">' +
        '      <button type="submit" class="toolbar-button toolbar-button-accent">Guardar jugador</button>' +
        '      <button type="button" class="toolbar-button" onclick="renderPlayerList()">Cancelar</button>' +
        "    </div>" +
        "  </form>" +
        "</section>"
    );
    injectNavBackButton();

    var form = document.getElementById("player-create-form");
    if (!form) return;
    var draftLegacyId = "player_" + Date.now() + "_" + Math.round(Math.random() * 1000);
    var submitting = false;
    form.onsubmit = async function (ev) {
        ev.preventDefault();
        if (submitting) return;
        submitting = true;
        var submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = "Guardando…";
        }
        var fd = new FormData(form);
        var photoFile = fd.get("photo_file");
        var shieldFile = fd.get("club_shield_file");
        var photoDataUrl = "";
        var shieldDataUrl = "";
        try {
            photoDataUrl = await readImageFileAsDataUrl(photoFile && photoFile.size ? photoFile : null);
            shieldDataUrl = await readImageFileAsDataUrl(shieldFile && shieldFile.size ? shieldFile : null);
        } catch (photoErr) {
            alert(photoErr.message || "No se pudo procesar la imagen.");
            submitting = false;
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = "Guardar jugador";
            }
            return;
        }
        try {
            var player = normalizePlayer({
                id: draftLegacyId,
                name: fd.get("name"),
                position: fd.get("position"),
                age: fd.get("age"),
                height: fd.get("height"),
                level: fd.get("level"),
                team: fd.get("team"),
                category: fd.get("category"),
                photo_url: photoDataUrl,
                club_shield_url: shieldDataUrl,
                created_at: nowIso(),
                updated_at: nowIso()
            });
            pushPlayerEvolution(player, "Jugador creado");
            await upsertPlayer(player);
            renderPlayerProfile(player.id);
        } finally {
            submitting = false;
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = "Guardar jugador";
            }
        }
    };
}

function renderPlayerFundamentalsTab(player) {
    return PLAYER_FUNDAMENTALS_SCHEMA.map(function (group) {
        var rows = group.items.map(function (item) {
            var value = Number(player.fundamentals[item.key] || 0);
            var stars = [1, 2, 3, 4, 5].map(function (n) {
                var active = n <= value ? "is-active" : "";
                return '<button type="button" class="rating-star ' + active + '" onclick="updatePlayerRating(\'' + escapeHtml(player.id) + "','" + item.key + "'," + n + ')">★</button>';
            }).join("");
            return (
                '<div class="player-rate-row">' +
                '  <span class="player-rate-label">' + escapeHtml(item.label) + "</span>" +
                '  <div class="player-stars">' + stars + "</div>" +
                "</div>"
            );
        }).join("");
        return (
            '<section class="player-tab-card">' +
            "  <h4>" + escapeHtml(group.group) + "</h4>" +
            rows +
            "</section>"
        );
    }).join("");
}

function renderPlayerShootingTableRows(shooting, zones) {
    var state = zones || {};
    var activeZones = shooting.ZONES.filter(function (z) {
        return shooting.zoneStats(state, z.id).attempts > 0;
    });
    if (!activeZones.length) {
        return '<tr><td colspan="5" class="text-muted">Sin lanzamientos en esta sesión.</td></tr>';
    }
    var maxA = 1;
    activeZones.forEach(function (z) {
        var s = shooting.zoneStats(state, z.id);
        if (s.attempts > maxA) maxA = s.attempts;
    });
    return activeZones.map(function (z) {
        var s = shooting.zoneStats(state, z.id);
        var vol = Math.max(6, Math.round((s.attempts / maxA) * 100));
        return (
            "<tr>" +
            "<td>" + escapeHtml(z.label) + "</td>" +
            "<td>" + s.attempts + "</td>" +
            "<td>" + s.made + "</td>" +
            '<td class="shx-pct">' + shooting.pctLabel(s.attempts, s.made) + "</td>" +
            '<td><div class="shx-vol"><span style="width:' + vol + '%"></span></div></td>' +
            "</tr>"
        );
    }).join("");
}

function renderPlayerShootingTab(player) {
    var shooting = typeof BasketLabShooting !== "undefined" ? BasketLabShooting : null;
    if (!shooting) {
        return '<div class="player-tab-card"><p class="text-muted">El módulo de tiro no está disponible.</p></div>';
    }
    var sessions = shooting.getPlayerShootingSessions(player.id);
    if (!sessions.length) {
        return (
            '<div class="player-tab-card">' +
            '<p class="text-muted">Este jugador no tiene sesiones de tiro registradas.</p>' +
            '<p class="text-muted">Asignalo en <strong>Entrenamiento de tiro</strong> al crear o editar una sesión.</p>' +
            "</div>"
        );
    }
    // Procedencia: en sesiones de Shooting Lab se muestran solo los registros del jugador;
    // en sesiones grupales antiguas, el total es del grupo y no se atribuye al jugador.
    function sessionView(session) {
        var participants = Number(session.participants_total || (session.player_ids || []).length || 0);
        if (session.recording_mode === "entries") {
            var own = session.player_zones && session.player_zones[player.id];
            return { zones: own || {}, label: "Registros individuales", note: "" };
        }
        if (participants > 1) {
            return {
                zones: session.zones || {},
                label: "Grupal sin atribución individual",
                note: "Totales de todo el grupo (" + participants + " jugadores). No indican los tiros de este jugador."
            };
        }
        return { zones: session.zones || {}, label: "Histórico (sesión de un solo jugador)", note: "" };
    }
    var labLink = playerDomainWriteEnabled()
        ? '<p class="text-muted"><a href="/shooting?player=' + encodeURIComponent(player.id) + '">Ver el lanzamiento de este jugador en Shooting Lab →</a></p>'
        : "";
    return (
        labLink +
        '<div class="player-shooting-accordion">' +
        sessions.map(function (session, index) {
            var view = sessionView(session);
            var totals = shooting.sessionTotalShots(view.zones);
            var customName = String(session.nombre || "").trim();
            var showName = customName && customName !== "Sesión de tiro";
            return (
                '<details class="player-shooting-session-item">' +
                '<summary class="player-shooting-session-summary">' +
                '<span class="player-shooting-session-title">Sesión ' + (index + 1) + "</span>" +
                (showName ? '<span class="player-shooting-session-name">' + escapeHtml(customName) + "</span>" : "") +
                '<span class="player-shooting-session-date">' + escapeHtml(shooting.formatSessionFecha(session.fecha)) + "</span>" +
                '<span class="player-shooting-session-meta">' +
                escapeHtml(view.label) + " · " +
                totals.attempts + " intentos · " + totals.made + " encestados · " +
                shooting.pctLabel(totals.attempts, totals.made) + "</span>" +
                '<span class="player-shooting-session-chevron" aria-hidden="true">▶</span>' +
                "</summary>" +
                '<div class="player-shooting-session-body">' +
                (view.note ? '<p class="text-muted">' + escapeHtml(view.note) + "</p>" : "") +
                '<table class="shx-table"><thead><tr><th>Zona</th><th>Int.</th><th>Enc.</th><th>%</th><th>Volumen</th></tr></thead>' +
                "<tbody>" + renderPlayerShootingTableRows(shooting, view.zones) + "</tbody></table>" +
                "</div>" +
                "</details>"
            );
        }).join("") +
        "</div>"
    );
}

function renderPlayerStatsTab(player) {
    var fields = PLAYER_STATS_FIELDS.map(function (f) {
        return (
            '<div class="form-row">' +
            "  <label>" + escapeHtml(f.label) + "</label>" +
            '  <input type="number" step="0.1" name="' + f.key + '" value="' + escapeHtml(String(player.stats[f.key] || "")) + '">' +
            "</div>"
        );
    }).join("");
    return (
        '<form id="player-stats-form" class="player-tab-card">' +
        fields +
        '<div class="form-actions"><button type="submit" class="toolbar-button toolbar-button-accent">Guardar estadísticas</button></div>' +
        "</form>"
    );
}

function renderPlayerNotesTab(player) {
    var notes = (player.notes_history || []).slice().sort(function (a, b) {
        return String(a.created_at || "") < String(b.created_at || "") ? 1 : -1;
    }).map(function (n) {
        return (
            '<article class="player-note-item">' +
            '  <p>' + escapeHtml(n.text || "") + "</p>" +
            '  <span>' + formatDateTimeAR(n.created_at) + "</span>" +
            "</article>"
        );
    }).join("");
    return (
        '<div class="player-tab-card">' +
        '  <div class="form-row"><label>Nueva nota</label><textarea id="player-note-input" rows="3" placeholder="Observaciones del entrenador..."></textarea></div>' +
        '  <div class="form-actions"><button type="button" class="toolbar-button toolbar-button-accent" onclick="addPlayerNote(\'' + escapeHtml(player.id) + '\')">Guardar nota</button></div>' +
        '  <div class="player-note-list">' + (notes || '<p class="text-muted">No hay notas todavía.</p>') + "</div>" +
        "</div>"
    );
}

function renderPlayerGoalsTab(player) {
    var goals = (player.goals || []).slice().sort(function (a, b) {
        return String(a.created_at || "") < String(b.created_at || "") ? 1 : -1;
    }).map(function (g) {
        return (
            '<article class="player-goal-item">' +
            '  <div class="player-goal-main">' +
            "    <p>" + escapeHtml(g.text || "") + "</p>" +
            '    <span>' + formatDateTimeAR(g.created_at) + "</span>" +
            "  </div>" +
            '  <div class="player-goal-actions">' +
            '    <select onchange="updatePlayerGoalStatus(\'' + escapeHtml(player.id) + '\',\'' + escapeHtml(String(g.id)) + '\', this.value)">' +
            '      <option value="pendiente" ' + (g.status === "pendiente" ? "selected" : "") + ">Pendiente</option>" +
            '      <option value="en_progreso" ' + (g.status === "en_progreso" ? "selected" : "") + ">En progreso</option>" +
            '      <option value="completado" ' + (g.status === "completado" ? "selected" : "") + ">Completado</option>" +
            "    </select>" +
            '    <button type="button" class="btn-borrar-small" onclick="deletePlayerGoal(\'' + escapeHtml(player.id) + '\',\'' + escapeHtml(String(g.id)) + '\')">Borrar</button>' +
            "  </div>" +
            "</article>"
        );
    }).join("");
    return (
        '<div class="player-tab-card">' +
        '  <div class="form-row"><label>Nuevo objetivo</label><input type="text" id="player-goal-input" placeholder="Ej: Mejorar tiro de 3"></div>' +
        '  <div class="form-actions"><button type="button" class="toolbar-button toolbar-button-accent" onclick="addPlayerGoal(\'' + escapeHtml(player.id) + '\')">Agregar objetivo</button></div>' +
        '  <div class="player-goal-list">' + (goals || '<p class="text-muted">No hay objetivos cargados.</p>') + "</div>" +
        "</div>"
    );
}

function playerDomainWriteEnabled() {
    var cfg = window.BasketLabPlayerDomainConfig || {};
    return cfg.write === true || cfg.enabled === true;
}

function renderPlayerTeamTab(player) {
    if (!playerDomainWriteEnabled()) {
        return (
            '<div class="player-tab-card">' +
            '<p class="text-muted">Activá PLAYER_CENTRIC_ENABLED en Vercel para invitar colaboradores.</p>' +
            "</div>"
        );
    }
    if (!window.BasketLabPlayerDomainApi || !window.BasketLabPlayerDomainApi.isUuid(player.id)) {
        return (
            '<div class="player-tab-card">' +
            '<p class="text-muted">Guardá el jugador con el dominio activo para poder invitar colaboradores (necesita ID UUID).</p>' +
            "</div>"
        );
    }
    return (
        '<form id="player-invite-form" class="player-tab-card">' +
        '  <h4>Invitar colaborador</h4>' +
        '  <p class="text-muted">El rol describe el vínculo con el jugador; el permiso define qué puede hacer. Elegir un rol no da permisos.</p>' +
        '  <div class="form-row"><label>Rol</label>' +
        '    <select name="relationship_type">' +
        '      <option value="coach">Entrenador/a</option>' +
        '      <option value="assistant">Ayudante</option>' +
        '      <option value="player">Jugador/a</option>' +
        '      <option value="parent">Madre, padre o tutor/a</option>' +
        '      <option value="physio">Preparación física / salud</option>' +
        '      <option value="scout">Scouting</option>' +
        "    </select>" +
        "  </div>" +
        '  <div class="form-row"><label>Permiso</label>' +
        '    <select name="access_level">' +
        '      <option value="viewer">Lector: ve el perfil</option>' +
        '      <option value="editor">Editor: carga datos</option>' +
        '      <option value="admin">Administrador: además gestiona colaboradores</option>' +
        "    </select>" +
        "  </div>" +
        '  <div class="form-row"><label>Email</label>' +
        '    <input type="email" name="email" required placeholder="correo@ejemplo.com">' +
        "  </div>" +
        '  <div class="form-actions">' +
        '    <button type="submit" class="toolbar-button toolbar-button-accent">Enviar invitación</button>' +
        "  </div>" +
        '  <p id="player-invite-status" class="text-muted"></p>' +
        '  <p id="player-invite-token" class="text-muted" style="word-break:break-all;display:none"></p>' +
        "</form>"
    );
}

function renderPlayerEvolutionTab(player) {
    var items = (player.evolution || []).slice().sort(function (a, b) {
        return String(a.created_at || "") < String(b.created_at || "") ? 1 : -1;
    }).map(function (ev) {
        return (
            '<article class="player-evolution-item">' +
            '  <p>' + escapeHtml(ev.text || "") + "</p>" +
            '  <span>' + formatDateTimeAR(ev.created_at) + "</span>" +
            "</article>"
        );
    }).join("");
    return '<div class="player-tab-card">' + (items || '<p class="text-muted">Todavía no hay cambios registrados.</p>') + "</div>";
}

function renderPlayerProfile(playerId, activeTab) {
    var contentDiv = document.getElementById("content");
    if (!contentDiv) return;
    var player = getPlayerById(playerId);
    if (!player) {
        renderPlayerList();
        return;
    }
    player = normalizePlayer(player);
    var tab = activeTab || "fundamentals";

    if (typeof window.__playerRealtimeTeardown === "function") {
        window.__playerRealtimeTeardown();
        window.__playerRealtimeTeardown = null;
    }
    if (window.BasketLabPlayerRealtime && typeof window.BasketLabPlayerRealtime.setup === "function") {
        window.__playerRealtimeTeardown = window.BasketLabPlayerRealtime.setup(playerId, function () {
            Promise.all([
                pullRemoteDataType(APP_DATA_TYPES.playersTracking),
                pullRemoteDataType(APP_DATA_TYPES.shootingHeatmap)
            ]).then(function () {
                renderPlayerProfile(playerId, tab);
            });
        });
    }
    var photo = player.photo_url
        ? ('<img src="' + escapeHtml(player.photo_url) + '" alt="' + escapeHtml(player.name || "Jugador") + '" class="player-profile-photo">')
        : ('<div class="player-profile-photo-placeholder">' + escapeHtml(playerInitials(player.name)) + "</div>");
    var identity = (
        '<div class="player-profile-identity">' +
        photo +
        '<div class="player-profile-shield-wrap">' +
        renderPlayerClubShield(player, "player-profile-shield") +
        '<span class="player-profile-shield-label">Escudo</span>' +
        "</div></div>"
    );

    var tabContent = "";
    if (tab === "fundamentals") tabContent = renderPlayerFundamentalsTab(player);
    if (tab === "stats") tabContent = renderPlayerStatsTab(player);
    if (tab === "shooting") tabContent = renderPlayerShootingTab(player);
    if (tab === "notes") tabContent = renderPlayerNotesTab(player);
    if (tab === "goals") tabContent = renderPlayerGoalsTab(player);
    if (tab === "evolution") tabContent = renderPlayerEvolutionTab(player);
    if (tab === "team") tabContent = renderPlayerTeamTab(player);

    var teamTabBtn = (
        '    <button class="player-tab-btn ' + (tab === "team" ? "is-active" : "") + '" onclick="renderPlayerProfile(\'' + escapeHtml(player.id) + '\',\'team\')">Colaboradores</button>'
    );

    contentDiv.innerHTML = (
        '<section class="manual-section players-view">' +
        '  <div class="player-profile-header">' +
        '    <button type="button" class="btn-back" onclick="renderPlayerList()">← Volver a jugadores</button>' +
        '    <div class="player-profile-head-grid">' +
        '      <div class="player-profile-identity-wrap">' + identity + "</div>" +
        '      <div class="player-profile-main">' +
        "        <h2>" + escapeHtml(player.name || "Jugador") + "</h2>" +
        '        <p class="player-profile-meta">' + escapeHtml(player.position || "Sin posición") + " · " + (player.age || "—") + " años · " + escapeHtml(player.height || "Altura —") + "</p>" +
        '        <p class="player-profile-teamcat">Equipo: ' + escapeHtml(player.team || "Sin equipo") + " · " + escapeHtml(player.category || "Sin categoría") + "</p>" +
        '        <p class="player-profile-level">' + escapeHtml(player.level || "Nivel no definido") + "</p>" +
        '        <div class="player-profile-actions">' +
        '          <button type="button" class="toolbar-button" onclick="togglePlayerBasicForm()">Editar datos</button>' +
        '          <button type="button" class="btn-borrar" onclick="deletePlayer(\'' + escapeHtml(player.id) + '\')">Eliminar jugador</button>' +
        "        </div>" +
        "      </div>" +
        "    </div>" +
        '    <form id="player-basic-form" class="player-basic-form is-hidden">' +
        '      <div class="form-row"><label>Nombre</label><input type="text" name="name" value="' + escapeHtml(player.name || "") + '" required></div>' +
        '      <div class="form-row form-row-inline">' +
        '        <div><label>Posición</label><input type="text" name="position" value="' + escapeHtml(player.position || "") + '"></div>' +
        '        <div><label>Edad</label><input type="number" min="6" max="55" name="age" value="' + escapeHtml(String(player.age || "")) + '"></div>' +
        "      </div>" +
        '      <div class="form-row form-row-inline">' +
        '        <div><label>Altura</label><input type="text" name="height" value="' + escapeHtml(player.height || "") + '"></div>' +
        '        <div><label>Nivel</label><input type="text" name="level" value="' + escapeHtml(player.level || "") + '"></div>' +
        "      </div>" +
        '      <div class="form-row form-row-inline">' +
        '        <div><label>Equipo</label><input type="text" name="team" value="' + escapeHtml(player.team || "") + '"></div>' +
        '        <div><label>Categoría</label><input type="text" name="category" value="' + escapeHtml(player.category || "") + '"></div>' +
        "      </div>" +
        '      <div class="form-row">' +
        '        <label>Actualizar foto del jugador</label>' +
        '        <input type="file" name="photo_file" accept="image/*">' +
        '        <small class="text-muted">Si no adjuntás archivo, se mantiene la foto actual.</small>' +
        "      </div>" +
        '      <div class="form-row">' +
        '        <label>Actualizar escudo del club</label>' +
        '        <input type="file" name="club_shield_file" accept="image/*">' +
        '        <small class="text-muted">Si no adjuntás archivo, se mantiene el escudo actual.</small>' +
        "      </div>" +
        '      <div class="form-actions"><button type="submit" class="toolbar-button toolbar-button-accent">Guardar datos</button></div>' +
        "    </form>" +
        "  </div>" +
        '  <div class="player-tabs">' +
        '    <button class="player-tab-btn ' + (tab === "fundamentals" ? "is-active" : "") + '" onclick="renderPlayerProfile(\'' + escapeHtml(player.id) + '\',\'fundamentals\')">Fundamentos</button>' +
        '    <button class="player-tab-btn ' + (tab === "stats" ? "is-active" : "") + '" onclick="renderPlayerProfile(\'' + escapeHtml(player.id) + '\',\'stats\')">Estadísticas</button>' +
        '    <button class="player-tab-btn ' + (tab === "shooting" ? "is-active" : "") + '" onclick="renderPlayerProfile(\'' + escapeHtml(player.id) + '\',\'shooting\')">Sesiones de tiro</button>' +
        '    <button class="player-tab-btn ' + (tab === "notes" ? "is-active" : "") + '" onclick="renderPlayerProfile(\'' + escapeHtml(player.id) + '\',\'notes\')">Notas</button>' +
        '    <button class="player-tab-btn ' + (tab === "goals" ? "is-active" : "") + '" onclick="renderPlayerProfile(\'' + escapeHtml(player.id) + '\',\'goals\')">Objetivos</button>' +
        '    <button class="player-tab-btn ' + (tab === "evolution" ? "is-active" : "") + '" onclick="renderPlayerProfile(\'' + escapeHtml(player.id) + '\',\'evolution\')">Evolución</button>' +
        teamTabBtn +
        "  </div>" +
        '  <div class="player-tab-content">' + tabContent + "</div>" +
        "</section>"
    );

    var basicForm = document.getElementById("player-basic-form");
    if (basicForm) {
        basicForm.onsubmit = function (ev) {
            ev.preventDefault();
            savePlayerBasic(player.id);
        };
    }
    var statsForm = document.getElementById("player-stats-form");
    if (statsForm) {
        statsForm.onsubmit = function (ev) {
            ev.preventDefault();
            savePlayerStats(player.id);
        };
    }
    var inviteForm = document.getElementById("player-invite-form");
    if (inviteForm) {
        inviteForm.onsubmit = async function (ev) {
            ev.preventDefault();
            var fd = new FormData(inviteForm);
            var email = String(fd.get("email") || "").trim().toLowerCase();
            var relationshipType = String(fd.get("relationship_type") || "coach");
            var accessLevel = String(fd.get("access_level") || "viewer");
            var statusEl = document.getElementById("player-invite-status");
            var tokenEl = document.getElementById("player-invite-token");
            if (!email || !window.BasketLabPlayerDomainApi) return;
            if (statusEl) statusEl.textContent = "Enviando…";
            if (tokenEl) tokenEl.style.display = "none";
            try {
                var result = await window.BasketLabPlayerDomainApi.inviteMember(player.id, {
                    email: email,
                    relationship_type: relationshipType,
                    access_level: accessLevel
                });
                if (statusEl) statusEl.textContent = "Invitación creada.";
                if (tokenEl && result.token) {
                    tokenEl.style.display = "block";
                    tokenEl.textContent = "Token (compartir con el invitado): " + result.token;
                }
                inviteForm.reset();
            } catch (e) {
                if (statusEl) statusEl.textContent = e.message || "No se pudo invitar.";
            }
        };
    }
    injectNavBackButton();
}

function togglePlayerBasicForm() {
    var form = document.getElementById("player-basic-form");
    if (!form) return;
    form.classList.toggle("is-hidden");
}

async function savePlayerBasic(playerId) {
    var form = document.getElementById("player-basic-form");
    if (!form) return;
    var fd = new FormData(form);
    var player = getPlayerById(playerId);
    if (!player) return;
    player = normalizePlayer(player);
    player.name = String(fd.get("name") || "").trim();
    player.position = String(fd.get("position") || "").trim();
    player.age = fd.get("age") || "";
    player.height = String(fd.get("height") || "").trim();
    player.level = String(fd.get("level") || "").trim();
    player.team = String(fd.get("team") || "").trim();
    player.category = String(fd.get("category") || "").trim();
    var photoFile = fd.get("photo_file");
    var shieldFile = fd.get("club_shield_file");
    if (photoFile && photoFile.size) {
        try {
            player.photo_url = await readImageFileAsDataUrl(photoFile);
        } catch (photoErr) {
            alert(photoErr.message || "No se pudo procesar la foto.");
            return;
        }
    }
    if (shieldFile && shieldFile.size) {
        try {
            player.club_shield_url = await readImageFileAsDataUrl(shieldFile);
        } catch (shieldErr) {
            alert(shieldErr.message || "No se pudo procesar el escudo.");
            return;
        }
    }
    player.updated_at = nowIso();
    await pushPlayerEvolution(player, "Datos básicos actualizados");
    if (window.BasketLabPlayerDomainApi && window.BasketLabPlayerDomainApi.isWrite()) {
        try {
            await window.BasketLabPlayerDomainApi.patchPlayer(player.id, player);
            await window.BasketLabPlayerDomainApi.refreshLocalPlayerData();
        } catch (e) {
            alert(e.message || "No se pudo guardar.");
            return;
        }
    } else {
        await upsertPlayer(player);
    }
    renderPlayerProfile(player.id, "fundamentals");
}

async function deletePlayer(playerId) {
    if (!confirm("¿Eliminar este jugador y todo su seguimiento?")) return;
    await removePlayer(playerId);
    renderPlayerList();
}

async function updatePlayerRating(playerId, ratingKey, value) {
    var player = getPlayerById(playerId);
    if (!player) return;
    player = normalizePlayer(player);
    var prev = Number(player.fundamentals[ratingKey] || 0);
    player.fundamentals[ratingKey] = Number(value) || 1;
    player.updated_at = nowIso();
    if (prev !== player.fundamentals[ratingKey]) {
        await pushPlayerEvolution(player, "Fundamento actualizado: " + ratingKey + " → " + player.fundamentals[ratingKey] + "/5");
    }
    if (window.BasketLabPlayerDomainApi && window.BasketLabPlayerDomainApi.isWrite()) {
        try {
            await window.BasketLabPlayerDomainApi.patchPlayer(player.id, { fundamentals: player.fundamentals });
            await window.BasketLabPlayerDomainApi.refreshLocalPlayerData();
        } catch (e) {
            alert(e.message || "No se pudo guardar.");
            return;
        }
    } else {
        await upsertPlayer(player);
    }
    renderPlayerProfile(playerId, "fundamentals");
}

async function savePlayerStats(playerId) {
    var form = document.getElementById("player-stats-form");
    if (!form) return;
    var fd = new FormData(form);
    var player = getPlayerById(playerId);
    if (!player) return;
    player = normalizePlayer(player);
    PLAYER_STATS_FIELDS.forEach(function (field) {
        player.stats[field.key] = String(fd.get(field.key) || "").trim();
    });
    player.updated_at = nowIso();
    await pushPlayerEvolution(player, "Estadísticas actualizadas");
    if (window.BasketLabPlayerDomainApi && window.BasketLabPlayerDomainApi.isWrite()) {
        try {
            await window.BasketLabPlayerDomainApi.patchPlayer(player.id, { stats: player.stats });
            await window.BasketLabPlayerDomainApi.refreshLocalPlayerData();
        } catch (e) {
            alert(e.message || "No se pudo guardar.");
            return;
        }
    } else {
        await upsertPlayer(player);
    }
    renderPlayerProfile(playerId, "stats");
}

async function addPlayerNote(playerId) {
    var input = document.getElementById("player-note-input");
    if (!input) return;
    var text = String(input.value || "").trim();
    if (!text) return;
    if (window.BasketLabPlayerDomainApi && window.BasketLabPlayerDomainApi.isWrite()) {
        try {
            await window.BasketLabPlayerDomainApi.createNote(playerId, text);
            await window.BasketLabPlayerDomainApi.createEvolution(playerId, "Nueva nota del entrenador");
            await window.BasketLabPlayerDomainApi.refreshLocalPlayerData();
            input.value = "";
            renderPlayerProfile(playerId, "notes");
        } catch (e) {
            alert(e.message || "No se pudo guardar la nota.");
        }
        return;
    }
    var player = getPlayerById(playerId);
    if (!player) return;
    player = normalizePlayer(player);
    if (!Array.isArray(player.notes_history)) player.notes_history = [];
    player.notes_history.unshift({
        id: "note_" + Date.now() + "_" + Math.round(Math.random() * 1000),
        text: text,
        created_at: nowIso()
    });
    if (player.notes_history.length > 200) player.notes_history = player.notes_history.slice(0, 200);
    player.updated_at = nowIso();
    await pushPlayerEvolution(player, "Nueva nota del entrenador");
    await upsertPlayer(player);
    renderPlayerProfile(playerId, "notes");
}

async function addPlayerGoal(playerId) {
    var input = document.getElementById("player-goal-input");
    if (!input) return;
    var text = String(input.value || "").trim();
    if (!text) return;
    if (window.BasketLabPlayerDomainApi && window.BasketLabPlayerDomainApi.isWrite()) {
        try {
            await window.BasketLabPlayerDomainApi.createGoal(playerId, text);
            await window.BasketLabPlayerDomainApi.createEvolution(playerId, "Objetivo agregado: " + text);
            await window.BasketLabPlayerDomainApi.refreshLocalPlayerData();
            input.value = "";
            renderPlayerProfile(playerId, "goals");
        } catch (e) {
            alert(e.message || "No se pudo guardar el objetivo.");
        }
        return;
    }
    var player = getPlayerById(playerId);
    if (!player) return;
    player = normalizePlayer(player);
    if (!Array.isArray(player.goals)) player.goals = [];
    player.goals.unshift({
        id: "goal_" + Date.now() + "_" + Math.round(Math.random() * 1000),
        text: text,
        status: "pendiente",
        created_at: nowIso()
    });
    if (player.goals.length > 160) player.goals = player.goals.slice(0, 160);
    player.updated_at = nowIso();
    await pushPlayerEvolution(player, "Objetivo agregado: " + text);
    await upsertPlayer(player);
    renderPlayerProfile(playerId, "goals");
}

async function updatePlayerGoalStatus(playerId, goalId, status) {
    if (window.BasketLabPlayerDomainApi && window.BasketLabPlayerDomainApi.isWrite()) {
        try {
            await window.BasketLabPlayerDomainApi.updateGoal(playerId, goalId, { status: status });
            await window.BasketLabPlayerDomainApi.createEvolution(playerId, "Objetivo actualizado (" + status + ")");
            await window.BasketLabPlayerDomainApi.refreshLocalPlayerData();
            renderPlayerProfile(playerId, "goals");
        } catch (e) {
            alert(e.message || "No se pudo actualizar.");
        }
        return;
    }
    var player = getPlayerById(playerId);
    if (!player) return;
    player = normalizePlayer(player);
    var goal = (player.goals || []).find(function (g) { return String(g.id) === String(goalId); });
    if (!goal) return;
    goal.status = status;
    player.updated_at = nowIso();
    await pushPlayerEvolution(player, "Objetivo actualizado: " + (goal.text || "Objetivo") + " (" + status + ")");
    await upsertPlayer(player);
    renderPlayerProfile(playerId, "goals");
}

async function deletePlayerGoal(playerId, goalId) {
    if (window.BasketLabPlayerDomainApi && window.BasketLabPlayerDomainApi.isWrite()) {
        try {
            await window.BasketLabPlayerDomainApi.deleteGoal(playerId, goalId);
            await window.BasketLabPlayerDomainApi.createEvolution(playerId, "Objetivo eliminado");
            await window.BasketLabPlayerDomainApi.refreshLocalPlayerData();
            renderPlayerProfile(playerId, "goals");
        } catch (e) {
            alert(e.message || "No se pudo eliminar.");
        }
        return;
    }
    var player = getPlayerById(playerId);
    if (!player) return;
    player = normalizePlayer(player);
    player.goals = (player.goals || []).filter(function (g) { return String(g.id) !== String(goalId); });
    player.updated_at = nowIso();
    await pushPlayerEvolution(player, "Objetivo eliminado");
    await upsertPlayer(player);
    renderPlayerProfile(playerId, "goals");
}

// ===============================
// CONTENIDO TEÓRICO / MANUALES
// ===============================

var FUNDAMENTOS_CATEGORY_VIEWS = {
    fundamentos: {
        title: "Fundamentos",
        subtitle: "Elegí una categoría para ir directo al contenido técnico.",
        layout: "cards",
        items: [
            { id: "fund_cat_dribbling", label: "Dribbling" },
            { id: "fund_cat_pase", label: "Pase" },
            { id: "fund_cat_tiro", label: "Tiro" },
            { id: "fund_cat_finalizaciones", label: "Finalizaciones" },
            { id: "fund_cat_juego_pies", label: "Juego de pies" },
            { id: "fund_cat_posteo", label: "Posteo" },
            { id: "fund_cat_defensa", label: "Defensa individual" },
            { id: "fund_cat_rebote", label: "Rebote" }
        ]
    },
    fund_cat_dribbling: {
        title: "Dribbling",
        subtitle: "Trabajá el manejo del balón por bloques específicos.",
        layout: "cards",
        items: [
            { id: "fund_cat_dribbling_control", label: "Drible de control" },
            { id: "fund_cat_dribbling_cambios", label: "Cambios de dirección" },
            { id: "fund_cat_dribbling_creacion", label: "Drible de creación" }
        ]
    },
    fund_cat_dribbling_control: {
        title: "Drible de control",
        subtitle: "Fundamentos para proteger y dominar el balón.",
        items: [
            { id: "fund_drible_estatico", label: "Drible estático" },
            { id: "fund_drible_bajo_proteccion", label: "Drible bajo de protección" },
            { id: "fund_drible_alto_avance", label: "Drible alto de avance" }
        ]
    },
    fund_cat_dribbling_cambios: {
        title: "Cambios de dirección",
        subtitle: "Recursos para romper líneas defensivas y ganar ventaja.",
        items: [
            { id: "fund_crossover", label: "Crossover" },
            { id: "fund_between_legs", label: "Between the legs" },
            { id: "fund_behind_back", label: "Behind the back" },
            { id: "fund_spin_move", label: "Spin move" },
            { id: "fund_hesitation_crossover", label: "Hesitation crossover" }
        ]
    },
    fund_cat_dribbling_creacion: {
        title: "Drible de creación",
        subtitle: "Movimientos para crear espacio y generar opciones ofensivas.",
        items: [
            { id: "fund_hesitation", label: "Hesitation" },
            { id: "fund_in_out", label: "In & out" },
            { id: "fund_double_crossover", label: "Double crossover" },
            { id: "fund_shamgod", label: "Shamgod" }
        ]
    },
    fund_cat_pase: {
        title: "Pase",
        subtitle: "Seleccioná un bloque para trabajar cada tipo de pase.",
        layout: "cards",
        items: [
            { id: "fund_cat_pase_basicos", label: "Pases básicos" },
            { id: "fund_cat_pase_movimiento", label: "Pases en movimiento" },
            { id: "fund_cat_pase_creativos", label: "Pases creativos" },
            { id: "fund_cat_pase_presion", label: "Pases bajo presión" },
            { id: "fund_cat_pase_pickroll", label: "Pases en pick and roll" }
        ]
    },
    fund_cat_pase_basicos: {
        title: "Pases básicos",
        subtitle: "Fundamentos esenciales para precisión y control.",
        items: [
            { id: "fund_pase_pecho", label: "Pase de pecho" },
            { id: "fund_pase_picado", label: "Pase picado" },
            { id: "fund_pase_encima_cabeza", label: "Pase por encima de la cabeza" },
            { id: "fund_pase_beisbol", label: "Pase de béisbol" }
        ]
    },
    fund_cat_pase_movimiento: {
        title: "Pases en movimiento",
        subtitle: "Lectura y timing en transición ofensiva.",
        items: [
            { id: "fund_pase_transicion", label: "Pase en transición" },
            { id: "fund_pase_adelantado", label: "Pase adelantado" },
            { id: "fund_pase_carrera", label: "Pase en carrera" }
        ]
    },
    fund_cat_pase_creativos: {
        title: "Pases creativos",
        subtitle: "Recursos para generar ventajas en ataque.",
        items: [
            { id: "fund_no_look_pass", label: "No-look pass" },
            { id: "fund_hook_pass", label: "Hook pass" },
            { id: "fund_behind_back_pass", label: "Behind the back pass" },
            { id: "fund_bounce_wrap_pass", label: "Bounce wrap pass" }
        ]
    },
    fund_cat_pase_presion: {
        title: "Pases bajo presión",
        subtitle: "Opciones seguras cuando la defensa aprieta.",
        items: [
            { id: "fund_skip_pass", label: "Skip pass" },
            { id: "fund_kick_out_pass", label: "Kick out pass" },
            { id: "fund_pocket_pass", label: "Pocket pass" },
            { id: "fund_drop_pass", label: "Drop pass" }
        ]
    },
    fund_cat_pase_pickroll: {
        title: "Pases en pick and roll",
        subtitle: "Lecturas clave en situaciones de bloqueo directo.",
        items: [
            { id: "fund_pocket_pass", label: "Pocket pass" },
            { id: "fund_lob_pass", label: "Lob pass" },
            { id: "fund_bounce_pass_roll", label: "Bounce pass al roll" },
            { id: "fund_skip_lado_debil", label: "Skip al lado débil" }
        ]
    },
    fund_cat_tiro: {
        title: "Tiro",
        subtitle: "Elegí el bloque de tiro que querés trabajar.",
        layout: "cards",
        items: [
            { id: "fund_cat_tiro_basico", label: "Tiro básico" },
            { id: "fund_cat_tiro_movimiento", label: "Tiro en movimiento" },
            { id: "fund_cat_tiro_exterior", label: "Tiro exterior" },
            { id: "fund_cat_tiro_avanzado", label: "Tiro avanzado" },
            { id: "fund_cat_tiro_penetracion", label: "Tiro en penetración" }
        ]
    },
    fund_cat_tiro_basico: {
        title: "Tiro básico",
        subtitle: "Base técnica para construir eficacia de tiro.",
        items: [
            { id: "fund_set_shot", label: "Set shot" },
            { id: "fund_tiro_suspension", label: "Tiro en suspensión" },
            { id: "fund_tiro_libre", label: "Tiro libre" }
        ]
    },
    fund_cat_tiro_movimiento: {
        title: "Tiro en movimiento",
        subtitle: "Finalización tras bote y desplazamiento.",
        items: [
            { id: "fund_pull_up", label: "Pull up" },
            { id: "fund_one_dribble_pull_up", label: "One dribble pull up" },
            { id: "fund_step_in_shot", label: "Step in shot" }
        ]
    },
    fund_cat_tiro_exterior: {
        title: "Tiro exterior",
        subtitle: "Lecturas y ejecución desde perímetro.",
        items: [
            { id: "fund_catch_shoot", label: "Catch and shoot" },
            { id: "fund_spot_up", label: "Spot up" },
            { id: "fund_off_screen_shot", label: "Off screen shot" }
        ]
    },
    fund_cat_tiro_avanzado: {
        title: "Tiro avanzado",
        subtitle: "Recursos para crear tiro propio.",
        items: [
            { id: "fund_step_back", label: "Step back" },
            { id: "fund_side_step", label: "Side step" },
            { id: "fund_fadeaway", label: "Fadeaway" },
            { id: "fund_turnaround_jumper", label: "Turnaround jumper" }
        ]
    },
    fund_cat_tiro_penetracion: {
        title: "Tiro en penetración",
        subtitle: "Opciones cortas y flotadas cerca del aro.",
        items: [
            { id: "fund_floater", label: "Floater" },
            { id: "fund_runner", label: "Runner" },
            { id: "fund_tear_drop", label: "Tear drop" }
        ]
    },
    fund_cat_finalizaciones: {
        title: "Finalizaciones",
        subtitle: "Elegí el tipo de finalización que querés entrenar.",
        layout: "cards",
        items: [
            { id: "fund_cat_finalizaciones_bandejas", label: "Bandejas" },
            { id: "fund_cat_finalizaciones_contacto", label: "Finalizaciones con contacto" },
            { id: "fund_cat_finalizaciones_avanzadas", label: "Finalizaciones avanzadas" },
            { id: "fund_cat_finalizaciones_defensores", label: "Finalizaciones sobre defensores" }
        ]
    },
    fund_cat_finalizaciones_bandejas: {
        title: "Bandejas",
        subtitle: "Terminaciones básicas con control del cuerpo.",
        items: [
            { id: "fund_bandeja_derecha", label: "Bandeja derecha" },
            { id: "fund_bandeja_izquierda", label: "Bandeja izquierda" },
            { id: "fund_reverse_layup", label: "Reverse layup" },
            { id: "fund_power_layup", label: "Power layup" }
        ]
    },
    fund_cat_finalizaciones_contacto: {
        title: "Finalizaciones con contacto",
        subtitle: "Recursos para anotar con oposición física.",
        items: [
            { id: "fund_inside_hand_finish", label: "Inside hand finish" },
            { id: "fund_outside_hand_finish", label: "Outside hand finish" },
            { id: "fund_pro_hop_finish", label: "Pro hop finish" },
            { id: "fund_eurostep", label: "Eurostep" }
        ]
    },
    fund_cat_finalizaciones_avanzadas: {
        title: "Finalizaciones avanzadas",
        subtitle: "Opciones técnicas para definir con creatividad.",
        items: [
            { id: "fund_spin_finish", label: "Spin finish" },
            { id: "fund_floater_finish", label: "Floater finish" },
            { id: "fund_high_glass_finish", label: "High glass finish" },
            { id: "fund_reverse_finish", label: "Reverse finish" }
        ]
    },
    fund_cat_finalizaciones_defensores: {
        title: "Finalizaciones sobre defensores",
        subtitle: "Lecturas y amagues para ganar ventaja cerca del aro.",
        items: [
            { id: "fund_up_under", label: "Up and under" },
            { id: "fund_pump_fake_finish", label: "Pump fake finish" },
            { id: "fund_step_through", label: "Step through" }
        ]
    },
    fund_cat_juego_pies: {
        title: "Juego de pies",
        subtitle: "Dominá la base corporal del ataque.",
        layout: "cards",
        items: [
            { id: "fund_cat_juego_pies_paradas", label: "Paradas" },
            { id: "fund_cat_juego_pies_pivotes", label: "Pivotes" },
            { id: "fund_cat_juego_pies_arranques", label: "Arranques" },
            { id: "fund_cat_juego_pies_movimientos", label: "Movimientos ofensivos" }
        ]
    },
    fund_cat_juego_pies_paradas: {
        title: "Paradas",
        subtitle: "Control de equilibrio para decidir mejor.",
        items: [
            { id: "fund_jump_stop", label: "Jump stop" },
            { id: "fund_stride_stop", label: "Stride stop" }
        ]
    },
    fund_cat_juego_pies_pivotes: {
        title: "Pivotes",
        subtitle: "Protección de balón y creación de ángulos.",
        items: [
            { id: "fund_pivote_frontal", label: "Pivote frontal" },
            { id: "fund_pivote_reverso", label: "Pivote reverso" }
        ]
    },
    fund_cat_juego_pies_arranques: {
        title: "Arranques",
        subtitle: "Primer paso para atacar ventaja.",
        items: [
            { id: "fund_salida_abierta", label: "Salida abierta" },
            { id: "fund_salida_cruzada", label: "Salida cruzada" },
            { id: "fund_salida_directa", label: "Salida directa" }
        ]
    },
    fund_cat_juego_pies_movimientos: {
        title: "Movimientos ofensivos",
        subtitle: "Amenazas y engaños para atacar mejor.",
        items: [
            { id: "fund_jab_step", label: "Jab step" },
            { id: "fund_shot_fake", label: "Shot fake" },
            { id: "fund_triple_threat", label: "Triple threat moves" }
        ]
    },
    fund_cat_posteo: {
        title: "Posteo",
        subtitle: "Trabajo de poste por etapas de aprendizaje.",
        layout: "cards",
        items: [
            { id: "fund_cat_posteo_posicion", label: "Posición" },
            { id: "fund_cat_posteo_basicos", label: "Movimientos básicos" },
            { id: "fund_cat_posteo_avanzados", label: "Movimientos avanzados" }
        ]
    },
    fund_cat_posteo_posicion: {
        title: "Posición en el posteo",
        subtitle: "Sellado y recepción para ganar ventaja.",
        items: [
            { id: "fund_sellar_defensor", label: "Sellar defensor" },
            { id: "fund_recepcion_poste", label: "Recepción en el poste" }
        ]
    },
    fund_cat_posteo_basicos: {
        title: "Movimientos básicos de posteo",
        subtitle: "Recursos iniciales de espaldas al aro.",
        items: [
            { id: "fund_drop_step", label: "Drop step" },
            { id: "fund_hook_shot", label: "Hook shot" },
            { id: "fund_up_under_post", label: "Up and under" }
        ]
    },
    fund_cat_posteo_avanzados: {
        title: "Movimientos avanzados de posteo",
        subtitle: "Finalizaciones técnicas para poste dominante.",
        items: [
            { id: "fund_spin_move_post", label: "Spin move" },
            { id: "fund_fadeaway_post", label: "Fadeaway" },
            { id: "fund_dream_shake", label: "Dream shake" }
        ]
    },
    fund_cat_defensa: {
        title: "Defensa individual",
        subtitle: "Elegí el foco defensivo para entrenar.",
        layout: "cards",
        items: [
            { id: "fund_cat_defensa_posicion", label: "Posición defensiva" },
            { id: "fund_cat_defensa_balon", label: "Defensa al balón" },
            { id: "fund_cat_defensa_sin_balon", label: "Defensa sin balón" }
        ]
    },
    fund_cat_defensa_posicion: {
        title: "Posición defensiva",
        subtitle: "Base corporal y desplazamientos defensivos.",
        items: [
            { id: "fund_stance", label: "Stance" },
            { id: "fund_slide_defensivo", label: "Slide defensivo" }
        ]
    },
    fund_cat_defensa_balon: {
        title: "Defensa al balón",
        subtitle: "Contención del 1c1 y protección de línea de penetración.",
        items: [
            { id: "fund_contener_drible", label: "Contener drible" },
            { id: "fund_cortar_penetracion", label: "Cortar penetración" }
        ]
    },
    fund_cat_defensa_sin_balon: {
        title: "Defensa sin balón",
        subtitle: "Ayudas, negación y cierre al tiro.",
        items: [
            { id: "fund_deny", label: "Deny" },
            { id: "fund_help_defense", label: "Help defense" },
            { id: "fund_closeout", label: "Closeout" }
        ]
    },
    fund_cat_rebote: {
        title: "Rebote",
        subtitle: "Separá el trabajo de rebote según rol ofensivo/defensivo.",
        layout: "cards",
        items: [
            { id: "fund_cat_rebote_defensivo", label: "Rebote defensivo" },
            { id: "fund_cat_rebote_ofensivo", label: "Rebote ofensivo" }
        ]
    },
    fund_cat_rebote_defensivo: {
        title: "Rebote defensivo",
        subtitle: "Cierre, bloqueo y captura segura.",
        items: [
            { id: "fund_box_out", label: "Box out" },
            { id: "fund_captura", label: "Captura" }
        ]
    },
    fund_cat_rebote_ofensivo: {
        title: "Rebote ofensivo",
        subtitle: "Segundas oportunidades cerca del aro.",
        items: [
            { id: "fund_tip", label: "Tip" },
            { id: "fund_segundo_salto", label: "Segundo salto" }
        ]
    },
    ataques_hub: {
        title: "Ataques",
        subtitle: "Seleccioná el bloque de ataque según el tipo de defensa rival.",
        items: [
            { id: "ataques_hub_zona", label: "Ataques vs zona" },
            { id: "ataques_hub_hombre", label: "Ataques hombre a hombre" },
            { id: "ataques_hub_conceptos", label: "Conceptos de ataque" }
        ]
    },
    ataques_hub_conceptos: {
        title: "Conceptos de ataque",
        subtitle: "Guías de Basket Lab Academy con pizarras animadas, simulador y ejercicios.",
        items: [
            { id: "spacing_ataque", label: "Spacing" },
            { id: "pick_and_roll", label: "Pick and roll" },
            { id: "superioridades", label: "Superioridades (2c1, 3c2, 4c3)" }
        ]
    },
    ataques_hub_zona: {
        title: "Ataques vs zona",
        subtitle: "Sistemas y conceptos para romper defensas zonales.",
        items: [
            { id: "vs23", label: "vs 2-3" },
            { id: "vs131", label: "vs 1-3-1" },
            { id: "vs32", label: "vs 3-2" },
            { id: "vs41", label: "vs 4-1" }
        ]
    },
    ataques_hub_hombre: {
        title: "Ataques hombre a hombre",
        subtitle: "Alternativas de ejecución frente a defensa individual.",
        items: [
            { id: "abierto", label: "Sistema Abierto" },
            { id: "cerrado", label: "Sistema Cerrado" }
        ]
    },
    defensas_zona_hub: {
        title: "Defensas en Zona",
        subtitle: "Modelos zonales para controlar ritmo y espacios.",
        items: [
            { id: "defensas_zona_hub_principales", label: "Defensas principales" }
        ]
    },
    defensas_zona_hub_principales: {
        title: "Defensas principales",
        subtitle: "Conceptos base por estructura zonal.",
        items: [
            { id: "zone23_defense", label: "Zona 2-3" },
            { id: "zone32_defense", label: "Zona 3-2" },
            { id: "zone131_defense", label: "Zona 1-3-1" }
        ]
    },
    presion_hub: {
        title: "Presión",
        subtitle: "Sistemas de presión para acelerar decisiones del rival.",
        items: [
            { id: "presion_hub_sistemas", label: "Sistemas de presión" }
        ]
    },
    presion_hub_sistemas: {
        title: "Sistemas de presión",
        subtitle: "Aplicaciones por contexto y objetivo táctico.",
        items: [
            { id: "fullcourt", label: "Presión y salidas (guía Academy)" },
            { id: "press221", label: "2-2-1" },
            { id: "doubleteam", label: "Double Team" }
        ]
    },
    planilla_hub: {
        title: "Planilla",
        subtitle: "Acceso directo a herramientas de trabajo en cancha.",
        items: [
            { id: "planilla_hub_herramientas", label: "Herramientas" }
        ]
    },
    planilla_hub_herramientas: {
        title: "Herramientas",
        subtitle: "Usá recursos visuales y control de tiro.",
        items: [
            { id: "pizarra_virtual", label: "Pizarra táctica" },
            { id: "shooting_training", label: "Shooting Lab" }
        ]
    },
    planificacion_hub: {
        title: "Planificación de Entrenamientos",
        subtitle: "Organizá sesiones y ciclos de temporada.",
        items: [
            { id: "planificacion_hub_general", label: "Planificación" }
        ]
    },
    planificacion_hub_general: {
        title: "Planificación",
        subtitle: "Entrenamientos de equipo y planificación anual.",
        items: [
            { id: "planificacion", label: "Training Lab" },
            { id: "biblioteca_ejercicios", label: "Biblioteca de ejercicios" },
            { id: "preparacion_fisica", label: "Preparación física" },
            { id: "planificacion_anual", label: "Season Lab · Planificación de temporada" }
        ]
    },
    player_tracking_hub: {
        title: "Seguimiento de Jugadores",
        subtitle: "Perfiles, evaluación y evolución del plantel.",
        items: [
            { id: "player_tracking_hub_general", label: "Gestión de jugadores" }
        ]
    },
    player_tracking_hub_general: {
        title: "Gestión de jugadores",
        subtitle: "Acceso directo a perfiles y evolución.",
        items: [
            { id: "player_tracking", label: "Perfiles y evolución" }
        ]
    },
    jugadas_hub: {
        title: "Jugadas Guardadas",
        subtitle: "Biblioteca de recursos tácticos del equipo.",
        items: [
            { id: "jugadas_hub_general", label: "Biblioteca de jugadas" }
        ]
    },
    jugadas_hub_general: {
        title: "Biblioteca de jugadas",
        subtitle: "Consulta y gestión de jugadas guardadas.",
        items: [
            { id: "plays_library", label: "Ver jugadas guardadas" },
            { id: "pizarra_virtual", label: "Crear jugada en la pizarra" }
        ]
    }
};

function renderFundamentosCategoryView(sectionId) {
    var contentDiv = document.getElementById("content");
    if (!contentDiv) return;
    var config = FUNDAMENTOS_CATEGORY_VIEWS[sectionId];
    if (!config) return;

    var megaGroups = (function () {
        if (!config || !Array.isArray(config.items) || !config.items.length) return null;
        var valid = true;
        var groups = config.items.map(function (item) {
            var subConfig = FUNDAMENTOS_CATEGORY_VIEWS[item.id];
            if (!subConfig || !Array.isArray(subConfig.items) || !subConfig.items.length) {
                valid = false;
                return null;
            }
            var leafItems = subConfig.items.filter(function (leaf) {
                return leaf && typeof leaf.id === "string" && !FUNDAMENTOS_CATEGORY_VIEWS[leaf.id];
            });
            if (leafItems.length !== subConfig.items.length) {
                valid = false;
                return null;
            }
            return {
                title: subConfig.title || item.label,
                subtitle: subConfig.subtitle || "",
                items: leafItems
            };
        }).filter(Boolean);
        if (!valid || !groups.length) return null;
        return groups;
    })();

    if (megaGroups) {
        var megaHtml = megaGroups.map(function (group) {
            var links = (group.items || []).map(function (leaf) {
                return (
                    '<button type="button" class="fundamentos-mega-link" onclick="loadContent(\'' + escapeHtml(leaf.id) + '\')">' +
                    escapeHtml(leaf.label || leaf.id) +
                    "</button>"
                );
            }).join("");
            return (
                '<article class="fundamentos-mega-col">' +
                '  <h3 class="fundamentos-mega-title">' + escapeHtml(group.title || "") + "</h3>" +
                (group.subtitle ? ('  <p class="fundamentos-mega-subtitle">' + escapeHtml(group.subtitle) + "</p>") : "") +
                '  <div class="fundamentos-mega-list">' + links + "</div>" +
                "</article>"
            );
        }).join("");

        contentDiv.innerHTML = (
            '<section class="manual-section">' +
            "  <h2>" + escapeHtml(config.title) + "</h2>" +
            '  <p class="text-muted">' + escapeHtml(config.subtitle || "") + "</p>" +
            '  <div class="fundamentos-mega-grid" style="margin-top:12px;">' + megaHtml + "</div>" +
            "</section>"
        );
        return;
    }

    var cards = (config.items || []).map(function (item) {
        if (config.layout === "cards") {
            return (
                '<article class="fundamentos-subcat-card" onclick="loadContent(\'' + escapeHtml(item.id) + '\')">' +
                '  <h3>' + escapeHtml(item.label) + "</h3>" +
                "</article>"
            );
        }
        return (
            '<button type="button" class="quick-action-btn" onclick="loadContent(\'' + escapeHtml(item.id) + '\')">' +
            '  <span class="quick-action-icon">•</span>' +
            '  <span class="quick-action-copy"><strong>' + escapeHtml(item.label) + '</strong></span>' +
            "</button>"
        );
    }).join("");

    contentDiv.innerHTML = (
        '<section class="manual-section">' +
        "  <h2>" + escapeHtml(config.title) + "</h2>" +
        '  <p class="text-muted">' + escapeHtml(config.subtitle || "") + "</p>" +
        '  <div class="dashboard-card dashboard-card-actions" style="margin-top:12px;">' +
        '    <div class="' + (config.layout === "cards" ? "fundamentos-subcat-grid" : "dashboard-quick-actions") + '">' + cards + "</div>" +
        "  </div>" +
        "</section>"
    );
}

// ===============================
// NAVEGACIÓN ATRÁS (historial)
// ===============================

var navHistory = [];
var currentNavSection = null;
var navBackInProgress = false;

var NAV_ROOT_SECTIONS = {
    dashboard: true,
    fundamentos: true,
    planificacion_hub: true,
    player_tracking_hub: true,
    jugadas_hub: true,
    ataques_hub: true,
    tactical_lab: true,
    defensas_zona_hub: true,
    desafios_tacticos: true,
    mi_progreso: true,
    presion_hub: true,
    planilla_hub: true,
    fund_cat_dribbling: true,
    fund_cat_pase: true,
    fund_cat_tiro: true,
    fund_cat_finalizaciones: true,
    fund_cat_juego_pies: true,
    fund_cat_posteo: true,
    fund_cat_defensa: true,
    fund_cat_rebote: true
};

function trackNavSection(sectionId) {
    sectionId = String(sectionId || "");
    if (!sectionId) return;

    if (NAV_ROOT_SECTIONS[sectionId]) {
        navHistory = [];
    } else if (!navBackInProgress && currentNavSection && currentNavSection !== sectionId) {
        navHistory.push(currentNavSection);
        if (navHistory.length > 40) navHistory.shift();
    }
    currentNavSection = sectionId;
}

function goBackContent() {
    if (!navHistory.length) return;
    var prev = navHistory.pop();
    navBackInProgress = true;
    try {
        loadContent(prev);
    } finally {
        navBackInProgress = false;
    }
}

function injectNavBackButton() {
    var contentDiv = document.getElementById("content");
    if (!contentDiv) return;

    var existing = contentDiv.querySelector(":scope > .nav-back-btn");
    if (existing) existing.remove();
    if (!navHistory.length) return;

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-back nav-back-btn";
    btn.setAttribute("aria-label", "Volver a la sección anterior");
    btn.innerHTML = '<span class="nav-back-arrow" aria-hidden="true">←</span> Volver';
    btn.addEventListener("click", function () {
        goBackContent();
    });
    contentDiv.insertBefore(btn, contentDiv.firstChild);
}

// ===============================
// POSICIÓN DE DESPLAZAMIENTO ENTRE SECCIONES
// ===============================
// Al entrar a otra sección se empieza arriba; al volver (botón «Volver») se recupera la
// posición en la que estaba el usuario. Una re-renderización de la misma sección no toca
// nada (cada módulo maneja sus propias actualizaciones).

var contentScrollMemory = {};
var contentNavSeq = 0;

/** El contenedor que desplaza las secciones: #content en escritorio, el documento en celular. */
function getMainScroller() {
    var contentDiv = document.getElementById("content");
    if (contentDiv && /(auto|scroll)/.test(getComputedStyle(contentDiv).overflowY)) return contentDiv;
    return document.scrollingElement || document.documentElement;
}

function loadContent(sectionId) {
    var from = currentNavSection;
    var goingBack = navBackInProgress;
    if (from) contentScrollMemory[from] = getMainScroller().scrollTop;
    // Al salir de un test en curso (Yo-Yo), se cortan los pitidos.
    if (activePhysicalTest && activePhysicalTest.stop) { activePhysicalTest.stop(); activePhysicalTest = null; }
    renderContentSection(sectionId);
    rememberDashboardRecent(sectionId);
    var to = currentNavSection;
    if (!to || to === from) return;
    contentNavSeq++;
    window.__basketLabNavSeq = contentNavSeq;
    var y = goingBack && contentScrollMemory[to] != null ? contentScrollMemory[to] : 0;
    var contentDiv = document.getElementById("content");
    var apply = function () {
        var sc = getMainScroller();
        var target = y;
        // En celular el menú queda arriba del contenido: una sección nueva se muestra desde su
        // comienzo, no desde el menú.
        if (from && !goingBack && contentDiv && sc !== contentDiv && window.matchMedia && window.matchMedia("(max-width: 980px)").matches) {
            target = Math.max(0, Math.round(contentDiv.getBoundingClientRect().top + sc.scrollTop));
        }
        sc.scrollTop = target;
        // Un editor a pantalla completa no desplaza #content: que no quede corrido de antes.
        if (contentDiv && sc !== contentDiv) contentDiv.scrollTop = 0;
    };
    apply();
    // La sección puede terminar de dibujarse en el cuadro siguiente (imágenes, módulos).
    if (y) requestAnimationFrame(apply);
}

function renderContentSection(sectionId) {
    const contentDiv = document.getElementById("content");

    if (!contentDiv) return;

    sectionId = String(sectionId || "");
    if (!sectionId) return;

    // Antes de cambiar de pantalla se guarda lo pendiente del editor de Training Lab.
    if (window.BasketTrainingLab) window.BasketTrainingLab.flush();

    trackNavSection(sectionId);
    setTimeout(injectNavBackButton, 0);

    var trainingRoute = trainingLabRoute(sectionId);
    if (trainingRoute) {
        renderTrainingLabSection(trainingRoute);
        return;
    }

    if (sectionId === "pizarra_virtual") {
        loadBoard();
        return;
    }

    // Ficha individual de un ejercicio: "ejercicio__<artículo>__<ejercicio>".
    if (sectionId.indexOf("ejercicio__") === 0) {
        renderExerciseFichaSection(sectionId);
        return;
    }

    // Laboratorio táctico: portada, áreas, simuladores y fichas. También redirige los hubs
    // antiguos (ataques_hub, defensas_zona_hub, presion_hub...) a su área nueva. Las hojas
    // antiguas (vs23, zone23_defense...) siguen abriendo su contenido más abajo.
    if (window.BasketTacticalCatalog && window.BasketTacticalLab) {
        var tlRoute = window.BasketTacticalCatalog.resolve(sectionId);
        if (tlRoute) {
            renderTacticalSection(tlRoute);
            return;
        }
    }

    // Fundamentos (academia): portada, áreas, fichas. Resuelve también los ids antiguos
    // (fund_*, fund_cat_*) para que los enlaces y favoritos anteriores sigan funcionando.
    if (window.BasketFundCatalog && window.BasketFundamentos) {
        var fundRoute = window.BasketFundCatalog.resolve(sectionId);
        if (fundRoute) {
            renderFundamentosSection(fundRoute);
            return;
        }
    }

    if (FUNDAMENTOS_CATEGORY_VIEWS[sectionId]) {
        renderFundamentosCategoryView(sectionId);
        return;
    }

    // Fundamentos: ventajas, desventajas, momentos
    if (sectionId.startsWith("fund_") && typeof window.FUNDAMENTOS_CONTENIDO !== "undefined" && window.FUNDAMENTOS_CONTENIDO[sectionId]) {
        const f = window.FUNDAMENTOS_CONTENIDO[sectionId];
        const ventajas = (f.ventajas || []).map(function (v) { return "<li>" + v + "</li>"; }).join("");
        const desventajas = (f.desventajas || []).map(function (d) { return "<li>" + d + "</li>"; }).join("");
        const momentos = (f.momentos || []).map(function (m) { return "<li>" + m + "</li>"; }).join("");
        const videoEmbed = (function () {
            var rawUrl = String(f.video_url || "").trim();
            if (!rawUrl) return "";
            var embedUrl = rawUrl;
            var shortsMatch = rawUrl.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]+)/);
            var watchMatch = rawUrl.match(/[?&]v=([a-zA-Z0-9_-]+)/);
            if (shortsMatch && shortsMatch[1]) {
                embedUrl = "https://www.youtube.com/embed/" + shortsMatch[1];
            } else if (watchMatch && watchMatch[1]) {
                embedUrl = "https://www.youtube.com/embed/" + watchMatch[1];
            }
            return (
                '<h3 class="section-title">Video de referencia</h3>' +
                '<div class="video-grid">' +
                '  <div class="video-card">' +
                '    <h4>' + escapeHtml(f.video_titulo || "Video") + '</h4>' +
                '    <div class="video-wrapper">' +
                '      <iframe src="' + embedUrl + '" title="' + escapeHtml(f.video_titulo || "Video de fundamentos") + '" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>' +
                "    </div>" +
                "  </div>" +
                "</div>"
            );
        })();
        contentDiv.innerHTML = (
            "<section class=\"manual-section\">" +
            "<h2>" + (f.nombre || sectionId) + "</h2>" +
            "<h3 class=\"section-title\">Ventajas</h3><ul>" + ventajas + "</ul>" +
            "<h3 class=\"section-title\">Desventajas</h3><ul>" + desventajas + "</ul>" +
            "<h3 class=\"section-title\">Momentos convenientes</h3><ul>" + momentos + "</ul>" +
            videoEmbed +
            "</section>"
        );
        return;
    }

    var seasonRoute = seasonLabRoute(sectionId);
    if (seasonRoute) {
        renderSeasonLabSection(seasonRoute, sectionId);
        return;
    }

    if (sectionId === "biblioteca_ejercicios") {
        renderExerciseLibrary();
        return;
    }

    // Tests de preparación física: "pf_test__<artículo>__<ejercicio>" y "pf_resultados[__<artículo>__<ejercicio>]".
    if (sectionId.indexOf("pf_test__") === 0 || sectionId === "pf_resultados" || sectionId.indexOf("pf_resultados__") === 0) {
        renderPhysicalTestSection(sectionId);
        return;
    }

    var physRoute = physicalRoute(sectionId);
    if (physRoute) {
        renderPhysicalLibrary(physRoute);
        return;
    }

    if (sectionId === "desafios_tacticos") {
        renderChallengesList();
        return;
    }
    if (sectionId === "mi_progreso") {
        renderMyProgress();
        return;
    }
    if (sectionId.indexOf("desafio_") === 0) {
        renderChallengeView(sectionId.slice("desafio_".length));
        return;
    }

    switch (sectionId) {
        case "zone23_defense":
            renderAcademyArticle("zona-2-3");
            break;

        case "zone32_defense":
            renderAcademyArticle("zona-3-2");
            break;

        case "pick_and_roll": renderAcademyArticle("pick-and-roll"); break;
        case "superioridades": renderAcademyArticle("superioridades"); break;
        case "spacing_ataque": renderAcademyArticle("spacing"); break;
        case "zone131_defense":
            renderAcademyArticle("zona-1-3-1");
            break;

        case "fullcourt":
            renderAcademyArticle("presion");
            break;
        case "doubleteam":
            contentDiv.innerHTML = `
                <section class="manual-section">
                    <h2>Presión con Double Team</h2>
                    <p>
                        El <strong>double team</strong> consiste en atrapar al jugador con balón con dos defensores, reduciendo sus
                        opciones de pase y bote para forzar pérdidas o malos tiros.
                    </p>

                    <h3 class="section-title">Principios del double team</h3>
                    <ul>
                        <li>Elegir bien el <strong>lugar de la trampa</strong> (bandas, esquinas, mitad de cancha).</li>
                        <li>Llegar a la trampa <strong>explosivos y con los brazos activos</strong>.</li>
                        <li>Que ninguno de los dos defensores permita el <strong>split</strong> (que el atacante se meta entre ellos).</li>
                        <li>Que el resto del equipo <strong>rote</strong> para tapar líneas de pase cercanas.</li>
                    </ul>

                    <h3 class="section-title">Riesgos y cómo cubrirlos</h3>
                    <ul>
                        <li>Dejar un jugador completamente solo si las rotaciones no llegan a tiempo.</li>
                        <li>Fouls innecesarios si se usan mal las manos en la trampa.</li>
                        <li>Ser castigados con pases largos si nadie protege la espalda de la defensa.</li>
                    </ul>
                    <p class="text-muted">Los videos que acompañaban esta página no correspondían al tema (se comprobaron el 28/11/2026) y se retiraron.</p>
                </section>
            `;
            break;

        case "press221":
            contentDiv.innerHTML = `
                <section class="manual-section">
                    <h2>Presión 2-2-1</h2>
                    <p>
                        La <strong>presión 2-2-1</strong> es una defensa a toda la cancha o tres cuartos de cancha organizada en
                        dos líneas de dos jugadores y un jugador de seguridad más cercano al aro. Combina agresividad con
                        cierta protección del fondo.
                    </p>

                    <h3 class="section-title">Estructura básica 2-2-1</h3>
                    <ul>
                        <li>Dos jugadores en la primera línea presionando la salida y orientando el balón.</li>
                        <li>Dos jugadores en la segunda línea preparados para atrapar (trampa) y robar líneas de pase.</li>
                        <li>Un jugador atrás (último hombre) cuidando el aro y cortando pases largos.</li>
                    </ul>

                    <h3 class="section-title">Objetivos de la 2-2-1</h3>
                    <ul>
                        <li>Forzar al rival a subir el balón por las bandas.</li>
                        <li>Armar trampas en la línea de banda y mitad de cancha.</li>
                        <li>Robar balones en pases horizontales o cruzados.</li>
                        <li>Hacer que el rival pierda segundos de posesión antes de organizar su ataque.</li>
                    </ul>

                    <h3 class="section-title">Fundamentos y reglas para los jugadores</h3>
                    <ul>
                        <li><strong>Primera línea</strong>: orientar el balón hacia la banda, no ser superados por el medio.</li>
                        <li><strong>Segunda línea</strong>: leer la mirada del manejador, anticipar pases y llegar fuerte a la trampa.</li>
                        <li><strong>Último hombre</strong>: estar siempre un paso por detrás de la jugada, cuidando pases largos y cortes al aro.</li>
                        <li><strong>Todos</strong>: hablar constantemente, señalar cortes y cambios de lado.</li>
                    </ul>

                    <h3 class="section-title">Cuándo soltar la presión</h3>
                    <ul>
                        <li>Cuando el rival supera limpiamente la segunda línea con control del balón.</li>
                        <li>Cuando el reloj de posesión ya está bajo y conviene volver a una defensa más compacta.</li>
                        <li>Si el equipo está muy cargado de faltas y se necesita bajar el riesgo.</li>
                    </ul>
                    <p class="text-muted">Los videos que acompañaban esta página no correspondían al tema (se comprobaron el 28/11/2026) y se retiraron.</p>
                </section>
            `;
            break;

        case "plays_library":
            renderPlaysLibrary(contentDiv);
            break;

        case "vs23":
            contentDiv.innerHTML = `
                <section class="manual-section">
                    <h2>Ataques vs zona 2-3</h2>
                    <p>
                        Esta sección se enfoca en sistemas ofensivos específicos para atacar una defensa 2-3. Podés combinar
                        las ideas de aquí con la pizarra virtual para diseñar tus propias jugadas.
                    </p>
                    <h3 class="section-title">Principios para atacar la 2-3</h3>
                    <ul>
                        <li>Ocupar el <strong>high post</strong> (zona de tiro libre) con un jugador que pueda pasar, tirar o atacar.</li>
                        <li>Colocar tiradores en las <strong>esquinas</strong> para abrir la defensa y castigar rotaciones lentas.</li>
                        <li>Usar <strong>cortes desde el lado débil</strong> hacia la espalda de la segunda línea (especialmente desde la esquina opuesta).</li>
                        <li>Jugar <strong>pick and roll</strong> entre el base y un interior en la parte alta para colapsar la zona.</li>
                        <li>Invertir el balón rápidamente (lado a lado) para llegar a tiros abiertos o ventajas en closeout.</li>
                    </ul>

                    <h3 class="section-title">Ideas de organización ofensiva</h3>
                    <ul>
                        <li>Estructuras <strong>1-3-1</strong> o <strong>3-2</strong> de ataque para cargar high post y esquinas.</li>
                        <li>Utilizar un interior móvil que pueda jugar short corner y high post.</li>
                        <li>Jugar con dos jugadores en el perímetro alto que alternen penetrar y descargar.</li>
                    </ul>
                </section>
            `;
            break;

        case "abierto":
            contentDiv.innerHTML = `
                <section class="manual-section">
                    <h2>Sistema Abierto (5 abiertos / 4 abiertos)</h2>
                    <p>
                        Llamamos <strong>sistema abierto</strong> a las estructuras ofensivas donde no hay un pívot fijo
                        ocupando la pintura, sino que los cinco (o cuatro) jugadores se colocan en el perímetro, dejando
                        el espacio central libre para las penetraciones y cortes.
                    </p>

                    <h3 class="section-title">Principios del juego abierto</h3>
                    <ul>
                        <li><strong>Espaciado</strong>: mantener buenas distancias entre compañeros para que haya líneas claras de penetración y pase.</li>
                        <li><strong>Lectura de ventajas</strong>: atacar closeouts largos, defensores mal parados o cambios defensivos lentos.</li>
                        <li><strong>Juego sin balón</strong>: cortes backdoor, reemplazos y relocaciones después de cada drive o pase.</li>
                        <li><strong>Movimiento continuo</strong>: evitar que el balón se estanque; pase, corte, reemplazo.</li>
                        <li><strong>Todos amenazan</strong>: aunque no todos tiren igual, todos deben ser una amenaza de pase, tiro o penetración.</li>
                    </ul>

                    <h3 class="section-title">Fundamentos técnicos que exige</h3>
                    <ul>
                        <li>Capacidad de <strong>jugar 1c1</strong> desde el perímetro (lectura de ayudas y descargas).</li>
                        <li><strong>Tiro exterior</strong> suficientemente respetable para abrir la defensa.</li>
                        <li><strong>Pases firmes y a tiempo</strong> (extra pass, skip pass, pocket pass en penetración).</li>
                        <li>Lectura de <strong>cortes backdoor</strong> cuando el defensor niega línea de pase.</li>
                    </ul>

                    <h3 class="section-title">Cuándo usar un sistema abierto</h3>
                    <ul>
                        <li>Cuando tenés muchos exteriores con buena técnica y lectura de juego.</li>
                        <li>Contra defensas que ayudan demasiado desde el lado fuerte.</li>
                        <li>Para castigar pívots lentos que quedan defendiendo en el perímetro tras cambios defensivos.</li>
                    </ul>
                    <p class="text-muted">Los videos que acompañaban esta página no correspondían al tema (se comprobaron el 28/11/2026) y se retiraron.</p>
                </section>
            `;
            break;

        case "cerrado":
            contentDiv.innerHTML = `
                <section class="manual-section">
                    <h2>Sistema Cerrado (con pívot interior)</h2>
                    <p>
                        En el <strong>sistema cerrado</strong> se estructura el ataque alrededor de uno o dos jugadores interiores
                        que ocupan la pintura (poste bajo / poste alto). El objetivo es generar ventajas desde el juego interior,
                        obligando ayudas y liberando tiros exteriores.
                    </p>

                    <h3 class="section-title">Principios del juego cerrado</h3>
                    <ul>
                        <li><strong>Buscar la ventaja interior</strong>: postear al jugador con ventaja de tamaño o de uno contra uno.</li>
                        <li><strong>Jugar adentro-fuera</strong>: pasar al poste y, ante ayuda, castigar con tiros exteriores o cortes.</li>
                        <li><strong>Ocupar poste alto y poste bajo</strong>: según la defensa, alternar entre high-low, duck-ins y sellos.</li>
                        <li><strong>Paciencia</strong>: mover el balón hasta encontrar la mejor posición interior posible.</li>
                    </ul>

                    <h3 class="section-title">Fundamentos técnicos necesarios</h3>
                    <ul>
                        <li><strong>Juego de pies en el poste</strong> (drop step, giro, gancho, face-up).</li>
                        <li><strong>Sellar</strong> a su defensor para ganar la línea de pase.</li>
                        <li><strong>Lectura de ayudas</strong>: sacar el balón cuando llegan dos o tres defensores.</li>
                        <li>En el perímetro, capacidad de <strong>meter tiros abiertos</strong> tras pase adentro-fuera.</li>
                    </ul>

                    <h3 class="section-title">Cuándo usar un sistema cerrado</h3>
                    <ul>
                        <li>Cuando tenés un interior dominante o con clara ventaja física.</li>
                        <li>Contra defensas que no ayudan bien desde el lado débil.</li>
                        <li>Para castigar defensas pequeñas o equipos que cambian todo sin tener protección del aro.</li>
                    </ul>
                    <p class="text-muted">Los videos que acompañaban esta página no correspondían al tema (se comprobaron el 28/11/2026) y se retiraron.</p>
                </section>
            `;
            break;

        case "vs131":
            contentDiv.innerHTML = `
                <section class="manual-section">
                    <h2>Ataques vs zona 1-3-1</h2>
                    <p>
                        Estrategias para castigar los espacios libres que deja la 1-3-1, especialmente la esquina débil y las
                        espaldas del único jugador bajo.
                    </p>
                    <h3 class="section-title">Puntos débiles típicos</h3>
                    <ul>
                        <li>Esquina contraria al balón (corner débil).</li>
                        <li>Espalda del jugador que protege el aro.</li>
                        <li>Zona central si el jugador de arriba llega tarde tras inversión de balón.</li>
                    </ul>

                    <h3 class="section-title">Conceptos de ataque recomendados</h3>
                    <ul>
                        <li>Colocar un jugador inteligente en el <strong>poste alto</strong> para recibir y decidir.</li>
                        <li>Ocupar ambas esquinas para obligar a la defensa a estirarse.</li>
                        <li>Usar cortes desde el lado débil hacia la línea de fondo, detrás de la línea de tres de la defensa.</li>
                        <li>Evitar botar de más en las bandas, donde la 1-3-1 suele trampa.</li>
                    </ul>
                </section>
            `;
            break;

        case "vs32":
            contentDiv.innerHTML = `
                <section class="manual-section">
                    <h2>Ataques vs zona 3-2</h2>
                    <p>
                        Conceptos ofensivos para atacar una 3-2: uso de corto roll, ocupación de esquinas y cortes desde el lado débil.
                    </p>
                    <h3 class="section-title">Principios ofensivos</h3>
                    <ul>
                        <li>Aprovechar los espacios a la espalda de la primera línea (entre los tres de arriba y los dos de abajo).</li>
                        <li>Atacar desde las <strong>esquinas</strong> para obligar a rotaciones largas.</li>
                        <li>Utilizar <strong>corto roll</strong> o poste alto para recibir tras bloqueo directo.</li>
                        <li>Jugar con cortes desde el lado débil hacia la zona de dunker spot (línea de fondo cercana al aro).</li>
                    </ul>
                </section>
            `;
            break;

        case "vs41":
            contentDiv.innerHTML = `
                <section class="manual-section">
                    <h2>Ataques vs zona 4-1</h2>
                    <p>
                        Ideas para atacar estructuras 4-1, aprovechando los espacios en la parte alta y la debilidad en las ayudas largas.
                    </p>
                    <h3 class="section-title">Ideas de juego</h3>
                    <ul>
                        <li>Atacar la parte alta con bloqueos directos y hand-offs para desordenar la primera línea.</li>
                        <li>Cargar el rebote ofensivo desde el perímetro cuando las ayudas salen muy lejos.</li>
                        <li>Usar cortes desde el lado débil hacia el aro aprovechando los espacios creados por los cuatro exteriores.</li>
                    </ul>
                </section>
            `;
            break;

        case "player_tracking":
            // Con el modo relacional activo, el seguimiento vive en la pantalla nueva de jugadores.
            if (playerDomainWriteEnabled()) {
                window.location.href = "/players";
                break;
            }
            pullRemoteDataType(APP_DATA_TYPES.playersTracking).finally(function () {
                renderPlayerList();
            });
            break;

        case "dashboard":
            renderDashboard();
            break;

        case "shooting_training":
        case "shooting_heatmap":
            // Con el modo relacional activo, el entrenamiento de tiro vive en Shooting Lab.
            if (playerDomainWriteEnabled()) {
                window.location.href = "/shooting";
                break;
            }
            contentDiv.innerHTML = '<div id="shooting-heatmap-root"></div>';
            if (typeof ShootingHeatmap !== "undefined") {
                ShootingHeatmap.init(document.getElementById("shooting-heatmap-root"));
            } else {
                contentDiv.innerHTML =
                    "<section class=\"manual-section\"><p>No se pudo cargar el módulo de tiro por zonas.</p></section>";
            }
            break;

        default:
            contentDiv.innerHTML = `
                <h2>Bienvenido a Basket Lab</h2>
                <p>Seleccioná un sistema en el menú izquierdo para ver el contenido.</p>
            `;
    }
    injectTacticalLegacyNotice(sectionId);
}

// ===============================
// DASHBOARD
// ===============================

function getCoachSettingsRaw() {
    var key = getStorageKeyForCurrentUser(COACH_SETTINGS_STORAGE_KEY);
    return readJsonStorageValue(key, {});
}

function saveCoachSettingsRaw(data) {
    var key = getStorageKeyForCurrentUser(COACH_SETTINGS_STORAGE_KEY);
    localStorage.setItem(key, JSON.stringify(data || {}));
}

function formatDateKeyFromDate(date) {
    if (!date) return "";
    var d = new Date(date);
    if (isNaN(d.getTime())) return "";
    d.setHours(0, 0, 0, 0);
    return d.toISOString().slice(0, 10);
}

function getWeekKey(weekRange) {
    return formatDateKeyFromDate(weekRange && weekRange.start);
}

function getWeeklyPlanItemsForWeek(weekKey) {
    var raw = getCoachSettingsRaw();
    var plans = raw.weekly_plans || {};
    return Array.isArray(plans[weekKey]) ? plans[weekKey].slice() : [];
}

function saveWeeklyPlanItemsForWeek(weekKey, items) {
    var raw = getCoachSettingsRaw();
    if (!raw.weekly_plans) raw.weekly_plans = {};
    raw.weekly_plans[weekKey] = items;
    saveCoachSettingsRaw(raw);
}

function syncWeeklyPlanLinks(items, allEntrenamientos, weekRange) {
    var changed = false;
    items.forEach(function (item) {
        if (item.entrenamiento_id) return;
        if (!item.fecha) return;
        var match = allEntrenamientos.find(function (e) {
            return getEntrenamientoFechaKey(e) === item.fecha && isEntrenamientoInWeek(e, weekRange);
        });
        if (match) {
            item.entrenamiento_id = match.id;
            changed = true;
        }
    });
    return changed;
}

function resolveWeeklyPlanItem(item, allEntrenamientos, weekRange) {
    var ent = null;
    if (item.entrenamiento_id) {
        ent = allEntrenamientos.find(function (e) { return String(e.id) === String(item.entrenamiento_id); });
    }
    if (!ent && item.fecha) {
        ent = allEntrenamientos.find(function (e) {
            return getEntrenamientoFechaKey(e) === item.fecha;
        });
    }
    var planificado = !!(ent && isEntrenamientoPlanificado(ent));
    return { item: item, ent: ent, planificado: planificado, pendiente: !planificado };
}

function addWeeklyPlanItem(weekKey, data) {
    var items = getWeeklyPlanItemsForWeek(weekKey);
    items.push({
        id: Date.now(),
        nombre: String(data.nombre || "Entrenamiento").trim() || "Entrenamiento",
        fecha: data.fecha || "",
        categoria: data.categoria || "U15",
        entrenamiento_id: null
    });
    saveWeeklyPlanItemsForWeek(weekKey, items);
}

function removeWeeklyPlanItem(weekKey, planItemId) {
    var items = getWeeklyPlanItemsForWeek(weekKey).filter(function (p) {
        return String(p.id) !== String(planItemId);
    });
    saveWeeklyPlanItemsForWeek(weekKey, items);
}

function formatPlanItemFecha(fecha) {
    if (!fecha) return "Sin fecha";
    try {
        return new Date(fecha + "T00:00:00").toLocaleDateString("es-AR", {
            weekday: "short",
            day: "2-digit",
            month: "2-digit"
        });
    } catch (e) {
        return fecha;
    }
}

function getCurrentWeekRange(refDate) {
    var d = refDate ? new Date(refDate) : new Date();
    d.setHours(0, 0, 0, 0);
    var day = d.getDay();
    var diffToMonday = day === 0 ? -6 : 1 - day;
    var start = new Date(d);
    start.setDate(d.getDate() + diffToMonday);
    var end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);
    return { start: start, end: end };
}

function parseEntrenamientoDate(isoDate) {
    if (!isoDate) return null;
    var d = new Date(isoDate);
    if (isNaN(d.getTime())) return null;
    d.setHours(0, 0, 0, 0);
    return d;
}

function isEntrenamientoInWeek(ent, weekRange) {
    var d = parseEntrenamientoDate(ent && ent.fecha);
    if (!d) return false;
    return d >= weekRange.start && d <= weekRange.end;
}

function isEntrenamientoPlanificado(ent) {
    var bloques = ent && ent.bloques;
    if (!Array.isArray(bloques) || !bloques.length) return false;
    return calcularDuracionTotal(bloques) > 0;
}

function getDashboardWeekSummary() {
    var weekRange = getCurrentWeekRange();
    var weekKey = getWeekKey(weekRange);
    var all = getEntrenamientos();
    var planItems = getWeeklyPlanItemsForWeek(weekKey);
    if (syncWeeklyPlanLinks(planItems, all, weekRange)) {
        saveWeeklyPlanItemsForWeek(weekKey, planItems);
    }

    var resolved = planItems.map(function (item) {
        return resolveWeeklyPlanItem(item, all, weekRange);
    });
    resolved.sort(function (a, b) {
        var fa = a.item.fecha || "";
        var fb = b.item.fecha || "";
        return fa.localeCompare(fb);
    });

    var planificadosCount = resolved.filter(function (r) { return r.planificado; }).length;
    var pendientes = resolved.filter(function (r) { return r.pendiente; });
    var linkedIds = {};
    planItems.forEach(function (p) {
        if (p.entrenamiento_id) linkedIds[String(p.entrenamiento_id)] = true;
    });

    var enSemana = all.filter(function (e) { return isEntrenamientoInWeek(e, weekRange); });
    var extrasSinPlanificar = enSemana.filter(function (e) {
        return !isEntrenamientoPlanificado(e) && !linkedIds[String(e.id)];
    });

    return {
        weekRange: weekRange,
        weekKey: weekKey,
        resolved: resolved,
        planItemsCount: resolved.length,
        planificadosCount: planificadosCount,
        pendientes: pendientes,
        faltanPlanificar: pendientes.length,
        extrasSinPlanificar: extrasSinPlanificar,
        enSemanaCount: enSemana.length
    };
}

function formatWeekRangeLabel(weekRange) {
    var opts = { day: "numeric", month: "short" };
    var startLabel = weekRange.start.toLocaleDateString("es-AR", opts);
    var endLabel = weekRange.end.toLocaleDateString("es-AR", opts);
    return startLabel + " – " + endLabel;
}

function buildDashboardWeekSectionHtml(summary) {
    var weekLabel = formatWeekRangeLabel(summary.weekRange);
    var minDate = formatDateKeyFromDate(summary.weekRange.start);
    var maxDate = formatDateKeyFromDate(summary.weekRange.end);
    var catOptions = ["U13", "U15", "U17", "Primera", "Otro"].map(function (c) {
        return '<option value="' + c + '">' + c + "</option>";
    }).join("");

    var listHtml = "";
    if (!summary.resolved.length && !summary.extrasSinPlanificar.length) {
        listHtml = '<p class="dashboard-week-empty">Agregá los entrenamientos que tenés que armar esta semana (día, nombre y categoría).</p>';
    } else {
        listHtml = '<ul class="dashboard-week-list">';
        summary.resolved.forEach(function (row) {
            var item = row.item;
            var nombre = escapeHtml(item.nombre || "Entrenamiento");
            var fecha = formatPlanItemFecha(item.fecha);
            var cat = escapeHtml(item.categoria || "General");
            var statusClass = row.planificado ? " dashboard-week-item--done" : "";
            var statusLabel = row.planificado ? "Planificado" : "Pendiente";
            var actionBtn = row.ent
                ? '<button type="button" class="dashboard-week-item-btn" onclick="openEntrenamientoFromDashboard(' + row.ent.id + ')">' + (row.planificado ? "Ver" : "Planificar") + "</button>"
                : '<button type="button" class="dashboard-week-item-btn" onclick="crearEntrenamientoDesdePlanItem(' + item.id + ')">Crear</button>';
            listHtml +=
                '<li class="dashboard-week-item' + statusClass + '">' +
                '  <div class="dashboard-week-item-main">' +
                '    <strong>' + nombre + "</strong>" +
                '    <span class="dashboard-week-item-meta">' + escapeHtml(fecha) + " · " + cat + ' · <span class="dashboard-week-status">' + statusLabel + "</span></span>" +
                "  </div>" +
                '  <div class="dashboard-week-item-actions">' +
                actionBtn +
                '    <button type="button" class="dashboard-week-item-btn dashboard-week-item-btn--ghost" onclick="removeWeeklyPlanItemFromDashboard(' + item.id + ')" title="Quitar">✕</button>' +
                "  </div>" +
                "</li>";
        });
        summary.extrasSinPlanificar.forEach(function (ent) {
            listHtml +=
                '<li class="dashboard-week-item dashboard-week-item--extra">' +
                '  <div class="dashboard-week-item-main">' +
                '    <strong>' + escapeHtml(ent.nombre || "Sin nombre") + "</strong>" +
                '    <span class="dashboard-week-item-meta">' + formatEntrenamientoFecha(ent) + " · En calendario, sin bloques</span>" +
                "  </div>" +
                '  <button type="button" class="dashboard-week-item-btn" onclick="openEntrenamientoFromDashboard(' + ent.id + ')">Planificar</button>' +
                "</li>";
        });
        listHtml += "</ul>";
    }

    var progressPct = summary.planItemsCount > 0
        ? Math.min(100, Math.round((summary.planificadosCount / summary.planItemsCount) * 100))
        : 0;
    var summaryLine = summary.planItemsCount
        ? "<strong>" + summary.planificadosCount + "</strong> de <strong>" + summary.planItemsCount + "</strong> entrenamientos de tu lista están planificados."
        : "Todavía no cargaste entrenamientos para esta semana.";

    return (
        '<div class="dashboard-card dashboard-card-week" data-week-key="' + escapeHtml(summary.weekKey) + '">' +
        '  <div class="dashboard-week-head">' +
        '    <div class="dashboard-week-head-text">' +
        '      <h3 class="dashboard-card-title">Entrenamientos a planificar</h3>' +
        '      <p class="dashboard-week-range">Semana del ' + escapeHtml(weekLabel) + "</p>" +
        "    </div>" +
        "  </div>" +
        '  <form id="dashboard-week-add-form" class="dashboard-week-add-form">' +
        '    <input type="text" name="nombre" placeholder="Nombre (ej: Entrenamiento martes)" required>' +
        '    <input type="date" name="fecha" min="' + minDate + '" max="' + maxDate + '" required aria-label="Fecha del entrenamiento">' +
        '    <select name="categoria" aria-label="Categoría">' + catOptions + "</select>" +
        '    <button type="submit" class="dashboard-week-add-btn">Agregar</button>' +
        "  </form>" +
        '  <div class="dashboard-week-progress" role="progressbar" aria-valuenow="' + progressPct + '" aria-valuemin="0" aria-valuemax="100" aria-label="Progreso semanal">' +
        '    <div class="dashboard-week-progress-bar" style="width:' + progressPct + '%"></div>' +
        "  </div>" +
        '  <p class="dashboard-week-summary-text">' + summaryLine + "</p>" +
        (summary.resolved.length || summary.extrasSinPlanificar.length ? '<h4 class="dashboard-week-subtitle">Tu lista</h4>' : "") +
        listHtml +
        '  <div class="dashboard-week-actions">' +
        '    <button type="button" class="dashboard-btn dashboard-btn-accent" onclick="loadContent(\'planificacion\')">Ir a planificación</button>' +
        "  </div>" +
        "</div>"
    );
}

function openEntrenamientoFromDashboard(entrenamientoId) {
    renderPlanificacionView(entrenamientoId);
}

function crearEntrenamientoDesdePlanItem(planItemId) {
    var weekRange = getCurrentWeekRange();
    var weekKey = getWeekKey(weekRange);
    var items = getWeeklyPlanItemsForWeek(weekKey);
    var item = items.find(function (p) { return String(p.id) === String(planItemId); });
    if (!item) return;

    var id = Date.now();
    var ent = {
        id: id,
        nombre: item.nombre || "",
        fecha: item.fecha || "",
        categoria: item.categoria || "U15",
        estado: "borrador",
        ciclo_id: null,
        notas_generales: "",
        bloques: [],
        secciones: []
    };
    entrenamientos = getEntrenamientos();
    entrenamientos.push(ent);
    item.entrenamiento_id = id;
    saveWeeklyPlanItemsForWeek(weekKey, items);
    saveEntrenamientos();
    renderPlanificacionView(id);
}

function removeWeeklyPlanItemFromDashboard(planItemId) {
    var weekKey = getWeekKey(getCurrentWeekRange());
    removeWeeklyPlanItem(weekKey, planItemId);
    renderDashboard();
}

function attachDashboardWeekEvents() {
    var form = document.getElementById("dashboard-week-add-form");
    var weekCard = document.querySelector(".dashboard-card-week");
    if (!form || !weekCard) return;

    var weekKey = weekCard.getAttribute("data-week-key") || getWeekKey(getCurrentWeekRange());

    form.onsubmit = function (ev) {
        ev.preventDefault();
        var fd = new FormData(form);
        var nombre = String(fd.get("nombre") || "").trim();
        var fecha = String(fd.get("fecha") || "").trim();
        var categoria = String(fd.get("categoria") || "U15").trim();
        if (!nombre || !fecha) return;

        var minDate = formatDateKeyFromDate(getCurrentWeekRange().start);
        var maxDate = formatDateKeyFromDate(getCurrentWeekRange().end);
        if (fecha < minDate || fecha > maxDate) {
            alert("La fecha debe estar dentro de la semana actual.");
            return;
        }

        addWeeklyPlanItem(weekKey, { nombre: nombre, fecha: fecha, categoria: categoria });
        form.reset();
        renderDashboard();
    };
}

function formatDashboardUserName(user) {
    var raw = String((user && (user.name || user.username || user.email)) || "Entrenador").trim();
    if (!raw) return "Entrenador";
    return raw
        .split(/\s+/)
        .map(function (part) {
            if (!part) return "";
            return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
        })
        .join(" ");
}

var dashboardUserMenuDocBound = false;

function closeDashboardUserMenu() {
    var trigger = document.getElementById("dashboard-user-menu-trigger");
    var dropdown = document.getElementById("dashboard-user-menu-dropdown");
    if (dropdown) dropdown.hidden = true;
    if (trigger) trigger.setAttribute("aria-expanded", "false");
}

function toggleDashboardUserMenu(ev) {
    if (ev) ev.stopPropagation();
    var trigger = document.getElementById("dashboard-user-menu-trigger");
    var dropdown = document.getElementById("dashboard-user-menu-dropdown");
    if (!trigger || !dropdown) return;
    var willOpen = dropdown.hidden;
    dropdown.hidden = !willOpen;
    trigger.setAttribute("aria-expanded", willOpen ? "true" : "false");
}

function bindDashboardUserMenu() {
    var trigger = document.getElementById("dashboard-user-menu-trigger");
    var editBtn = document.getElementById("dashboard-user-menu-edit-name");
    var logoutBtn = document.getElementById("dashboard-user-menu-logout");
    var menu = document.getElementById("dashboard-user-menu");
    if (!trigger || !menu) return;

    trigger.onclick = function (ev) {
        toggleDashboardUserMenu(ev);
    };

    if (editBtn) {
        editBtn.onclick = function () {
            closeDashboardUserMenu();
            openEditDisplayNameDialog();
        };
    }

    if (logoutBtn) {
        logoutBtn.onclick = function () {
            closeDashboardUserMenu();
            logout();
        };
    }

    if (!dashboardUserMenuDocBound) {
        dashboardUserMenuDocBound = true;
        document.addEventListener("click", function (ev) {
            var activeMenu = document.getElementById("dashboard-user-menu");
            if (!activeMenu || activeMenu.contains(ev.target)) return;
            closeDashboardUserMenu();
        });
        document.addEventListener("keydown", function (ev) {
            if (ev.key === "Escape") closeDashboardUserMenu();
        });
    }
}

function openEditDisplayNameDialog() {
    var user = getCurrentUser();
    if (!user) return;
    var current = formatDashboardUserName(user);
    var next = window.prompt("Nombre para mostrar en la app:", current);
    if (next == null) return;
    updateUserDisplayName(next).then(function (result) {
        if (!result || !result.ok) {
            alert((result && result.error) || "No se pudo actualizar el nombre.");
            return;
        }
        if (document.getElementById("content") && document.getElementById("content").querySelector(".dashboard")) {
            renderDashboard();
        }
    });
}

async function updateUserDisplayName(newName) {
    var client = getSupabaseClient();
    var user = getCurrentUser();
    if (!client || !user || !user.id) {
        return { ok: false, error: "No hay sesión activa." };
    }

    var trimmed = String(newName || "").trim().replace(/\s+/g, " ");
    if (trimmed.length < 2) {
        return { ok: false, error: "El nombre debe tener al menos 2 caracteres." };
    }

    try {
        var profileUpdate = await client
            .from("profiles")
            .update({ full_name: trimmed })
            .eq("id", user.id);
        if (profileUpdate.error) throw profileUpdate.error;

        var authUpdate = await client.auth.updateUser({
            data: { full_name: trimmed }
        });
        if (authUpdate.error) throw authUpdate.error;

        await loadCurrentUserFromSession();
        return { ok: true };
    } catch (error) {
        console.error("[Profile] update display name failed", error);
        return { ok: false, error: error.message || "No se pudo actualizar el nombre." };
    }
}

function getDashboardAvatarInitials(name) {
    var cleaned = String(name || "").trim();
    if (!cleaned) return "CO";
    var chunks = cleaned.split(/\s+/).slice(0, 2);
    return chunks.map(function (c) { return c.charAt(0).toUpperCase(); }).join("") || "CO";
}

function resolveDashboardSearchTarget(query) {
    var q = String(query || "").toLowerCase().trim();
    if (!q) return null;

    var routes = [
        { keys: ["fundamentos", "dribbling", "pase", "tiro", "defensa", "rebote"], action: "content", value: "fundamentos", label: "Fundamentos" },
        { keys: ["laboratorio", "tactic", "táctic", "zona", "pick and roll", "sistema", "ataque", "presion", "presión", "transicion", "transición"], action: "content", value: "tactical_lab", label: "Laboratorio táctico" },
        { keys: ["entrenamiento", "entrenamientos", "planificacion", "planificar"], action: "content", value: "planificacion", label: "Planificación de entrenamientos" },
        { keys: ["anual", "temporada", "ciclos", "bimestral", "season", "periodizacion", "periodización", "mesociclo", "microciclo", "macrociclo"], action: "content", value: "planificacion_anual", label: "Season Lab · Planificación de temporada" },
        { keys: ["preparacion fisica", "preparación física", "fisico", "físico", "fuerza", "velocidad", "agilidad", "propiocep", "activacion", "activación", "entrada en calor"], action: "content", value: "preparacion_fisica", label: "Preparación física" },
        { keys: ["jugadas", "biblioteca", "playbook"], action: "content", value: "plays_library", label: "Biblioteca de jugadas" },
        { keys: ["jugadores", "seguimiento", "player"], action: "content", value: "player_tracking", label: "Seguimiento de jugadores" },
        { keys: ["pizarra", "dibujar", "diagramar"], action: "board", value: "pizarra", label: "Pizarra virtual" },
        { keys: ["tiro", "heatmap", "lanzamientos", "shooting"], action: "content", value: "shooting_training", label: "Shooting Lab" }
    ];

    for (var i = 0; i < routes.length; i++) {
        var route = routes[i];
        for (var j = 0; j < route.keys.length; j++) {
            if (q.indexOf(route.keys[j]) >= 0) return route;
        }
    }
    return null;
}

// ===============================
// PANEL PRINCIPAL · HOY Y LA SEMANA (js/dashboard-core.js)
// ===============================
function getDashboardHomeData() {
    var D = window.BasketDashboardCore;
    if (!D || !window.BasketTrainingLabCore) return null;
    try {
        return D.home({
            trainings: getEntrenamientos(), plans: getPlanificacionesAnuales(), now: new Date(),
            S: window.BasketSeasonLabCore || null, TL: window.BasketTrainingLabCore,
            deps: { fund: window.BasketFundCatalog, tactical: window.BasketTacticalCatalog }
        });
    } catch (e) {
        console.warn("[dashboard] no se pudo calcular el panel", e);
        return null;
    }
}

function dashboardTrainingMeta(d) {
    var parts = [];
    if (d.categoria) parts.push(escapeHtml(d.categoria));
    if (d.minutos) parts.push(d.minutos + " min");
    if (d.actividades) parts.push(d.actividades + (d.actividades === 1 ? " actividad" : " actividades"));
    return parts.join(" · ");
}

function buildDashboardTodayHtml(h) {
    var n = h.next;
    var main;
    if (n) {
        var when = escapeHtml(n.dia) + (n.hora ? " · " + escapeHtml(n.hora) : "");
        var primary;
        var secondary = "";
        if (n.faltaArmar) {
            primary = '<button type="button" class="dashboard-btn dashboard-btn-accent" data-dash-act="open" data-id="' + escapeHtml(n.id) + '">Terminar de armar</button>';
            if (n.cuando === "hoy") secondary = '<button type="button" class="dashboard-btn" data-dash-act="court" data-id="' + escapeHtml(n.id) + '">Ir a la cancha</button>';
        } else if (n.cuando === "hoy") {
            primary = '<button type="button" class="dashboard-btn dashboard-btn-accent" data-dash-act="court" data-id="' + escapeHtml(n.id) + '">' + (n.enCurso ? "Seguir en la cancha" : "Ir a la cancha") + "</button>";
            secondary = '<button type="button" class="dashboard-btn" data-dash-act="open" data-id="' + escapeHtml(n.id) + '">Ver entrenamiento</button>';
        } else {
            primary = '<button type="button" class="dashboard-btn dashboard-btn-accent" data-dash-act="open" data-id="' + escapeHtml(n.id) + '">Ver entrenamiento</button>';
            secondary = '<button type="button" class="dashboard-btn" data-dash-act="court" data-id="' + escapeHtml(n.id) + '">Modo cancha</button>';
        }
        main =
            '<div class="dash-next">' +
            '  <p class="dash-next-when' + (n.cuando === "hoy" ? " is-today" : "") + '">' + when + (n.enCurso ? ' <span class="dash-pill dash-pill--live">En curso</span>' : "") + (n.faltaArmar ? ' <span class="dash-pill dash-pill--warn">Falta armar</span>' : "") + "</p>" +
            '  <h2 class="dash-next-name">' + escapeHtml(n.nombre) + "</h2>" +
            (dashboardTrainingMeta(n) ? '  <p class="dash-next-meta">' + dashboardTrainingMeta(n) + "</p>" : "") +
            (n.objetivo ? '  <p class="dash-next-goal"><span>Objetivo</span> ' + escapeHtml(n.objetivo) + "</p>" : "") +
            '  <div class="dash-next-actions">' + primary + secondary +
            '    <button type="button" class="dashboard-btn dashboard-btn-ghost" data-dash-act="download" data-id="' + escapeHtml(n.id) + '">Descargar</button>' +
            "  </div>" +
            "</div>";
    } else {
        main =
            '<div class="dash-next dash-next--empty">' +
            '  <p class="dash-next-when">Sin entrenamientos próximos</p>' +
            '  <h2 class="dash-next-name">No tenés nada programado</h2>' +
            '  <p class="dash-next-meta">Armá el próximo entrenamiento y lo vas a ver acá, listo para llevar a la cancha.</p>' +
            '  <div class="dash-next-actions"><button type="button" class="dashboard-btn dashboard-btn-accent" data-dash-act="new">Planificar entrenamiento</button></div>' +
            "</div>";
    }

    var close = "";
    if (h.toClose.length) {
        var shown = h.toClose.slice(0, 3);
        close =
            '<div class="dash-close">' +
            '  <h3 class="dash-close-title">' + (h.toClose.length === 1 ? "Te falta cerrar un entrenamiento" : "Te faltan cerrar " + h.toClose.length + " entrenamientos") + "</h3>" +
            '  <p class="dash-close-help">Marcá si se hizo: así cuenta como practicado en tu temporada.</p>' +
            '  <ul class="dash-close-list">' +
            shown.map(function (d) {
                return '<li class="dash-close-item">' +
                    '<button type="button" class="dash-close-main" data-dash-act="open" data-id="' + escapeHtml(d.id) + '"><strong>' + escapeHtml(d.nombre) + "</strong><span>" + escapeHtml(d.dia) + (d.categoria ? " · " + escapeHtml(d.categoria) : "") + "</span></button>" +
                    '<span class="dash-close-btns">' +
                    '<button type="button" class="dashboard-btn dashboard-btn-accent dashboard-btn-sm" data-dash-act="done" data-id="' + escapeHtml(d.id) + '">Se hizo</button>' +
                    '<button type="button" class="dashboard-btn dashboard-btn-sm" data-dash-act="notdone" data-id="' + escapeHtml(d.id) + '">No se hizo</button>' +
                    "</span></li>";
            }).join("") +
            "  </ul>" +
            (h.toClose.length > shown.length ? '  <button type="button" class="dash-link" data-dash-act="history">Ver los ' + h.toClose.length + " en el historial</button>" : "") +
            "</div>";
    }

    return '<section class="dashboard-card dash-today" aria-label="Próximo entrenamiento">' + main + close + "</section>";
}

function buildDashboardWeekHtml(h, legacy) {
    var w = h.week;
    var c = w.counts;
    var bits = [];
    if (c.sesiones) bits.push("<strong>" + c.sesiones + "</strong> " + (c.sesiones === 1 ? "entrenamiento" : "entrenamientos"));
    if (c.realizadas) bits.push("<strong>" + c.realizadas + "</strong> " + (c.realizadas === 1 ? "hecho" : "hechos"));
    if (c.listas) bits.push("<strong>" + c.listas + "</strong> " + (c.listas === 1 ? "listo" : "listos"));
    if (c.faltaArmar) bits.push('<strong class="is-warn">' + c.faltaArmar + "</strong> por terminar de armar");
    if (c.sinCrear) bits.push('<strong class="is-warn">' + c.sinCrear + "</strong> " + (c.sinCrear === 1 ? "sesión prevista sin crear" : "sesiones previstas sin crear"));
    var summary = bits.length ? bits.join(" · ") : "No hay entrenamientos ni sesiones previstas esta semana.";

    var days = w.days.map(function (d) {
        var items = d.trainings.map(function (t) {
            var cls = t.estado === "realizado" ? " is-done" : t.estado === "cancelado" ? " is-cancel" : d.pasado ? " is-open" : t.faltaArmar ? " is-warn" : "";
            var status = t.estado === "realizado" ? "Hecho" : t.estado === "cancelado" ? "Cancelado" : d.pasado ? "Sin cerrar" : t.faltaArmar ? "Falta armar" : "Listo";
            return '<li><button type="button" class="dash-wk-item' + cls + '" data-dash-act="open" data-id="' + escapeHtml(t.id) + '">' +
                '<span class="dash-wk-time">' + (t.hora ? escapeHtml(t.hora) : "Sin hora") + "</span>" +
                '<strong class="dash-wk-name">' + escapeHtml(t.nombre) + "</strong>" +
                '<span class="dash-wk-status">' + status + "</span></button></li>";
        }).join("");
        var gaps = d.gaps.map(function (g) {
            return '<li class="dash-wk-gap">' +
                '<span class="dash-wk-time">' + (g.hora ? escapeHtml(g.hora) : "Sin hora") + (g.minutos ? " · " + g.minutos + " min" : "") + "</span>" +
                '<strong class="dash-wk-name">Prevista en ' + escapeHtml(g.categoria || g.plan) + "</strong>" +
                (g.foco ? '<span class="dash-wk-focus">' + escapeHtml(g.foco) + "</span>" : "") +
                '<button type="button" class="dashboard-btn dashboard-btn-accent dashboard-btn-sm" data-dash-act="gap" data-plan="' + escapeHtml(g.planId) + '" data-slot="' + escapeHtml(g.slotId) + '" aria-label="Crear el entrenamiento previsto para el ' + escapeHtml(d.label) + '">Crear</button>' +
                "</li>";
        }).join("");
        var empty = !items && !gaps;
        return '<div class="dash-wk-day' + (d.hoy ? " is-today" : "") + (d.pasado ? " is-past" : "") + (empty ? " is-empty" : "") + '">' +
            '<p class="dash-wk-day-h">' + escapeHtml(d.label) + (d.hoy ? ' <span class="dash-pill">Hoy</span>' : "") + "</p>" +
            (empty ? '<p class="dash-wk-rest">Libre</p>' : '<ul class="dash-wk-list">' + items + gaps + "</ul>") +
            "</div>";
    }).join("");

    // Lo que se había cargado a mano en la lista anterior de esta semana se sigue mostrando, sin formulario nuevo.
    var legacyHtml = "";
    var pend = legacy && legacy.pendientes ? legacy.pendientes : [];
    if (pend.length) {
        legacyHtml = '<div class="dash-wk-legacy"><h4 class="dashboard-week-subtitle">Recordatorios que habías anotado</h4><ul class="dashboard-week-list">' +
            pend.map(function (row) {
                var item = row.item;
                var btn = row.ent
                    ? '<button type="button" class="dashboard-week-item-btn" onclick="openEntrenamientoFromDashboard(' + escapeHtml(JSON.stringify(row.ent.id)) + ')">Planificar</button>'
                    : '<button type="button" class="dashboard-week-item-btn" onclick="crearEntrenamientoDesdePlanItem(' + escapeHtml(JSON.stringify(item.id)) + ')">Crear</button>';
                return '<li class="dashboard-week-item"><div class="dashboard-week-item-main"><strong>' + escapeHtml(item.nombre || "Entrenamiento") + '</strong><span class="dashboard-week-item-meta">' + escapeHtml(formatPlanItemFecha(item.fecha)) + " · " + escapeHtml(item.categoria || "General") + "</span></div>" +
                    '<div class="dashboard-week-item-actions">' + btn + '<button type="button" class="dashboard-week-item-btn dashboard-week-item-btn--ghost" onclick="removeWeeklyPlanItemFromDashboard(' + escapeHtml(JSON.stringify(item.id)) + ')" title="Quitar" aria-label="Quitar recordatorio">✕</button></div></li>';
            }).join("") + "</ul></div>";
    }

    return '<section class="dashboard-card dash-week" aria-label="Esta semana">' +
        '<div class="dash-week-head"><div><h3 class="dashboard-card-title">Esta semana</h3><p class="dashboard-week-range">Del ' + escapeHtml(w.label) + "</p></div>" +
        '<button type="button" class="dash-link" data-dash-act="calendar">Ver calendario</button></div>' +
        '<p class="dash-week-summary">' + summary + "</p>" +
        '<div class="dash-wk-grid">' + days + "</div>" +
        legacyHtml +
        "</section>";
}

function buildDashboardSeasonHtml(h) {
    var list = (h.seasons || []).slice(0, 2);
    if (!list.length) {
        return '<section class="dashboard-card dash-season dash-season--empty" aria-label="Tu temporada">' +
            '<div><h3 class="dashboard-card-title">Tu temporada</h3>' +
            '<p class="dash-season-help">Con una temporada en Season Lab vas a ver acá en qué ciclo estás, qué se practicó y qué sesiones faltan crear.</p></div>' +
            '<button type="button" class="dashboard-btn" data-dash-act="seasons">Armar mi temporada</button>' +
            "</section>";
    }
    var blocks = list.map(function (s) {
        var pid = escapeHtml(s.planId);
        var head = '<div class="dash-season-head"><div><h3 class="dashboard-card-title">' + escapeHtml(s.nombre) + "</h3>" +
            '<p class="dashboard-week-range">' +
            (s.semana ? escapeHtml(s.labels.semana) + " " + s.semana.n + " de " + s.semana.de + " de la temporada"
                : s.estado === "antes" ? "Empieza el " + escapeHtml(s.inicioTxt) : "La temporada ya terminó") +
            "</p></div>" +
            '<button type="button" class="dash-link" data-dash-act="season" data-plan="' + pid + '">Abrir en Season Lab</button></div>';

        var body = "";
        if (s.actual) {
            var c = s.actual;
            var pct = c.pasadas ? Math.round((c.realizadas / c.pasadas) * 100) : 0;
            body += '<div class="dash-cycle" style="--c:' + escapeHtml(c.color || "#ff8b2b") + '">' +
                '<p class="dash-cycle-label">' + escapeHtml(s.labels.ciclo) + " actual · " + escapeHtml(s.labels.semana.toLowerCase()) + " " + c.semana.n + " de " + c.semana.de + " · hasta el " + escapeHtml(c.hasta) + "</p>" +
                '<button type="button" class="dash-cycle-name" data-dash-act="cycle" data-plan="' + pid + '" data-cycle="' + escapeHtml(c.id) + '">' + escapeHtml(c.nombre) + "</button>" +
                (c.foco ? '<p class="dash-cycle-focus"><span>Foco</span> ' + escapeHtml(c.foco) + "</p>" : "") +
                (c.contenidos.length ? '<p class="dash-cycle-focus"><span>Contenidos principales</span> ' + c.contenidos.map(escapeHtml).join(", ") + "</p>" : "") +
                (c.pasadas
                    ? '<div class="dash-cycle-progress"><div class="dash-cycle-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + c.pasadas + '" aria-valuenow="' + c.realizadas + '" aria-label="Sesiones realizadas del ciclo"><span style="width:' + pct + '%"></span></div>' +
                      '<p class="dash-cycle-count"><strong>' + c.realizadas + " de " + c.pasadas + "</strong> sesiones que ya pasaron están marcadas como hechas" +
                      (c.previstas > c.pasadas ? " · quedan " + (c.previstas - c.pasadas) + " en el ciclo" : "") + "</p></div>"
                    : '<p class="dash-cycle-count">El ciclo tiene ' + c.previstas + " sesiones previstas.</p>") +
                "</div>";
        } else if (s.siguiente) {
            body += '<div class="dash-cycle"><p class="dash-cycle-label">Próximo ' + escapeHtml(s.labels.ciclo.toLowerCase()) + " · desde el " + escapeHtml(s.siguiente.desde) + "</p>" +
                '<button type="button" class="dash-cycle-name" data-dash-act="cycle" data-plan="' + pid + '" data-cycle="' + escapeHtml(s.siguiente.id) + '">' + escapeHtml(s.siguiente.nombre) + "</button>" +
                (s.siguiente.foco ? '<p class="dash-cycle-focus"><span>Foco</span> ' + escapeHtml(s.siguiente.foco) + "</p>" : "") + "</div>";
        }

        var side = "";
        if (s.sinEvaluar.length) {
            var e = s.sinEvaluar[0];
            side += '<div class="dash-season-alert"><p><strong>' + escapeHtml(e.nombre) + "</strong> terminó el " + escapeHtml(e.termino) + " y no está evaluado" +
                (s.sinEvaluar.length > 1 ? " (hay " + s.sinEvaluar.length + " sin evaluar)" : "") + ".</p>" +
                '<button type="button" class="dashboard-btn dashboard-btn-accent dashboard-btn-sm" data-dash-act="evalcycle" data-plan="' + pid + '" data-cycle="' + escapeHtml(e.id) + '">Evaluar ' + escapeHtml(s.labels.ciclo.toLowerCase()) + "</button></div>";
        }
        if (s.competencia) {
            var k = s.competencia;
            side += '<div class="dash-season-match"><p class="dash-cycle-label">Próxima competencia</p>' +
                "<p><strong>" + escapeHtml(k.dia) + (k.hora ? " · " + escapeHtml(k.hora) : "") + "</strong></p>" +
                "<p>" + escapeHtml(k.titulo) + (k.tipo && k.tipo !== k.titulo ? " · " + escapeHtml(k.tipo) : "") + (k.confirmado ? "" : " (a confirmar)") + "</p></div>";
        }
        return '<div class="dash-season-plan">' + head + '<div class="dash-season-body"><div class="dash-season-main">' + body + "</div>" +
            (side ? '<div class="dash-season-side">' + side + "</div>" : "") + "</div></div>";
    });
    return '<section class="dashboard-card dash-season" aria-label="Tu temporada">' + blocks.join("") + "</section>";
}

// Avisos de jugadores (Jugadores Lab, modo relacional): se piden al servidor y se dibujan cuando llegan.
var dashboardPlayerAlertsCache = null; // { at, data }
var DASHBOARD_PLAYER_ALERTS_TTL = 60000;

function dashboardPlayersUrl(params) {
    var q = [];
    Object.keys(params || {}).forEach(function (k) { if (params[k]) q.push(encodeURIComponent(k) + "=" + encodeURIComponent(params[k])); });
    return "/players" + (q.length ? "?" + q.join("&") : "");
}

function buildDashboardPlayerAlertsHtml(data) {
    var alerts = data.alerts || [];
    var c = data.counts || {};
    var extra = [];
    if (c.notEvaluated) {
        extra.push('<li class="dash-pa-item dash-pa-item--info"><a href="' + dashboardPlayersUrl({}) + '"><span class="dash-pa-text"><strong>' +
            (c.notEvaluated === c.players ? "Ningún jugador" : c.notEvaluated + (c.notEvaluated === 1 ? " jugador" : " jugadores")) +
            "</strong> " + (c.notEvaluated === c.players ? "tiene una evaluación en los últimos 60 días" : "sin evaluar en los últimos 60 días") + "</span></a></li>");
    }
    if (c.drafts && data.draft) {
        extra.push('<li class="dash-pa-item dash-pa-item--info"><a href="' + dashboardPlayersUrl({ player: data.draft.playerId, tab: "reports" }) + '"><span class="dash-pa-text">' +
            (c.drafts === 1 ? "Tenés un informe en borrador de <strong>" + escapeHtml(data.draft.player) + "</strong>" : "Tenés <strong>" + c.drafts + " informes</strong> en borrador") + "</span></a></li>");
    }
    if (!alerts.length && !extra.length) {
        return '<div class="dash-pa-head"><h3 class="dashboard-card-title">Jugadores</h3><a class="dash-link" href="/players">Ver jugadores</a></div>' +
            '<p class="dash-pa-ok">Todo al día: nadie viene faltando y no hay objetivos vencidos ni por vencer.</p>';
    }
    var shown = alerts.slice(0, 5);
    var labels = { attendance: "Asistencia", goal_overdue: "Vencido", goal_due: "Por vencer", goal_stale: "Sin revisar" };
    var items = shown.map(function (a) {
        return '<li class="dash-pa-item dash-pa-item--' + escapeHtml(a.kind) + '"><a href="' + dashboardPlayersUrl({ player: a.playerId, tab: a.tab }) + '">' +
            '<span class="dash-pa-tag">' + escapeHtml(labels[a.kind] || "Aviso") + "</span>" +
            '<span class="dash-pa-text"><strong>' + escapeHtml(a.player) + "</strong> · " + escapeHtml(a.text) + "</span></a></li>";
    }).join("");
    var more = alerts.length > shown.length ? '<p class="dash-pa-more">Y ' + (alerts.length - shown.length) + " avisos más en Jugadores.</p>" : "";
    return '<div class="dash-pa-head"><h3 class="dashboard-card-title">Jugadores para mirar</h3><a class="dash-link" href="' + (c.attendance ? "/players?view=attendance" : "/players") + '">' + (c.attendance ? "Ver asistencia" : "Ver jugadores") + "</a></div>" +
        '<ul class="dash-pa-list">' + items + extra.join("") + "</ul>" + more;
}

function paintDashboardPlayerAlerts(data) {
    var box = document.getElementById("dash-players");
    if (!box) return;
    if (!data || !data.counts || !data.counts.players) { box.hidden = true; return; }
    box.innerHTML = buildDashboardPlayerAlertsHtml(data);
    box.hidden = false;
}

function loadDashboardPlayerAlerts() {
    if (!playerDomainWriteEnabled()) return;
    var cache = dashboardPlayerAlertsCache;
    if (cache) paintDashboardPlayerAlerts(cache.data);
    if (cache && Date.now() - cache.at < DASHBOARD_PLAYER_ALERTS_TTL) return;
    var today = window.BasketDashboardCore ? window.BasketDashboardCore.keyOf(new Date()) : "";
    fetch("/api/player-dev/alerts?hoy=" + encodeURIComponent(today), { credentials: "same-origin" })
        .then(function (res) { return res.json().catch(function () { return {}; }).then(function (d) { return res.ok && d && d.ok !== false ? d : null; }); })
        .then(function (d) {
            if (!d) return;
            dashboardPlayerAlertsCache = { at: Date.now(), data: d };
            if (currentNavSection === "dashboard") paintDashboardPlayerAlerts(d);
        })
        .catch(function () { /* sin conexión: el panel sigue sin avisos */ });
}

// Seguir donde dejaste: últimas fichas abiertas (entrenamientos, temporadas, ejercicios), solo en este navegador.
var DASHBOARD_RECENTS_KEY = "basketLab_recientes";

function getDashboardRecents() {
    try {
        var raw = localStorage.getItem(getStorageKeyForCurrentUser(DASHBOARD_RECENTS_KEY));
        var list = raw ? JSON.parse(raw) : [];
        return Array.isArray(list) ? list : [];
    } catch (e) {
        return [];
    }
}

function rememberDashboardRecent(route) {
    var D = window.BasketDashboardCore;
    if (!D || !D.recentFromRoute(route)) return;
    try {
        localStorage.setItem(getStorageKeyForCurrentUser(DASHBOARD_RECENTS_KEY), JSON.stringify(D.pushRecent(getDashboardRecents(), route)));
    } catch (e) { /* almacenamiento lleno o bloqueado: no es crítico */ }
}

function dashboardExerciseTitle(key) {
    var Ex = window.BasketExercises;
    var it = Ex && Ex.find(getExercisesHost().articles(), key);
    return it && it.ex ? it.ex.name || it.ex.title || null : null;
}

function buildDashboardAccessHtml() {
    var D = window.BasketDashboardCore;
    var recents = D ? D.resolveRecents(getDashboardRecents(), {
        training: function (id) { var t = dashboardFindTraining(id); return t && !t.archivado_at ? (t.nombre || "Entrenamiento sin nombre") : null; },
        season: function (id) { var p = getPlanificacionesAnuales().find(function (x) { return String(x.id) === String(id); }); return p ? (p.nombre || "Planificación " + (p.temporada || "")) : null; },
        exercise: dashboardExerciseTitle
    }, 3) : [];
    var recentHtml = recents.length
        ? '<div class="dash-recent"><h3 class="dashboard-card-title">Seguir donde dejaste</h3><div class="dash-recent-list">' +
          recents.map(function (r) {
              return '<button type="button" class="dash-recent-item" data-dash-act="route" data-route="' + escapeHtml(r.route) + '">' +
                  '<span class="dash-recent-type">' + escapeHtml(r.tipo) + "</span><strong>" + escapeHtml(r.nombre) + "</strong></button>";
          }).join("") + "</div></div>"
        : "";
    var actions = [
        ["new", "📅", "Nuevo entrenamiento", "Armar una sesión"],
        ["attendance", "✅", "Tomar asistencia", "Quién vino hoy"],
        ["shooting", "🎯", "Cargar tiros", "Shooting Lab"],
        ["board", "✏️", "Abrir pizarra", "Dibujar una jugada"]
    ];
    return '<section class="dashboard-card dashboard-card-actions dashboard-card-actions--wide dash-access" aria-label="Accesos rápidos">' +
        recentHtml +
        '<div class="dash-quick"><h3 class="dashboard-card-title">Accesos rápidos</h3><div class="dashboard-quick-actions">' +
        actions.map(function (a) {
            return '<button type="button" class="quick-action-btn" data-dash-act="' + a[0] + '"><span class="quick-action-icon" aria-hidden="true">' + a[1] + '</span>' +
                '<span class="quick-action-copy"><strong>' + a[2] + "</strong><small>" + a[3] + "</small></span></button>";
        }).join("") +
        "</div></div></section>";
}

// Buscador: contenido propio (entrenamientos, temporadas, jugadas, ejercicios) y, además, secciones de la app.
function dashboardSearchResults(q) {
    var D = window.BasketDashboardCore;
    var out = [];
    if (D) {
        var Ex = window.BasketExercises;
        var exercises = Ex ? Ex.collect(getExercisesHost().articles()).map(function (r) {
            return { title: r.ex.name || r.ex.title, route: Ex.routeFor(r.key), area: (r.article && r.article.title) || "" };
        }) : [];
        loadSavedPlaysFromStorage();
        out = D.searchContent(q, { trainings: getEntrenamientos(), plans: getPlanificacionesAnuales(), plays: savedPlays, exercises: exercises }, 7);
    }
    var section = resolveDashboardSearchTarget(q);
    if (section) out.push({ tipo: "Sección", nombre: section.label, detalle: "", action: section.action === "board" ? { board: true } : { route: section.value } });
    return out;
}

function openDashboardSearchResult(r) {
    if (!r || !r.action) return;
    if (r.action.board) { loadBoard(); return; }
    if (r.action.play != null) {
        var play = savedPlays.find(function (p) { return String(p.id) === String(r.action.play); });
        if (play && isBoardPlayRecord(play)) loadBoard(String(play.id)); else viewPlay(String(r.action.play));
        return;
    }
    if (r.action.route) loadContent(r.action.route);
}

function bindDashboardSearch() {
    var input = document.getElementById("dashboard-global-search");
    var btn = document.getElementById("dashboard-global-search-btn");
    var list = document.getElementById("dashboard-search-results");
    var hint = document.getElementById("dashboard-search-hint");
    if (!input || !list) return;
    var current = [];
    var timer = null;
    function paint() {
        var q = input.value.trim();
        current = q.length >= 2 ? dashboardSearchResults(q) : [];
        if (hint) hint.textContent = q.length >= 2 && !current.length ? "No encontré nada con «" + q + "»." : "";
        list.innerHTML = current.map(function (r, i) {
            return '<li><button type="button" class="dash-search-item" data-i="' + i + '"><span class="dash-search-type">' + escapeHtml(r.tipo) + "</span>" +
                "<strong>" + escapeHtml(r.nombre) + "</strong>" + (r.detalle ? '<span class="dash-search-detail">' + escapeHtml(r.detalle) + "</span>" : "") + "</button></li>";
        }).join("");
        list.hidden = !current.length;
    }
    input.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(paint, 120); });
    input.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter") { ev.preventDefault(); paint(); if (current[0]) openDashboardSearchResult(current[0]); }
        else if (ev.key === "Escape") { input.value = ""; paint(); }
        else if (ev.key === "ArrowDown" && current.length) { ev.preventDefault(); var f = list.querySelector("button"); if (f) f.focus(); }
    });
    list.addEventListener("keydown", function (ev) {
        var b = ev.target.closest(".dash-search-item");
        if (!b) return;
        if (ev.key === "ArrowDown" && b.parentElement.nextElementSibling) { ev.preventDefault(); b.parentElement.nextElementSibling.querySelector("button").focus(); }
        if (ev.key === "ArrowUp") { ev.preventDefault(); var prev = b.parentElement.previousElementSibling; if (prev) prev.querySelector("button").focus(); else input.focus(); }
    });
    list.addEventListener("click", function (ev) {
        var b = ev.target.closest(".dash-search-item");
        if (b) openDashboardSearchResult(current[Number(b.getAttribute("data-i"))]);
    });
    if (btn) btn.onclick = function () { paint(); if (current[0]) openDashboardSearchResult(current[0]); else input.focus(); };
}

function dashboardFindTraining(id) {
    return getEntrenamientos().find(function (e) { return String(e.id) === String(id); }) || null;
}

function dashboardToast(msg, action) {
    if (window.BasketTrainingLab && window.BasketTrainingLab.toast) window.BasketTrainingLab.toast(msg, action);
}

function dashboardSaveTraining(t) {
    var r = saveTrainingLocal(t);
    syncTrainingRemote(r.training, null);
    return r;
}

function dashboardCloseTraining(id, hecho) {
    var t = dashboardFindTraining(id);
    var D = window.BasketDashboardCore;
    if (!t || !D) return;
    var before = JSON.parse(JSON.stringify(t));
    var r = dashboardSaveTraining(D.closeTraining(t, hecho));
    if (r && r.ok === false) { dashboardToast(r.error || "No se pudo guardar."); return; }
    renderDashboard();
    var undo = { label: "Deshacer", run: function () { dashboardSaveTraining(before); renderDashboard(); } };
    if (hecho && window.BasketTrainingLab && window.BasketTrainingLab.openEvaluation) {
        // La evaluación es opcional: «Ahora no» la cierra y el entrenamiento queda marcado como hecho igual.
        window.BasketTrainingLab.openEvaluation(t.id, function () { if (currentNavSection === "dashboard") renderDashboard(); });
        return;
    }
    dashboardToast(hecho ? "Marcado como hecho." : "Marcado como no realizado.", undo);
}

function dashboardCreateFromGap(planId, slotId) {
    var D = window.BasketDashboardCore;
    if (!D || !window.BasketTrainingLabCore || !window.BasketSeasonLabCore) return;
    var t = D.trainingForGap(getPlanificacionesAnuales(), getEntrenamientos(), planId, slotId,
        { fund: window.BasketFundCatalog, tactical: window.BasketTacticalCatalog }, window.BasketTrainingLabCore, window.BasketSeasonLabCore, Date.now());
    if (!t) { dashboardToast("Esa sesión ya tiene entrenamiento o cambió en la temporada."); renderDashboard(); return; }
    var r = dashboardSaveTraining(t);
    if (r && r.ok === false) { dashboardToast(r.error || "No se pudo crear el entrenamiento."); return; }
    loadContent("trlab_editor__" + t.id);
}

function bindDashboardHome() {
    var root = document.querySelector(".dashboard");
    if (!root) return;
    root.addEventListener("click", function (e) {
        var b = e.target.closest("[data-dash-act]");
        if (!b || !root.contains(b)) return;
        var act = b.getAttribute("data-dash-act");
        var id = b.getAttribute("data-id");
        if (act === "open") { loadContent("trlab_editor__" + id); return; }
        if (act === "court") { loadContent("trlab_cancha__" + id); return; }
        if (act === "download") { var t = dashboardFindTraining(id); if (t) printEntrenamientoRecord(t, {}); return; }
        if (act === "done") { dashboardCloseTraining(id, true); return; }
        if (act === "notdone") { dashboardCloseTraining(id, false); return; }
        if (act === "gap") { dashboardCreateFromGap(b.getAttribute("data-plan"), b.getAttribute("data-slot")); return; }
        if (act === "calendar") { loadContent("trlab_calendario"); return; }
        if (act === "history") { loadContent("trlab_historial"); return; }
        if (act === "seasons") { loadContent("planificacion_anual"); return; }
        if (act === "route") { loadContent(b.getAttribute("data-route")); return; }
        if (act === "attendance") { if (playerDomainWriteEnabled()) window.location.href = "/players?view=attendance"; else loadContent("player_tracking"); return; }
        if (act === "shooting") { loadContent("shooting_training"); return; }
        if (act === "board") { loadBoard(); return; }
        if (act === "season") { loadContent("season__" + b.getAttribute("data-plan")); return; }
        if (act === "cycle") { loadContent("season__" + b.getAttribute("data-plan") + "__ciclo__" + b.getAttribute("data-cycle")); return; }
        if (act === "evalcycle") { loadContent("season__" + b.getAttribute("data-plan") + "__ciclo__" + b.getAttribute("data-cycle") + "__evaluacion"); return; }
        if (act === "new") {
            loadContent("planificacion");
            if (window.BasketTrainingLab && window.BasketTrainingLab.openNewModal) window.BasketTrainingLab.openNewModal({});
        }
    });
}

/** Si los motores todavía no cargaron, el panel se vuelve a dibujar cuando terminan (una sola vez). */
var dashboardRetryScheduled = false;
function scheduleDashboardRetry() {
    if (dashboardRetryScheduled) return;
    dashboardRetryScheduled = true;
    var tries = 0;
    var timer = setInterval(function () {
        tries++;
        if (window.BasketDashboardCore && window.BasketTrainingLabCore) {
            clearInterval(timer);
            dashboardRetryScheduled = false;
            if (currentNavSection === "dashboard") renderDashboard();
        } else if (tries > 40) {
            clearInterval(timer);
            dashboardRetryScheduled = false;
        }
    }, 250);
}

function renderDashboard() {
    var contentDiv = document.getElementById("content");
    if (!contentDiv) return;

    loadSavedPlaysFromStorage();
    var user = getCurrentUser();
    var userName = formatDashboardUserName(user);
    var safeUserName = escapeHtml(userName);
    var userAvatar = escapeHtml(getDashboardAvatarInitials(userName));
    var entrenamientos = getEntrenamientos();
    var weekSummary = getDashboardWeekSummary();
    var home = getDashboardHomeData();
    if (!home) scheduleDashboardRetry();
    // Hoy y la semana real (Training Lab + Season Lab). Si los motores no cargaron todavía, se
    // muestra la lista anterior y el panel se redibuja solo cuando estén.
    var todayHtml = home ? buildDashboardTodayHtml(home) : "";
    var weekSectionHtml = home ? buildDashboardWeekHtml(home, weekSummary) : buildDashboardWeekSectionHtml(weekSummary);
    var seasonHtml = home ? buildDashboardSeasonHtml(home) : "";
    var accesosHtml = buildDashboardAccessHtml();

    contentDiv.innerHTML = (
        '<div class="dashboard">' +
        '  <div class="dashboard-topbar">' +
        '    <div class="dashboard-search-wrap">' +
        '      <input id="dashboard-global-search" class="dashboard-search-input" type="search" placeholder="Buscar entrenamientos, temporadas, jugadas, ejercicios o secciones" aria-label="Buscar en Basket Lab" aria-controls="dashboard-search-results" autocomplete="off">' +
        '      <button type="button" id="dashboard-global-search-btn" class="dashboard-search-btn">Buscar</button>' +
        "    </div>" +
        '    <div class="dashboard-user-menu" id="dashboard-user-menu">' +
        '      <button type="button" class="dashboard-userbox dashboard-user-menu-trigger" id="dashboard-user-menu-trigger" aria-haspopup="menu" aria-expanded="false" aria-controls="dashboard-user-menu-dropdown">' +
        '        <div class="dashboard-avatar">' + userAvatar + "</div>" +
        '        <div class="dashboard-user-meta">' +
        '          <span class="dashboard-user-role">Coach</span>' +
        "          <strong>" + safeUserName + "</strong>" +
        "        </div>" +
        '        <span class="dashboard-user-chevron" aria-hidden="true">▾</span>' +
        "      </button>" +
        '      <div class="dashboard-user-menu-dropdown" id="dashboard-user-menu-dropdown" role="menu" hidden>' +
        '        <button type="button" class="dashboard-user-menu-item" id="dashboard-user-menu-edit-name" role="menuitem">Cambiar nombre</button>' +
        '        <a class="dashboard-user-menu-item" href="/cuenta" role="menuitem">Mi cuenta y contraseña</a>' +
        '        <button type="button" class="dashboard-user-menu-item dashboard-user-menu-item-danger" id="dashboard-user-menu-logout" role="menuitem">Cerrar sesión</button>' +
        "      </div>" +
        "    </div>" +
        "  </div>" +
        '  <p id="dashboard-search-hint" class="dashboard-search-hint" aria-live="polite"></p>' +
        '  <ul id="dashboard-search-results" class="dash-search-results" hidden></ul>' +
        '  <header class="dashboard-header">' +
        '    <h1 class="dashboard-title">Bienvenido ' + safeUserName + ' 👋</h1>' +
        '    <p class="dashboard-subtitle">Panel del entrenador</p>' +
        '  </header>' +
        '  <div class="dashboard-grid">' +
        todayHtml +
        weekSectionHtml +
        seasonHtml +
        '    <section class="dashboard-card dash-players" id="dash-players" aria-label="Avisos de jugadores" hidden></section>' +
        accesosHtml +
        '    <div class="dashboard-card dashboard-card-social dashboard-card--support dash-social-wide">' +
        '      <h3 class="dashboard-card-title">Redes Basket Lab</h3>' +
        '      <p class="dashboard-social-subtitle">Seguinos para ver contenido, ideas de entrenamiento y jugadas.</p>' +
        '      <div class="dashboard-social-links">' +
        '        <a class="dashboard-social-link dashboard-social-link-youtube" href="https://www.youtube.com/@BasketLab8" target="_blank" rel="noopener noreferrer">' +
        '          <img class="dashboard-social-logo" src="/assets/images/logo-youtube.svg" alt="Logo YouTube">' +
        '          <span class="dashboard-social-text">YouTube</span>' +
        '        </a>' +
        '        <a class="dashboard-social-link dashboard-social-link-instagram" href="https://www.instagram.com/basketlab8/" target="_blank" rel="noopener noreferrer">' +
        '          <img class="dashboard-social-logo" src="/assets/images/instagram.svg" alt="Logo Instagram">' +
        '          <span class="dashboard-social-text">Instagram</span>' +
        '        </a>' +
        '      </div>' +
        buildDashboardFeedbackHtml() +
        '    </div>' +
        '  </div>' +
        '</div>'
    );

    bindDashboardSearch();

    attachDashboardWeekEvents();
    bindDashboardHome();
    loadDashboardPlayerAlerts();
    bindDashboardUserMenu();
    bindDashboardFeedback();
}

// ===============================
// OPINIONES DE LA APP (tarjeta "Redes Basket Lab")
// ===============================
var DASHBOARD_FEEDBACK_LABELS = ["", "Muy mala", "Mala", "Normal", "Buena", "Excelente"];

function buildDashboardFeedbackHtml() {
    var stars = "";
    for (var i = 1; i <= 5; i++) {
        stars +=
            '<button type="button" class="feedback-star" role="radio" aria-checked="false" data-value="' + i + '"' +
            ' aria-label="' + i + (i === 1 ? " estrella" : " estrellas") + ' (' + DASHBOARD_FEEDBACK_LABELS[i] + ')" tabindex="' + (i === 1 ? "0" : "-1") + '">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 5.9 6.5.95-4.7 4.58 1.1 6.47L12 17.45l-5.8 3.05 1.1-6.47L2.6 9.45l6.5-.95z"/></svg>' +
            '</button>';
    }
    return (
        '      <form id="dashboard-feedback" class="dashboard-feedback" novalidate>' +
        '        <h4 class="dashboard-feedback-title">¿Qué te parece Basket Lab?</h4>' +
        '        <p class="dashboard-feedback-subtitle">Calificá la app y contanos qué mejorarías.</p>' +
        '        <div class="dashboard-feedback-rating">' +
        '          <div class="feedback-stars" role="radiogroup" aria-label="Calificación de la app">' + stars + '</div>' +
        '          <span id="dashboard-feedback-rating-label" class="dashboard-feedback-rating-label"></span>' +
        '        </div>' +
        '        <label class="dashboard-feedback-sr" for="dashboard-feedback-comment">Tu opinión (opcional)</label>' +
        '        <textarea id="dashboard-feedback-comment" class="dashboard-feedback-comment" rows="3" maxlength="1000" placeholder="Tu opinión (opcional)"></textarea>' +
        '        <div class="dashboard-feedback-footer">' +
        '          <button type="submit" id="dashboard-feedback-submit" class="dashboard-btn dashboard-btn-accent" disabled>Enviar opinión</button>' +
        '          <p id="dashboard-feedback-status" class="dashboard-feedback-status" role="status" aria-live="polite"></p>' +
        '        </div>' +
        '      </form>'
    );
}

function bindDashboardFeedback() {
    var form = document.getElementById("dashboard-feedback");
    if (!form) return;
    var starButtons = Array.prototype.slice.call(form.querySelectorAll(".feedback-star"));
    var comment = document.getElementById("dashboard-feedback-comment");
    var submit = document.getElementById("dashboard-feedback-submit");
    var status = document.getElementById("dashboard-feedback-status");
    var ratingLabel = document.getElementById("dashboard-feedback-rating-label");
    var rating = 0;
    var saved = null;

    function setStatus(text, kind) {
        status.textContent = text || "";
        status.className = "dashboard-feedback-status" + (kind ? " is-" + kind : "");
    }

    function paint(value, preview) {
        starButtons.forEach(function (btn) {
            var v = Number(btn.getAttribute("data-value"));
            btn.classList.toggle("is-on", v <= value);
            if (!preview) {
                btn.setAttribute("aria-checked", v === rating ? "true" : "false");
                btn.tabIndex = v === (rating || 1) ? 0 : -1;
            }
        });
        ratingLabel.textContent = value ? DASHBOARD_FEEDBACK_LABELS[value] : "";
    }

    function refreshSubmit() {
        var text = comment.value.trim();
        var unchanged = saved && saved.rating === rating && (saved.comment || "") === text;
        submit.disabled = !rating || !!unchanged;
        submit.textContent = saved ? "Actualizar opinión" : "Enviar opinión";
    }

    function choose(value) {
        rating = value;
        paint(rating);
        refreshSubmit();
    }

    starButtons.forEach(function (btn) {
        var v = Number(btn.getAttribute("data-value"));
        btn.addEventListener("click", function () { choose(v); setStatus(""); });
        btn.addEventListener("mouseenter", function () { paint(v, true); });
        btn.addEventListener("mouseleave", function () { paint(rating, true); });
        btn.addEventListener("keydown", function (ev) {
            var next = null;
            if (ev.key === "ArrowRight" || ev.key === "ArrowUp") next = Math.min(5, (rating || 0) + 1);
            if (ev.key === "ArrowLeft" || ev.key === "ArrowDown") next = Math.max(1, (rating || 2) - 1);
            if (next === null) return;
            ev.preventDefault();
            choose(next);
            starButtons[next - 1].focus();
        });
    });
    comment.addEventListener("input", refreshSubmit);

    fetch("/api/feedback", { credentials: "same-origin" })
        .then(function (res) { return res.json().catch(function () { return {}; }); })
        .then(function (data) {
            if (data && data.isAdmin && document.body.contains(form) && !form.querySelector(".dashboard-feedback-admin")) {
                var adminLink = document.createElement("a");
                adminLink.className = "dashboard-feedback-admin";
                adminLink.href = "/admin/opiniones";
                adminLink.textContent = "Ver todas las opiniones →";
                form.appendChild(adminLink);
            }
            if (!data || !data.ok || !data.feedback) return;
            if (!document.body.contains(form) || rating) return;
            saved = { rating: Number(data.feedback.rating) || 0, comment: data.feedback.comment || "" };
            rating = saved.rating;
            comment.value = saved.comment;
            paint(rating);
            refreshSubmit();
            setStatus("Gracias por tu opinión. Podés cambiarla cuando quieras.", "ok");
        })
        .catch(function () {});

    form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        if (!rating) {
            setStatus("Elegí de 1 a 5 estrellas.", "error");
            return;
        }
        submit.disabled = true;
        setStatus("Enviando…");
        var payload = { rating: rating, comment: comment.value.trim() };
        fetch("/api/feedback", {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        })
            .then(function (res) {
                return res.json().catch(function () { return {}; }).then(function (data) { return { res: res, data: data }; });
            })
            .then(function (r) {
                if (r.res.ok && r.data && r.data.ok) {
                    saved = { rating: payload.rating, comment: payload.comment };
                    setStatus("¡Gracias! Tu opinión quedó guardada.", "ok");
                } else if (r.res.status === 503) {
                    setStatus("Las opiniones todavía no están disponibles. Probá más tarde.", "error");
                } else if (r.res.status === 401) {
                    setStatus("Tu sesión venció. Volvé a iniciar sesión para opinar.", "error");
                } else {
                    setStatus((r.data && typeof r.data.error === "string" && r.data.error.length > 3) ? r.data.error : "No se pudo enviar. Probá de nuevo.", "error");
                }
                refreshSubmit();
            })
            .catch(function () {
                setStatus("No hay conexión. Probá de nuevo.", "error");
                refreshSubmit();
            });
    });

    paint(0);
}


// ===============================
// PIZARRA TÁCTICA (motor v2: js/tactical-board.js)
// ===============================

const PLAY_CATEGORIES = [
    "Ataque",
    "Ataque vs zona",
    "Transición / contraataque",
    "Saque de fondo o lateral",
    "Final de partido",
    "Defensa individual",
    "Defensa zonal",
    "Presión",
    "Salida de presión",
    "Ejercicio",
    "Otra"
];

function getBoardEngine() {
    return window.BasketBoard || null;
}

function isBoardPlayRecord(play) {
    var engine = getBoardEngine();
    return !!(engine && engine.isBoardPlay(play));
}

/** Imágenes de cada fase: se generan desde los datos si la jugada es v2. */
function getPlayStepImages(play, width) {
    var engine = getBoardEngine();
    if (engine && play && engine.isBoardPlay(play)) {
        try {
            var doc = engine.normalizeDoc(play.board);
            return doc.phases.map(function (_p, i) {
                return engine.renderPhaseImage(doc, i, { width: width || 900 });
            });
        } catch (e) {
            console.warn("[Pizarra] no se pudo generar la imagen de la jugada", e);
        }
    }
    return (Array.isArray(play && play.steps) ? play.steps : []).filter(function (s) {
        return typeof s === "string" && s;
    });
}

function getPlayThumb(play) {
    if (play && Array.isArray(play.steps) && typeof play.steps[0] === "string" && play.steps[0]) return play.steps[0];
    var imgs = getPlayStepImages(play, 480);
    return imgs[0] || "";
}

function getPlayPhaseCount(play) {
    if (isBoardPlayRecord(play)) return play.board.phases.length;
    return Array.isArray(play && play.steps) ? play.steps.length : 0;
}

function getKnownTeams() {
    var set = {};
    ["U13", "U15", "U17", "Primera"].forEach(function (t) { set[t] = true; });
    try {
        (getEntrenamientos() || []).forEach(function (e) {
            var c = String((e && e.categoria) || "").trim();
            if (c && c !== "Otro") set[c] = true;
        });
    } catch (e) { /* sin entrenamientos */ }
    loadSavedPlaysFromStorage();
    savedPlays.forEach(function (p) {
        var t = String((p && p.team) || "").trim();
        if (t) set[t] = true;
    });
    return Object.keys(set);
}

function loadBoard(playId) {
    const contentDiv = document.getElementById("content");
    if (!contentDiv) return;
    var engine = getBoardEngine();
    if (!engine) {
        contentDiv.innerHTML = '<section class="manual-section"><h2>Pizarra táctica</h2><p>No se pudo cargar la pizarra. Recargá la página e intentá de nuevo.</p></section>';
        return;
    }
    var play = null;
    if (playId != null) {
        loadSavedPlaysFromStorage();
        play = savedPlays.find(function (p) { return String(p.id) === String(playId); }) || null;
        if (play && !engine.isBoardPlay(play)) play = null;
    }
    contentDiv.innerHTML = "";
    var user = getCurrentUser();
    engine.mount(contentDiv, {
        play: play,
        userId: user && user.id ? user.id : "guest",
        categories: PLAY_CATEGORIES,
        teams: getKnownTeams(),
        onSave: savePlayFromBoard,
        onPrint: printPlayRecord,
        onOpenLibrary: function () { loadContent("plays_library"); }
    });
    injectNavBackButton();
}

function savePlayFromBoard(record) {
    loadSavedPlaysFromStorage();
    var now = new Date().toISOString();
    var play = null;
    if (record.id != null) {
        play = savedPlays.find(function (p) { return String(p.id) === String(record.id); }) || null;
    }
    var fields = {
        name: record.name,
        description: record.description || "",
        category: record.category || "",
        team: record.team || "",
        tags: Array.isArray(record.tags) ? record.tags : [],
        board: record.board,
        steps: Array.isArray(record.steps) ? record.steps : [],
        updated_at: now
    };
    if (play) {
        Object.keys(fields).forEach(function (k) { play[k] = fields[k]; });
    } else {
        var id = Date.now();
        while (savedPlays.some(function (p) { return String(p.id) === String(id); })) id++;
        play = Object.assign({ id: id, created_at: now }, fields);
        savedPlays.push(play);
    }
    var stored = savePlaysToStorage();
    var user = getCurrentUser();
    if (!stored && !(user && user.id)) {
        return { ok: false, error: "El almacenamiento del navegador está lleno. Iniciá sesión o borrá jugadas viejas para poder guardar." };
    }
    return { ok: true, play: play };
}

// ===============================
// JUGADAS GUARDADAS (biblioteca)
// ===============================

var playsLibraryFilter = { q: "", category: "", team: "", tag: "" };

function normalizeSearchText(str) {
    return String(str || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function getFilteredPlays() {
    loadSavedPlaysFromStorage();
    var f = playsLibraryFilter;
    var q = normalizeSearchText(f.q).trim();
    return savedPlays
        .filter(function (p) {
            if (f.category && (p.category || "") !== f.category) return false;
            if (f.team && (p.team || "") !== f.team) return false;
            if (f.tag && !(Array.isArray(p.tags) && p.tags.indexOf(f.tag) >= 0)) return false;
            if (q) {
                var hay = normalizeSearchText([p.name, p.description, p.category, p.team, (p.tags || []).join(" ")].join(" "));
                if (hay.indexOf(q) < 0) return false;
            }
            return true;
        })
        .sort(function (a, b) {
            var ta = Date.parse(a.updated_at || a.created_at || 0) || Number(a.id) || 0;
            var tb = Date.parse(b.updated_at || b.created_at || 0) || Number(b.id) || 0;
            return tb - ta;
        });
}

function buildFilterOptions(values, selected, emptyLabel) {
    return '<option value="">' + escapeHtml(emptyLabel) + "</option>" + values.map(function (v) {
        return '<option value="' + escapeHtml(v) + '"' + (v === selected ? " selected" : "") + ">" + escapeHtml(v) + "</option>";
    }).join("");
}

function renderPlaysLibrary(contentDiv) {
    contentDiv = contentDiv || document.getElementById("content");
    if (!contentDiv) return;
    loadSavedPlaysFromStorage();

    var categories = {};
    var teams = {};
    var tags = {};
    savedPlays.forEach(function (p) {
        if (p.category) categories[p.category] = true;
        if (p.team) teams[p.team] = true;
        (Array.isArray(p.tags) ? p.tags : []).forEach(function (t) { tags[t] = true; });
    });

    var f = playsLibraryFilter;
    contentDiv.innerHTML =
        '<section class="manual-section pl-lib">' +
        '  <div class="pl-head"><div><h2>Jugadas guardadas</h2><p>' + savedPlays.length + " jugada" + (savedPlays.length === 1 ? "" : "s") + " en tu biblioteca.</p></div>" +
        '  <button type="button" class="tb-btn tb-btn--accent" onclick="loadBoard()">+ Nueva jugada en la pizarra</button></div>' +
        (savedPlays.length
            ? '  <div class="pl-filters">' +
              '    <input type="search" id="pl-search" placeholder="Buscar por nombre, descripción o etiqueta" value="' + escapeHtml(f.q) + '" aria-label="Buscar jugadas">' +
              '    <select id="pl-filter-category" aria-label="Filtrar por categoría">' + buildFilterOptions(Object.keys(categories).sort(), f.category, "Todas las categorías") + "</select>" +
              '    <select id="pl-filter-team" aria-label="Filtrar por equipo">' + buildFilterOptions(Object.keys(teams).sort(), f.team, "Todos los equipos") + "</select>" +
              '    <select id="pl-filter-tag" aria-label="Filtrar por etiqueta">' + buildFilterOptions(Object.keys(tags).sort(), f.tag, "Todas las etiquetas") + "</select>" +
              "  </div>"
            : "") +
        '  <div id="pl-results"></div>' +
        "</section>";

    renderPlaysLibraryResults();

    var search = document.getElementById("pl-search");
    if (search) {
        search.addEventListener("input", function () {
            playsLibraryFilter.q = search.value;
            renderPlaysLibraryResults();
        });
    }
    [["pl-filter-category", "category"], ["pl-filter-team", "team"], ["pl-filter-tag", "tag"]].forEach(function (pair) {
        var el = document.getElementById(pair[0]);
        if (el) {
            el.addEventListener("change", function () {
                playsLibraryFilter[pair[1]] = el.value;
                renderPlaysLibraryResults();
            });
        }
    });
}

function renderPlaysLibraryResults() {
    var box = document.getElementById("pl-results");
    if (!box) return;
    if (!savedPlays.length) {
        box.innerHTML = '<div class="pl-empty"><p>Todavía no hay jugadas guardadas.</p><p>Diseñá una en la pizarra táctica y tocá <strong>Guardar</strong> para que aparezca acá.</p></div>';
        return;
    }
    var list = getFilteredPlays();
    if (!list.length) {
        box.innerHTML = '<div class="pl-empty">No hay jugadas que coincidan con la búsqueda.</div>';
        return;
    }
    box.innerHTML = '<div class="pl-grid">' + list.map(buildPlayCardHtml).join("") + "</div>";
}

function buildPlayCardHtml(play) {
    var id = escapeHtml(String(play.id));
    var isV2 = isBoardPlayRecord(play);
    var count = getPlayPhaseCount(play);
    var thumb = getPlayThumb(play);
    var tags = Array.isArray(play.tags) ? play.tags : [];
    var meta =
        (play.category ? '<span class="pl-tag pl-tag--cat">' + escapeHtml(play.category) + "</span>" : "") +
        (play.team ? '<span class="pl-tag">' + escapeHtml(play.team) + "</span>" : "") +
        tags.map(function (t) { return '<span class="pl-tag">#' + escapeHtml(t) + "</span>"; }).join("") +
        (!isV2 ? '<span class="pl-tag pl-tag--legacy" title="Guardada con la pizarra anterior: se conserva como imagen">Versión anterior</span>' : "");
    var thumbAction = isV2 ? "loadBoard('" + id + "')" : "viewPlay('" + id + "')";
    return (
        '<article class="pl-card">' +
        '  <button type="button" class="pl-thumb" onclick="' + thumbAction + '" aria-label="' + (isV2 ? "Abrir en la pizarra" : "Ver jugada") + '">' +
        (thumb ? '<img src="' + thumb + '" alt="" loading="lazy">' : "") +
        '    <span class="pl-thumb-badge">' + count + (isV2 ? " fase" : " paso") + (count === 1 ? "" : "s") + "</span>" +
        "  </button>" +
        '  <div class="pl-body">' +
        '    <h3 class="pl-name">' + escapeHtml(play.name || "Jugada sin nombre") + "</h3>" +
        (meta ? '<div class="pl-meta">' + meta + "</div>" : "") +
        (play.description ? '<p class="pl-desc">' + escapeHtml(play.description) + "</p>" : "") +
        "  </div>" +
        '  <div class="pl-actions">' +
        (isV2 ? '<button type="button" class="tb-btn tb-btn--accent" onclick="loadBoard(\'' + id + '\')">Abrir en pizarra</button>' : "") +
        '    <button type="button" class="tb-btn" onclick="viewPlay(\'' + id + '\')">Ver</button>' +
        '    <button type="button" class="tb-btn" onclick="openEditPlayModal(\'' + id + '\')">Editar datos</button>' +
        '    <button type="button" class="tb-btn" onclick="duplicatePlay(\'' + id + '\')">Duplicar</button>' +
        '    <button type="button" class="tb-btn" onclick="exportPlayPng(\'' + id + '\')">PNG</button>' +
        '    <button type="button" class="tb-btn" onclick="printPlayPdf(\'' + id + '\')">Descargar</button>' +
        '    <button type="button" class="tb-btn tb-btn--danger" onclick="deletePlay(\'' + id + '\')">Borrar</button>' +
        "  </div>" +
        "</article>"
    );
}

function findSavedPlay(id) {
    loadSavedPlaysFromStorage();
    return savedPlays.find(function (p) { return String(p.id) === String(id); }) || null;
}

function openAppModal(innerHtml) {
    closeAppModal();
    var overlay = document.createElement("div");
    overlay.className = "tb-modal";
    overlay.id = "app-modal";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.innerHTML = '<div class="tb-modal-card">' + innerHtml + "</div>";
    overlay.addEventListener("click", function (e) {
        if (e.target === overlay || e.target.closest("[data-modal-close]")) closeAppModal();
    });
    overlay._onEscape = function (ev) { if (ev.key === "Escape") closeAppModal(); };
    document.addEventListener("keydown", overlay._onEscape);
    document.body.appendChild(overlay);
    return overlay;
}

function closeAppModal() {
    var el = document.getElementById("app-modal");
    if (!el) return;
    if (el._onEscape) document.removeEventListener("keydown", el._onEscape);
    el.remove();
}

function showConfirmModal(title, text, okLabel) {
    return new Promise(function (resolve) {
        var ov = openAppModal(
            '<h3 class="tb-modal-title">' + escapeHtml(title) + "</h3>" +
            '<p class="tb-modal-text">' + escapeHtml(text) + "</p>" +
            '<div class="tb-modal-actions"><button type="button" class="tb-btn" data-modal-close>Cancelar</button>' +
            '<button type="button" class="tb-btn tb-btn--danger-solid" id="app-modal-ok">' + escapeHtml(okLabel || "Confirmar") + "</button></div>"
        );
        var settled = false;
        ov.querySelector("#app-modal-ok").addEventListener("click", function () {
            settled = true;
            closeAppModal();
            resolve(true);
        });
        var obs = new MutationObserver(function () {
            if (!ov.isConnected) {
                obs.disconnect();
                if (!settled) resolve(false);
            }
        });
        obs.observe(document.body, { childList: true });
        ov.querySelector("#app-modal-ok").focus();
    });
}

function deletePlay(id) {
    var play = findSavedPlay(id);
    if (!play) return;
    showConfirmModal(
        "¿Borrar «" + (play.name || "Jugada") + "»?",
        "Se elimina de Jugadas guardadas en todos tus dispositivos. Si estaba en algún entrenamiento, deja de aparecer ahí. Esta acción no se puede deshacer.",
        "Borrar jugada"
    ).then(function (ok) {
        if (!ok) return;
        loadSavedPlaysFromStorage();
        savedPlays = savedPlays.filter(function (p) { return String(p.id) !== String(id); });
        deletedPlayTombstones = deletedPlayTombstones.filter(function (p) { return String(p.id) !== String(id); });
        deletedPlayTombstones.push({ id: play.id, deleted: true, updated_at: new Date().toISOString() });
        savePlaysToStorage();
        renderPlaysLibrary();
    });
}

function duplicatePlay(id) {
    var play = findSavedPlay(id);
    if (!play) return;
    var now = new Date().toISOString();
    var copy = JSON.parse(JSON.stringify(play));
    var newId = Date.now();
    while (savedPlays.some(function (p) { return String(p.id) === String(newId); })) newId++;
    copy.id = newId;
    copy.name = (play.name || "Jugada") + " (copia)";
    copy.created_at = now;
    copy.updated_at = now;
    savedPlays.push(copy);
    savePlaysToStorage();
    renderPlaysLibrary();
}

function exportPlayPng(id) {
    var play = findSavedPlay(id);
    var engine = getBoardEngine();
    if (!play || !engine) return;
    var imgs = getPlayStepImages(play, 900);
    if (!imgs.length) return;
    var count = imgs.length;
    engine.composeSheet(imgs, play.name || "Jugada", count + (isBoardPlayRecord(play) ? " fase(s)" : " paso(s)") + " · Basket Lab").then(function (url) {
        engine.downloadDataUrl(url, engine.safeFilename(play.name) + ".png");
    });
}

function viewPlay(id) {
    var play = findSavedPlay(id);
    if (!play) return;
    var imgs = getPlayStepImages(play, 900);
    var phases = isBoardPlayRecord(play) ? play.board.phases : [];
    var isV2 = isBoardPlayRecord(play);
    openAppModal(
        '<div class="tb-modal-head"><h3 class="tb-modal-title">' + escapeHtml(play.name || "Jugada") + '</h3><button type="button" class="tb-btn tb-btn--icon" data-modal-close aria-label="Cerrar">✕</button></div>' +
        (play.description ? '<p class="tb-modal-text" style="white-space:pre-wrap">' + escapeHtml(play.description) + "</p>" : "") +
        (!isV2 ? '<p class="tb-modal-text">Esta jugada se guardó con la pizarra anterior, así que se conserva como imágenes. Podés renombrarla, clasificarla, exportarla o duplicarla.</p>' : "") +
        '<div class="pl-steps">' + imgs.map(function (src, i) {
            var ph = phases[i];
            return '<figure><img src="' + src + '" alt="Paso ' + (i + 1) + '"><figcaption>' +
                (ph ? (i + 1) + ". " + escapeHtml(ph.name || "Fase") + (ph.note ? " — " + escapeHtml(ph.note) : "") : "Paso " + (i + 1)) +
                "</figcaption></figure>";
        }).join("") + "</div>" +
        '<div class="tb-modal-actions">' +
        (isV2 ? '<button type="button" class="tb-btn tb-btn--accent" onclick="closeAppModal(); loadBoard(\'' + escapeHtml(String(play.id)) + '\')">Abrir en pizarra</button>' : "") +
        '<button type="button" class="tb-btn" data-modal-close>Cerrar</button></div>'
    );
    var card = document.querySelector("#app-modal .tb-modal-card");
    if (card) card.style.width = "min(980px, 100%)";
}

// Compatibilidad: se mantiene el nombre usado por la biblioteca anterior.
function closeEditPlayModal() {
    closeAppModal();
}

function openEditPlayModal(playId) {
    var play = findSavedPlay(playId);
    if (!play) return;
    var tagsValue = (Array.isArray(play.tags) ? play.tags : []).join(", ");
    var teams = getKnownTeams();
    var ov = openAppModal(
        '<h3 class="tb-modal-title">Editar datos de la jugada</h3>' +
        '<form id="play-edit-form">' +
        '<label class="tb-field"><span>Nombre *</span><input type="text" name="name" maxlength="80" required value="' + escapeHtml(play.name || "") + '"></label>' +
        '<div class="tb-field-row">' +
        '<label class="tb-field"><span>Categoría</span><select name="category">' + buildFilterOptions(PLAY_CATEGORIES.concat(play.category && PLAY_CATEGORIES.indexOf(play.category) < 0 ? [play.category] : []), play.category || "", "Sin categoría") + "</select></label>" +
        '<label class="tb-field"><span>Equipo</span><input type="text" name="team" maxlength="40" list="play-edit-teams" value="' + escapeHtml(play.team || "") + '" placeholder="Ej.: U15"><datalist id="play-edit-teams">' +
        teams.map(function (t) { return '<option value="' + escapeHtml(t) + '">'; }).join("") + "</datalist></label></div>" +
        '<label class="tb-field"><span>Etiquetas</span><input type="text" name="tags" maxlength="160" value="' + escapeHtml(tagsValue) + '" placeholder="Separadas por coma"></label>' +
        '<label class="tb-field"><span>Descripción</span><textarea name="description" rows="6" maxlength="2000" placeholder="Objetivo, variantes, lecturas...">' + escapeHtml(play.description || "") + "</textarea></label>" +
        '<p class="tb-form-error" hidden></p>' +
        '<div class="tb-modal-actions"><button type="button" class="tb-btn" data-modal-close>Cancelar</button>' +
        '<button type="submit" class="tb-btn tb-btn--accent">Guardar</button></div>' +
        "</form>"
    );
    var form = ov.querySelector("#play-edit-form");
    form.querySelector("[name='name']").focus();
    form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var fd = new FormData(form);
        var name = String(fd.get("name") || "").trim();
        if (!name) {
            var err = form.querySelector(".tb-form-error");
            err.textContent = "El nombre no puede estar vacío.";
            err.hidden = false;
            return;
        }
        var p = findSavedPlay(playId);
        if (!p) return;
        p.name = name;
        p.category = String(fd.get("category") || "");
        p.team = String(fd.get("team") || "").trim();
        p.tags = String(fd.get("tags") || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 12);
        p.description = String(fd.get("description") || "").trim();
        p.updated_at = new Date().toISOString();
        savePlaysToStorage();
        closeAppModal();
        renderPlaysLibrary();
    });
}


// ===============================
// BASKET LAB ACADEMY (contenidos educativos)
// ===============================

function getLearningProgressItems() {
    var data = getLocalDataByType(APP_DATA_TYPES.learningProgress);
    return Array.isArray(data) ? data.filter(function (x) { return x && x.id; }) : [];
}

function updateLearningProgress(articleId, patch) {
    var items = getLearningProgressItems();
    var item = items.find(function (x) { return x.id === articleId; });
    if (!item) {
        item = { id: articleId, favorite: false, tab: null, section: null };
        items.push(item);
    }
    Object.keys(patch).forEach(function (k) { item[k] = patch[k]; });
    item.updated_at = new Date().toISOString();
    setLocalDataByType(APP_DATA_TYPES.learningProgress, items);
    markDataTypeDirty(APP_DATA_TYPES.learningProgress);
}

function getAcademyProgress() {
    var out = { favorites: {}, reading: {}, studied: {} };
    getLearningProgressItems().forEach(function (x) {
        if (x.favorite) out.favorites[x.id] = true;
        if (x.studied) out.studied[x.id] = true;
        if (x.tab) out.reading[x.id] = { tab: x.tab, section: x.section || null };
    });
    return out;
}

/** Abre una pizarra educativa como copia editable: la plantilla original no se modifica. */
function openAcademyBoardInEditor(doc, boardDef, article) {
    var engine = getBoardEngine();
    var contentDiv = document.getElementById("content");
    if (!engine || !contentDiv) return;
    trackNavSection("pizarra_virtual");
    contentDiv.innerHTML = "";
    var user = getCurrentUser();
    engine.mount(contentDiv, {
        doc: JSON.parse(JSON.stringify(doc)),
        meta: {
            name: boardDef.title,
            description: boardDef.description || ("Copia de la pizarra educativa de Basket Lab Academy · " + (article ? article.title : "")),
            category: (article && article.playCategory) || "Defensa zonal",
            tags: Array.isArray(boardDef.tags) ? boardDef.tags : ["Academy"]
        },
        userId: user && user.id ? user.id : "guest",
        categories: PLAY_CATEGORIES,
        teams: getKnownTeams(),
        onSave: savePlayFromBoard,
        onPrint: printPlayRecord,
        onOpenLibrary: function () { loadContent("plays_library"); }
    });
    injectNavBackButton();
}

// ===============================
// FUNDAMENTOS · academia (js/fundamentos-*.js)
// ===============================

var FUND_MODE_KEY = "basketLab_fundMode";
var pendingFundArticleOpts = null;

function getFundamentosMode() {
    try { return localStorage.getItem(FUND_MODE_KEY) === "coach" ? "coach" : "player"; } catch (e) { return "player"; }
}

function setFundamentosMode(mode) {
    try { localStorage.setItem(FUND_MODE_KEY, mode === "coach" ? "coach" : "player"); } catch (e) { /* sin almacenamiento */ }
}

/** Foto y ruta de una ficha completa de Fundamentos (la foto es la de su área). */
function getFundamentosHeroMedia(article) {
    var cat = window.BasketFundCatalog;
    var media = window.BasketFundMedia;
    var concept = cat && cat.getConcept(article.conceptId);
    if (!concept || !media) return null;
    var area = cat.getArea(concept.area);
    var key = media.conceptPhoto(concept);
    if (!key) return null;
    return {
        img: media.img(key, { variant: "cover", priority: true, cls: "ac-hero-img", sizes: "(max-width: 760px) 100vw, (max-width: 1200px) 45vw, 560px" }),
        note: media.AI_NOTE,
        kicker: (area ? area.name : "") + " · " + cat.subName(concept.area, concept.sub),
        crumbs: [
            { label: "Fundamentos", go: "fundamentos" },
            { label: area ? area.name : "", go: cat.areaSection(concept.area) },
            { label: concept.name }
        ]
    };
}

function getFundamentosHost() {
    return {
        go: function (id) { loadContent(id); },
        addExercise: function (articleId, exerciseId) { openAddExerciseModal(articleId, exerciseId); },
        openExercise: function (articleId, exerciseId, o) { openExerciseFicha(articleId + ":" + exerciseId, o || null); },
        // Miniaturas, filtros y entrenamiento activo: los mismos que la biblioteca de ejercicios.
        articles: function () { return window.BasketAcademy ? window.BasketAcademy.list() : []; },
        renderBoardThumb: function (article, boardId) { return getExercisesHost().renderBoardThumb(article, boardId); },
        activeTraining: getActiveTrainingSummary,
        openTraining: function (id) { getExercisesHost().openTraining(id); },
        isExerciseFavorite: function (artId, exId) { return isExerciseFavorite(artId + ":" + exId); },
        setExerciseFavorite: function (artId, exId, on) { updateLearningProgress("ex:" + artId + ":" + exId, { favorite: !!on }); },
        getProgress: getAcademyProgress,
        setFavorite: function (id, on) { updateLearningProgress(id, { favorite: !!on }); },
        legacyContent: window.FUNDAMENTOS_CONTENIDO || {},
        openArticle: openFundamentosArticle
    };
}

/** Abre una ficha completa en una pestaña y sección (por ejemplo, un ejercicio compartido). */
function openFundamentosArticle(articleId, opts) {
    var cat = window.BasketFundCatalog;
    var concept = cat && cat.CONCEPTS.find(function (c) { return c.article === articleId; });
    if (!concept) return;
    pendingFundArticleOpts = opts || null;
    loadContent(cat.conceptSection(concept.id));
}

function renderFundamentosSection(route) {
    var contentDiv = document.getElementById("content");
    if (!contentDiv) return;
    var ui = window.BasketFundamentos;
    var cat = window.BasketFundCatalog;
    var host = getFundamentosHost();
    if (route.type === "home") { ui.renderHome(contentDiv, host); return; }
    if (route.type === "area") { ui.renderArea(contentDiv, route.area, route.sub, host); return; }
    var concept = cat.getConcept(route.concept);
    var article = concept && concept.article && window.BasketAcademy ? window.BasketAcademy.get(concept.article) : null;
    if (article) {
        ui.pushHistory(concept.id);
        var opts = pendingFundArticleOpts || (route.variant ? { tab: "aprender", section: "variantes" } : {});
        pendingFundArticleOpts = null;
        renderAcademyArticle(article.id, opts);
        return;
    }
    ui.renderConcept(contentDiv, route.concept, route.variant, host);
}

// ===============================
// LABORATORIO TÁCTICO (js/tactical-*.js)
// ===============================

var pendingTacticalOpts = null;

function getTacticalHost() {
    return {
        go: function (id) { loadContent(id); },
        getProgress: getAcademyProgress,
        openEntry: function (entryId, opts) {
            pendingTacticalOpts = opts || null;
            loadContent(window.BasketTacticalCatalog.entrySection(entryId));
        }
    };
}

function renderTacticalSection(route) {
    var contentDiv = document.getElementById("content");
    if (!contentDiv) return;
    var ui = window.BasketTacticalLab;
    var cat = window.BasketTacticalCatalog;
    var host = getTacticalHost();
    if (route.type === "home") { ui.renderHome(contentDiv, host); return; }
    if (route.type === "area") { ui.renderArea(contentDiv, route.area, route.family, host); return; }
    if (route.type === "tool") { ui.renderSimulators(contentDiv, host); return; }
    var entry = cat.getEntry(route.entry);
    if (entry && entry.article && window.BasketAcademy && window.BasketAcademy.get(entry.article)) {
        var opts = pendingTacticalOpts || {};
        pendingTacticalOpts = null;
        renderAcademyArticle(entry.article, opts);
        return;
    }
    if (entry && entry.section) {
        // Contenido anterior: se abre con su id de siempre, sin duplicar la entrada en "Volver".
        currentNavSection = navHistory.length ? navHistory.pop() : null;
        loadContent(entry.section);
    }
}

/** Aviso al pie de una página anterior que ya tiene ficha nueva en el laboratorio táctico. */
function injectTacticalLegacyNotice(sectionId) {
    var cat = window.BasketTacticalCatalog;
    var contentDiv = document.getElementById("content");
    if (!cat || !contentDiv) return;
    var entry = cat.entryForLegacy(sectionId);
    if (!entry) return;
    var section = contentDiv.querySelector(".manual-section");
    if (!section) return;
    var note = document.createElement("aside");
    note.className = "tl-legacy-note";
    var area = cat.getArea(entry.area);
    note.innerHTML = entry.status === "ficha"
        ? '<p><strong>Hay una ficha nueva de este tema.</strong> Esta es la versión anterior; la ficha del laboratorio táctico la amplía con pizarras, ejercicios y fuentes.</p>'
        : '<p><strong>Versión anterior.</strong> Este contenido se conserva tal cual mientras se renueva. Ahora vive en el laboratorio táctico, en ' + escapeHtml(area ? area.name : "") + '.</p>';
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tb-btn tb-btn--small tb-btn--accent";
    btn.textContent = entry.status === "ficha" ? "Abrir la ficha nueva" : "Ir a " + (area ? area.name : "el laboratorio táctico");
    btn.addEventListener("click", function () {
        loadContent(entry.status === "ficha" ? cat.entrySection(entry.id) : cat.areaSection(entry.area, entry.family));
    });
    note.appendChild(btn);
    section.insertBefore(note, section.children[1] || null);
}

function renderAcademyArticle(articleId, opts) {
    var contentDiv = document.getElementById("content");
    if (!contentDiv) return;
    var academy = window.BasketAcademy;
    var article = academy && academy.get(articleId);
    if (!article) {
        contentDiv.innerHTML = '<section class="manual-section"><p>No se pudo cargar este contenido. Recargá la página e intentá de nuevo.</p></section>';
        return;
    }
    var tacticalEntry = window.BasketTacticalCatalog && window.BasketTacticalLab ? window.BasketTacticalCatalog.entryForArticle(articleId) : null;
    academy.render(contentDiv, articleId, {
        onAddExercise: function (art, exerciseId) { openAddExerciseModal(art.id, exerciseId); },
        onOpenLibrary: function () { loadContent("biblioteca_ejercicios"); },
        onOpenExercise: function (art, exerciseId) { openExerciseFicha(art.id + ":" + exerciseId); },
        getProgress: getAcademyProgress,
        setFavorite: function (id, on) { updateLearningProgress(id, { favorite: !!on }); },
        saveReading: function (id, where) { updateLearningProgress(id, { tab: where.tab, section: where.section }); },
        setStudied: function (id, on) { updateLearningProgress(id, { studied: !!on, studiedAt: on ? new Date().toISOString() : null }); },
        getChallenges: getArticleChallenges,
        onOpenChallenge: window.BasketChallenges ? function (id) { loadContent("desafio_" + id); } : null,
        onOpenInBoard: function (doc, boardDef) { openAcademyBoardInEditor(doc, boardDef, article); },
        onSaveAsPlay: function (doc, meta) {
            var engine = getBoardEngine();
            var board = engine ? engine.normalizeDoc(JSON.parse(JSON.stringify(doc))) : doc;
            return savePlayFromBoard({
                name: meta.name,
                description: meta.description || "",
                category: article.playCategory || "Defensa zonal",
                tags: Array.isArray(meta.tags) ? meta.tags : ["Simulador"],
                board: board,
                steps: []
            });
        },
        // Las fichas de Fundamentos y las fichas nuevas del laboratorio táctico (tl-*) todavía no
        // están en el contexto del asistente (lib/server/assistant/academy-registry.js).
        onAskAssistant: window.BasketAssistantBridge && !article.conceptId && article.id.indexOf("tl-") !== 0 ? function (art, sel) {
            openAcademyAssistant(art, sel || {});
        } : null,
        getMode: getFundamentosMode,
        setMode: setFundamentosMode,
        onOpenArticle: openFundamentosArticle,
        heroMedia: article.conceptId ? getFundamentosHeroMedia : (tacticalEntry ? window.BasketTacticalLab.heroMedia : null),
        tabLabels: tacticalEntry ? window.BasketTacticalLab.TAB_LABELS : null,
        isExerciseFavorite: function (artId, exId) { return isExerciseFavorite(artId + ":" + exId); },
        setExerciseFavorite: function (artId, exId, on) { updateLearningProgress("ex:" + artId + ":" + exId, { favorite: !!on }); },
        go: function (id) { loadContent(id); }
    }, opts || {});
    injectNavBackButton();
}

/** Categorías del entrenador: las de sus entrenamientos, planificaciones y jugadores. */
function getCoachCategories() {
    var seen = {};
    var out = [];
    function add(c) {
        var v = String(c || "").trim();
        if (!v || seen[v.toLowerCase()]) return;
        seen[v.toLowerCase()] = true;
        out.push(v);
    }
    getPlanificacionesAnuales().forEach(function (p) { add(p && p.categoria); });
    getEntrenamientos().forEach(function (e) { add(e && e.categoria); });
    try { (getPlayersTracking() || []).forEach(function (pl) { add(pl && pl.category); }); } catch (e) { /* sin jugadores */ }
    return out.sort(function (a, b) { return a.localeCompare(b, "es", { numeric: true }); });
}

/** Último entrenamiento de la categoría con condiciones cargadas, para precompletar. */
function getLatestTrainingConditions(categoria) {
    var key = String(categoria || "").trim().toLowerCase();
    var list = getEntrenamientos().filter(function (e) {
        return e && String(e.categoria || "").trim().toLowerCase() === key && e.condiciones &&
            (e.condiciones.jugadores != null || e.condiciones.espacio || e.condiciones.aros != null);
    }).sort(function (a, b) { return String(b.fecha || "").localeCompare(String(a.fecha || "")); });
    return list[0] ? { nombre: list[0].nombre, fecha: list[0].fecha, condiciones: list[0].condiciones } : null;
}

/** "Analizar con mi Asistente IA" desde una guía, un ejercicio o el simulador. */
function openAcademyAssistant(article, sel) {
    if (!window.BasketAssistantBridge || !article) return;
    var exercise = sel.exerciseId ? (article.exercises || []).find(function (x) { return x.id === sel.exerciseId; }) : null;
    window.BasketAssistantBridge.open({
        article: article,
        exercise: exercise || null,
        variantId: sel.variantId || null,
        positionId: sel.positionId || null,
        returnFocus: sel.returnFocus || null,
        host: {
            getCategories: getCoachCategories,
            getLatestConditions: getLatestTrainingConditions
        }
    });
}

// ===============================
// DESAFÍOS TÁCTICOS Y MI PROGRESO (Basket Lab Academy)
// ===============================

function getLearningRecord(id) {
    return getLearningProgressItems().find(function (x) { return x.id === id; }) || null;
}

/** Desafíos de una guía con el estado de la última respuesta, para la pestaña Evaluar. */
function getArticleChallenges(articleId) {
    var C = window.BasketChallenges;
    if (!C) return [];
    return C.forArticle(articleId).map(function (c) {
        var rec = getLearningRecord(C.recordId(c.id));
        var v = rec && C.VERDICTS[rec.verdict];
        return { id: c.id, title: c.title, question: c.question, statusLabel: v ? "Última respuesta: " + v.label : "" };
    });
}

function getChallengesHost() {
    return {
        getItems: getLearningProgressItems,
        getRecord: getLearningRecord,
        saveResult: function (id, patch) { updateLearningProgress(id, patch); },
        openArticle: function (articleId, tab, section) {
            var academy = window.BasketAcademy;
            var article = academy && academy.get(articleId);
            if (!article) return;
            trackNavSection(article.sectionId || articleId);
            renderAcademyArticle(articleId, tab ? { tab: tab, section: section || null } : {});
        },
        openChallenge: function (id) { loadContent("desafio_" + id); },
        openList: function () { loadContent("desafios_tacticos"); },
        openExercise: openAcademyExercise,
        onOpenInBoard: function (doc, boardDef) { openAcademyBoardInEditor(doc, boardDef, null); }
    };
}

function renderAcademyUnavailable(contentDiv) {
    contentDiv.innerHTML = '<section class="manual-section"><p>No se pudo cargar Basket Lab Academy. Recargá la página e intentá de nuevo.</p></section>';
}

function renderChallengeView(challengeId) {
    var contentDiv = document.getElementById("content");
    if (!contentDiv) return;
    if (!window.BasketChallenges || !window.BasketAcademy) { renderAcademyUnavailable(contentDiv); return; }
    window.BasketChallenges.mount(contentDiv, challengeId, getChallengesHost());
    injectNavBackButton();
}

function renderChallengesList() {
    var contentDiv = document.getElementById("content");
    if (!contentDiv) return;
    if (!window.BasketChallenges || !window.BasketAcademy) { renderAcademyUnavailable(contentDiv); return; }
    window.BasketChallenges.mountList(contentDiv, getChallengesHost());
    injectNavBackButton();
}

function renderMyProgress() {
    var contentDiv = document.getElementById("content");
    if (!contentDiv) return;
    if (!window.BasketChallenges || !window.BasketAcademy) { renderAcademyUnavailable(contentDiv); return; }
    // Si hay sesión, se traen primero los datos guardados en la cuenta (otro dispositivo pudo actualizarlos).
    var draw = function () {
        if (currentNavSection !== "mi_progreso") return;
        window.BasketChallenges.mountProgress(contentDiv, getChallengesHost());
        injectNavBackButton();
    };
    draw();
    if (typeof pullRemoteDataType === "function") {
        var p = pullRemoteDataType(APP_DATA_TYPES.learningProgress);
        if (p && typeof p.then === "function") p.then(draw, function () { /* sin conexión: queda lo local */ });
    }
}

/** Abre un contenido de la Academy directamente en la ficha de un ejercicio. */
function openAcademyExercise(articleId, exerciseId) {
    var academy = window.BasketAcademy;
    var article = academy && academy.get(articleId);
    if (!article) return;
    trackNavSection(article.sectionId || articleId);
    renderAcademyArticle(articleId, { tab: "entrenar", section: exerciseId });
}

// ===============================
// BIBLIOTECA DE EJERCICIOS Y "AÑADIR AL ENTRENAMIENTO"
// ===============================

var exerciseThumbCache = {};

/** Favoritos de ejercicios: la misma marca que usa la biblioteca de ejercicios. */
function isExerciseFavorite(key) {
    var item = getLearningProgressItems().find(function (x) { return x.id === "ex:" + key; });
    return !!(item && item.favorite);
}

/*
 * Entrenamiento activo: el destino por defecto de «Añadir al entrenamiento».
 * Es la sesión abierta en Training Lab o, si no hay ninguna abierta, el último entrenamiento al que
 * se añadió un ejercicio en esta pestaña (se recuerda entre altas; sessionStorage, nunca la cuenta).
 */
var LAST_ADD_TRAINING_KEY = "basketLab_lastAddTraining";
function getActiveTrainingId() {
    var list = getEntrenamientos();
    var exists = function (id) { return id != null && list.some(function (t) { return String(t.id) === String(id); }); };
    var tl = window.BasketTrainingLab ? window.BasketTrainingLab.activeTrainingId() : null;
    if (exists(tl)) return tl;
    var last = null;
    try { last = window.sessionStorage.getItem(LAST_ADD_TRAINING_KEY); } catch (e) { last = null; }
    return exists(last) ? last : null;
}
function setLastAddTraining(id) {
    try { window.sessionStorage.setItem(LAST_ADD_TRAINING_KEY, String(id)); } catch (e) { /* sin almacenamiento de sesión */ }
}
/** Resumen del entrenamiento activo para la franja de la biblioteca y de Fundamentos. */
function getActiveTrainingSummary() {
    var id = getActiveTrainingId();
    if (id == null) return null;
    var t = getEntrenamientos().find(function (x) { return String(x.id) === String(id); });
    if (!t) return null;
    var bloques = Array.isArray(t.bloques) ? t.bloques : [];
    var Ex = window.BasketExercises;
    return {
        id: t.id,
        nombre: t.nombre || "",
        fecha: t.fecha || "",
        ejercicios: bloques.length,
        minutos: Ex ? Ex.totalMinutes(bloques) : bloques.reduce(function (m, b) { return m + (Number(b.duracion_minutos) || 0); }, 0)
    };
}
function notifyActiveTraining() {
    var Ex = window.BasketExercises;
    try { window.dispatchEvent(new CustomEvent(Ex ? Ex.ACTIVE_EVENT : "basketlab:active-training")); } catch (e) { /* navegador sin CustomEvent */ }
}

/*
 * Todos los artículos con ejercicios: los de la Academia (técnica y táctica) y los de preparación
 * física (js/physical-core.js, registro propio). Devuelve la misma lista mientras no cambien, así
 * las cachés que comparan por referencia (Training Lab) no se rehacen en cada llamada.
 */
var allExerciseArticlesCache = { n: -1, p: null, list: [] };
function allExerciseArticles() {
    var a = window.BasketAcademy ? window.BasketAcademy.list() : [];
    var p = window.BasketPhysical ? window.BasketPhysical.list() : [];
    var c = allExerciseArticlesCache;
    if (c.n === a.length && c.p === p) return c.list;
    allExerciseArticlesCache = { n: a.length, p: p, list: a.concat(p) };
    return allExerciseArticlesCache.list;
}

function getExercisesHost() {
    return {
        articles: allExerciseArticles,
        openPhysical: function () { loadContent("preparacion_fisica"); },
        isFavorite: isExerciseFavorite,
        setFavorite: function (key, on) {
            updateLearningProgress("ex:" + key, { favorite: !!on });
        },
        getTrainings: function () {
            return getEntrenamientos();
        },
        teams: function () {
            var base = ["U13", "U15", "U17", "Primera", "Otro"];
            getCoachCategories().forEach(function (c) { if (base.indexOf(c) < 0) base.splice(base.length - 1, 0, c); });
            return base;
        },
        renderBoardThumb: function (article, boardId) {
            var cacheKey = article.id + ":" + boardId;
            if (exerciseThumbCache[cacheKey]) return exerciseThumbCache[cacheKey];
            var engine = getBoardEngine();
            var def = (article.boards || []).find(function (b) { return b.id === boardId; });
            if (!engine || !def || !window.BasketAcademy) return "";
            var doc = window.BasketAcademy.boardFromSpec(def.spec, engine);
            exerciseThumbCache[cacheKey] = engine.renderPhaseImage(doc, 0, { width: 420 });
            return exerciseThumbCache[cacheKey];
        },
        addBlock: addExerciseBlockToTraining,
        retrySync: function () { return persistDataTypeNow(APP_DATA_TYPES.trainings); },
        openTraining: function (id, blockId) {
            pendingPlannerFocusBlock = blockId != null ? blockId : null;
            renderPlanificacionView(id);
        },
        // La sesión abierta en Training Lab, o el último entrenamiento usado, es el destino por defecto del modal.
        activeTrainingId: getActiveTrainingId,
        activeTraining: getActiveTrainingSummary,
        openExercise: openExerciseFicha
    };
}

// ===============================
// PREPARACIÓN FÍSICA (js/physical-core.js + js/physical-library.js + js/physical-content/*)
// ===============================
/** "preparacion_fisica" o "preparacion_fisica__<categoría>" → { categoria } (o null si no es esa sección). */
function physicalRoute(sectionId) {
    if (sectionId === "preparacion_fisica") return { categoria: "" };
    if (String(sectionId).indexOf("preparacion_fisica__") === 0) return { categoria: sectionId.slice("preparacion_fisica__".length) };
    return null;
}

function renderPhysicalLibrary(route) {
    var contentDiv = document.getElementById("content");
    if (!contentDiv) return;
    if (!window.BasketPhysicalLibrary || !window.BasketPhysical || !window.BasketExercises) {
        contentDiv.innerHTML = '<section class="manual-section"><p>No se pudo cargar la biblioteca de preparación física. Recargá la página.</p></section>';
        return;
    }
    contentDiv.innerHTML = "";
    var wrap = document.createElement("div");
    contentDiv.appendChild(wrap);
    var host = getExercisesHost();
    host.openTechnical = function () { loadContent("biblioteca_ejercicios"); };
    host.openResults = function () { loadContent("pf_resultados"); };
    window.BasketPhysicalLibrary.render(wrap, host, route || {});
    injectNavBackButton();
}

/** Clave "<artículo>:<ejercicio>" ↔ sufijo de ruta "<artículo>__<ejercicio>". */
function physicalTestRoute(prefix, key) { return prefix + (key ? "__" + String(key).replace(":", "__") : ""); }

var activePhysicalTest = null;

function physicalTestHost() {
    return {
        openExercise: openExerciseFicha,
        runTest: function (key) { loadContent(physicalTestRoute("pf_test", key)); },
        openResults: function (key) { loadContent(physicalTestRoute("pf_resultados", key)); }
    };
}

function renderPhysicalTestSection(sectionId) {
    var contentDiv = document.getElementById("content");
    if (!contentDiv) return;
    var PT = window.BasketPhysicalTests;
    if (activePhysicalTest && activePhysicalTest.stop) activePhysicalTest.stop();
    activePhysicalTest = null;
    if (!PT || !window.BasketPhysical) {
        contentDiv.innerHTML = '<section class="manual-section"><p>No se pudieron cargar los tests. Recargá la página.</p></section>';
        return;
    }
    var rest = sectionId.replace(/^pf_(test|resultados)(__)?/, "");
    var key = rest ? rest.replace("__", ":") : "";
    contentDiv.innerHTML = "";
    var wrap = document.createElement("div");
    contentDiv.appendChild(wrap);
    if (sectionId.indexOf("pf_test__") === 0) {
        var item = window.BasketPhysical.collect().find(function (it) { return it.key === key; });
        activePhysicalTest = PT.renderRun(wrap, physicalTestHost(), item);
    } else {
        PT.renderResults(wrap, physicalTestHost(), { testKey: key });
    }
    injectNavBackButton();
}

// ===============================
// TRAINING LAB (js/training-lab.js + js/training-lab-core.js)
// ===============================

/** Guarda un entrenamiento en este dispositivo (sin subirlo todavía). */
function saveTrainingLocal(t, opts) {
    opts = opts || {};
    var raw = getEntrenamientosRaw();
    var copy = JSON.parse(JSON.stringify(t));
    if (!opts.keepStamp) copy.updated_at = new Date().toISOString();
    if (!copy.created_at) copy.created_at = copy.updated_at;
    var i = raw.findIndex(function (e) { return e && String(e.id) === String(copy.id); });
    if (i >= 0) raw[i] = copy; else raw.push(copy);
    var stored = setLocalDataByType(APP_DATA_TYPES.trainings, raw);
    entrenamientos = getEntrenamientos();
    var user = getCurrentUser();
    if (stored === false && !(user && user.id)) {
        return { ok: false, training: copy, error: "El almacenamiento del navegador está lleno o bloqueado: los cambios quedan solo mientras esta pestaña siga abierta." };
    }
    return { ok: true, training: copy };
}

/*
 * Sube a la cuenta un entrenamiento editado en Training Lab sin pisar cambios de otro dispositivo:
 * trae la copia de la cuenta, fusiona por fecha de edición y, si este entrenamiento cambió allá
 * después de abrirlo acá, no sobrescribe (devuelve "conflict" para que el entrenador decida).
 * Devuelve { sync: "remote" | "local" | "offline" | "error" | "conflict", error, remote, training }.
 */
async function syncTrainingRemote(t, baseUpdatedAt) {
    return syncListItemRemote(APP_DATA_TYPES.trainings, t, baseUpdatedAt);
}

/** Lo mismo que syncTrainingRemote para cualquier lista por id (entrenamientos o plantillas). */
async function syncListItemRemote(dataType, t, baseUpdatedAt) {
    var client = getSupabaseClient();
    var user = getCurrentUser();
    var Core = window.BasketTrainingLabCore;
    if (!client || !user || !user.id) return { sync: "local" };
    if (dataSyncUnsupportedTypes[dataType]) return { sync: "local", unsupported: true };
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
        dataSyncDirtyTypes[dataType] = true;
        return { sync: "offline" };
    }
    try {
        var res = await client.from("user_app_data").select("payload").eq("user_id", user.id).eq("data_type", dataType).maybeSingle();
        if (res.error) throw res.error;
        var remote = res.data && Array.isArray(res.data.payload) ? res.data.payload : [];
        var localRaw = getLocalDataByType(dataType);
        var local = Array.isArray(localRaw) ? localRaw : [];
        var current = local.find(function (e) { return e && String(e.id) === String(t.id); }) || t;
        var merged = Core.mergeForSave(local, remote, current, baseUpdatedAt);
        if (merged.conflict) return { sync: "conflict", remote: merged.remote };
        setLocalDataByType(dataType, merged.list);
        if (dataType === APP_DATA_TYPES.trainings) entrenamientos = getEntrenamientos();
        var up = await client.from("user_app_data").upsert({ user_id: user.id, data_type: dataType, payload: merged.list }, { onConflict: "user_id,data_type" });
        if (up.error) {
            if (dataType === APP_DATA_TYPES.trainingTemplates && String(up.error.code) === "23514") {
                dataSyncUnsupportedTypes[dataType] = true;
                return { sync: "local", unsupported: true };
            }
            throw up.error;
        }
        dataSyncDirtyTypes[dataType] = false;
        return { sync: "remote", training: current };
    } catch (error) {
        console.error("[TrainingLab] No se pudo guardar en la cuenta", error);
        dataSyncDirtyTypes[dataType] = true;
        var msg = (error && (error.message || error.code)) || "error de conexión";
        if (error && (String(error.code) === "42501" || /row-level security|permission/i.test(String(error.message || "")))) {
            msg = "la cuenta no tiene permiso para guardar (" + msg + ")";
        }
        return { sync: "error", error: msg };
    }
}

// ---------- Plantillas de Training Lab (user_app_data "training_templates") ----------
function getTrainingTemplatesRaw() {
    var raw = getLocalDataByType(APP_DATA_TYPES.trainingTemplates);
    return Array.isArray(raw) ? raw : [];
}

function getTrainingTemplates() {
    return getTrainingTemplatesRaw().filter(function (t) { return t && t.id != null && !t.deleted && !t.deleted_at; });
}

function saveTemplateLocal(t, opts) {
    opts = opts || {};
    var raw = getTrainingTemplatesRaw();
    var copy = JSON.parse(JSON.stringify(t));
    copy.es_plantilla = true;
    if (!opts.keepStamp) copy.updated_at = new Date().toISOString();
    if (!copy.created_at) copy.created_at = copy.updated_at;
    var i = raw.findIndex(function (e) { return e && String(e.id) === String(copy.id); });
    if (i >= 0) raw[i] = copy; else raw.push(copy);
    var stored = setLocalDataByType(APP_DATA_TYPES.trainingTemplates, raw);
    var user = getCurrentUser();
    if (stored === false && !(user && user.id)) {
        return { ok: false, training: copy, error: "El almacenamiento del navegador está lleno o bloqueado: los cambios quedan solo mientras esta pestaña siga abierta." };
    }
    return { ok: true, training: copy };
}

function syncTemplateRemote(t, baseUpdatedAt) {
    return syncListItemRemote(APP_DATA_TYPES.trainingTemplates, t, baseUpdatedAt);
}

async function deleteTrainingTemplate(id) {
    var now = new Date().toISOString();
    var raw = getTrainingTemplatesRaw().map(function (e) {
        return e && String(e.id) === String(id) ? { id: e.id, deleted: true, deleted_at: now, updated_at: now } : e;
    });
    setLocalDataByType(APP_DATA_TYPES.trainingTemplates, raw);
    return persistDataTypeNow(APP_DATA_TYPES.trainingTemplates);
}

/** mode "template": el mismo editor trabaja sobre una plantilla (sin fecha, estado ni Academia como destino). */
function getTrainingLabHost(mode) {
    var exHost = getExercisesHost();
    var isTpl = mode === "template";
    return {
        /** Si el editor se abrió desde Season Lab, «Volver» regresa ahí. */
        backTarget: function () {
            var prev = navHistory[navHistory.length - 1];
            if (prev && /^(season__|season_asistente__|planificacion_anual$)/.test(prev)) return { label: "Volver a Season Lab" };
            return null;
        },
        goBack: function () { goBackContent(); },
        mode: isTpl ? "template" : "training",
        list: isTpl ? getTrainingTemplates : getEntrenamientos,
        get: function (id) {
            return (isTpl ? getTrainingTemplates() : getEntrenamientos()).find(function (e) { return String(e.id) === String(id); }) || null;
        },
        saveLocal: isTpl ? saveTemplateLocal : saveTrainingLocal,
        syncRemote: isTpl ? syncTemplateRemote : syncTrainingRemote,
        deleteTraining: isTpl ? deleteTrainingTemplate : deleteEntrenamiento,
        trainings: getEntrenamientos,
        templates: getTrainingTemplates,
        saveTraining: function (t) { var r = saveTrainingLocal(t); syncTrainingRemote(r.training, null); return r; },
        saveTemplate: function (t) { var r = saveTemplateLocal(t); syncTemplateRemote(r.training, null); return r; },
        deleteTemplate: deleteTrainingTemplate,
        templatesSyncUnsupported: function () { return !!dataSyncUnsupportedTypes[APP_DATA_TYPES.trainingTemplates]; },
        flushNow: function () {
            markDataTypeDirty(isTpl ? APP_DATA_TYPES.trainingTemplates : APP_DATA_TYPES.trainings);
            return flushPendingDataSync();
        },
        articles: exHost.articles,
        isFavorite: exHost.isFavorite,
        setFavorite: exHost.setFavorite,
        renderBoardThumb: exHost.renderBoardThumb,
        boardFrames: function (b, max, width) { try { return academyBoardFrames(b, max, width); } catch (e) { return null; } },
        categories: exHost.teams,
        ciclos: getAllCiclos,
        plays: function () {
            loadSavedPlaysFromStorage();
            return savedPlays.slice();
        },
        print: function (t, opts) { printEntrenamientoRecord(t, opts || {}); },
        buildHtml: function (t, opts) { return buildEntrenamientoPrintHtml(t, opts || {}); },
        // Pedidos al servidor de la app (cookies de sesión). Devuelve { ok, status, data }.
        api: function (url, opts) {
            return fetch(url, Object.assign({ credentials: "same-origin" }, opts || {})).then(function (res) {
                return res.json().catch(function () { return {}; }).then(function (data) { return { ok: res.ok && data && data.ok !== false, status: res.status, data: data }; });
            });
        },
        openExercisePage: function (key) { openExerciseFicha(key); },
        openLibraryPage: function (opts) {
            if (window.BasketExercises && window.BasketExercises.setLibraryFilters) window.BasketExercises.setLibraryFilters(opts && opts.favoritos ? { favoritos: true } : {});
            loadContent("biblioteca_ejercicios");
        },
        openConcept: function (id) {
            var cat = window.BasketFundCatalog;
            if (cat) loadContent(cat.conceptSection(id));
        },
        openAssistant: function () { window.location.href = "/assistant"; },
        takeFocusBlock: function () {
            var id = pendingPlannerFocusBlock;
            pendingPlannerFocusBlock = null;
            return id;
        },
        navigate: function (route) { loadContent(route); }
    };
}

// ===============================
// SEASON LAB (js/season-lab.js + js/season-lab-core.js)
// ===============================
// Los datos siguen en user_app_data "annual_plans" (sin migración): campos nuevos aditivos y
// planificaciones anteriores legibles tal cual. Los borrados usan marcas { id, deleted }.

function seasonLabRoute(sectionId) {
    if (sectionId === "planificacion_anual") return "inicio";
    if (sectionId.indexOf("planificacion_anual_") === 0) return "plan:" + sectionId.slice("planificacion_anual_".length);
    if (sectionId.indexOf("season_asistente__") === 0) {
        var a = sectionId.slice("season_asistente__".length).split("__");
        return "asistente:" + a[0] + (a[1] ? ":" + a[1] : "");
    }
    if (sectionId.indexOf("season__") === 0) {
        var p = sectionId.slice("season__".length).split("__");
        if (p[1] === "ciclo") return "plan:" + p[0] + ":ciclo:" + p[2] + (p[3] ? ":" + p[3] : "");
        return "plan:" + p[0] + (p[1] ? ":" + p[1] : "");
    }
    return null;
}

function renderSeasonLabSection(route, sectionId) {
    var contentDiv = document.getElementById("content");
    if (!contentDiv) return;
    if (!window.BasketSeasonLab || !window.BasketSeasonLabCore || !window.BasketModal) {
        // Si el módulo nuevo no cargó, se muestra la vista anterior: las planificaciones siguen accesibles.
        if (route === "inicio") renderPlanificacionAnualView();
        else if (/^plan:\d+$/.test(route)) renderPlanificacionAnualDetalleView(parseInt(route.slice(5), 10));
        else renderPlanificacionAnualView();
        return;
    }
    entrenamientos = getEntrenamientos();
    window.BasketSeasonLab.render(contentDiv, route, getSeasonLabHost());
    if (contentDiv.scrollTo && sectionId !== lastSeasonSection) contentDiv.scrollTo(0, 0);
    lastSeasonSection = sectionId;
}
var lastSeasonSection = null;

/** Guarda una planificación (copia local y, si hay sesión, la cuenta). Devuelve { sync, error, local }. */
function saveSeasonPlan(plan) {
    var raw = getPlanificacionesAnualesRaw();
    var copy = JSON.parse(JSON.stringify(plan));
    var i = raw.findIndex(function (p) { return p && String(p.id) === String(copy.id); });
    // Versión sobre la que se editó: si la cuenta tiene una más nueva (otro dispositivo), es un conflicto real.
    // Sin esta base, cualquier segundo guardado de la misma temporada se tomaba como conflicto y no subía.
    var base = i >= 0 && raw[i] && raw[i].updated_at ? raw[i].updated_at : null;
    if (i >= 0) raw[i] = copy; else raw.push(copy);
    var stored = setLocalDataByType(APP_DATA_TYPES.annualPlans, raw);
    var user = getCurrentUser();
    if (stored === false && !(user && user.id)) {
        return Promise.resolve({ local: false, sync: "error", error: "El almacenamiento del navegador está lleno o bloqueado: los cambios quedan solo mientras esta pestaña siga abierta." });
    }
    return syncListItemRemote(APP_DATA_TYPES.annualPlans, copy, base);
}

/** Elimina una planificación con marca de borrado. Los entrenamientos vinculados no se tocan. */
function removeSeasonPlan(id) {
    var now = new Date().toISOString();
    var tomb = { id: id, deleted: true, deleted_at: now, updated_at: now };
    var raw = getPlanificacionesAnualesRaw();
    var i = raw.findIndex(function (p) { return p && String(p.id) === String(id); });
    if (i >= 0) raw[i] = tomb; else raw.push(tomb);
    setLocalDataByType(APP_DATA_TYPES.annualPlans, raw);
    return syncListItemRemote(APP_DATA_TYPES.annualPlans, tomb, null);
}

function getSeasonLabHost() {
    var exHost = getExercisesHost();
    return {
        plans: getPlanificacionesAnuales,
        getPlan: function (id) {
            return getPlanificacionesAnuales().find(function (p) { return String(p.id) === String(id); }) || null;
        },
        savePlan: saveSeasonPlan,
        deletePlan: removeSeasonPlan,
        trainings: getEntrenamientos,
        saveTraining: function (t) {
            var r = saveTrainingLocal(t);
            syncTrainingRemote(r.training, null);
            return r;
        },
        TL: window.BasketTrainingLabCore,
        articles: exHost.articles,
        renderBoardThumb: exHost.renderBoardThumb,
        categories: getCoachCategories,
        heroImage: function () { return null; },
        openExercise: function (key) { openExerciseFicha(key); },
        addExercise: function (key) {
            var Ex = window.BasketExercises;
            var it = Ex && Ex.find(exHost.articles(), key);
            if (it) Ex.openAddModal(it, exHost, {});
        },
        openTraining: function (id) { loadContent("trlab_editor__" + id); },
        printTraining: function (t) { printEntrenamientoRecord(t, {}); },
        coach: function () { var u = getCurrentUser(); return u && (u.name || u.username) ? u.name || u.username : ""; },
        // Asistente (Gemini): mismo acceso al servidor que Training Lab.
        api: function (url, opts) {
            return fetch(url, Object.assign({ credentials: "same-origin" }, opts || {})).then(function (res) {
                return res.json().catch(function () { return {}; }).then(function (data) { return { ok: res.ok && data && data.ok !== false, status: res.status, data: data }; });
            });
        },
        // Seguimiento de jugadores: solo lectura y solo en este dispositivo (nunca se manda al asistente).
        // Con el modo relacional activo los jugadores viven en /players y acá no se listan.
        players: function () {
            if (playerDomainWriteEnabled()) return null;
            return getPlayersTracking().map(normalizePlayer).map(function (p) {
                var goals = p.goals || [];
                return {
                    id: p.id, name: p.name, team: p.team, category: p.category,
                    metasActivas: goals.filter(function (g) { return g && g.status !== "completado"; }).length,
                    metasCompletadas: goals.filter(function (g) { return g && g.status === "completado"; }).length
                };
            });
        },
        openPlayer: function (id) {
            if (playerDomainWriteEnabled()) { window.location.href = "/players"; return; }
            renderPlayerProfile(id);
            window.scrollTo(0, 0);
        },
        openPlayers: function () { loadContent("player_tracking"); },
        navigate: function (route) { loadContent(route); }
    };
}

// ===============================
// FICHA INDIVIDUAL DE EJERCICIO (js/exercise-ficha.js)
// ===============================

var pendingExerciseFichaOpts = null;
var pendingPlannerFocusBlock = null;

/** Abre la ficha de un ejercicio por su clave estable "<artículo>:<ejercicio>". */
function openExerciseFicha(key, opts) {
    var Ex = window.BasketExercises;
    if (!Ex) return;
    pendingExerciseFichaOpts = opts || null;
    loadContent(Ex.routeFor(key));
}

/** Desde un bloque del entrenamiento: la ficha en modo consulta, con los ajustes de esa sesión. */
function openExerciseFromBlock(entrenamientoId, bloqueId) {
    var ent = getEntrenamientos().find(function (e) { return String(e.id) === String(entrenamientoId); });
    var b = ent && (ent.bloques || []).find(function (x) { return String(x.id) === String(bloqueId); });
    if (!b || !b.academy_ref) return;
    var key = b.academy_ref.exercise_key || (b.academy_ref.article_id + ":" + b.academy_ref.exercise_id);
    var ordered = (ent.bloques || []).slice().sort(function (a, c) { return (a.orden || 0) - (c.orden || 0); });
    var idx = ordered.indexOf(b);
    var next = idx >= 0 && ordered[idx + 1] ? ordered[idx + 1].titulo + " (" + (Number(ordered[idx + 1].duracion_minutos) || 0) + " min)" : "";
    openExerciseFicha(key, { consult: { trainingId: ent.id, trainingName: ent.nombre || "Entrenamiento", block: b, next: next } });
}

function renderExerciseFichaSection(sectionId) {
    var contentDiv = document.getElementById("content");
    if (!contentDiv) return;
    var Ex = window.BasketExercises;
    var ui = window.BasketExerciseFicha;
    var key = Ex ? Ex.keyFromRoute(sectionId) : null;
    var item = key ? Ex.find(allExerciseArticles(), key) : null;
    var opts = pendingExerciseFichaOpts || {};
    pendingExerciseFichaOpts = null;
    if (!ui || !item) {
        contentDiv.innerHTML = '<section class="manual-section"><h2>Ejercicio no encontrado</h2><p>Este ejercicio ya no está en la biblioteca o el enlace es incorrecto.</p>' +
            '<p><button type="button" class="toolbar-button" onclick="loadContent(\'biblioteca_ejercicios\')">Ir a la biblioteca de ejercicios</button></p></section>';
        injectNavBackButton();
        return;
    }
    var cat = window.BasketFundCatalog;
    ui.render(contentDiv, item, {
        isFavorite: isExerciseFavorite,
        setFavorite: function (k, on) { updateLearningProgress("ex:" + k, { favorite: !!on }); },
        addExercise: function (it, o) { Ex.openAddModal(it, getExercisesHost(), o || {}); },
        openInBoard: function (doc, boardDef, it) {
            // Copia editable: se guarda (si el entrenador quiere) como jugada propia en "Mis jugadas
            // guardadas", con la procedencia en la descripción. El ejercicio original no cambia.
            openAcademyBoardInEditor(doc, Object.assign({}, boardDef, {
                title: it.ex.name + " · mi variante",
                description: "Variante personal del ejercicio «" + it.ex.name + "» (Basket Lab · " + it.article.title + ", clave " + it.key + "). El ejercicio original no cambia.",
                tags: ["Ejercicio", "Variante personal"]
            }), Object.assign({}, it.article, { playCategory: "Ejercicio" }));
        },
        openArticle: function (it) {
            if (it.article.domain === "fisica") {
                // Preparación física: vuelve a la biblioteca física filtrada por la categoría del ejercicio.
                if (window.BasketPhysicalLibrary) window.BasketPhysicalLibrary.setFilters({ categoria: it.article.physCategory });
                loadContent("preparacion_fisica");
                return;
            }
            if (it.article.conceptId) { openFundamentosArticle(it.article.id, { tab: "entrenar", section: it.ex.id }); return; }
            // Biblioteca de un área (sin página propia): vuelve al área de Fundamentos.
            if (it.article.libraryArea && cat && cat.areaSection) { loadContent(cat.areaSection(it.article.libraryArea)); return; }
            openAcademyExercise(it.article.id, it.ex.id);
        },
        openLibrary: function () { loadContent(item.article.domain === "fisica" ? "preparacion_fisica" : "biblioteca_ejercicios"); },
        runTest: function (k) { loadContent(physicalTestRoute("pf_test", k)); },
        openResults: function (k) { loadContent(physicalTestRoute("pf_resultados", k)); },
        openTraining: function (id, blockId) {
            pendingPlannerFocusBlock = blockId != null ? blockId : null;
            renderPlanificacionView(id);
        },
        conceptName: function (id) { var c = cat && cat.getConcept(id); return c ? c.name : null; },
        openConcept: function (id) { if (cat) loadContent(cat.conceptSection(id)); }
    }, opts);
    injectNavBackButton();
}

function renderExerciseLibrary() {
    var contentDiv = document.getElementById("content");
    if (!contentDiv) return;
    if (!window.BasketExercises) {
        contentDiv.innerHTML = '<section class="manual-section"><p>No se pudo cargar la biblioteca de ejercicios. Recargá la página.</p></section>';
        return;
    }
    contentDiv.innerHTML = "";
    var wrap = document.createElement("div");
    contentDiv.appendChild(wrap);
    window.BasketExercises.renderLibrary(wrap, getExercisesHost());
    injectNavBackButton();
}

function openAddExerciseModal(articleId, exerciseId, opts) {
    var lib = window.BasketExercises;
    var academy = window.BasketAcademy;
    var article = academy && academy.get(articleId);
    if (!lib || !article) return;
    var item = lib.collect([article]).find(function (it) { return it.ex.id === exerciseId; });
    if (item) lib.openAddModal(item, getExercisesHost(), opts || {});
}

/**
 * Agrega un ejercicio como bloque de un entrenamiento (existente o nuevo).
 * Es la única puerta de entrada desde la Academia, la biblioteca y las fichas: usa la misma
 * lista y el mismo guardado del planificador (getEntrenamientos / saveEntrenamientos).
 * - No crea copias de la pizarra en "Jugadas guardadas": el bloque guarda la referencia al
 *   ejercicio y la pizarra se abre desde la ficha (y solo se copia si el entrenador la edita).
 * - Espera la confirmación de la cuenta antes de informar el resultado.
 */
async function addExerciseBlockToTraining(payload) {
    var Ex = window.BasketExercises;
    if (!Ex) return { ok: false, error: "No se pudo cargar el módulo de ejercicios. Recargá la página." };
    var list = getEntrenamientos();
    var res = Ex.applyAddBlock(list, payload, { now: new Date().toISOString() });
    if (!res.ok) return res;
    if (res.duplicate) {
        // La misma operación ya se había guardado (doble clic o reintento): no se agrega otra vez.
        var again = await persistDataTypeNow(APP_DATA_TYPES.trainings);
        return { ok: true, duplicate: true, trainingId: res.training.id, blockId: res.block.id, sync: again.sync, error: again.error };
    }
    entrenamientos = res.trainings;
    var stored = saveEntrenamientos();
    if (stored || (getCurrentUser() && getCurrentUser().id)) {
        setLastAddTraining(res.training.id);
        notifyActiveTraining();
    }
    var user = getCurrentUser();
    if (!stored && !(user && user.id)) {
        // No quedó en ningún lado: se deshace para no mostrar algo que no existe.
        res.training.bloques = (res.training.bloques || []).filter(function (b) { return b !== res.block; });
        setLocalDataByType(APP_DATA_TYPES.trainings, entrenamientos);
        return { ok: false, error: "El almacenamiento del navegador está lleno o bloqueado, así que no se pudo guardar." };
    }
    var sync = await persistDataTypeNow(APP_DATA_TYPES.trainings);
    return { ok: true, duplicate: false, trainingId: res.training.id, blockId: res.block.id, sync: sync.sync, error: sync.error };
}
