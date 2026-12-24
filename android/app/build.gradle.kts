plugins { id("com.android.application") }
android {
    namespace = "it.paleletribu.biblessia"
    compileSdk = 35
    defaultConfig {
        applicationId = "it.paleletribu.biblessia"
        minSdk = 24
        targetSdk = 34
        versionCode = 37
        versionName = "Mk 37"
    }
    buildTypes {
        getByName("release") { buildConfigField("String", "CASA", "\"https://paleletribu.github.io/Biblessia/\"") }
        getByName("debug") { buildConfigField("String", "CASA", "\"http://localhost:8790/\"") }
    }
    buildFeatures { buildConfig = true }
    lint { checkReleaseBuilds = false }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
}
dependencies { implementation("androidx.core:core:1.13.1") }
