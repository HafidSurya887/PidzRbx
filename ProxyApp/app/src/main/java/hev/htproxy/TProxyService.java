package hev.htproxy;

public class TProxyService {
    static { System.loadLibrary("hev-socks5-tunnel"); }

    // Harus cocok persis dengan JNI hev-socks5-tunnel >= 2.16 (return boolean)
    public static native boolean TProxyStartService(String configPath, int fd);
    public static native boolean TProxyStopService();
    public static native boolean TProxyIsRunning();
    public static native long[] TProxyGetStats();
}
