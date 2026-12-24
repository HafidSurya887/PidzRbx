package com.proxyapp

enum class ProxyType(val label: String, val defaultPorts: List<Int>) {
    SOCKS5("SOCKS5", listOf(1080, 10808, 10809, 1081, 1085, 4145, 7890, 7891, 9050, 9999, 8080, 3128, 8888))
}

data class ProxyConfig(
    val type: ProxyType,
    val host: String,
    val port: Int,
    val user: String = "",
    val pass: String = "",
    val autoPortDetected: Boolean = false
) {
    fun displayEndpoint(): String = "$host:$port"

    companion object {
        private val IPV4_ONLY = Regex("""^((25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(25[0-5]|2[0-4]\d|[01]?\d\d?)$""")
        private val DOMAIN_ONLY = Regex("""^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$""")

        // Format yang didukung:
        //   ip                    (port dicari otomatis)
        //   ip:port
        //   ip:port:user:pass
        //   user:pass@ip:port
        //   socks5://user:pass@ip:port
        fun parse(line: String): ProxyConfig? {
            var s = line.trim()
            if (s.isEmpty() || s.startsWith("#")) return null

            if (s.contains("://")) s = s.substringAfter("://")
            s = s.substringBefore("/").trim()
            if (s.isEmpty()) return null

            val t = ProxyType.SOCKS5

            if ("@" in s) {
                val cred = s.substringBefore("@")
                val hostPart = s.substringAfter("@")
                val user = cred.substringBefore(":")
                val pass = cred.substringAfter(":", "")
                return if (":" in hostPart) {
                    val hp = hostPart.split(":")
                    val host = hp[0].trim()
                    val port = hp.getOrNull(1)?.trim()?.toIntOrNull() ?: return null
                    if (host.isEmpty() || port !in 1..65535) return null
                    ProxyConfig(t, host, port, user, pass, autoPortDetected = false)
                } else {
                    if (hostPart.isEmpty()) return null
                    ProxyConfig(t, hostPart.trim(), 1080, user, pass, autoPortDetected = true)
                }
            }

            if (":" !in s) {
                if (!IPV4_ONLY.matches(s) && !DOMAIN_ONLY.matches(s)) return null
                return ProxyConfig(t, s, 1080, "", "", autoPortDetected = true)
            }

            val p = s.split(":")
            val host = p[0].trim()
            val port = p.getOrNull(1)?.trim()?.toIntOrNull() ?: return null
            if (host.isEmpty() || port !in 1..65535) return null
            val user = p.getOrElse(2) { "" }.trim()
            val pass = p.drop(3).joinToString(":").trim()
            return ProxyConfig(t, host, port, user, pass, autoPortDetected = false)
        }
    }
}
