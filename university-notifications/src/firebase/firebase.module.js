"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FirebaseModule = void 0;
const common_1 = require("@nestjs/common");
const firebase_service_1 = require("./firebase.service");
@(0, common_1.Module)({
    providers: [firebase_service_1.FirebaseService],
    exports: [firebase_service_1.FirebaseService],
})
class FirebaseModule {
}
exports.FirebaseModule = FirebaseModule;
//# sourceMappingURL=firebase.module.js.map