(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,"[project]/frontend/src/features/auth/api/auth.api.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "authApi",
    ()=>authApi
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/src/lib/api-client.ts [app-client] (ecmascript)");
;
const authApi = {
    getUsers (userId) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiFetch"])("/users", {
            userId
        });
    },
    login (payload) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiFetch"])("/users/login", {
            method: "POST",
            body: JSON.stringify(payload)
        });
    },
    register (payload) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiFetch"])("/users/register", {
            method: "POST",
            body: JSON.stringify(payload)
        });
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/frontend/src/features/auth/hooks/useActiveUser.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "AuthProvider",
    ()=>AuthProvider,
    "useActiveUser",
    ()=>useActiveUser
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/sonner/dist/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/src/lib/api-client.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$features$2f$auth$2f$api$2f$auth$2e$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/src/features/auth/api/auth.api.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
"use client";
;
;
;
;
const AuthContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])(null);
function AuthProvider({ children }) {
    _s();
    const [users, setUsers] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [activeUser, setActiveUser] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [loading, setLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "AuthProvider.useEffect": ()=>{
            let cancelled = false;
            async function load() {
                try {
                    const storedId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getStoredActiveUserId"])() ?? undefined;
                    const data = await __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$features$2f$auth$2f$api$2f$auth$2e$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["authApi"].getUsers(storedId);
                    if (cancelled) return;
                    setUsers(data.users);
                    setActiveUser(data.activeUser);
                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setStoredActiveUserId"])(data.activeUser.id);
                } catch (err) {
                    if (!cancelled) {
                        __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "Failed to load users");
                    }
                } finally{
                    if (!cancelled) setLoading(false);
                }
            }
            load();
            return ({
                "AuthProvider.useEffect": ()=>{
                    cancelled = true;
                }
            })["AuthProvider.useEffect"];
        }
    }["AuthProvider.useEffect"], []);
    const switchUser = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "AuthProvider.useCallback[switchUser]": (user)=>{
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setStoredActiveUserId"])(user.id);
            setActiveUser(user);
            __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success(`Switched active user to ${user.name}`);
        }
    }["AuthProvider.useCallback[switchUser]"], []);
    const authenticateUser = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "AuthProvider.useCallback[authenticateUser]": (user)=>{
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setStoredActiveUserId"])(user.id);
            setActiveUser(user);
            setUsers({
                "AuthProvider.useCallback[authenticateUser]": (prev)=>{
                    const exists = prev.some({
                        "AuthProvider.useCallback[authenticateUser].exists": (u)=>u.id === user.id
                    }["AuthProvider.useCallback[authenticateUser].exists"]);
                    if (exists) return prev;
                    return [
                        ...prev,
                        user
                    ].sort({
                        "AuthProvider.useCallback[authenticateUser]": (a, b)=>a.email.localeCompare(b.email)
                    }["AuthProvider.useCallback[authenticateUser]"]);
                }
            }["AuthProvider.useCallback[authenticateUser]"]);
        }
    }["AuthProvider.useCallback[authenticateUser]"], []);
    return /*#__PURE__*/ __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].createElement(AuthContext.Provider, {
        value: {
            users,
            activeUser,
            loading,
            switchUser,
            authenticateUser
        }
    }, children);
}
_s(AuthProvider, "f1AxKqddL4KBedMKLVRp4VW0DjQ=");
_c = AuthProvider;
function useActiveUser() {
    _s1();
    const ctx = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(AuthContext);
    if (!ctx) {
        throw new Error("useActiveUser must be used within AuthProvider");
    }
    return ctx;
}
_s1(useActiveUser, "/dMy7t63NXD4eYACoT93CePwGrg=");
var _c;
__turbopack_context__.k.register(_c, "AuthProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/frontend/src/lib/api-client.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "ApiError",
    ()=>ApiError,
    "apiFetch",
    ()=>apiFetch,
    "getStoredActiveUserId",
    ()=>getStoredActiveUserId,
    "setStoredActiveUserId",
    ()=>setStoredActiveUserId
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/src/lib/constants.ts [app-client] (ecmascript)");
;
class ApiError extends Error {
    status;
    constructor(status, message){
        super(message);
        this.status = status;
    }
}
function getStoredActiveUserId() {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    return window.localStorage.getItem(__TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ACTIVE_USER_STORAGE_KEY"]);
}
function setStoredActiveUserId(userId) {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    window.localStorage.setItem(__TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ACTIVE_USER_STORAGE_KEY"], userId);
}
async function apiFetch(path, options = {}) {
    const { userId, headers: customHeaders, ...rest } = options;
    const activeId = userId ?? getStoredActiveUserId();
    const headers = new Headers(customHeaders);
    if (activeId) {
        headers.set("x-user-id", activeId);
    }
    if (rest.body && !(rest.body instanceof FormData) && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
    }
    let res;
    try {
        res = await fetch(`${__TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["API_BASE_URL"]}${path}`, {
            ...rest,
            headers,
            cache: "no-store"
        });
    } catch  {
        throw new ApiError(0, `Unable to connect to the backend API (${__TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["API_BASE_URL"]}). Please ensure the backend server is running.`);
    }
    const data = await res.json().catch(()=>({}));
    if (!res.ok) {
        throw new ApiError(res.status, data.error || `Request failed with status ${res.status}`);
    }
    return data;
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/frontend/src/lib/constants.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "ACTIVE_USER_STORAGE_KEY",
    ()=>ACTIVE_USER_STORAGE_KEY,
    "ALLOWED_IMPORT_EXTENSIONS",
    ()=>ALLOWED_IMPORT_EXTENSIONS,
    "API_BASE_URL",
    ()=>API_BASE_URL,
    "MAX_IMPORT_FILE_SIZE",
    ()=>MAX_IMPORT_FILE_SIZE
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/frontend/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
const API_BASE_URL = __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
const ACTIVE_USER_STORAGE_KEY = "ajaia_active_user_id";
const MAX_IMPORT_FILE_SIZE = 2 * 1024 * 1024; // 2MB
const ALLOWED_IMPORT_EXTENSIONS = [
    ".txt",
    ".md",
    ".doc",
    ".docx"
];
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
})]);})()

//# sourceMappingURL=frontend_src_04qz-hg9kdqjf._.js.map