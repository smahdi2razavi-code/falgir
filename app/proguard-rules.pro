# Keep the JavaScript bridge (methods are called by name from WebView JS).
-keepclassmembers class com.smrx.falgir.NativeBridge {
    public *;
}
-keepattributes JavascriptInterface
