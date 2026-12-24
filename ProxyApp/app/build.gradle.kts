plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}
android {
    namespace = "com.proxyapp"
    compileSdk = 34
    defaultConfig {
        applicationId = "com.proxyapp"
        minSdk = 24
        targetSdk = 34
        versionCode = 206
        versionName = "8.54"
        ndk { abiFilters += listOf("arm64-v8a", "armeabi-v7a") }
    }
    signingConfigs {
        create("pidz") {
            storeFile = file("pidz.keystore")
            storePassword = "pidz2026"
            keyAlias = "pidz"
            keyPassword = "pidz2026"
        }
    }
    buildTypes {
        getByName("debug") { signingConfig = signingConfigs.getByName("pidz") }
        getByName("release") {
            signingConfig = signingConfigs.getByName("pidz")
            // Acak & ciutkan kode (R8). Aturan tambahan di proguard-rules.pro.
            isMinifyEnabled = true
            isShrinkResources = false   // aset i18n.txt dll tetap aman
            isDebuggable = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }
    packaging {
        jniLibs {
            useLegacyPackaging = true
        }
    }
    externalNativeBuild { ndkBuild { path = file("src/main/jni/Android.mk") } }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
}
