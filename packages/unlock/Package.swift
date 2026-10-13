// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "LearningQuestUnlock",
    platforms: [
        .iOS(.v16)
    ],
    products: [
        .library(
            name: "LearningQuestUnlock",
            targets: ["LearningQuestUnlockPlugin"]
        )
    ],
    dependencies: [
        .package(url: "https://github.com/ionic-team/capacitor-swift-pm.git", exact: "8.5.0")
    ],
    targets: [
        .target(
            name: "LearningQuestUnlockPlugin",
            dependencies: [
                .product(name: "Capacitor", package: "capacitor-swift-pm"),
                .product(name: "Cordova", package: "capacitor-swift-pm")
            ],
            path: "ios/Sources/LearningQuestUnlockPlugin"
        )
    ]
)
