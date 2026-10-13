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
                do {
                    let snapshot = try await plugin.makeSnapshot()
                    plugin.notifyListeners("accessChanged", data: snapshot)
                } catch {
                    continue
                }
            }
        }
    }

    @objc func snapshot(_ call: CAPPluginCall) {
        Task {
            do {
                call.resolve(try await self.makeSnapshot())
            } catch {
                call.reject(error.localizedDescription)
            }
        }
    }

    @objc func purchase(_ call: CAPPluginCall) {
        Task { @MainActor in
            do {
                if await self.hasEntitlement() {
                    call.resolve(try await self.answer(status: "purchased"))
                    return
                }
                let products = try await Product.products(for: [self.productId])
                guard let product = products.first else {
                    call.resolve(try await self.answer(status: "failed"))
                    return
                }
                let result = try await product.purchase()
                switch result {
                case .success(let verification):
                    switch verification {
                    case .verified(let transaction):
                        await transaction.finish()
                        call.resolve(try await self.answer(status: "purchased"))
                    case .unverified:
                        call.resolve(try await self.answer(status: "failed"))
                    }
                case .userCancelled:
                    call.resolve(try await self.answer(status: "cancelled"))
                case .pending:
                    call.resolve(try await self.answer(status: "pending"))
                @unknown default:
                    call.resolve(try await self.answer(status: "failed"))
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
                call.resolve(try await self.answer(status: "purchased"))
            } catch {
                call.reject(error.localizedDescription)
            }
        }
    }

    private func answer(status: String) async throws -> [String: Any] {
        var payload = try await makeSnapshot()
        payload["status"] = status
        return payload
    }

    private func makeSnapshot() async throws -> [String: Any] {
        let products = try await Product.products(for: [productId])
        let price: Any = products.first?.displayPrice ?? NSNull()
        var payload: [String: Any] = [
            "entitled": await hasEntitlement(),
            "displayPrice": price,
        ]
        if #available(iOS 16, *) {
            payload["verifiedOriginalAppVersion"] = try await verifiedOriginalVersion() ?? NSNull()
        }
        return payload
    }

    private func hasEntitlement() async -> Bool {
        for await result in Transaction.currentEntitlements {
            switch result {
            case .verified(let transaction):
                if transaction.productID == productId && transaction.revocationDate == nil {
                    return true
                }
            case .unverified:
                continue
            }
        }
        return false
    }

    @available(iOS 16, *)
    private func verifiedOriginalVersion() async throws -> String? {
        let result = try await AppTransaction.shared
        switch result {
        case .verified(let appTransaction):
            return appTransaction.originalAppVersion
        case .unverified:
            return nil
        }
    }
}
