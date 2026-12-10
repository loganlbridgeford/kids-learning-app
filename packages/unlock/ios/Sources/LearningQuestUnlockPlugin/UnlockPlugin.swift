import Capacitor
import StoreKit

@objc(UnlockPlugin)
public class UnlockPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "UnlockPlugin"
    public let jsName = "Unlock"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "snapshot", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "purchase", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restore", returnType: CAPPluginReturnPromise),
    ]

    private let productId = "com.bridgeford.learningquest.unlockall"
    private var updatesTask: Task<Void, Never>?

    override public func load() {
        updatesTask = Task { [weak self] in
            for await update in Transaction.updates {
                guard let plugin = self else { return }
                switch update {
                case .verified(let transaction):
                    await transaction.finish()
                case .unverified:
                    break
                }
                let snapshot = await plugin.makeSnapshot()
                plugin.notifyListeners("accessChanged", data: snapshot)
            }
        }
    }

    @objc func snapshot(_ call: CAPPluginCall) {
        Task {
            call.resolve(await self.makeSnapshot())
        }
    }

    @objc func purchase(_ call: CAPPluginCall) {
        Task { @MainActor in
            do {
                if await self.entitlement().entitled {
                    call.resolve(await self.answer(status: "purchased"))
                    return
                }
                let products = try await Product.products(for: [self.productId])
                guard let product = products.first else {
                    call.resolve(await self.answer(status: "failed"))
                    return
                }
                let result = try await product.purchase()
                switch result {
                case .success(let verification):
                    switch verification {
                    case .verified(let transaction):
                        await transaction.finish()
                        call.resolve(await self.answer(status: "purchased"))
                    case .unverified:
                        call.resolve(await self.answer(status: "failed"))
                    }
                case .userCancelled:
                    call.resolve(await self.answer(status: "cancelled"))
                case .pending:
                    call.resolve(await self.answer(status: "pending"))
                @unknown default:
                    call.resolve(await self.answer(status: "failed"))
                }
            } catch {
                call.reject(error.localizedDescription)
            }
        }
    }

    @objc func restore(_ call: CAPPluginCall) {
        Task {
            do {
                try await AppStore.sync()
                call.resolve(await self.answer(status: "purchased"))
            } catch {
                call.reject(error.localizedDescription)
            }
        }
    }

    private func answer(status: String) async -> [String: Any] {
        var payload = await makeSnapshot()
        payload["status"] = status
        return payload
    }

    private func makeSnapshot() async -> [String: Any] {
        let products = (try? await Product.products(for: [productId])) ?? []
        let price: Any = products.first?.displayPrice ?? NSNull()
        let version = await originalVersionResult()
        let owned = await entitlement()
        return [
            "entitled": owned.entitled,
            "entitlementUncertain": !owned.entitled && (owned.uncertain || version.uncertain),
            "displayPrice": price,
            "verifiedOriginalAppVersion": version.value ?? NSNull(),
            "originalVersionUncertain": version.uncertain,
        ]
    }

    private func entitlement() async -> (entitled: Bool, uncertain: Bool) {
        var uncertain = false
        for await result in Transaction.currentEntitlements {
            switch result {
            case .verified(let transaction):
                if transaction.productID == productId && transaction.revocationDate == nil {
                    return (true, false)
                }
            case .unverified(let transaction, _):
                if transaction.productID == productId { uncertain = true }
            }
        }
        return (false, uncertain)
    }

    private func originalVersionResult() async -> (value: String?, uncertain: Bool) {
        do {
            let result = try await AppTransaction.shared
            switch result {
            case .verified(let appTransaction):
                return (appTransaction.originalAppVersion, false)
            case .unverified:
                return (nil, true)
            }
        } catch {
            return (nil, true)
        }
    }
}
