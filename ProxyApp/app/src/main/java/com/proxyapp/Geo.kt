package com.proxyapp

import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.InetAddress
import java.net.URL

data class GeoInfo(
    val ip: String,
    val country: String,
    val region: String,
    val city: String,
    val asn: String,
    val isp: String,
    val valid: Boolean,
    val cc: String = "",
    val lat: Double = Double.NaN,
    val lon: Double = Double.NaN,
    val zip: String = "",
    val flagged: Boolean = false,
    val mobile: Boolean = false,    // jaringan seluler (ip-api "mobile" atau ASN operator seluler Indonesia)
    val hosting: Boolean = false    // IP server/datacenter (ip-api "hosting"). flagged = proxy ATAU hosting.
) {
    // Contoh: "🇮🇩 Balikpapan, ID"
    fun formatBadge(): String {
        if (!valid) return "Lokasi tidak terdeteksi"
        val place = listOf(city, region).firstOrNull { it.isNotBlank() && it != "null" }
            ?: country.ifEmpty { "-" }
        val code = cc.uppercase()
        val flag = if (code.length == 2 && code.all { it in 'A'..'Z' }) {
            String(Character.toChars(0x1F1E6 + (code[0] - 'A'))) +
                String(Character.toChars(0x1F1E6 + (code[1] - 'A'))) + " "
        } else ""
        return flag + place + if (code.isNotEmpty()) ", $code" else ""
    }
}

object Geo {
    private fun fetchJson(urlStr: String): JSONObject? = try {
        val c = URL(urlStr).openConnection() as HttpURLConnection
        c.connectTimeout = 7000
        c.readTimeout = 7000
        c.setRequestProperty("User-Agent", "ProxyPidz/2.0")
        if (c.responseCode in 200..299) {
            JSONObject(c.inputStream.bufferedReader().readText())
        } else null
    } catch (_: Exception) {
        null
    }

    // Kode negara (huruf kecil) dari IP publik HP saat ini. Harus dipanggil sebelum VPN menyala.
    fun myCountryCode(): String {
        fetchJson("https://ipwho.is/")?.let { j ->
            if (j.optBoolean("success", false)) {
                val c = j.optString("country_code", "")
                if (c.length == 2) return c.lowercase()
            }
        }
        fetchJson("http://ip-api.com/json/?fields=status,countryCode")?.let { j ->
            if (j.optString("status") == "success") {
                val c = j.optString("countryCode", "")
                if (c.length == 2) return c.lowercase()
            }
        }
        fetchJson("https://ipinfo.io/json")?.let { j ->
            val c = j.optString("country", "")
            if (c.length == 2) return c.lowercase()
        }
        return ""
    }

    fun fromIpApi(ip: String, j: JSONObject): GeoInfo {
        val asFull = j.optString("as", "")
        val asnCode = asFull.substringBefore(" ").takeIf { it.startsWith("AS") } ?: ""
        val ispName = j.optString("isp", "").ifEmpty { j.optString("org", "") }
        return GeoInfo(ip, j.optString("country", ""), j.optString("regionName", ""), j.optString("city", ""), asnCode, ispName, true, j.optString("countryCode", ""),
            if (j.has("lat")) j.optDouble("lat", Double.NaN) else Double.NaN, if (j.has("lon")) j.optDouble("lon", Double.NaN) else Double.NaN, j.optString("zip", ""), j.optBoolean("proxy", false) || j.optBoolean("hosting", false),
            j.optBoolean("mobile", false) || asnCode.replace("AS", "") in MOBILE_ASN, j.optBoolean("hosting", false))
    }

    // Banyak IP sekali jalan (ip-api /batch: maks 100 IP per permintaan, batas 15 permintaan/menit). Hasil searah dengan daftar; null = gagal.
    fun lookupBatch(ips: List<String>): List<GeoInfo?> {
        val out = arrayOfNulls<GeoInfo>(ips.size)
        if (ips.isEmpty()) return out.toList()
        try {
            val c = URL("http://ip-api.com/batch?fields=status,country,countryCode,regionName,city,isp,org,as,lat,lon,zip,proxy,hosting,mobile").openConnection() as HttpURLConnection
            c.requestMethod = "POST"
            c.doOutput = true
            c.connectTimeout = 8000
            c.readTimeout = 12000
            c.setRequestProperty("Content-Type", "application/json")
            c.setRequestProperty("User-Agent", "ProxyPidz/2.0")
            c.outputStream.use { it.write(org.json.JSONArray(ips.take(100)).toString().toByteArray()) }
            if (c.responseCode !in 200..299) return out.toList()
            val arr = org.json.JSONArray(c.inputStream.bufferedReader().readText())
            for (i in 0 until minOf(arr.length(), ips.size)) {
                val j = arr.optJSONObject(i) ?: continue
                if (j.optString("status") == "success") out[i] = fromIpApi(ips[i], j)
            }
        } catch (_: Exception) {}
        return out.toList()
    }

    // Lokasi target HANYA dari satu sumber (ip-api) supaya hasilnya selalu sama.
    // Tidak ada sumber cadangan yang bisa mengubah lokasi; kalau gagal, dicoba ulang lalu dilaporkan gagal.
    fun lookup(host: String): GeoInfo {
        val ip = try { InetAddress.getByName(host).hostAddress ?: host } catch (_: Exception) { host }
        val url = "http://ip-api.com/json/$ip?fields=status,country,countryCode,regionName,city,isp,org,as,lat,lon,zip,proxy,hosting,mobile"
        for (attempt in 0 until 4) {
            val j = fetchJson(url)
            if (j != null && j.optString("status") == "success") {
                val gi = fromIpApi(ip, j)
                // ip-api sering kosong untuk kode pos (terutama IPv6): lengkapi dari ipwho.is, hanya kode posnya saja
                if (gi.zip.isBlank()) {
                    val z = fetchJson("https://ipwho.is/$ip")?.takeIf { it.optBoolean("success", false) }?.optString("postal", "")?.trim().orEmpty()
                    if (z.isNotEmpty() && z != "null") return gi.copy(zip = z)
                }
                return gi
            }
            if (j != null && j.optString("status") == "fail") break // IP tidak valid / privat, tidak perlu diulang
            try { Thread.sleep(1200L * (attempt + 1)) } catch (_: Exception) {}
        }
        return GeoInfo(ip, "", "", "", "", "", false)
    }

    // Sumber KEDUA (ipwho.is) untuk verifikasi Smart Mode. Null kalau gagal/tidak tersedia.
    fun lookupSecond(ip: String): GeoInfo? {
        val j = fetchJson("https://ipwho.is/$ip") ?: return null
        if (!j.optBoolean("success", false)) return null
        val conn = j.optJSONObject("connection")
        val asnNum = conn?.optInt("asn", 0) ?: 0
        return GeoInfo(ip, j.optString("country", ""), j.optString("region", ""), j.optString("city", ""),
            if (asnNum > 0) "AS$asnNum" else "", conn?.optString("isp", "") ?: "", true, j.optString("country_code", ""),
            j.optDouble("latitude", Double.NaN), j.optDouble("longitude", Double.NaN), j.optString("postal", ""), false, asnNum.toString() in MOBILE_ASN)
    }

    // Sumber KETIGA (ipinfo.io), dipakai mode Akurat untuk menentukan lokasi yang paling disepakati.
    fun lookupThird(ip: String): GeoInfo? {
        val j = fetchJson("https://ipinfo.io/$ip/json") ?: return null
        if (j.has("error") || !j.has("ip") || j.optBoolean("bogon", false)) return null
        val org = j.optString("org", "")
        val asn = org.substringBefore(" ").takeIf { it.startsWith("AS") } ?: ""
        val loc = j.optString("loc", "").split(",")
        return GeoInfo(ip, j.optString("country", ""), j.optString("region", ""), j.optString("city", ""),
            asn, org.substringAfter(" ", org), true, j.optString("country", ""),
            loc.getOrNull(0)?.toDoubleOrNull() ?: Double.NaN, loc.getOrNull(1)?.toDoubleOrNull() ?: Double.NaN, j.optString("postal", ""), false, asn.removePrefix("AS") in MOBILE_ASN)
    }

    /** Nama kota dianggap sama: persis sama setelah dinormalkan; khusus "Jakarta" sama dengan "Central/East/... Jakarta". */
    fun sameCity(a: String, b: String): Boolean {
        val x = normPlace(a); val y = normPlace(b)
        if (x.isEmpty() || y.isEmpty()) return false
        if (x == y) return true
        // hanya "Jakarta" yang boleh dianggap sama dengan "Central/East/... Jakarta" (banyak database cuma menulis "Jakarta").
        // Kota lain wajib persis: Tangerang != South Tangerang, Bekasi != Kabupaten Bekasi sudah sama setelah dinormalkan.
        return (x == "jakarta" && y.endsWith("jakarta")) || (y == "jakarta" && x.endsWith("jakarta"))
    }

    /** Mode Akurat: berapa database yang bilang kota IP = kota target. Hasil (setuju, jumlah database yang menjawab). */
    fun cityVote(targetCity: String, sources: List<GeoInfo?>): Pair<Int, Int> {
        val src = sources.filterNotNull().filter { it.valid && it.city.isNotBlank() }
        return src.count { sameCity(it.city, targetCity) } to src.size
    }

    // "Jakarta Selatan" -> "south jakarta", dst., supaya nama Indonesia & Inggris bisa dibandingkan
    private val arah = listOf("selatan" to "south", "utara" to "north", "timur" to "east", "barat" to "west", "pusat" to "central")
    private fun enArah(t: String): String {
        val w = t.lowercase().trim().replace(Regex("\\s+"), " ")
        for ((id, en) in arah) if (w.endsWith(" $id")) return en + " " + w.removeSuffix(" $id")
        return w
    }
    // operator seluler Indonesia: Telkomsel, Indosat, XL/Axis, Smartfren, Tri (Hutchison), by.U ikut Telkomsel
    val MOBILE_ASN = setOf("23693", "4761", "24203", "18004", "45727", "131444", "4795")

    private fun km(a: GeoInfo, b: GeoInfo): Double {
        if (a.lat.isNaN() || a.lon.isNaN() || b.lat.isNaN() || b.lon.isNaN()) return Double.NaN
        val r = Math.PI / 180
        val x = Math.sin((b.lat - a.lat) * r / 2).let { it * it } + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lon - a.lon) * r / 2).let { it * it }
        return 12742.0 * Math.asin(Math.sqrt(x))
    }

    /**
     * Skor kecocokan 0-100 antara IP target [t] dan IP proxy [c] (lokasi proxy sebaiknya hasil kesepakatan 3 database).
     * Lokasi (kota/provinsi/jarak) 45, ASN 20, jenis jaringan (seluler vs rumahan/kantor) 10, oktet 25, bersih (bukan proxy/hosting) 5.
     * [v2]: 1 = lokasi proxy disepakati database lain, 2 = nyasar (database lain bilang tempat lain), 0 = belum dicek.
     */
    // Operator/ISP nasional (jaringannya tersebar di banyak kota). ASN lain dianggap ISP LOKAL: semua IP-nya ada di area yang
    // sama, jadi untuk target ISP lokal, "ASN sama" adalah tanda paling kuat (IP sekota dari ISP lain sering tidak work).
    val NATIONAL_ASN = MOBILE_ASN + setOf("7713", "17974", "17451", "63859", "23700", "9905", "55699", "4800", "38511", "24218", "7632", "18051", "45287", "136106", "135478")
    fun localAsn(asn: String): Boolean { val a = asn.replace(Regex("[^0-9]"), ""); return a.isNotEmpty() && a !in NATIONAL_ASN }

    // Kota besar Indonesia (nama, lat, lon, radius km). Mode Akurat: kalau TITIK KOORDINAT IP jatuh di dalam radius
    // salah satu kota besar, nama kelurahan/kecamatan kecil dari database (mis. "Sukadana Pasar" = kelurahan Sukadanaham
    // di dalam Kota Bandar Lampung) dikoreksi ke nama KOTA-nya ("Bandar Lampung"), supaya cari stok tepat sasaran.
    // Radius dibuat ketat (hanya area dalam kota) + yang TERDEKAT yang menang, jadi kota tetangga tidak ikut diklaim.
    private class BigCity(val city: String, val lat: Double, val lon: Double, val r: Double)
    private val BIG_CITIES = listOf(
        BigCity("Jakarta", -6.2088, 106.8456, 18.0), BigCity("Bekasi", -6.2349, 106.9896, 12.0),
        BigCity("Depok", -6.4025, 106.7942, 10.0), BigCity("Tangerang", -6.1702, 106.6403, 11.0),
        BigCity("South Tangerang", -6.2886, 106.7179, 10.0), BigCity("Bogor", -6.5950, 106.8166, 10.0),
        BigCity("Bandung", -6.9175, 107.6191, 15.0), BigCity("Cimahi", -6.8721, 107.5420, 7.0),
        BigCity("Cirebon", -6.7320, 108.5523, 9.0), BigCity("Tasikmalaya", -7.3506, 108.2170, 9.0),
        BigCity("Sukabumi", -6.9277, 106.9300, 8.0), BigCity("Serang", -6.1150, 106.1503, 10.0),
        BigCity("Cilegon", -6.0174, 106.0540, 8.0), BigCity("Semarang", -6.9667, 110.4167, 14.0),
        BigCity("Surakarta", -7.5755, 110.8243, 11.0), BigCity("Yogyakarta", -7.7956, 110.3695, 13.0),
        BigCity("Magelang", -7.4797, 110.2177, 6.0), BigCity("Salatiga", -7.3305, 110.5084, 6.0),
        BigCity("Tegal", -6.8694, 109.1402, 7.0), BigCity("Pekalongan", -6.8886, 109.6753, 6.0),
        BigCity("Surabaya", -7.2575, 112.7521, 16.0), BigCity("Malang", -7.9797, 112.6304, 11.0),
        BigCity("Kediri", -7.8166, 112.0114, 7.0), BigCity("Madiun", -7.6298, 111.5239, 6.0),
        BigCity("Jember", -8.1724, 113.6997, 9.0), BigCity("Probolinggo", -7.7543, 113.2159, 6.0),
        BigCity("Pasuruan", -7.6453, 112.9075, 6.0), BigCity("Mojokerto", -7.4722, 112.4337, 6.0),
        BigCity("Sidoarjo", -7.4478, 112.7183, 8.0), BigCity("Gresik", -7.1562, 112.6513, 8.0),
        BigCity("Medan", 3.5952, 98.6722, 15.0), BigCity("Binjai", 3.6001, 98.4854, 7.0),
        BigCity("Pematangsiantar", 2.9595, 99.0687, 7.0), BigCity("Palembang", -2.9761, 104.7754, 14.0),
        BigCity("Pekanbaru", 0.5071, 101.4478, 13.0), BigCity("Dumai", 1.6667, 101.4500, 10.0),
        BigCity("Padang", -0.9471, 100.4172, 12.0), BigCity("Bandar Lampung", -5.4500, 105.2667, 15.0),
        BigCity("Metro", -5.1130, 105.3066, 7.0), BigCity("Jambi", -1.6101, 103.6131, 11.0),
        BigCity("Bengkulu", -3.8004, 102.2655, 11.0), BigCity("Banda Aceh", 5.5483, 95.3238, 10.0),
        BigCity("Lhokseumawe", 5.1870, 97.1413, 8.0), BigCity("Batam", 1.0456, 104.0305, 16.0),
        BigCity("Tanjung Pinang", 0.9186, 104.4558, 8.0), BigCity("Pangkal Pinang", -2.1316, 106.1169, 8.0),
        BigCity("Pontianak", -0.0263, 109.3425, 11.0), BigCity("Banjarmasin", -3.3194, 114.5906, 11.0),
        BigCity("Samarinda", -0.5022, 117.1536, 13.0), BigCity("Balikpapan", -1.2379, 116.8529, 13.0),
        BigCity("Palangkaraya", -2.2088, 113.9213, 10.0), BigCity("Tarakan", 3.3000, 117.6333, 9.0),
        BigCity("Makassar", -5.1477, 119.4327, 14.0), BigCity("Manado", 1.4748, 124.8421, 11.0),
        BigCity("Palu", -0.8917, 119.8707, 10.0), BigCity("Kendari", -3.9985, 122.5127, 10.0),
        BigCity("Gorontalo", 0.5435, 123.0568, 9.0), BigCity("Parepare", -4.0135, 119.6255, 7.0),
        BigCity("Denpasar", -8.6705, 115.2126, 12.0), BigCity("Mataram", -8.5833, 116.1167, 10.0),
        BigCity("Kupang", -10.1772, 123.6070, 11.0), BigCity("Ambon", -3.6954, 128.1814, 10.0),
        BigCity("Jayapura", -2.5916, 140.6690, 11.0), BigCity("Ternate", 0.7963, 127.3862, 8.0),
        BigCity("Sorong", -0.8762, 131.2558, 9.0), BigCity("Manokwari", -0.8615, 134.0620, 8.0)
    )
    /** Nama kota besar kalau titik [lat],[lon] ada di dalam radius salah satunya (yang terdekat). null kalau tidak ada. */
    fun majorCity(lat: Double, lon: Double): String? {
        if (lat.isNaN() || lon.isNaN()) return null
        val r = Math.PI / 180
        var best: BigCity? = null; var bestD = Double.MAX_VALUE
        for (c in BIG_CITIES) {
            val x = Math.sin((lat - c.lat) * r / 2).let { it * it } + Math.cos(c.lat * r) * Math.cos(lat * r) * Math.sin((lon - c.lon) * r / 2).let { it * it }
            val d = 12742.0 * Math.asin(Math.sqrt(x))
            if (d <= c.r && d < bestD) { bestD = d; best = c }
        }
        return best?.city
    }

    fun matchScore(t: GeoInfo, c: GeoInfo, oct: Int, v2: Int): Int {
        var s = 0.0
        val sameCountry = t.cc.isEmpty() || c.cc.equals(t.cc, true)
        if (!sameCountry) return 0
        val city = sameCity(c.city, t.city)
        val reg = normPlace(c.region).isNotEmpty() && normPlace(c.region) == normPlace(t.region)
        val d = km(t, c)
        // lokasi: sekota 35, seprovinsi 15, lain 0; ditambah kedekatan sampai 10 (0 km = 10, >=150 km = 0)
        s += if (d.isNaN()) (if (city) 10.0 else 0.0) else 10.0 * maxOf(0.0, 1.0 - d / 150.0)
        val ta = t.asn.replace(Regex("[^0-9]"), ""); val ca = c.asn.replace(Regex("[^0-9]"), "")
        val sameAsn = ta.isNotEmpty() && ta == ca
        if (sameAsn) s += 20.0
        // Nilai LOKASI = yang terbesar dari beberapa bukti (tidak dijumlah, supaya bukti-bukti tidak menumpuk):
        var loc = if (city) 35.0 else if (reg) 15.0 else 0.0
        // ASN sama + beda kota tapi dekat (<=25 km, mis. Indramayu - Jatibarang 16 km)
        if (sameAsn && !city && !d.isNaN() && d <= 25.0) loc = maxOf(loc, (if (reg) 15.0 else 0.0) + 12.0)
        // ISP lokal: ASN sama + seprovinsi (atau <=60 km) = area jaringan yang sama (Jatibarang AS141127 work, Indramayu ISP lain tidak)
        if (sameAsn && !city && localAsn(ta) && (reg || (!d.isNaN() && d <= 60.0))) loc = maxOf(loc, (if (reg) 15.0 else 0.0) + 25.0 + (if (!d.isNaN() && d <= 25.0) 12.0 else 0.0))
        // blok jaringan sama: ASN sama + minimal 2 oktet depan sama (mis. 157.85.x XL). Untuk IP seluler, database lokasi target sering
        // nyasar (157.85.192.119 terbaca Pekanbaru, yang work 157.85.215.120 Makassar); blok + ASN = setara sekota.
        if (sameAsn && !city && oct >= 2) loc = maxOf(loc, 35.0 + (if (oct >= 3) 5.0 else 0.0))
        s += loc
        if (t.mobile == c.mobile) s += 10.0
        s += when (oct.coerceIn(0, 4)) { 1 -> 8.0; 2 -> 14.0; 3 -> 22.0; 4 -> 28.0; else -> 0.0 }
        // hosting (server/datacenter) = buruk -15; tanda "proxy" saja wajar untuk IP residential provider -> tidak dapat bonus bersih saja
        s += if (c.hosting) -15.0 else if (c.flagged) 0.0 else 5.0
        if (v2 == 2) s -= 8.0
        return s.coerceIn(0.0, 100.0).toInt()
    }

    fun normPlace(t: String): String = enArah(t)
        .replace(Regex("\\b(kota|kabupaten|kab|city|regency|province|provinsi|daerah khusus ibukota|special region of|special capital region of)\\b"), " ")
        .replace(Regex("[^a-z0-9]"), "")

    /**
     * Mode Akurat: lokasi IP dicek ke 3 database (ip-api, ipwho.is, ipinfo). Provinsi dan kota diambil dari
     * suara terbanyak (minimal 2 dari 3). Kalau ip-api sendirian berbeda (lokasi "nyasar"), lokasinya dikoreksi.
     * Hasil: lokasi terkoreksi + catatan (kosong kalau tidak ada koreksi).
     */
    fun consensus(ip: String, base: GeoInfo): Pair<GeoInfo, String> {
        val others = ArrayList<GeoInfo>()
        val t1 = Thread { lookupSecond(ip)?.let { synchronized(others) { others.add(it) } } }
        val t2 = Thread { lookupThird(ip)?.let { synchronized(others) { others.add(it) } } }
        t1.start(); t2.start(); t1.join(4000); t2.join(4000)   // biasanya < 1 dtk; jangan menahan pencarian lama-lama
        return pickConsensus(base, synchronized(others) { others.toList() })
    }

    // Beberapa database menulis provinsi kasar per pulau ("Java", "Sumatra"). Itu dianggap sama dengan provinsi di pulau itu.
    private val ISLANDS = listOf(
        "java" to listOf("java", "jawa", "jakarta", "banten", "yogyakarta"),
        "sumatra" to listOf("sumatra", "sumatera", "aceh", "riau", "jambi", "bengkulu", "lampung", "bangka"),
        "kalimantan" to listOf("kalimantan", "borneo"),
        "sulawesi" to listOf("sulawesi", "celebes", "gorontalo"),
        "papua" to listOf("papua"), "bali" to listOf("bali"), "nusatenggara" to listOf("nusatenggara"), "maluku" to listOf("maluku"))
    private val COARSE = setOf("java", "jawa", "sumatra", "sumatera", "kalimantan", "borneo", "sulawesi", "celebes", "papua", "maluku", "nusatenggara")
    fun islandOf(region: String): String { val r = normPlace(region); return ISLANDS.firstOrNull { (_, ks) -> ks.any { r.contains(it) } }?.first ?: r }
    fun isCoarseRegion(region: String) = normPlace(region) in COARSE
    fun sameRegion(a: String, b: String): Boolean {
        val x = normPlace(a); val y = normPlace(b)
        if (x.isEmpty() || y.isEmpty()) return false
        if (x == y) return true
        return (isCoarseRegion(a) || isCoarseRegion(b)) && islandOf(a) == islandOf(b)
    }
    // tempat yang sama menurut dua database (kota sama + provinsi sama/kompatibel); dipakai untuk tampilan "database sepakat"
    fun samePlace(a: GeoInfo, b: GeoInfo) = sameCity(a.city, b.city) && (a.region.isBlank() || b.region.isBlank() || sameRegion(a.region, b.region))

    fun pickConsensus(base: GeoInfo, others: List<GeoInfo>): Pair<GeoInfo, String> {
        val all0 = (listOf(base) + others).filter { it.valid && it.region.isNotBlank() && (base.cc.isEmpty() || it.cc.equals(base.cc, true)) }
        if (all0.size < 2) return base to ""
        // provinsi kasar ("Sumatra") diganti provinsi spesifik dari database lain di pulau yang sama ("North Sumatra")
        val all = all0.map { x ->
            if (!isCoarseRegion(x.region)) x
            // pasangan dengan kota yang sama didahulukan ("Jakarta, Java" ikut "Jakarta, Jakarta", bukan "Karawang, West Java")
            else (all0.firstOrNull { o -> o !== x && !isCoarseRegion(o.region) && islandOf(o.region) == islandOf(x.region) && sameCity(o.city, x.city) }
                ?: all0.firstOrNull { o -> o !== x && !isCoarseRegion(o.region) && islandOf(o.region) == islandOf(x.region) })?.let { o -> x.copy(region = o.region) } ?: x
        }
        val baseN = all[0]
        val regVotes = all.groupBy { normPlace(it.region) }.filterKeys { it.isNotEmpty() }
        val topReg = regVotes.maxByOrNull { it.value.size } ?: return base to ""
        if (topReg.value.size < 2) return base to ""
        val sameReg = topReg.value
        // "Jakarta" ikut kota Jakarta yang lebih spesifik ("North Jakarta") supaya dihitung sepakat
        fun cityKey(c: String): String {
            val k = normPlace(c)
            if (k != "jakarta") return k
            return sameReg.map { normPlace(it.city) }.firstOrNull { it != "jakarta" && it.endsWith("jakarta") } ?: k
        }
        val cityVotes = sameReg.filter { it.city.isNotBlank() }.groupBy { cityKey(it.city) }
        val topCity = cityVotes.maxByOrNull { it.value.size }
        val regOk = normPlace(baseN.region) == topReg.key
        // kota tidak ada yang sama, tapi 2 database lain saling berdekatan (<=35 km) dan database 1 jauh dari keduanya (>=50 km):
        // database 1 yang nyasar (mis. Jatiroto vs Krajan Tanjungrejo + Kudus)
        val oth = sameReg.filter { it !== baseN && it.city.isNotBlank() && !it.lat.isNaN() }
        val pairNear = if (topCity != null && topCity.value.size >= 2) null else run {
            if (oth.size < 2 || base.lat.isNaN()) null
            else if (km(oth[0], oth[1]) <= 35.0 && km(base, oth[0]) >= 50.0 && km(base, oth[1]) >= 50.0) oth[0] else null
        }
        // semua kota beda dan tidak ada pasangan berdekatan: pakai lokasi "tengah" = yang total jaraknya ke database lain paling kecil
        // (mis. Pematangsiantar di antara Medan dan Padangsidempuan). Database 1 tetap dipakai kalau selisihnya < 15 km.
        val withC = sameReg.filter { it.city.isNotBlank() && !it.lat.isNaN() }
        val medoid = if ((topCity != null && topCity.value.size >= 2) || pairNear != null || withC.size < 3) null else run {
            fun tot(x: GeoInfo) = withC.filter { it !== x }.sumOf { km(x, it) }
            val best = withC.minByOrNull { tot(it) }!!
            if (withC.any { it === baseN } && tot(baseN) - tot(best) < 15.0) baseN else best
        }
        val cityName = when {
            topCity != null && topCity.value.size >= 2 -> topCity.value.firstOrNull { it === baseN }?.city ?: topCity.value.maxByOrNull { normPlace(it.city).length }!!.city
            pairNear != null -> pairNear.city
            medoid != null -> medoid.city
            regOk -> base.city
            else -> (sameReg.firstOrNull { it.city.isNotBlank() } ?: sameReg[0]).city
        }
        val regName = if (regOk) base.region else sameReg.firstOrNull { !isCoarseRegion(it.region) }?.region ?: sameReg[0].region
        if (regOk && normPlace(cityName) == normPlace(base.city)) return base to (if (medoid === baseN) "Database beda kota; dipakai lokasi yang paling di tengah: ${listOf(base.city, base.region).filter { it.isNotBlank() }.joinToString(", ")}" else "")
        val note = "Lokasi IP dikoreksi: ${listOf(base.city, base.region).filter { it.isNotBlank() }.joinToString(", ")} \u2192 ${listOf(cityName, regName).filter { it.isNotBlank() }.joinToString(", ")} (${if (topCity != null && topCity.value.size >= 2) "${topCity.value.size} dari ${all.size} database sepakat" else if (pairNear != null) "2 dari ${all.size} database menunjuk lokasi berdekatan" else if (medoid != null) "lokasi paling di tengah dari ${all.size} database" else "${sameReg.size} dari ${all.size} database sepakat provinsinya"})"
        // koordinat ikut sumber yang sepakat (kalau dikoreksi, koordinat ip-api ikut salah)
        val coord = sameReg.firstOrNull { sameCity(it.city, cityName) && !it.lat.isNaN() } ?: sameReg.firstOrNull { !it.lat.isNaN() }
        // kode pos ikut lokasi hasil koreksi (kode pos database 1 milik kota yang salah)
        val zipSrc = sameReg.firstOrNull { sameCity(it.city, cityName) && it.zip.isNotBlank() && it !== base }?.zip ?: ""
        return base.copy(city = cityName, region = regName, lat = coord?.lat ?: base.lat, lon = coord?.lon ?: base.lon, zip = zipSrc) to note
    }

    // Hanya untuk TAMPILAN lokasi IP keluar (bukan untuk mencocokkan target): boleh pakai beberapa sumber.
    // Urutan sama dengan daftar pilihan (ip-api dulu) supaya kota yang tampil di Koneksi konsisten; sumber lain hanya cadangan kalau ip-api gagal.
    fun lookupLoose(host: String): GeoInfo {
        val ip = try { InetAddress.getByName(host).hostAddress ?: host } catch (_: Exception) { host }
        fetchJson("http://ip-api.com/json/$ip?fields=status,country,countryCode,regionName,city,isp,org,as,lat,lon,zip,proxy,hosting,mobile")?.let { j ->
            if (j.optString("status") == "success") {
                val asnCode = j.optString("as", "").substringBefore(" ").takeIf { it.startsWith("AS") } ?: ""
                return GeoInfo(ip, j.optString("country", ""), j.optString("regionName", ""), j.optString("city", ""), asnCode,
                    j.optString("isp", "").ifEmpty { j.optString("org", "") }, true, j.optString("countryCode", ""))
            }
        }
        fetchJson("https://ipwho.is/$ip")?.let { j ->
            if (j.optBoolean("success", false)) {
                val conn = j.optJSONObject("connection")
                val asnNum = conn?.optInt("asn", 0) ?: 0
                return GeoInfo(ip, j.optString("country", ""), j.optString("region", ""), j.optString("city", ""),
                    if (asnNum > 0) "AS$asnNum" else "", conn?.optString("isp", "") ?: "", true, j.optString("country_code", ""))
            }
        }
        fetchJson("https://ipinfo.io/$ip/json")?.let { j ->
            if (!j.has("error") && j.has("ip")) {
                val org = j.optString("org", "")
                return GeoInfo(ip, j.optString("country", ""), j.optString("region", ""), j.optString("city", ""),
                    org.substringBefore(" ").takeIf { it.startsWith("AS") } ?: "", org.substringAfter(" ", org), true, j.optString("country", ""))
            }
        }
        return GeoInfo(ip, "", "", "", "", "", false)
    }
}
