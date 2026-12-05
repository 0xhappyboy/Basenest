/* Central API path registry. */
export const API_BASE_URL = "http://127.0.0.1:8080";
export const API_PATHS = {
    /* ----- Auth ----- */
    auth: {
        login: "/auth/login",
        register: "/auth/register",
        verify: "/auth/verify",
    },
    /* ----- System: dashboard ----- */
    systemDashboard: {
        monitor: "/system/dashboard/monitor",
        report: "/system/dashboard/report",
        revenue: "/system/dashboard/revenue",
        cost: "/system/dashboard/cost",
        model: "/system/dashboard/model",
        user: "/system/dashboard/user",
    },
    // Model type dictionary
    systemDictModelType: {
        list: "/system/dict/model-type/list",
        add: "/system/dict/model-type/add",
        byId: (id: number | string) => `/system/dict/model-type/${id}`,
        delete: (id: number | string) => `/system/dict/model-type/${id}`,
    },
    // Member billing
    systemMemberBilling: {
        list: "/system/member-billing/list",
        add: "/system/member-billing/add",
        byId: (id: number | string) => `/system/member-billing/${id}`,
        delete: (id: number | string) => `/system/member-billing/${id}`,
        update: (id: number | string) => `/system/member-billing/${id}`,
    },
    /* ----- System: working model ----- */
    systemWorkingModel: {
        list: "/system/working-model/list",
        byId: (id: number | string) => `/system/working-model/${id}`,
        byVendorId: (vendorId: number | string) => `/system/working-model/vendor/${vendorId}`,
        byVendorAndModel: (vendorId: number | string, modelId: number | string) => `/system/working-model/vendor/${vendorId}/model/${modelId}`,
        byStatus: (status: number | string) => `/system/working-model/status/${status}`,
        add: "/system/working-model",
        update: (id: number | string) => `/system/working-model/${id}`,
        delete: (id: number | string) => `/system/working-model/${id}`,
    },
    /* ----- System: user login ----- */
    systemUserLogin: {
        validate: (token: string) => `/system/user-login/validate/${encodeURIComponent(token)}`,
    },
    /* ----- System: user ----- */
    systemUser: {
        list: "/system/user",
        byId: (id: number | string) => `/system/user/${id}`,
        byUsername: (username: string) =>
            `/system/user/username/${encodeURIComponent(username)}`,
        search: "/system/user/search",
        roles: (id: number | string) => `/system/user/${id}/roles`,
        roleDetails: (id: number | string) => `/system/user/${id}/role-details`,
        permissions: (id: number | string) => `/system/user/${id}/permissions`,
        directPermissions: (id: number | string) =>
            `/system/user/${id}/permissions/direct`,
    },
    /* ----- System: role ----- */
    systemRole: {
        list: "/system/role",
        byId: (id: number | string) => `/system/role/${id}`,
        byCode: (code: string) => `/system/role/code/${encodeURIComponent(code)}`,
        permissions: (id: number | string) => `/system/role/${id}/permissions`,
    },
    /* ----- System: permission code ----- */
    systemPermissionCode: {
        list: "/system/permission-code",
        byId: (id: number | string) => `/system/permission-code/${id}`,
        byCode: (code: string) =>
            `/system/permission-code/code/${encodeURIComponent(code)}`,
        byModule: (module: string) =>
            `/system/permission-code/module/${encodeURIComponent(module)}`,
        byType: (type: string) =>
            `/system/permission-code/type/${encodeURIComponent(type)}`,
    },
    /* ----- System: menu ----- */
    systemMenu: {
        list: "/system/menu",
        byId: (id: number | string) => `/system/menu/${id}`,
        byCode: (code: string) => `/system/menu/code/${encodeURIComponent(code)}`,
        byParentId: (parentId: number | string) => `/system/menu/parent/${parentId}`,
        byPermission: (permission: string) =>
            `/system/menu/permission/${encodeURIComponent(permission)}`,
        byUserId: (userId: number | string) => `/system/menu/user/${userId}`,
    },
    /* ----- System: dept ----- */
    systemDept: {
        list: "/system/dept",
        byId: (id: number | string) => `/system/dept/${id}`,
        byCode: (code: string) => `/system/dept/code/${encodeURIComponent(code)}`,
        byParentId: (parentId: number | string) => `/system/dept/parent/${parentId}`,
    },
    /* ----- System: job title ----- */
    systemJobTitle: {
        list: "/system/job-title",
        byId: (id: number | string) => `/system/job-title/${id}`,
        byCode: (code: string) => `/system/job-title/code/${encodeURIComponent(code)}`,
    },
    /* ----- System: operation log ----- */
    systemOperationLog: {
        list: "/system/operation-log/list",
        byId: (id: number | string) => `/system/operation-log/${id}`,
        byUserId: (userId: number | string) => `/system/operation-log/user/${userId}`,
        byModule: (module: string) => `/system/operation-log/module/${encodeURIComponent(module)}`,
        add: "/system/operation-log/add",
        delete: (id: number | string) => `/system/operation-log/${id}`,
    },
    /* ----- System: dict member type ----- */
    systemDictMemberType: {
        list: "/system/dict/member-type/list",
        byId: (id: number | string) => `/system/dict/member-type/${id}`,
        byCode: (code: string) => `/system/dict/member-type/code/${encodeURIComponent(code)}`,
        byStatus: (status: number | string) => `/system/dict/member-type/status/${status}`,
        add: "/system/dict/member-type/add",
        update: (id: number | string) => `/system/dict/member-type/${id}`,
        delete: (id: number | string) => `/system/dict/member-type/${id}`,
    },
    /* ----- System: dict model billing unit ----- */
    systemDictModelBillingUnit: {
        list: "/system/dict/model-billing-unit/list",
        byId: (id: number | string) => `/system/dict/model-billing-unit/${id}`,
        byModality: (modality: string) => `/system/dict/model-billing-unit/modality/${encodeURIComponent(modality)}`,
        add: "/system/dict/model-billing-unit/add",
        update: (id: number | string) => `/system/dict/model-billing-unit/${id}`,
        delete: (id: number | string) => `/system/dict/model-billing-unit/${id}`,
    },
    /* ----- System: billing ----- */
    systemBilling: {
        list: "/system/billing/list",
        byId: (id: number | string) => `/system/billing/${id}`,
        byVendorId: (vendorId: number | string) => `/system/billing/vendor/${vendorId}`,
        byModelId: (modelId: number | string) => `/system/billing/model/${modelId}`,
        byVendorAndModel: (vendorId: number | string, modelId: number | string) => `/system/billing/vendor/${vendorId}/model/${modelId}`,
        add: "/system/billing",
        update: (id: number | string) => `/system/billing/${id}`,
        delete: (id: number | string) => `/system/billing/${id}`,
    },
    /* ----- System: exchange rate ----- */
    systemExchangeRate: {
        list: "/system/exchange-rate/list",
        byId: (id: number | string) => `/system/exchange-rate/${id}`,
        byCurrencyId: (currencyId: number | string) => `/system/exchange-rate/currency/${currencyId}`,
        add: "/system/exchange-rate",
        update: (id: number | string) => `/system/exchange-rate/${id}`,
        delete: (id: number | string) => `/system/exchange-rate/${id}`,
    },
    /* ----- System: currency ----- */
    systemCurrency: {
        list: "/system/currency/list",
        byId: (id: number | string) => `/system/currency/${id}`,
        byCode: (code: string) => `/system/currency/code/${encodeURIComponent(code)}`,
        add: "/system/currency",
        update: (id: number | string) => `/system/currency/${id}`,
        delete: (id: number | string) => `/system/currency/${id}`,
    },
    /* ----- AI: vendor ----- */
    aiVendor: {
        list: "/ai/vendor",
        byId: (id: number | string) => `/ai/vendor/${id}`,
        byCode: (code: string) => `/ai/vendor/code/${encodeURIComponent(code)}`,
        search: "/ai/vendor/search",
    },
    /* ----- AI: model ----- */
    aiModel: {
        list: "/ai/model",
        byId: (id: number | string) => `/ai/model/${id}`,
        byVendorId: (vendorId: number | string) => `/ai/model/vendor/${vendorId}`,
        byModality: (modality: string) => `/ai/model/modality/${encodeURIComponent(modality)}`,
        search: "/ai/model/search",
    },
    /* ----- AI: model billing ----- */
    aiModelBilling: {
        list: "/ai/billing",
        byId: (id: number | string) => `/ai/billing/${id}`,
        byVendorId: (vendorId: number | string) => `/ai/billing/vendor/${vendorId}`,
        byModelId: (modelId: number | string) => `/ai/billing/model/${modelId}`,
        byVendorAndModel: (vendorId: number | string, modelId: number | string) => `/ai/billing/vendor/${vendorId}/model/${modelId}`,
        add: "/ai/billing",
        update: (id: number | string) => `/ai/billing/${id}`,
        delete: (id: number | string) => `/ai/billing/${id}`,
    },
    /* ----- App: info ----- */
    appInfo: {
        list: "/app/info",
        byId: (id: number | string) => `/app/info/${id}`,
        byKey: (key: string) => `/app/info/key/${encodeURIComponent(key)}`,
        search: "/app/info/search",
    },
    /* ----- User: info ----- */
    userInfo: {
        list: "/user",
        byId: (id: number | string) => `/user/${id}`,
        byUsername: (username: string) => `/user/username/${encodeURIComponent(username)}`,
        search: "/user/search",
    },
    /* ----- User: LLM usage ----- */
    userLlmUsage: {
        list: "/user/llmusage",
        detail: "/user/llmusage/detail",
        stats: "/user/llmusage/stats",
        byId: (id: number | string) => `/user/llmusage/${id}`,
        byUserId: (userId: number | string) => `/user/llmusage/user/${userId}`,
    },
    /* ----- User: LLM integral ----- */
    userLlmIntegral: {
        list: "/user/llmintegral",
        byId: (id: number | string) => `/user/llmintegral/${id}`,
        byUserId: (userId: number | string) => `/user/llmintegral/user/${userId}`,
    },
    /* ----- User: member ----- */
    userMember: {
        list: "/user/member",
        byId: (id: number | string) => `/user/member/${id}`,
        byUserId: (userId: number | string) => `/user/member/user/${userId}`,
    },
    /* ----- User: member recharge record ----- */
    userMemberRechargeRecord: {
        list: "/user/member-recharge-record/list",
        byId: (id: number | string) => `/user/member-recharge-record/${id}`,
        byUserId: (userId: number | string) => `/user/member-recharge-record/user/${userId}`,
        add: "/user/member-recharge-record/add",
        update: (id: number | string) => `/user/member-recharge-record/${id}`,
        delete: (id: number | string) => `/user/member-recharge-record/${id}`,
    },
    /* ----- User: integral recharge record ----- */
    userIntegralRechargeRecord: {
        list: "/user/integral-recharge-record/list",
        byId: (id: number | string) => `/user/integral-recharge-record/${id}`,
        byUserId: (userId: number | string) => `/user/integral-recharge-record/user/${userId}`,
        add: "/user/integral-recharge-record/add",
        update: (id: number | string) => `/user/integral-recharge-record/${id}`,
        delete: (id: number | string) => `/user/integral-recharge-record/${id}`,
    },
    /* ----- User: model call record ----- */
    userModelCallRecord: {
        list: "/user/model-call-record/list",
        byId: (id: number | string) => `/user/model-call-record/${id}`,
        byUserId: (userId: number | string) => `/user/model-call-record/user/${userId}`,
        byApplicationId: (applicationId: number | string) => `/user/model-call-record/app/${applicationId}`,
        byModelId: (modelId: number | string) => `/user/model-call-record/model/${modelId}`,
        add: "/user/model-call-record/add",
        update: (id: number | string) => `/user/model-call-record/${id}`,
        delete: (id: number | string) => `/user/model-call-record/${id}`,
    },
} as const;