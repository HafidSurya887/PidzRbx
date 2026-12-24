package com.proxyapp

import android.graphics.Canvas
import android.graphics.ColorFilter
import android.graphics.Paint
import android.graphics.Path
import android.graphics.PixelFormat
import android.graphics.RectF
import android.graphics.drawable.Drawable

/** Ikon pemutar musik digambar sendiri (bukan emoji) supaya tajam & rapi. */
class PlayerIcon(private val kind: String, private val color: Int) : Drawable() {
    private val p = Paint(Paint.ANTI_ALIAS_FLAG).apply { this.color = this@PlayerIcon.color; style = Paint.Style.FILL }

    override fun draw(canvas: Canvas) {
        val b = bounds
        val w = b.width().toFloat(); val h = b.height().toFloat()
        val m = minOf(w, h)
        val cx = b.left + w / 2f; val cy = b.top + h / 2f
        val s = m * 0.30f            // setengah ukuran ikon
        val bar = m * 0.11f          // tebal bar
        when (kind) {
            "play" -> {
                val tri = Path()
                tri.moveTo(cx - s * 0.82f, cy - s)
                tri.lineTo(cx - s * 0.82f, cy + s)
                tri.lineTo(cx + s, cy)
                tri.close()
                canvas.drawPath(tri, p)
            }
            "pause" -> {
                val g = s * 0.55f
                canvas.drawRoundRect(RectF(cx - g - bar, cy - s, cx - g + bar, cy + s), bar * 0.4f, bar * 0.4f, p)
                canvas.drawRoundRect(RectF(cx + g - bar, cy - s, cx + g + bar, cy + s), bar * 0.4f, bar * 0.4f, p)
            }
            "stop" -> canvas.drawRoundRect(RectF(cx - s * 0.85f, cy - s * 0.85f, cx + s * 0.85f, cy + s * 0.85f), s * 0.22f, s * 0.22f, p)
            "next", "prev" -> {
                val sign = if (kind == "next") 1f else -1f
                val tw = s * 0.78f
                fun tri(ox: Float) {
                    val t = Path()
                    t.moveTo(cx + sign * (ox - tw), cy - s)
                    t.lineTo(cx + sign * (ox - tw), cy + s)
                    t.lineTo(cx + sign * ox, cy)
                    t.close()
                    canvas.drawPath(t, p)
                }
                tri(0f)
                tri(tw)
                // bar di ujung
                val bx = cx + sign * (tw + bar * 0.6f)
                canvas.drawRoundRect(RectF(bx - bar, cy - s, bx + bar, cy + s), bar * 0.4f, bar * 0.4f, p)
            }
        }
    }

    override fun setAlpha(alpha: Int) { p.alpha = alpha }
    override fun setColorFilter(cf: ColorFilter?) { p.colorFilter = cf }
    @Deprecated("deprecated in Drawable") override fun getOpacity(): Int = PixelFormat.TRANSLUCENT
}
