package com.proxyapp

import android.net.VpnService
import java.io.DataInputStream
import java.io.InputStream
import java.io.OutputStream
import java.util.concurrent.atomic.AtomicLong
import java.net.InetAddress
import java.net.InetSocketAddress
import java.net.ServerSocket
import java.net.Socket
import java.util.concurrent.Executors
import java.util.concurrent.Semaphore
import java.util.concurrent.ThreadFactory

private fun DataInputStream.rd(n: Int) = ByteArray(n).also { readFully(it) }

data class CheckResult(val cfg: ProxyConfig?, val reason: String = "")

class Relay(
    private val cfg: ProxyConfig,
    private val vpnService: VpnService? = null
) {
    companion object {
        @Volatile var lastErr: String = ""
        val errHist = java.util.concurrent.ConcurrentHashMap<String, Int>()
        const val PORT = 10808
        val rxBytes = AtomicLong(0)   // download: upstream -> aplikasi
        val txBytes = AtomicLong(0)   // upload: aplikasi -> upstream
        fun resetStats() { rxBytes.set(0); txBytes.set(0) }

        // ---- Diagnosa: hitungan apa yang benar-benar terjadi di HP ----
        object D {
            val connOk = java.util.concurrent.atomic.AtomicInteger()
            val connFail = java.util.concurrent.atomic.AtomicInteger()
            val active = java.util.concurrent.atomic.AtomicInteger()
            val busy = java.util.concurrent.atomic.AtomicInteger()       // ditolak karena slot penuh
            val v6Rej = java.util.concurrent.atomic.AtomicInteger()
            val v6Ok = java.util.concurrent.atomic.AtomicInteger()
            val tunRej = java.util.concurrent.atomic.AtomicInteger()
            val dnsCache = java.util.concurrent.atomic.AtomicInteger()
            val dnsDoh = java.util.concurrent.atomic.AtomicInteger()
            val dnsProxy = java.util.concurrent.atomic.AtomicInteger()
            val dnsSys = java.util.concurrent.atomic.AtomicInteger()
            val dnsFail = java.util.concurrent.atomic.AtomicInteger()
            val dnsV6 = java.util.concurrent.atomic.AtomicInteger()
            val udpDrop = java.util.concurrent.atomic.AtomicInteger()
            val udpSess = java.util.concurrent.atomic.AtomicInteger()
            val connMs = AtomicLong()
            val fails = java.util.concurrent.ConcurrentLinkedDeque<String>()
            // tujuan terakhir (nama domain kalau diketahui) -> kelihatan app tujuan mencoba ke mana & apa hasilnya
            val recent = java.util.concurrent.ConcurrentLinkedDeque<String>()
            val udpPorts = java.util.concurrent.ConcurrentHashMap<String, Int>()
            val ipName = java.util.concurrent.ConcurrentHashMap<String, String>()
            private val tf = java.text.SimpleDateFormat("HH:mm:ss", java.util.Locale.US)
            fun log(t: String) {
                val ts = synchronized(tf) { tf.format(java.util.Date()) }
                recent.addFirst("$ts $t"); while (recent.size > 60) recent.pollLast()
            }
            fun name(ip: String): String = ipName[ip]?.let { "$it ($ip)" } ?: ip
            fun learn(resp: ByteArray) {
                try {
                    if (resp.size < 12) return
                    val qd = ((resp[4].toInt() and 0xff) shl 8) or (resp[5].toInt() and 0xff)
                    val an = ((resp[6].toInt() and 0xff) shl 8) or (resp[7].toInt() and 0xff)
                    if (qd != 1 || an == 0) return
                    val qn = qName(resp)
                    var i = 12
                    while (i < resp.size && resp[i].toInt() != 0) { if (resp[i].toInt() and 0xC0 == 0xC0) { i++; break }; i += (resp[i].toInt() and 0xff) + 1 }
                    i += 5
                    repeat(an) {
                        if (i >= resp.size) return
                        // nama RR
                        while (i < resp.size) {
                            val l = resp[i].toInt() and 0xff
                            if (l == 0) { i++; break }
                            if (l and 0xC0 == 0xC0) { i += 2; break }
                            i += l + 1
                        }
                        if (i + 10 > resp.size) return
                        val type = ((resp[i].toInt() and 0xff) shl 8) or (resp[i + 1].toInt() and 0xff)
                        val rl = ((resp[i + 8].toInt() and 0xff) shl 8) or (resp[i + 9].toInt() and 0xff)
                        i += 10
                        if (i + rl > resp.size) return
                        if (type == 1 && rl == 4) {
                            if (ipName.size > 4000) ipName.clear()
                            ipName[InetAddress.getByAddress(resp.copyOfRange(i, i + 4)).hostAddress!!] = qn
                        }
                        i += rl
                    }
                } catch (_: Exception) {}
            }
            val dnsFails = java.util.concurrent.ConcurrentLinkedDeque<String>()
            fun addFail(q: java.util.concurrent.ConcurrentLinkedDeque<String>, s: String) {
                q.addFirst(s); while (q.size > 8) q.pollLast()
            }
            fun reset() {
                listOf(connOk, connFail, busy, v6Rej, tunRej, dnsCache, dnsDoh, dnsProxy, dnsSys, dnsFail, dnsV6, udpDrop, udpSess, v6Ok).forEach { it.set(0) }
                connMs.set(0); fails.clear(); dnsFails.clear(); recent.clear(); udpPorts.clear()
            }
        }
        fun hide(t: String): String {
            var r = t
            upstreamCfg?.host?.let { if (it.isNotEmpty()) r = r.replace(it, "server") }
            return r.replace(Regex("(?i)[a-z0-9.-]*dataimpulse[a-z0-9.-]*"), "server")
        }
        fun errName(e: Throwable): String {
            val m = hide(e.message ?: "").take(60)
            return e.javaClass.simpleName + if (m.isNotEmpty()) ": $m" else ""
        }

        private fun dnsQuery(name: String): ByteArray {
            val o = java.io.ByteArrayOutputStream()
            o.write(byteArrayOf(0x12, 0x34, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0))
            for (p in name.split('.')) { o.write(p.length); o.write(p.toByteArray()) }
            o.write(byteArrayOf(0, 0, 1, 0, 1))
            return o.toByteArray()
        }
        private fun ancount(r: ByteArray?): Int = if (r == null || r.size < 12) -1 else ((r[6].toInt() and 0xff) shl 8) or (r[7].toInt() and 0xff)

        /** Uji tiap jalur DNS dan koneksi secara terpisah. Hasil sudah disamarkan (tanpa nama provider). */
        fun diagPaths(cfg: ProxyConfig?): List<String> {
            val out = ArrayList<String>()
            fun t(label: String, f: () -> String) {
                val t0 = System.currentTimeMillis()
                val r = try { f() } catch (e: Throwable) { "GAGAL " + errName(e) }
                out.add("$label: $r (${System.currentTimeMillis() - t0} ms)")
            }
            val q = dnsQuery("www.google.com").also { it[0] = 0; it[1] = 0 }
            t("Alamat server (DNS HP)") {
                if (cfg == null) "belum ada" else {
                    upAddr.remove(cfg.host)
                    val l = upstreamAddrs(cfg.host)
                    "OK ${l.size} alamat" + if (l.any { it !is java.net.Inet4Address }) " (ada IPv6)" else ""
                }
            }
            t("DNS terenkripsi langsung") { val r = dohAnswer(q); if (ancount(r) > 0) "OK" else "GAGAL" }
            t("DNS lewat proxy") { val r = viaProxy(q); if (ancount(r) > 0) "OK" else "GAGAL" }
            t("DNS bawaan HP") { InetAddress.getAllByName("www.google.com").size.let { "OK $it alamat" } }
            t("DNS untuk app (gabungan)") {
                dnsCache.clear()
                val r = dnsAnswer(dnsQuery("www.youtube.com")); if (ancount(r) > 0) "OK" else "GAGAL"
            }
            if (cfg != null) {
                t("Proxy ke IP (1.1.1.1:443)") { connectUpstream(cfg, "1.1.1.1", 443, null, 10000).close(); "OK" }
                t("Proxy ke IPv6 (2606:4700:4700::1111)") { connectUpstream(cfg, "2606:4700:4700::1111", 443, null, 8000).close(); "OK" }
                t("Proxy ke nama (google.com:443)") { connectUpstream(cfg, "www.google.com", 443, null, 10000).close(); "OK" }
                t("Halaman uji HTTP") {
                    val s = connectUpstream(cfg, "connectivitycheck.gstatic.com", 80, null, 10000)
                    try {
                        s.soTimeout = 8000
                        s.getOutputStream().apply { write("GET /generate_204 HTTP/1.1\r\nHost: connectivitycheck.gstatic.com\r\nConnection: close\r\n\r\n".toByteArray()); flush() }
                        val line = s.getInputStream().bufferedReader().readLine() ?: "kosong"
                        if (line.contains(" 204")) "OK" else "balasan aneh: " + line.take(40)
                    } finally { try { s.close() } catch (_: Exception) {} }
                }
            }
            return out
        }

        /** Uji lewat relay lokal (jalur yang sama persis dipakai app lain lewat VPN). */
        fun diagRelay(): List<String> {
            val out = ArrayList<String>()
            fun conn(host: String, port: Int): String {
                val t0 = System.currentTimeMillis()
                return try {
                    Socket().use { s ->
                        s.connect(InetSocketAddress("127.0.0.1", PORT), 2000); s.soTimeout = 12000
                        val o = s.getOutputStream(); val i = DataInputStream(s.getInputStream())
                        o.write(byteArrayOf(5, 1, 0)); o.flush(); i.rd(2)
                        val hb = host.toByteArray()
                        o.write(byteArrayOf(5, 1, 0, 3, hb.size.toByte()) + hb + byteArrayOf((port shr 8).toByte(), port.toByte())); o.flush()
                        val r = i.rd(10)
                        (if (r[1].toInt() == 0) "OK" else "DITOLAK (${r[1]})") + " (${System.currentTimeMillis() - t0} ms)"
                    }
                } catch (e: Throwable) { "GAGAL " + errName(e) + " (${System.currentTimeMillis() - t0} ms)" }
            }
            out.add("Relay -> google.com:443: " + conn("www.google.com", 443))
            out.add("Relay -> 1.1.1.1:443: " + conn("1.1.1.1", 443))
            // DNS lewat UDP, sama seperti app lain bertanya DNS
            val t0 = System.currentTimeMillis()
            out.add("Relay DNS (UDP): " + try {
                Socket().use { s ->
                    s.connect(InetSocketAddress("127.0.0.1", PORT), 2000); s.soTimeout = 10000
                    val o = s.getOutputStream(); val i = DataInputStream(s.getInputStream())
                    o.write(byteArrayOf(5, 1, 0)); o.flush(); i.rd(2)
                    o.write(byteArrayOf(5, 3, 0, 1, 0, 0, 0, 0, 0, 0)); o.flush()
                    val r = i.rd(10)
                    if (r[1].toInt() != 0) "DITOLAK" else {
                        val bport = ((r[8].toInt() and 0xff) shl 8) or (r[9].toInt() and 0xff)
                        java.net.DatagramSocket().use { ds ->
                            ds.soTimeout = 10000
                            val pkt = byteArrayOf(0, 0, 0, 1, 198.toByte(), 18, 0, 2, 0, 53) + dnsQuery("www.instagram.com")
                            ds.send(java.net.DatagramPacket(pkt, pkt.size, InetSocketAddress("127.0.0.1", bport)))
                            val buf = ByteArray(4096); val pk = java.net.DatagramPacket(buf, buf.size)
                            ds.receive(pk)
                            val ans = buf.copyOfRange(10, pk.length)
                            if (ancount(ans) > 0) "OK" else "jawaban kosong"
                        }
                    }
                }
            } catch (e: Throwable) { "GAGAL " + errName(e) } + " (${System.currentTimeMillis() - t0} ms)")
            return out
        }
        private fun qName(q: ByteArray): String = try {
            val n = StringBuilder(); var i = 12
            while (i < q.size && q[i].toInt() != 0) {
                val l = q[i].toInt() and 0xff
                if (n.isNotEmpty()) n.append('.')
                n.append(String(q, i + 1, l, Charsets.ISO_8859_1)); i += l + 1
            }
            n.toString()
        } catch (_: Exception) { "?" }

        // ---- DNS untuk semua app (pengganti "alamat sementara"/mapdns) ----
        // Pertanyaan DNS dari HP dijawab dengan alamat ASLI lewat DNS-over-HTTPS Cloudflare/Google (tidak bisa
        // dibelokkan operator). Jawaban IPv6 (AAAA) dikosongkan supaya semua app memakai IPv4, jalur yang terbukti
        // jalan di WiFi maupun data seluler.
        private val dnsCache = java.util.concurrent.ConcurrentHashMap<String, Pair<ByteArray, Long>>()
        fun clearDnsCache() = dnsCache.clear()
        private val DOH = listOf("https://1.1.1.1/dns-query", "https://8.8.8.8/dns-query", "https://1.0.0.1/dns-query")

        private fun qEnd(q: ByteArray): Int {
            var i = 12
            while (i < q.size) {
                val l = q[i].toInt() and 0xff
                if (l == 0) { i++; break }
                if (l and 0xC0 == 0xC0) { i += 2; break }
                i += l + 1
            }
            return i + 4 // QTYPE + QCLASS
        }

        fun dnsAnswer(q: ByteArray): ByteArray? {
            if (q.size < 17) return null
            val end = qEnd(q)
            if (end > q.size) return null
            val qtype = ((q[end - 4].toInt() and 0xff) shl 8) or (q[end - 3].toInt() and 0xff)
            // AAAA / HTTPS(65) / SVCB(64): jawab kosong -> app memakai IPv4
            // AAAA hanya dijawab di sesi IPv6 (proxy terbukti punya IPv6); HTTPS/SVCB selalu dikosongkan
            if ((qtype == 28 && !allowAAAA) || qtype == 64 || qtype == 65) {
                D.dnsV6.incrementAndGet()
                val r = q.copyOfRange(0, end)
                r[2] = (0x81).toByte(); r[3] = (0x80).toByte()
                r[4] = 0; r[5] = 1; r[6] = 0; r[7] = 0; r[8] = 0; r[9] = 0; r[10] = 0; r[11] = 0
                return r
            }
            val key = q.copyOfRange(2, end).joinToString("") { "%02x".format(it) }
            val now = System.currentTimeMillis()
            dnsCache[key]?.let { (resp, exp) ->
                if (exp > now) { D.dnsCache.incrementAndGet(); return resp.copyOf().also { it[0] = q[0]; it[1] = q[1] } }
            }
            val body = q.copyOf().also { it[0] = 0; it[1] = 0 }
            val ok = { resp: ByteArray ->
                if (dnsCache.size > 3000) dnsCache.clear()
                dnsCache[key] = resp to (now + 120_000L)
                D.learn(resp)
                resp.copyOf().also { it[0] = q[0]; it[1] = q[1] }
            }
            // Dua jalur berbarengan, jawaban tercepat dipakai:
            //  1) DNS terenkripsi langsung (cepat; dilewati beberapa menit kalau terbukti diblokir operator)
            //  2) lewat proxy itu sendiri (DNS-over-TCP ke 1.1.1.1 / 8.8.8.8 port 53), jalur yang pasti tembus;
            //     dimulai 0,7 dtk kemudian kalau jalur 1 masih dicoba, supaya tidak boros
            val res = java.util.concurrent.ArrayBlockingQueue<Pair<ByteArray, Int>>(3)
            val left = java.util.concurrent.atomic.AtomicInteger(2)
            val tryDoh = now > dohBlockedUntil
            if (tryDoh) dnsPool.execute {
                val r = dohAnswer(body)
                if (r != null) { dohFails = 0; res.offer(r to 1) }
                else { dohFails++; if (dohFails >= 3) { dohBlockedUntil = System.currentTimeMillis() + 5 * 60_000L; dohFails = 0 } }
                if (left.decrementAndGet() == 0) res.offer(ByteArray(0) to 0)
            } else left.decrementAndGet()
            dnsPool.execute {
                if (tryDoh) { try { Thread.sleep(700) } catch (_: InterruptedException) {} }
                if (res.isEmpty()) viaProxy(body)?.let { res.offer(it to 2) }
                if (left.decrementAndGet() == 0) res.offer(ByteArray(0) to 0)
            }
            val rp = try { res.poll(8, java.util.concurrent.TimeUnit.SECONDS) } catch (_: InterruptedException) { null }
            if (rp != null && rp.first.size >= 12) {
                (if (rp.second == 1) D.dnsDoh else D.dnsProxy).incrementAndGet()
                return ok(rp.first)
            }
            // 3) terakhir: DNS bawaan jaringan HP
            val sa = systemAnswer(q, end, qtype)
            if (sa != null) { D.dnsSys.incrementAndGet(); D.learn(sa) }
            else { D.dnsFail.incrementAndGet(); D.addFail(D.dnsFails, qName(q) + " (tipe $qtype)") }
            return sa
        }

        private val dnsPool = Executors.newCachedThreadPool(object : ThreadFactory {
            override fun newThread(r: Runnable): Thread = Thread(null, r, "ProxyPidz-dns", 128 * 1024).apply { isDaemon = true }
        })

        @Volatile var upstreamCfg: ProxyConfig? = null
        @Volatile var allowAAAA = false
        @Volatile var v6BadUntil = 0L
        @Volatile var v6Fails = 0
        @Volatile private var dohBlockedUntil = 0L
        @Volatile private var dohFails = 0

        private fun dohAnswer(body: ByteArray): ByteArray? {
            for (u in DOH) {
                try {
                    val c = java.net.URL(u).openConnection() as java.net.HttpURLConnection
                    c.connectTimeout = 2500; c.readTimeout = 3000
                    c.requestMethod = "POST"; c.doOutput = true
                    c.setRequestProperty("content-type", "application/dns-message")
                    c.setRequestProperty("accept", "application/dns-message")
                    c.outputStream.use { it.write(body) }
                    if (c.responseCode != 200) { c.disconnect(); continue }
                    val resp = c.inputStream.use { it.readBytes() }
                    if (resp.size >= 12) return resp
                } catch (_: Exception) {}
            }
            return null
        }

        private fun viaProxy(body: ByteArray): ByteArray? {
            val cfg = upstreamCfg ?: return null
            for (srv in listOf("1.1.1.1", "8.8.8.8")) {
                try {
                    val s = connectUpstream(cfg, srv, 53, null, 6000)
                    try {
                        s.soTimeout = 5000
                        val o = s.getOutputStream()
                        o.write(byteArrayOf((body.size shr 8).toByte(), body.size.toByte()) + body); o.flush()
                        val i = DataInputStream(s.getInputStream())
                        val n = i.readUnsignedShort()
                        if (n >= 12) return i.rd(n)
                    } finally { try { s.close() } catch (_: Exception) {} }
                } catch (_: Exception) {}
            }
            return null
        }

        // Jawaban A dari DNS bawaan HP (cadangan terakhir), dirakit jadi pesan DNS
        private fun systemAnswer(q: ByteArray, end: Int, qtype: Int): ByteArray? {
            if (qtype != 1) return null
            return try {
                val name = StringBuilder()
                var i = 12
                while (i < q.size && q[i].toInt() != 0) {
                    val l = q[i].toInt() and 0xff
                    if (name.isNotEmpty()) name.append('.')
                    name.append(String(q, i + 1, l, Charsets.ISO_8859_1)); i += l + 1
                }
                val ips = InetAddress.getAllByName(name.toString()).filterIsInstance<java.net.Inet4Address>().take(8)
                if (ips.isEmpty()) return null
                val out = java.io.ByteArrayOutputStream()
                out.write(q, 0, 2); out.write(0x81); out.write(0x80)
                out.write(byteArrayOf(0, 1, 0, ips.size.toByte(), 0, 0, 0, 0))
                out.write(q, 12, end - 12)
                for (ip in ips) {
                    out.write(byteArrayOf(0xC0.toByte(), 0x0C, 0, 1, 0, 1, 0, 0, 0, 60, 0, 4))
                    out.write(ip.address)
                }
                out.toByteArray()
            } catch (_: Exception) { null }
        }

        // Protokol ke provider: false = SOCKS5, true = HTTP/HTTPS (HTTP CONNECT; situs HTTPS tetap terenkripsi ujung ke ujung).
        // Di provider, port SOCKS5 824 = port HTTP 823; port sticky 10000-20000 sama untuk keduanya.
        // 0 = SOCKS5, 1 = HTTP (HTTP CONNECT biasa), 2 = HTTPS (koneksi ke server dienkripsi TLS, lalu HTTP CONNECT)
        @Volatile var proto = 0
        val useHttp: Boolean get() = proto != 0
        // HTTPS: apakah server mau bicara TLS. -1 belum dicek, 1 ya, 0 tidak (otomatis pakai HTTP CONNECT biasa supaya tetap jalan)
        @Volatile var tlsState = -1
        fun protoName(): String = when (proto) { 1 -> "HTTP"; 2 -> if (tlsState == 0) "HTTPS (server tanpa TLS, lewat HTTP)" else "HTTPS"; else -> "SOCKS5" }
        // dibaca dari pengaturan; "proto_http" lama (true) = HTTP
        fun loadProto(sp: android.content.SharedPreferences) {
            val v = if (sp.contains("proto")) sp.getInt("proto", 0) else if (sp.getBoolean("proto_http", false)) 1 else 0
            if (v != proto) tlsState = -1
            proto = v.coerceIn(0, 2)
        }
        fun upPort(cfg: ProxyConfig): Int = if (useHttp && cfg.port == 824) 823 else cfg.port

        // bungkus koneksi ke server dengan TLS (sertifikat & nama server diperiksa)
        private fun wrapTls(s: Socket, host: String, port: Int, timeoutMs: Int): Socket {
            val f = javax.net.ssl.SSLSocketFactory.getDefault() as javax.net.ssl.SSLSocketFactory
            val ss = f.createSocket(s, host, port, true) as javax.net.ssl.SSLSocket
            ss.soTimeout = timeoutMs
            try {
                val p = ss.sslParameters
                p.serverNames = listOf(javax.net.ssl.SNIHostName(host))
                ss.sslParameters = p
            } catch (_: Throwable) {}
            ss.startHandshake()
            if (!javax.net.ssl.HttpsURLConnection.getDefaultHostnameVerifier().verify(host, ss.session)) {
                try { ss.close() } catch (_: Exception) {}
                throw javax.net.ssl.SSLPeerUnverifiedException("nama server tidak cocok")
            }
            return ss
        }

        private fun httpConnect(s: Socket, cfg: ProxyConfig, targetHost: String, targetPort: Int) {
            val hp = if (targetHost.contains(':')) "[${targetHost.substringBefore('%')}]:$targetPort" else "$targetHost:$targetPort"
            val sb = StringBuilder("CONNECT ").append(hp).append(" HTTP/1.1\r\nHost: ").append(hp).append("\r\n")
            if (cfg.user.isNotEmpty()) {
                val tok = android.util.Base64.encodeToString("${cfg.user}:${cfg.pass}".toByteArray(), android.util.Base64.NO_WRAP)
                sb.append("Proxy-Authorization: Basic ").append(tok).append("\r\n")
            }
            sb.append("Proxy-Connection: Keep-Alive\r\n\r\n")
            val o = s.getOutputStream()
            o.write(sb.toString().toByteArray()); o.flush()
            // baca header balasan byte per byte (jangan sampai ikut membaca data situs)
            val inp = s.getInputStream()
            val head = java.io.ByteArrayOutputStream()
            var m = 0
            while (m < 4) {
                val b = inp.read()
                if (b < 0) error("Koneksi ditutup server (HTTP)")
                head.write(b)
                m = when {
                    (m == 0 || m == 2) && b == 13 -> m + 1
                    (m == 1 || m == 3) && b == 10 -> m + 1
                    b == 13 -> 1
                    else -> 0
                }
                if (head.size() > 8192) error("Balasan HTTP terlalu panjang")
            }
            val line = head.toString("ISO-8859-1").lineSequence().firstOrNull() ?: ""
            val code = line.split(' ').getOrNull(1)?.toIntOrNull() ?: 0
            if (code == 407) error("Auth HTTP gagal")
            if (code != 200) error("HTTP CONNECT gagal ($code)")
        }

        private fun pipe(i: InputStream, o: OutputStream, counter: AtomicLong) {
            val buf = ByteArray(16384)
            while (true) {
                val n = i.read(buf)
                if (n < 0) break
                o.write(buf, 0, n)
                o.flush()
                counter.addAndGet(n.toLong())
            }
        }
        private val IPV4 = Regex("""^\d{1,3}(\.\d{1,3}){3}$""")

        // Jabat tangan SOCKS5 (+ login kalau ada). Hasil null = proxy SOCKS5 valid.
        // Sengaja TIDAK mengetes ke situs tertentu: proxy yang hidup jangan sampai ditolak
        // hanya karena satu situs tes diblokir.
        private fun socksHandshake(cfg: ProxyConfig, timeoutMs: Int): String? {
            if (useHttp) {
                return try { connectUpstream(cfg, "1.1.1.1", 443, null, timeoutMs).close(); null }
                catch (_: java.net.SocketTimeoutException) { "timeout, tidak merespons" }
                catch (e: Exception) { clean(e.message ?: "tidak bisa terhubung") }
            }
            val s = Socket()
            return try {
                s.connect(InetSocketAddress(cfg.host, cfg.port), timeoutMs)
                s.soTimeout = timeoutMs
                val i = DataInputStream(s.getInputStream())
                val o = s.getOutputStream()
                val hasAuth = cfg.user.isNotEmpty()
                o.write(if (hasAuth) byteArrayOf(5, 2, 0, 2) else byteArrayOf(5, 1, 0))
                o.flush()
                val r = i.rd(2)
                if (r[0].toInt() != 5) {
                    "bukan server SOCKS5"
                } else {
                    when (r[1].toInt() and 0xff) {
                        0 -> null
                        2 -> if (!hasAuth) {
                            "butuh login (format ip:port:user:pass)"
                        } else {
                            val u = cfg.user.toByteArray()
                            val p = cfg.pass.toByteArray()
                            o.write(byteArrayOf(1, u.size.toByte()) + u + byteArrayOf(p.size.toByte()) + p)
                            o.flush()
                            if (i.rd(2)[1].toInt() != 0) "login salah (user/password ditolak)" else null
                        }
                        else -> "butuh login (format ip:port:user:pass)"
                    }
                }
            } catch (_: java.net.SocketTimeoutException) {
                "timeout, tidak merespons"
            } catch (e: Exception) {
                "tidak bisa terhubung"
            } finally {
                try { s.close() } catch (_: Exception) {}
            }
        }

        // Tes nyata: minta gateway membuka koneksi ke 1.1.1.1:443. Kalau IP/ASN/kota yang diminta
        // tidak tersedia di pool, gateway biasanya menolak di tahap ini. Null = berhasil.
        fun probe(cfg: ProxyConfig): String? {
            return try {
                connectUpstream(cfg, "1.1.1.1", 443, null, 8000).close()
                null
            } catch (e: java.net.SocketTimeoutException) {
                "timeout"
            } catch (e: Exception) {
                e.message ?: "gagal"
            }
        }

        // Pesan galat untuk ditampilkan: tanpa nama host, alamat IP, atau nomor port server.
        fun clean(raw: String): String {
            var m = raw
            val ms = Regex("after (\\d+)ms").find(m)?.groupValues?.get(1)
            if (m.contains("failed to connect", true) || m.contains("Failed to connect", true)) return "gagal terhubung ke server" + (if (ms != null) " (timeout $ms ms)" else "")
            if (m.contains("timed out", true)) return "timeout"
            m = m.replace(Regex("(?i)[a-z0-9.-]*dataimpulse[a-z0-9.-]*"), "server")
            m = m.replace(Regex("/?\\d{1,3}(\\.\\d{1,3}){3}(:\\d+)?"), "")
            m = m.replace(Regex("\\(port \\d+\\)"), "").replace(Regex("\\s+"), " ").trim()
            return m.take(100)
        }

        // IP keluar proxy ini (tanpa VPN), lewat satu koneksi langsung ke proxy. Null = gagal.
        fun exitIpVia(cfg: ProxyConfig, timeoutMs: Int = 9000): String? {
            return try {
                val s = connectUpstream(cfg, "api.ipify.org", 80, null, timeoutMs)
                try {
                    s.soTimeout = timeoutMs
                    s.getOutputStream().apply {
                        write("GET / HTTP/1.1\r\nHost: api.ipify.org\r\nConnection: close\r\n\r\n".toByteArray())
                        flush()
                    }
                    val txt = s.getInputStream().bufferedReader().readText()
                    val ip = txt.substringAfter("\r\n\r\n", "").trim().lines().lastOrNull()?.trim() ?: ""
                    if (ip.length in 7..45 && !ip.contains(' ') && !ip.contains('<')) ip else null
                } finally { try { s.close() } catch (_: Exception) {} }
            } catch (e: Exception) { lastErr = clean(e.message ?: e.javaClass.simpleName); lastErrTL.set(lastErr); errHist.merge(cfg.user.substringBefore("__").take(6) + ": " + lastErr, 1) { x, y -> x + y }; null }
        }
        /**
         * IP keluar + lokasinya dalam SATU permintaan lewat proxy ke ip-api (batas 45/menit dihitung per IP keluar,
         * jadi tidak perlu antre cek lokasi berkelompok). Lokasi dari database yang sama dengan lokasi target.
         * Proxy mati -> null (tanpa coba ulang). Proxy hidup tapi ip-api gagal -> IP dari ipify, lokasi null.
         */
        fun exitGeoVia(cfg: ProxyConfig, timeoutMs: Int = 9000): Pair<String, GeoInfo?>? {
            val s = try { connectUpstream(cfg, "ip-api.com", 80, null, timeoutMs) }
            catch (e: Exception) { lastErr = clean(e.message ?: e.javaClass.simpleName); lastErrTL.set(lastErr); errHist.merge(cfg.user.substringBefore("__").take(6) + ": " + lastErr, 1) { x, y -> x + y }; return null }
            try {
                s.soTimeout = timeoutMs
                s.getOutputStream().apply {
                    write("GET /json/?fields=status,query,country,countryCode,regionName,city,isp,org,as,lat,lon,zip,proxy,hosting,mobile HTTP/1.0\r\nHost: ip-api.com\r\nUser-Agent: ProxyPidz/2.0\r\nConnection: close\r\n\r\n".toByteArray())
                    flush()
                }
                val txt = s.getInputStream().bufferedReader().readText()
                val body = txt.substringAfter("\r\n\r\n", "")
                val i0 = body.indexOf('{')
                if (i0 >= 0) {
                    val j = org.json.JSONObject(body.substring(i0))
                    val ip = j.optString("query", "").trim()
                    if (ip.length in 3..45 && ip.all { it.isLetterOrDigit() || it == '.' || it == ':' }) {
                        return ip to (if (j.optString("status") == "success") Geo.fromIpApi(ip, j) else null)
                    }
                }
            } catch (_: Exception) {
            } finally { try { s.close() } catch (_: Exception) {} }
            return exitIpVia(cfg, timeoutMs)?.let { it to null }
        }
        /**
         * Lokasi sebuah IP (mis. IPv6 keluar proxy) dari ip-api, diminta LEWAT proxy itu sendiri
         * (batas 45/menit dihitung per IP keluar, jadi tidak berebut kuota dengan HP). Gagal -> null.
         */
        fun geoOfVia(cfg: ProxyConfig, ip: String, timeoutMs: Int = 6000): GeoInfo? {
            val s = try { connectUpstream(cfg, "ip-api.com", 80, null, timeoutMs) } catch (_: Exception) { return null }
            try {
                s.soTimeout = timeoutMs
                s.getOutputStream().apply {
                    write("GET /json/$ip?fields=status,query,country,countryCode,regionName,city,isp,org,as,lat,lon,zip,proxy,hosting,mobile HTTP/1.0\r\nHost: ip-api.com\r\nUser-Agent: ProxyPidz/2.0\r\nConnection: close\r\n\r\n".toByteArray())
                    flush()
                }
                val body = s.getInputStream().bufferedReader().readText().substringAfter("\r\n\r\n", "")
                val i0 = body.indexOf('{')
                if (i0 >= 0) {
                    val j = org.json.JSONObject(body.substring(i0))
                    if (j.optString("status") == "success") return Geo.fromIpApi(ip, j)
                }
            } catch (_: Exception) {
            } finally { try { s.close() } catch (_: Exception) {} }
            return null
        }
        /** alasan gagal terakhir di thread ini (dikirim ke server supaya admin tahu akun mana yang bermasalah) */
        val lastErrTL = ThreadLocal<String>()

        /**
         * IP keluar IPv6 proxy ini (null = HP rumahan di ujung proxy tidak punya IPv6).
         * PENTING: tujuan ditulis sebagai ALAMAT IPv6 langsung, bukan nama domain. Nama domain diterjemahkan oleh gateway
         * provider yang hanya mencari alamat IPv4, sehingga situs khusus IPv6 (mis. api6.ipify.org) selalu gagal walaupun
         * ujungnya punya IPv6. Cloudflare /cdn-cgi/trace membalas "ip=<alamat pengunjung>".
         */
        private val CF6 = listOf("2606:4700:4700::1111", "2606:4700:4700::1001")
        private fun traceIp(txt: String): String? {
            val ip = txt.lineSequence().map { it.trim() }.firstOrNull { it.startsWith("ip=") }?.substring(3)?.trim() ?: return null
            return if (ip.contains(':') && ip.length in 3..45 && ip.all { it.isLetterOrDigit() || it == ':' || it == '.' }) ip.lowercase() else null
        }
        fun exitIp6Via(cfg: ProxyConfig, timeoutMs: Int = 9000): String? {
            val deadline = System.currentTimeMillis() + timeoutMs
            fun left() = (deadline - System.currentTimeMillis()).toInt()
            for (host in CF6) {
                if (left() < 800) break
                // 1) HTTPS ke alamat IPv6 Cloudflare (nama server one.one.one.one untuk sertifikat)
                try {
                    val raw = connectUpstream(cfg, host, 443, null, left())
                    try {
                        raw.soTimeout = maxOf(1000, left())
                        val ssl = (javax.net.ssl.SSLSocketFactory.getDefault() as javax.net.ssl.SSLSocketFactory)
                            .createSocket(raw, "one.one.one.one", 443, true) as javax.net.ssl.SSLSocket
                        ssl.startHandshake()
                        ssl.outputStream.apply { write("GET /cdn-cgi/trace HTTP/1.0\r\nHost: one.one.one.one\r\nConnection: close\r\n\r\n".toByteArray()); flush() }
                        val ip = traceIp(ssl.inputStream.bufferedReader().readText())
                        try { ssl.close() } catch (_: Exception) {}
                        if (ip != null) return ip
                    } finally { try { raw.close() } catch (_: Exception) {} }
                } catch (_: Exception) {}
                // 2) HTTP biasa ke alamat yang sama
                if (left() < 800) break
                try {
                    val s = connectUpstream(cfg, host, 80, null, left())
                    try {
                        s.soTimeout = maxOf(1000, left())
                        s.getOutputStream().apply { write("GET /cdn-cgi/trace HTTP/1.0\r\nHost: one.one.one.one\r\nConnection: close\r\n\r\n".toByteArray()); flush() }
                        val ip = traceIp(s.getInputStream().bufferedReader().readText())
                        if (ip != null) return ip
                    } finally { try { s.close() } catch (_: Exception) {} }
                } catch (_: Exception) {}
            }
            return null
        }

        // Cari proxy yang benar-benar SOCKS5. Kalau port tidak diisi, coba port umum.
        fun findWorking(cfg: ProxyConfig): CheckResult {
            if (!cfg.autoPortDetected) {
                val err = socksHandshake(cfg, 7000)
                return if (err == null) CheckResult(cfg) else CheckResult(null, err)
            }
            val ports = ProxyType.SOCKS5.defaultPorts
            val pool = Executors.newFixedThreadPool(ports.size)
            try {
                val tasks = ports.map { p ->
                    pool.submit<Pair<Int, String?>> {
                        p to socksHandshake(cfg.copy(port = p, autoPortDetected = false), 3500)
                    }
                }
                var authErr = ""
                for (f in tasks) {
                    val (p, err) = try { f.get() } catch (_: Exception) { continue }
                    if (err == null) return CheckResult(cfg.copy(port = p, autoPortDetected = false))
                    if (err.startsWith("butuh login") || err.startsWith("login")) authErr = "port $p: $err"
                }
                return CheckResult(
                    null,
                    authErr.ifEmpty { "tidak ada port SOCKS5 yang terbuka. Isi port manual, mis. ip:port" }
                )
            } finally {
                pool.shutdownNow()
            }
        }

        // Alamat server proxy disimpan 10 menit. Android cuma menyimpan hasil DNS ~2 dtk, jadi tanpa ini SETIAP
        // koneksi app menunggu DNS operator dulu -> di data seluler lambat / sering gagal ("tersambung tapi tidak jalan").
        private val upAddr = java.util.concurrent.ConcurrentHashMap<String, Pair<List<InetAddress>, Long>>()
        @Volatile var upResolveErr = ""
        fun upstreamAddrs(host: String): List<InetAddress> {
            if (IPV4.matches(host)) return listOf(InetAddress.getByName(host))
            val now = System.currentTimeMillis()
            val c = upAddr[host]
            if (c != null && c.second > now) return c.first
            return try {
                val all = InetAddress.getAllByName(host).toList()
                val list = all.filterIsInstance<java.net.Inet4Address>() + all.filterNot { it is java.net.Inet4Address }
                if (list.isEmpty()) throw java.net.UnknownHostException("kosong")
                upAddr[host] = list to (now + 2 * 60_000L)
                upResolveErr = ""
                list
            } catch (e: Exception) {
                upResolveErr = errName(e)
                if (c != null) { upAddr[host] = c.first to (now + 30_000L); c.first } else throw e
            }
        }
        fun clearUpstreamAddrs() = upAddr.clear()

        // alamat gateway yang barusan timeout: dihindari 45 dtk (bukan dibuang)
        private val badAddr = java.util.concurrent.ConcurrentHashMap<InetAddress, Long>()
        private val rr = java.util.concurrent.atomic.AtomicInteger()

        private fun openUpstream(cfg: ProxyConfig, vpnService: VpnService?, timeoutMs: Int): Socket {
            val all = upstreamAddrs(cfg.host)
            val port = upPort(cfg)
            val now0 = System.currentTimeMillis()
            // Sebar koneksi ke SEMUA alamat IPv4 gateway bergiliran (seperti DNS biasa), jangan numpuk di satu alamat.
            val v4 = all.filterIsInstance<java.net.Inet4Address>()
            val rot = if (v4.isEmpty()) v4 else { val k = Math.floorMod(rr.getAndIncrement(), v4.size); v4.drop(k) + v4.take(k) }
            val good = rot.filter { (badAddr[it] ?: 0L) < now0 }
            val order = (good + rot.filter { it !in good } + all.filter { it !is java.net.Inet4Address }).take(3)
            val deadline = now0 + timeoutMs
            var last: Exception? = null
            for ((idx, ad) in order.withIndex()) {
                val left = (deadline - System.currentTimeMillis()).toInt()
                if (left < 800) break
                // percobaan pertama dapat hampir seluruh waktu (gateway kadang lambat menjawab saat banyak koneksi sekaligus)
                val t = if (idx == 0 && order.size > 1) minOf(left, maxOf(4500, timeoutMs * 3 / 4)) else left
                val s = Socket()
                try {
                    vpnService?.protect(s)
                    s.tcpNoDelay = true
                    s.connect(InetSocketAddress(ad, port), t)
                    badAddr.remove(ad)
                    return s
                } catch (e: Exception) {
                    last = e
                    if (e is java.net.SocketTimeoutException || e is java.net.ConnectException || e is java.net.NoRouteToHostException) badAddr[ad] = System.currentTimeMillis() + 45_000L
                    try { s.close() } catch (_: Exception) {}
                }
            }
            // semua alamat gagal: alamat di cache mungkin basi -> koneksi berikutnya tanya DNS lagi
            upAddr.remove(cfg.host)
            throw last ?: java.net.SocketTimeoutException("connect timeout")
        }

        fun connectUpstream(
            cfg: ProxyConfig,
            targetHost: String,
            targetPort: Int,
            vpnService: VpnService? = null,
            timeoutMs: Int = 8000
        ): Socket {
            var s = openUpstream(cfg, vpnService, timeoutMs)
            try {
                s.soTimeout = timeoutMs
                if (proto == 2 && tlsState != 0) {
                    val raw = s
                    try {
                        // server proxy biasa tidak menjawab salam TLS (diam sampai habis waktu): jangan tunggu lama, maks 2.5 dtk
                        s = wrapTls(raw, cfg.host, upPort(cfg), if (tlsState == 1) timeoutMs else minOf(timeoutMs, 2500))
                        tlsState = 1
                        s.soTimeout = timeoutMs
                    } catch (e: java.io.IOException) {
                        if (tlsState == 1) { try { raw.close() } catch (_: Exception) {}; throw e }
                        // server tidak bicara TLS: catat, lalu sambung ulang dengan HTTP CONNECT biasa (tetap jalan)
                        if (tlsState != 1) tlsState = 0
                        try { raw.close() } catch (_: Exception) {}
                        s = openUpstream(cfg, vpnService, timeoutMs)
                        s.soTimeout = timeoutMs
                    }
                }
                if (useHttp) {
                    httpConnect(s, cfg, targetHost, targetPort)
                    s.soTimeout = 0
                    return s
                }

                val i = DataInputStream(s.getInputStream())
                val o = s.getOutputStream()

                val hasAuth = cfg.user.isNotEmpty()
                o.write(if (hasAuth) byteArrayOf(5, 2, 0, 2) else byteArrayOf(5, 1, 0))
                o.flush()

                // langkah dicatat supaya galat bisa dibedakan: putus saat menyapa/login = masalah akun di provider,
                // putus saat membuka tujuan = stok/lokasi
                fun <T> step(name: String, f: () -> T): T = try { f() } catch (e: java.io.EOFException) { throw java.io.EOFException(name) }
                val r = step("diputus saat menyapa server") { i.rd(2) }
                if (r[0].toInt() != 5) error("Bukan server SOCKS5")

                if (r[1].toInt() == 2) {
                    val u = cfg.user.toByteArray()
                    val p = cfg.pass.toByteArray()
                    o.write(byteArrayOf(1, u.size.toByte()) + u + byteArrayOf(p.size.toByte()) + p)
                    o.flush()
                    if (step("diputus saat login") { i.rd(2) }[1].toInt() != 0) error("Auth SOCKS5 gagal")
                } else if (r[1].toInt() != 0) {
                    error("Metode auth ditolak")
                }

                val pb = byteArrayOf((targetPort shr 8).toByte(), targetPort.toByte())
                val req = if (IPV4.matches(targetHost)) {
                    byteArrayOf(5, 1, 0, 1) + InetAddress.getByName(targetHost).address + pb
                } else if (targetHost.contains(':')) {
                    byteArrayOf(5, 1, 0, 4) + InetAddress.getByName(targetHost.substringBefore('%')).address + pb
                } else {
                    val hb = targetHost.toByteArray()
                    byteArrayOf(5, 1, 0, 3, hb.size.toByte()) + hb + pb
                }
                o.write(req)
                o.flush()

                val rep = step("diputus saat membuka tujuan") { i.rd(4) }
                if (rep[1].toInt() != 0) error("SOCKS5 connect gagal (${rep[1]})")
                when (rep[3].toInt()) {
                    1 -> i.rd(6)
                    4 -> i.rd(18)
                    3 -> i.rd(i.readUnsignedByte() + 2)
                }
                s.soTimeout = 0
                return s
            } catch (e: Exception) {
                try { s.close() } catch (_: Exception) {}
                throw e
            }
        }

        // IP keluar yang sebenarnya, diambil lewat relay lokal (jalur yang sama dipakai trafik HP).
        fun fetchExitIp(): String? {
            val proxy = java.net.Proxy(java.net.Proxy.Type.SOCKS, InetSocketAddress("127.0.0.1", PORT))
            for (u in listOf("https://api.ipify.org", "http://ip-api.com/line/?fields=query", "https://ifconfig.me/ip")) {
                try {
                    val c = java.net.URL(u).openConnection(proxy) as java.net.HttpURLConnection
                    c.connectTimeout = 9000
                    c.readTimeout = 9000
                    val txt = try { c.inputStream.bufferedReader().readText().trim() } finally { c.disconnect() }
                    if (txt.length in 7..45 && !txt.contains(' ') && !txt.contains('<')) return txt
                } catch (_: Exception) {}
            }
            return null
        }
    }

    @Volatile private var running = false
    private var server: ServerSocket? = null

    // Batasi jumlah koneksi bersamaan + thread kecil, supaya tidak OOM
    // "pthread_create failed" saat semua trafik HP lewat tunnel.
    private val limiter = Semaphore(900) // data seluler lebih lambat -> lebih banyak koneksi menumpuk bersamaan
    private val pool = Executors.newCachedThreadPool(object : ThreadFactory {
        private var n = 0
        @Synchronized override fun newThread(r: Runnable): Thread =
            Thread(null, r, "ProxyPidz-w${n++}", 256 * 1024).apply { isDaemon = true }
    })

    private fun safeRun(block: () -> Unit) {
        try {
            pool.execute {
                try { block() } catch (_: Throwable) {}
            }
        } catch (_: Throwable) {
            // pool sudah ditutup / thread gagal dibuat -> abaikan, jangan crash
        }
    }

    fun start() {
        running = true
        upstreamCfg = cfg
        val ss = ServerSocket().apply { reuseAddress = true; bind(InetSocketAddress("127.0.0.1", PORT), 128) }
        server = ss
        val acceptor = Thread(null, {
            while (running) {
                val c = try { ss.accept() } catch (_: Throwable) { break }
                if (!limiter.tryAcquire()) {
                    D.busy.incrementAndGet()
                    try { c.close() } catch (_: Throwable) {}
                    continue
                }
                safeRun {
                    D.active.incrementAndGet()
                    try { handle(c) } finally { limiter.release(); D.active.decrementAndGet() }
                }
            }
        }, "ProxyPidz-Relay", 256 * 1024)
        acceptor.isDaemon = true
        acceptor.start()
    }

    fun stop() {
        running = false
        try { server?.close() } catch (_: Throwable) {}
        try { pool.shutdownNow() } catch (_: Throwable) {}
    }

    // SOCKS5 UDP ASSOCIATE dari tunnel: hanya DNS (port 53) yang dilayani (dijawab lewat dnsAnswer, seketika).
    // UDP lain (QUIC dll.) dibuang -> app otomatis pindah ke TCP.
    private fun udpAssociate(c: Socket, inp: DataInputStream, h: ByteArray) {
        when (h[3].toInt()) { 1 -> inp.rd(4); 3 -> inp.rd(inp.readUnsignedByte()); 4 -> inp.rd(16) }
        inp.rd(2)
        val ds = java.net.DatagramSocket(InetSocketAddress("127.0.0.1", 0))
        try {
            val port = ds.localPort
            c.getOutputStream().apply {
                write(byteArrayOf(5, 0, 0, 1, 127, 0, 0, 1, (port shr 8).toByte(), port.toByte())); flush()
            }
            // kanal kontrol ditutup tunnel -> tutup soket UDP (thread terpisah, supaya DNS tidak ikut menunggu)
            safeRun {
                try { while (c.getInputStream().read() >= 0) {} } catch (_: Throwable) {}
                try { ds.close() } catch (_: Throwable) {}
            }
            D.udpSess.incrementAndGet()
            ds.soTimeout = 5_000 // sesi DNS menganggur 5 dtk -> selesai (jangan tahan slot koneksi lama-lama)
            val buf = ByteArray(65535)
            while (running && !ds.isClosed) {
                val pk = java.net.DatagramPacket(buf, buf.size)
                try { ds.receive(pk) } catch (_: Throwable) { break }
                val d = pk.data.copyOfRange(0, pk.length)
                if (d.size < 10 || d[2].toInt() != 0) continue // FRAG tidak didukung
                val hl = when (d[3].toInt()) { 1 -> 10; 4 -> 22; 3 -> 7 + (d[4].toInt() and 0xff); else -> continue }
                if (d.size <= hl) continue
                val dport = ((d[hl - 2].toInt() and 0xff) shl 8) or (d[hl - 1].toInt() and 0xff)
                if (dport != 53) {
                    D.udpDrop.incrementAndGet()
                    val dst = if (d[3].toInt() == 1) InetAddress.getByAddress(d.copyOfRange(4, 8)).hostAddress!! else if (d[3].toInt() == 4) "IPv6" else String(d, 5, d[4].toInt() and 0xff)
                    val k = "${D.name(dst)}:$dport"
                    if (D.udpPorts.size < 200) D.udpPorts.merge(k, 1, Int::plus)
                    continue
                }
                val head = d.copyOfRange(0, hl)
                val q = d.copyOfRange(hl, d.size)
                val from = pk.socketAddress
                safeRun {
                    val a = dnsAnswer(q) ?: return@safeRun
                    val outp = head + a
                    try { ds.send(java.net.DatagramPacket(outp, outp.size, from)) } catch (_: Throwable) {}
                }
            }
        } finally {
            try { ds.close() } catch (_: Throwable) {}
            try { c.close() } catch (_: Throwable) {}
        }
    }

    private fun handle(c: Socket) {
        try {
            c.tcpNoDelay = true
            val inp = DataInputStream(c.getInputStream())
            val out = c.getOutputStream()
            val ver = inp.readUnsignedByte()
            if (ver != 5) return
            val nMethods = inp.readUnsignedByte()
            inp.rd(nMethods)
            out.write(byteArrayOf(5, 0))
            out.flush()

            val h = inp.rd(4)
            if (h[1].toInt() == 3) { udpAssociate(c, inp, h); return }
            if (h[1].toInt() != 1) {
                out.write(byteArrayOf(5, 7, 0, 1, 0, 0, 0, 0, 0, 0))
                return
            }

            val host = when (h[3].toInt()) {
                1 -> InetAddress.getByAddress(inp.rd(4)).hostAddress!!
                3 -> String(inp.rd(inp.readUnsignedByte()))
                4 -> InetAddress.getByAddress(inp.rd(16)).hostAddress!!
                else -> return
            }
            val port = (inp.readUnsignedByte() shl 8) or inp.readUnsignedByte()

            // alamat internal tunnel (mis. uji DNS terenkripsi otomatis Android ke 198.18.0.2:853) dan alamat IPv6
            // (tidak didukung provider): tolak cepat supaya app langsung memakai IPv4, tidak menunggu lama
            val v6 = host.contains(':')
            if (host.startsWith("198.18.") || (v6 && System.currentTimeMillis() < v6BadUntil)) {
                (if (v6) D.v6Rej else D.tunRej).incrementAndGet()
                if (v6) D.log("[$host]:$port IPv6 ditolak") else D.log("$host:$port internal ditolak")
                out.write(byteArrayOf(5, 5, 0, 1, 0, 0, 0, 0, 0, 0))
                return
            }

            val t0 = System.currentTimeMillis()
            val u: Socket = try {
                // IPv6: dicoba lewat proxy dengan batas waktu pendek; kalau provider berulang kali menolak,
                // IPv6 ditolak cepat 10 menit supaya app langsung pindah ke IPv4
                connectUpstream(cfg, host, port, vpnService, if (v6) 5000 else 10000).also {
                    val ms = System.currentTimeMillis() - t0
                    D.connOk.incrementAndGet(); D.connMs.addAndGet(ms)
                    if (v6) { D.v6Ok.incrementAndGet(); v6Fails = 0 }
                    D.log("${if (v6) "[$host]" else D.name(host)}:$port OK ${ms}ms")
                }
            } catch (e: Exception) {
                if (v6 && ++v6Fails >= 3) { v6BadUntil = System.currentTimeMillis() + 10 * 60_000L; v6Fails = 0 }
                D.connFail.incrementAndGet()
                D.log("${if (v6) "[$host]" else D.name(host)}:$port GAGAL ${System.currentTimeMillis() - t0}ms ${errName(e)}")
                D.addFail(D.fails, "$host:$port ${System.currentTimeMillis() - t0}ms ${errName(e)}")
                out.write(byteArrayOf(5, 5, 0, 1, 0, 0, 0, 0, 0, 0))
                return
            }

            out.write(byteArrayOf(5, 0, 0, 1, 0, 0, 0, 0, 0, 0))
            out.flush()

            // arah upstream -> client dijalankan di thread terpisah (tanpa melebihi batas pool)
            safeRun {
                try { pipe(u.getInputStream(), c.getOutputStream(), rxBytes) } catch (_: Throwable) {}
                finally {
                    try { c.close() } catch (_: Throwable) {}
                    try { u.close() } catch (_: Throwable) {}
                }
            }
            try {
                try { pipe(inp, u.getOutputStream(), txBytes) } catch (_: Throwable) {}
            } finally {
                try { u.close() } catch (_: Throwable) {}
            }
        } catch (_: Throwable) {
        } finally {
            try { c.close() } catch (_: Throwable) {}
        }
    }
}
