from modules.procurements.auth.roles import *

ROLE_PERMISSIONS = {
    SUPER_ADMIN: ["*"],

    ADMIN: [
        "cycle:create",
        "cycle:refresh",
        "cycle:close",
        "report:view"
    ],

    PURCHASE: [
        "assignment:create",
        "assignment:update",
        "export:create",
        "validation:update",
        "report:view"
    ],

    VIEWER: [
        "report:view"
    ]
}
